'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');
const assert = require('node:assert/strict');
const read = file => fs.readFileSync(path.join(__dirname,file),'utf8');
const html = read('index.html');
const src = html.split('<script>')[1].split('</script>')[0];
new vm.Script(src);
const model = src.slice(0,src.lastIndexOf('(()=>{', src.indexOf('const B=Boxday,S=Sheet')));
const {B,S} = vm.runInNewContext(model+'\n;({B:Boxday,S:Sheet})');
const limits = {orders:8,types:3}, day='2027-02-03';

test('share preview and print sample use fixed public URLs without transferring orders',()=>{
  const home='https://a88132100.github.io/RowReceipt/boxday/';
  assert.ok(html.includes('<link rel="canonical" href="'+home+'">'));
  assert.ok(html.includes('<meta property="og:image" content="'+home+'share.png">'));
  assert.match(html,/connect-src 'none'/);
  assert.match(html,/img-src data:/);
  assert.doesNotMatch(html,/<(?:script|img|iframe|audio|video)\s[^>]*\bsrc=\s*["']?https?:/i);
  const links=Array.from(html.matchAll(/<a [^>]*href="(https:[^"]+)"[^>]*>/g));
  const sample=links.filter(([,url])=>url.endsWith('/media/boxday/Boxday-A4.pdf'));
  assert.equal(sample.length,1);
  assert.equal(sample[0][1],'https://github.com/a88132100/RowReceipt/blob/main/media/boxday/Boxday-A4.pdf');
  for(const [tag] of links) {
    assert.match(tag,/rel="noreferrer noopener"/);
    assert.match(tag,/target="_blank"/);
  }
  const png=fs.readFileSync(path.join(__dirname,'share.png'));
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1200,630]);
  const doc=path.join(__dirname,'../../media/boxday/Boxday-A4.pdf');
  if(fs.existsSync(doc)) assert.equal(fs.readFileSync(doc).subarray(0,5).toString(),'%PDF-');
});

test('the 12-box example and per-flavour rounding',()=>{
  const s=B.state(B.example(day),limits);
  const r=B.series(s,day);
  assert.deepEqual([r.boxes,r.pieces,r.gross,r.paid,r.balance,r.left],[12,72,5100,2560,2540,26]);
  assert.deepEqual(Array.from(r.items,i=>i.base),[24,21,15,12]);
  assert.deepEqual(Array.from(r.items,i=>i.made),[12,16,6,12]);
  assert.deepEqual(Array.from(r.items,i=>i.left),[12,5,9,0]);
  assert.equal(B.series(s,'2027-02-04').pieces,14);
  s.prep[0].buffer=5;
  const more=B.series(s,day);
  assert.deepEqual([more.target,more.left,more.pieces],[78,32,72]);
  assert.deepEqual(Array.from(more.items,i=>i.extra),[2,2,1,1]);
  assert.deepEqual(Array.from(more.items,i=>i.left),[14,7,10,1]);
  assert.notEqual(more.target, Math.ceil(r.pieces * 1.05));
  const a=s.orders.find(o=>o.id==='A03');
  a.stage=2;
  assert.equal(B.total(a)-a.paid,820);
  assert.equal(B.series(s,day).balance,2540);
});
test('workbook example with three empty rows imports without totals or prices',()=>{
  const url='https://raw.githubusercontent.com/a88132100/RowReceipt/main/media/boxday/Boxday-Orders.xlsx';
  assert.equal(html.split('href="'+url+'"').length,2);
  assert.ok(read('README.md').includes(url));
  assert.ok(html.includes('B8:J16'));
  const data=S.parse(read('orders-example.csv')).slice(0,6).map(row=>row.fields);
  data.push(...Array.from({length:3},()=>Array(9).fill('')));
  const s=B.blank(day);
  const result=S.read(data.map(r=>r.join('\t')).join('\r\n')+'\r\n',s,limits);
  assert.equal(result.errors.length,0);
  assert.deepEqual([result.rows.length,result.quantity,result.amount,result.balance],[5,12,5100,2540]);
  assert.equal(result.rows[2].time,'13:30');
  assert.equal(B.total(result.rows[2])-result.rows[2].paid,820);
  s.orders=result.rows;
  assert.equal(B.series(s,day).pieces,72);
});
test('both CSV examples, re-import and duplicate prevention',()=>{
  const s=B.blank(day);
  const small=S.read(read('README.md').split('\x60\x60\x60csv')[1].split('\x60\x60\x60')[0].trim(),s,limits);
  assert.equal(small.errors.length,0);
  assert.deepEqual([small.quantity,small.balance,B.sum(small.rows,B.pieces)],[4,1400,24]);
  const csv=read('orders-example.csv');
  const v=S.read(csv,s,limits);
  assert.equal(v.errors.length,0);
  assert.equal(v.rows.length,6);
  s.orders=v.rows;
  const q=B.state(JSON.parse(JSON.stringify(s)),limits);
  const r=B.series(q,day);
  assert.deepEqual([r.pieces,r.boxes,r.left,r.balance],[72,12,72,2540]);
  const row=S.serialize(S.parse(csv).slice(0,2).map(o=>o.fields));
  assert.equal(S.read(row,q,limits).errors.length,1);
  assert.throws(()=>S.read(csv,q,limits));
});
test('check dates, prices and spreadsheet-safe exports',()=>{
  const s=B.state(B.example(day),limits);
  s.catalog[0].price=0;
  assert.equal(B.total(s.orders[0]),840);
  assert.throws(()=>B.date('2027/2/29'));
  assert.equal(B.date('２０２８／２／２９'),'2028-02-29');
  s.orders[0].note='=1+1';
  const rows=S.parse(S.exportList(B.series(s,day)));
  assert.equal(rows[1].fields.at(-1),"'=1+1");
  assert.match(html,/connect-src 'none'/);
  assert.doesNotMatch(html,/localStorage|sessionStorage|indexedDB|<script src=/);
});
