'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {spawnSync} = require('node:child_process');
const {replay, report} = require('./receipt');
const run = (file, ...args) => spawnSync(process.execPath, [path.join(__dirname, file), ...args], {encoding:'utf8', timeout:15000});
const records = [
  'name,email,phone,memo',
  'PRIVATEABC,Test@Example.com,001234,',
  'Other, test@example.com ,009876,"<script>bad()</script>"',
  'Third,t+alpha@example.com,009876,"line 1\nline 2"',
  'Blank,,,'
].join('\r\n') + '\r\n';
function example(t, source = Buffer.from(records), policy = 'first', encoding = 'auto') {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'rowreceipt-test-'));
  const src = path.join(root, 'neverprintme.csv'), dir = path.join(root,'result');
  t.after(() => {
    for (const f of ['output.csv','notes.json','review.csv','receipt.html','receipt-zh.html']) {
      if (fs.existsSync(path.join(dir,f))) fs.unlinkSync(path.join(dir,f));
    }
    if (fs.existsSync(dir)) fs.rmdirSync(dir);
    fs.unlinkSync(src);
    fs.rmdirSync(root);
  });
  fs.writeFileSync(src, source);
  const p = run('run.js', src, dir, policy, encoding);
  assert.equal(p.status, 0, p.stderr);
  return {src, dir};
}
for (const policy of ['first','last','fullest']) test(policy+' replays and keeps the same row', t => {
  const {src, dir} = example(t, undefined, policy);
  assert.deepEqual(replay(src,dir,policy), {total:4,kept:2,duplicates:1,invalid:1,differing:1,blanks:0,policy});
  assert.equal(fs.readFileSync(path.join(dir,'output.csv'),'utf8').includes('PRIVATEABC'),policy === 'first');
  assert.throws(()=>replay(src,dir,policy==='first'?'last':'first'));
});
for (const filename of ['source','output.csv','review.csv','notes.json']) {
  test('a one-byte change to '+filename+' blocks the page', t => {
    const {src, dir} = example(t);
    const file = filename==='source' ? src : path.join(dir,filename);
    const buf = fs.readFileSync(file);
    if (filename==='source') buf[buf.indexOf('PRIVATEABC')]=81;
    else buf[1]^=1;
    fs.writeFileSync(file,buf);
    const r = run('receipt.js',src,dir);
    assert.equal(r.status,1);
    assert.equal(r.stdout,'');
    assert.doesNotMatch(r.stderr,/neverprintme|PRIVATEABC|example\.com/);
    assert.equal(fs.existsSync(path.join(dir,'receipt.html')),false);
  });
}
test('both languages keep content and filenames out, and never overwrite a receipt', t=>{
  const {src, dir}=example(t);
  for(const lang of ['en','zh']) {
    const p=run('receipt.js',src,dir,'first','auto',lang);
    assert.equal(p.status,0);
    const info=JSON.parse(p.stdout), file=path.join(dir,info.receipt);
    const html=fs.readFileSync(file,'utf8');
    assert.equal(info.match,true);
    assert.match(html,lang==='zh'?/名單核對單/:/Contact list check/);
    assert.doesNotMatch(html+p.stdout,/PRIVATEABC|neverprintme|example\.com|other,|009876|line 1|alpha|<script|bad\(\)|https?:\/\/|<form\b|<img\b|[a-f0-9]{64}/i);
    fs.writeFileSync(file,'existing');
    assert.equal(run('receipt.js',src,dir,'first','auto',lang).status,1);
    assert.equal(fs.readFileSync(file,'utf8'),'existing');
  }
});
test('UTF-16 BOM and multiline CSV',t=>{
  const {src,dir}=example(t,Buffer.from('\ufeff'+records,'utf16le'));
  assert.equal(replay(src,dir,'first').kept,2);
});
test('Big5 must be selected on both runs',t=>{
  const input=Buffer.concat([Buffer.from('name,email,phone\n'), Buffer.from([0xa4,0xa4,0xa4,0xe5]), Buffer.from(',a@example.com,002\n')]);
  const {src,dir}=example(t,input,'first','big5');
  assert.equal(replay(src,dir,'first','big5').kept,1);
  assert.throws(()=>replay(src,dir,'first'));
});
test('an all-invalid input cannot generate an empty success receipt',t=>{
  const {src,dir}=example(t);
  fs.writeFileSync(src,'name,email,phone\nName,,003\n');
  const fresh=path.join(dir,'no-rows');
  const p=run('run.js',src,fresh);
  assert.equal(p.status,1);
  assert.match(p.stderr,/^no_valid/);
  assert.ok(!fs.existsSync(fresh));
  assert.throws(()=>replay(src,dir,'first'),/no_valid/);
  assert.equal(run('receipt.js',src,dir).status,1);
  assert.ok(!fs.existsSync(path.join(dir,'receipt.html')));
});
test('impossible totals, injected fields and conflicting settings fail',t=>{
  const {src,dir}=example(t);
  const r=replay(src,dir,'first');
  assert.throws(()=>report({...r,invalid:7},true));
  assert.throws(()=>report({...r,blanks:'<b>oops</b>'},false));
  assert.throws(()=>report({...r,policy:'constructor'},false));
  assert.throws(()=>replay(src,dir,'bogus'));
  assert.throws(()=>replay(src,dir,'first','bogus'));
});
