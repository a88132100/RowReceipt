const t=require('node:test'), a=require('node:assert/strict');
const {table,check,examples,receipt,key,decode}=require('./engine');
const fixture=()=>examples().map(s=>table(s));
t('A duplicate changes row count, not number of opt-out addresses',()=>{
  const r=check(...fixture());
  a.deepEqual(r.counts,[3,1,4]);a.equal(r.hits.length,2);
  a.deepEqual(r.hits.map(g=>[g.a,g.b]),[[[2,5],[3]],[[7],[2]]]);
  a.deepEqual(r.review.map(g=>g.a),[[6]]);
  a.equal(r.open.length,4);
});
t('simple mailboxes, case, whitespace and bracketed or non-standard addresses',()=>{
  for (const e of ["",null,"a","a@b","x@-a.org","x@b-.org","x@a..b","@a.b","a.b@","@","x..d@e.c",".x@y.z","a b@c.d","名@mail.test","x <x@y.z>","a@a@a.io","a".repeat(65)+"@a.b"])
    a.equal(key(e),null,String(e));
  a.equal(key("\u200b  a+B@Mail.Example.Org   "),"a+b@mail.example.org");
  a.notEqual(key('a.b@x.test'), key('ab@x.test')); a.notEqual(key('a+b@x.test'),key("a@x.test"));
});
t('one column, custom headers and ambiguous mappings',()=>{
  let [A,B]=fixture();a.equal(B.email,0);a.equal(table("電子信箱\nx@y.z").email,0);
  B=table('Email Address;email\nx@example.com;kai@example.org');a.equal(B.email,-1);
  a.throws(()=>check(A,B),/mapping/);B.email=1;a.equal(check(A,B).counts[0],1);
  a.equal(table("Name\tMailbox\nx\tb@c.d").email,-1);
  a.throws(()=>table("first@example.com\nx@y.z"),/noheader/);
  a.throws(()=>table("email,Email\nx@x.y,bar"),/header/);
});
t('a broken removal record holds every unmatched row for review',()=>{
  const [A,B]=fixture(); B.records.push({row:['x@x.y','extra'],line:6});
  const r=check(A,B);a.deepEqual(r.counts,[3,5,0]);a.equal(r.badB,1);
  a.equal(r.review.at(-1).b[0],6);a.equal(r.open.length,0);
  a.match(receipt(r),/optout,6,,review_width/);
  a.equal(receipt(r).includes("no_match"),false);
});
t('physical source line numbers include quoted newlines and blank lines',()=>{
  const A=table('\r\nName,Email\r\n"two\r\nlines",a@b.c\r\n\r\nmore,b@c.d\r\n');
  const B=table('email\nb@c.d\na@b.c');
  const r=check(A,B);a.deepEqual(r.hits.map(g=>g.a),[[3],[6]]);
  a.equal(A.blank,2);
});
t('never export imported strings, formulas, filenames or addresses',()=>{
  let A=table('email,secret\n=unsafe@x.org,007\n=UNSAFE@x.org,00001\n-X@x.org,1\nz@x.org,3456');
  let B=table('email\n=unsafe@x.org\n=unsafe@x.org\nappend@x.org');
  let csv=receipt(check(A,B));a.ok(!/[=+\-@\u0009]|unsafe|secret|00001/.test(csv));
  a.equal(csv.trim().split('\r\n').length,7);
  a.match(csv,/candidate,2,G1,exclude/);a.match(csv,/optout,3,G1,matched_optout/);
  a.equal(csv.includes("optout,4"),false);
});
t('unparseable inputs fail before comparing any rows',()=>{
  for(const data of ['email','email\n"foo','email\n"a"b','email\n\x00foo','   '])a.throws(()=>table(data));
  a.throws(()=>decode(new Uint8Array([0x50,0x4b,3,4])),/binary/);
  a.throws(()=>decode(new Uint8Array([0xc3,0x28])),/encoding/);
  a.throws(()=>decode(new Uint8Array(12*1024*1024+1)),/size/);
  a.equal(decode(new Uint8Array([255,254,65,0])),"A");
});
t('every candidate is classified once even with repeated and invalid rows',()=>{
  for(let n=1;n<45;n++){
    const values=Array.from({length:n},(_,k)=>k%11?'p'+(k%16)+'@x.org':'invalid');
    const A=table("email\n"+values.join("\n")),B=table("email\n"+values.slice(0,n%8+1).reverse().join("\n"));
    const r=check(A,B),groups=[...r.hits,...r.review,...r.open];
    a.deepEqual(groups.flatMap(g=>g.a).sort((x,y)=>x-y),values.map((_,i)=>i+2));
    a.equal(r.counts.reduce((x,y)=>x+y),n);
    a.equal(r.counts[1],n-r.counts[0]);
  }
});
t('two 50000-row exports of one address do not create a cross-product',()=>{
  const x=table("email\n"+"x@a.test\n".repeat(50000)); const r=check(x,x);
  a.equal(r.hits.length,1);a.equal(r.counts[0],50000);a.equal(receipt(r).trim().split('\n').length,100001);
  a.throws(()=>table("email\n"+"x@a.test\n".repeat(50001)),/count/);
});
