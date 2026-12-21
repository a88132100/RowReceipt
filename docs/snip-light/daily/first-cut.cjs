// RowReceipt & OpenAI Codex. Reads only the published paper grid list.
// Node.js 22. From a saved copy of the daily directory, run node first-cut.cjs
// No evaluator or browser is needed. Output contains no daily solutions.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, 'paper.js'), 'utf8').replace(/\r/g,'');
const start = 'const BANK=\u0060';
assert.equal(source.split(start).length, 2);
const rows = source.split(start)[1].split('\u0060')[0].split('\n');
assert.equal(rows.length, 3654);

// Independently construct orbits of cells under each of seven folds.
function orbit(code, cell) {
  const x=cell%6, y=Math.floor(cell/6);
  const a=5-x, b=5-y;
  const points={
    H:[[a,y]], V:[[x,b]], O:[[a,b]], X:[[a,y],[x,b],[a,b]],
    Q:[[b,x],[a,b],[y,a]], D:[[y,x]], A:[[b,a]]
  };
  const ids = [cell,...points[code].map(([i,j])=>6*j+i)];
  return new Set(ids).size===ids.length ? ids.sort((u,v)=>u-v) : [];
}
function moves(cells,code) {
  return cells.map(c=>orbit(code,c)).filter((g,j)=>g[0]===cells[j] && g.every(v=>cells.includes(v)));
}
const cut=(cells,g)=>cells.filter(v=>!g.includes(v));
function count(cells,order) {
  if(!order.length) return cells.length ? 0 : 1;
  return moves(cells,order[0]).reduce((sum,g)=>sum+count(cut(cells,g),order.slice(1)),0);
}
function choices(cells,order) {
  return moves(cells,order[0]).map(g=>{
    const left=cut(cells,g), future=[...order.slice(1)].map(k=>moves(left,k));
    const covered=new Set(future.flat(2));
    return {
      legal:true,
      next:future[0].length>0,
      all:future.every(gs=>gs.length>0),
      partner:left.every(v=>covered.has(v)),
      both:future.every(gs=>gs.length>0)&&left.every(v=>covered.has(v)),
      wins:count(left,order.slice(1))
    };
  });
}
const totals = {};
for (const line of rows) {
  assert(/^[HVOXQDA]{4,6} [0-9a-z]+$/.test(line));
  const [order,mask]=line.split(' ');
  const cells=[...mask].map(s=>parseInt(s,36));
  assert.equal(cells.length,new Set(cells).size);
  const turns=choices(cells, order);
  assert.equal(turns.reduce((n,a)=>n+a.wins,0),1);
  for(const kind of ['legal','next','all','partner','both']){
    const pass=turns.filter(t=>t[kind]);
    assert(pass.some(t=>t.wins===1));
    const rec=totals[kind]??={unique:0,candidates:0,meanChance:0,counts:{}};
    rec.candidates+=pass.length;
    rec.unique+=Number(pass.length===1);
    rec.meanChance+=1/pass.length/rows.length;
    rec.counts[pass.length]=(rec.counts[pass.length]||0)+1;
  }
}
for (const rec of Object.values(totals)) rec.meanChance=+rec.meanChance.toFixed(6);
console.log(JSON.stringify({puzzles:rows.length,totals},null,2));
