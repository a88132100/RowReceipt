const t=require('node:test'), assert=require('node:assert/strict'), rr=require('./engine');
function run(s,opt) {let input=rr.read(s); return rr.processTable(input,rr.suggest(input.headers),opt);}
const hd='name,email,phone\n';
t('5000-row mock exactly reconciles and is idempotent',()=>{
 const r=run(rr.sample());
 assert.deepEqual([r.valid,r.dupes,r.invalid,r.conflicts].map(a=>a.length),[4250,500,250,100]);
 const b=run(rr.output(r));
 assert.equal(new Set(b.valid.map(x=>x.row[1].toLowerCase())).size,4250);
 assert.equal(rr.output(b),rr.output(r));
 assert.equal(b.invalid.length+b.dupes.length,0);
 assert.equal(rr.read(rr.audit(r)).records.length,750);
 assert.doesNotMatch(rr.notes(r),/Demo |@|0200-/);
});
t('first valid wins regardless of prior errors, spaces or case',()=>{
 const r=run(hd+'bad,a@a.test, \n A , A@A.test ,0099\nB,a@a.TEST,099');
 assert.deepEqual(r.valid[0].row,['A','A@A.test','0099']);
 assert.equal(r.invalid.length,1);assert.equal(r.dupes.length,1);
 assert.deepEqual(r.summary.duplicate_decisions,[{line:4,kept:3}]);
});
t('preserve non-required cells, leading zeroes and aliases',()=>{
 const r=run('手機;姓名;信箱;備註\r\n091;林;ab+c@example.test;"A, ""quoted""\nB"\r\n092;周;ab@example.test; 0 \n093;曾;a.b@example.test;hi');
 assert.equal(r.valid.length,3);assert.equal(r.valid[0].row[3],'A, "quoted"\nB');
 assert.equal(r.valid[1].row[3],' 0 ');assert.equal(run(rr.output(r)).valid[0].row[0],'091');
});
t('UTF-16 LE BOM, tab separator, leading blank, mixed newlines',()=>{
 const src=rr.decode(Buffer.from('\uFEFF\r\nName\tE-mail\tPhone\r小華\ta@b\t011\r\n\n','utf16le'));
 const r=run(src);assert.equal(r.valid[0].line,3);assert.equal(r.summary.blank_lines_skipped,2);
 assert.equal(r.valid[0].row[0],'小華');
});
t('physical source lines survive quoted newlines and blank lines',()=>{
 const r=run(hd+'"Big\nLee",a@a,01\r\n\n,,\rx,a@a,02\r');
 assert.equal(r.dupes[0].line,6); assert.equal(r.dupes[0].kept,2);
 assert.equal(r.invalid[0].line,5);assert.equal(r.invalid[0].errors.length,3);
});
t('optional information, policy and manual choice keep whole rows',()=>{
 const s='name,email,phone,group\nA,a@a,01,\nB,a@a,02,G\nC,a@a,03,';
 for(const [opt,name] of [[{},'A'],[{policy:'fullest'},'B'],[{policy:'last'},'C'],[{policy:'last',choices:new Map([[2,2]])},'A']]){
  const r=run(s,opt);assert.equal(r.valid[0].row[0],name);
  assert.equal(r.valid[0].row[3],name==='B'?'G':'');assert.equal(r.conflicts.length,1);
 }
});
t('quoted malformed fields and binary files are rejected',()=>{
 for(const s of [hd+'a,b,"123',hd+'"a"b,x,0',hd+'a"b,c,1',hd+'a,\0,3']) assert.throws(()=>run(s));
 assert.throws(()=>rr.decode(Buffer.from([255,255])),/encoding/);
 assert.throws(()=>rr.decode(Buffer.from([80,75,3,4])),/binary/);
});
t('spaces-only rows, shape, invisible whitespace, missing values',()=>{
 const r=run(hd+'x,nobody,1\nx,@b,2\nx,a@@a,2\nx,a @a,3\nX,y@a\n\u200B,y@a,04\n\u3000,f@b,12\nx,a@a,1,4\nA,a@a,01');
 assert.equal(r.invalid.length,8);assert.equal(r.valid.length,1);
});
t('ambiguous mappings and duplicate column names fail explicitly',()=>{
 assert.throws(()=>run('Name,email,phone,EMAIL\nA,x@a,0,x'),/header/);
 assert.throws(()=>run('Name,email,phone,mobile\nA,x@a,0,0'),/mapping/);
 const table=rr.read('name,email,phone,alt\nA,x@a,01,B');
 assert.throws(()=>rr.processTable(table,[3,1,2]),/collision/);
 assert.throws(()=>rr.processTable(table,[1,1,2]),/mapping/);
});
t('protect formula-like cells without rewriting international numbers',()=>{
 const r=run('name,email,phone,extra\n=A,a@a,+886 921-123-456,"  @cmd"\nB,b@b,091,+2+2');
 const out=rr.read(rr.output(r));
 assert.equal(out.records[0].row[2],'+886 921-123-456');assert.equal(out.records[0].row[0],"'=A");
 assert.equal(out.records[1].row[3],"'+2+2");assert.equal(r.summary.formula_like_lines.length,2);
});
t('zero valid records cannot be delivered',()=>{
 const r=run(hd+',,');assert.throws(()=>rr.output(r),/no_valid/);
});
t('export prefixes never merge real email addresses or headers',()=>{
 const r=run("name,email,phone,+notes,'+notes\nA,+x@z,091,x,x\nB,'+X@z,092,x,x\nC,''+x@z,093,x,x\nD,'+y@z,094,x,x");
 const cleaned=run(rr.output(r));
 assert.equal(cleaned.valid.length,4);assert.equal(cleaned.dupes.length,0);
 assert.deepEqual(r.summary.prefix_collision_lines,[3,4]);
 assert.equal(cleaned.valid[3].row[1],"'+y@z");assert.equal(rr.output(cleaned),rr.output(r));
});
t('only the exact differing fields are attributed to each duplicate',()=>{
 const r=run(hd+'A,a@b,01\nA,A@b,01\nB,a@B,01\nA,a@b,02\n');
 assert.deepEqual(r.dupes.map(x=>x.diff),[[],[0],[2]]);
 assert.deepEqual(rr.read(rr.audit(r)).records.map(x=>x.row[3]),['','1','3']);
});
t('traditional Chinese in Big5, including auto mapping',()=>{
 const b=Buffer.from('a96da6572cab48bd632cb971b8dc0ab0ea2c6140622c3039','hex');
 const s=rr.decode(b,'big5');assert.equal(s,'姓名,信箱,電話\n國,a@b,09');
 assert.equal(run(s).valid[0].row[2],'09');
});
t('50,000 rows fit, reject row 50,001',()=>{
 const full=hd+Array.from({length:50000},(_,i)=>'n'+i+',x'+i+'@z,02\n').join('');
 assert.equal(run(full).valid.length,50000);assert.throws(()=>run(full+'K,n@h,01'),/count/);
});
t('200 random tables round trip through escaped CSV',()=>{
 let seed=873;
 const rand=()=> (seed=(seed*48271)%2147483647);
 for(let i=0;i<200;i++){
  const cells=['a','你',' ','\r','\r\n',' ','\t','\n',',',';','"','+','-','0','👍'];
  const rows=Array.from({length:6},()=>Array.from({length:5},()=>Array.from({length:rand()%25},()=>cells[rand()%cells.length]).join('')));
  const csv=rr.csv(['a','b','c','d','e'],rows);
  assert.deepEqual(rr.read(csv).records.map(x=>x.row),rows);
 }
});

// Exercise both dense and sparse prefixes. The independent oracle uses the
// first missing depth. A prefix cannot propagate past an unoccupied key.
t('2,046 sparse apostrophe chains re-import safely in both row orders',()=>{
 const required=['name','email','phone'];
 let cases=0,contacts=0;
 for(let mask=1;mask<1024;mask++){
  const included=d=>(mask&(1<<d))!==0;
  const ids=Array.from({length:10},(_,d)=>d).filter(included);
  let hole=0;
  while(included(hole))hole++;
  for(const order of [ids,ids.slice().reverse()]){
   const header=d=>"'".repeat(d)+(d%2?'＋META':'＋meta');
   const address=d=>"'".repeat(d)+(d%2?'+Desk@EXAMPLE.invalid':'+desk@example.invalid');
   const protectedValue=(d,value)=>(d<hole?"'":'')+value;
   const heads=[...required,...order.map(header)];
   const rows=order.map(d=>['Item '+d,address(d),'00'+d,...order.map(k=>'列 '+k+', "'+d+'"\nend')]);
   const csv=rr.csv(heads,rows);
   const parsed=run(csv), spreadsheet=rr.output(parsed);
   const back=run(spreadsheet);
   assert.equal(rr.output(parsed,false),csv);
   assert.equal(back.valid.length,rows.length);
   assert.equal(back.invalid.length+back.dupes.length,0);
   assert.equal(new Set(back.valid.map(v=>v.row[1].toLowerCase())).size,rows.length);
   assert.deepEqual(back.headers,[...required,...order.map(d=>protectedValue(d,header(d)))]);
   assert.deepEqual(back.valid.map(v=>v.row),rows.map((row,i)=>{
    const copy=row.slice();
    copy[1]=protectedValue(order[i],copy[1]);
    return copy;
   }));
   assert.equal(rr.output(back),spreadsheet);
   cases++;contacts+=rows.length;
  }
 }
 assert.deepEqual([cases,contacts],[2046,10240]);
});
