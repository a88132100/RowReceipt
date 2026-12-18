// Run with node --test verify.cjs. Only the pure functions in the adjacent example are loaded.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const html = fs.readFileSync(path.join(__dirname, 'index.html'),'utf8');
const core = html.slice(html.indexOf('const PRESETS='),html.indexOf('function pressed('));
const {quote, preview, cases} = vm.runInNewContext(core + '\n;({quote, preview, cases:CASES})',{});
const tuple = x => x && [x.paper,x.n,x.rate,x.total];
test('Two distinct 60-unit orders and an amount-changing control',()=>{
  const p=preview('g','3',false);
  assert.deepEqual(tuple(p.now),['g',3,18,60]);
  assert.deepEqual(tuple(p.ticket),['m',3,12,60]);
  assert.deepEqual(tuple(preview('g','3',true).ticket),['g',3,18,60]);
  assert.deepEqual(tuple(preview('g','4',false).ticket),['g',4,18,72]);
  assert.deepEqual(tuple(preview('m','4',false).ticket),['m',3,12,60]);
});
test('Every allowed paper/quantity pair matches an independent piecewise price rule',()=>{
  let stale=0;
  for (const paper of ['g','m']) {
    const rate=paper==='g'?18:12;
    const lastMin=paper==='g'?3:5;
    for(let n=1;n<=120;n++){
      const expected=[paper,n,rate,n<=lastMin?60:n*rate];
      assert.deepEqual(tuple(preview(paper,String(n),true).ticket),expected);
      const buggy=preview(paper,String(n),false).ticket;
      assert.equal(buggy.total,expected[3]);
      if(buggy.paper!==paper||buggy.n!==n)stale++;
    }
  }
  assert.equal(stale,7);
});
test('Invalid choices invalidate the old ticket, and valid choices restore it',()=>{
  for(const x of ['','0','000','  ','-1','3.0','2.5','1e1','9a','121','1000000','abc']){
    for(const p of ['g','m']){
      assert.equal(quote(p,x),null);
      assert.equal(preview(p,x,true).ticket,null);
      assert.equal(preview(p,x,false).ticket.total,60);
    }
  }
  assert.deepEqual(tuple(preview('g',' 004 ',true).ticket),['g',4,18,72]);
});
test('Fifteen downloadable reference rows match the fixed ticket',()=>{
  assert.equal(cases.length,15);
  assert.equal(new Set(cases.map(c=>JSON.stringify(c))).size,15);
  for(const [p,n,price] of cases) {
    const got=preview(p,n,true).ticket;
    assert.equal(got?.total??null,price);
    if(got!==null) {
      assert.equal(got.n,Number(n));
      assert.equal(got.paper,p);
    }
  }
});
