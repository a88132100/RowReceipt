/* Local CSV reader shared with RowReceipt, with single-column support. */
const LocalCSV = (() => {
  'use strict';
  const fault = (code, at) => { const e=new Error(code+(at?' #'+at:''));e.code=code;e.at=at;throw e; };
  const clean = s => String(s??'').replace(/^[\s\u200b\u200c\u200d\u2060\ufeff]+|[\s\u200b\u200c\u200d\u2060\ufeff]+$/gu,'');
  function decode(buffer, enc='auto') {
    const b = new Uint8Array(buffer);
    if(b.length>12*1024*1024) fault('size');
    if(b[0]===0x50&&b[1]===0x4b&&b[2]===3&&b[3]===4)fault('binary');
    if(enc==='auto') enc=b[0]===0xff&&b[1]===0xfe?'utf-16le':b[0]===0xfe&&b[1]===0xff?'utf-16be':'utf-8';
    try { return new TextDecoder(enc,{fatal:true}).decode(b); } catch {fault('encoding');}
  }
  function delimiter(s){
    let q=false;
    const score=new Map([[',',0],['\t',0],[';',0]]);
    for(let i=0;i<s.length;i++){
      const c=s[i];
      if(c==='"')q=!q;
      if(!q&&/[\r\n]/.test(c)) break;
      if(!q&&score.has(c))score.set(c,score.get(c)+1);
    }
    return Array.from(score).sort((a,b)=>b[1]-a[1])[0][0];
  }
  function read(s,sep='auto'){
    if(s.includes('\0'))fault('binary');
    s=s.replace(/^\ufeff/,'');
    if(!s.trim())fault('empty');
    if(sep==='auto')sep=delimiter(s.replace(/^(?:[ \t]*(?:\r\n|\n|\r))+/,''));
    const all=[];let row=[],v='',q=false,closed=false,start=1,line=1,quoted=false,blank=0,fields=0;
    const push=()=>{
      if(row.length>=200 || ++fields>1200000)fault('wide',line);
      row.push(v);v='';closed=false;
    };
    const finish=()=>{
      push();
      if(row.length===1&&!quoted&&!clean(row[0]))blank++;
      else all.push({row,line:start});
      row=[];quoted=false;
      if(all.length>50001)fault('count');
    };
    for(let i=0;i<s.length;i++){
      const c=s[i];
      if(q){
        if(c==='"'){
          if(s[i+1]==='"'){v+='"';i++;}
          else {q=false;closed=true;}
        } else {
          if(c==='\n'||c==='\r'&&s[i+1]!=='\n')line++;
          v+=c;
        }
      } else if(c===sep)push();
      else if(c==='\n'||c==='\r'){
        if(c==='\r'&&s[i+1]==='\n')i++;
        finish();start=++line;
      } else if(closed){
        if(c!==' '&&c!=='\t')fault('quote',line);
      } else if(c==='"'){
        if(clean(v))fault('quote',line);
        q=quoted=true;v='';
      } else v+=c;
    }
    if(q)fault('quote',start);
    if(row.length||v.length||closed)finish();
    if(!all.length)fault('empty');
    const headers=all.shift().row.map(clean);
    if(headers.some(h=>!h)||new Set(headers.map(h=>h.toLowerCase())).size!==headers.length)fault('header');
    if(!all.length)fault('empty');
    return {headers,records:all,sep,blank};
  }
  return {read,decode,clean};
})();

const StopCheck = (() => {
  "use strict";
  const trim = LocalCSV.clean;
  const aliases = new Set(["email","emailaddress","address","mail","電子郵件","电子邮件","郵箱","邮箱","電子信箱","信箱","電子郵件地址","邮件地址","email地址","電郵","电邮"]);
  function key(value) {
    const address = trim(value);
    if(address.length>254 || address.indexOf("@")<1 || address.indexOf("@")!==address.lastIndexOf("@")) return null;
    const [name,domain] = address.split("@");
    if(!name || name.length>64 || /(^\.|\.\.|\.$)/.test(name) ||
       !/^[a-z0-9.!#$%&'*+/=?^_\x60{|}~-]+$/i.test(name)) return null;
    const labels=domain.split(".");
    if(labels.length<2 || !labels.every(label=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label))) return null;
    return address.toLowerCase();
  }
  function table(text) {
    const {headers,records,blank}=LocalCSV.read(text);
    if(headers.some(h=>h.includes("@"))) throw Object.assign(new Error('noheader'),{code:'noheader'});
    const possible=headers.flatMap((h,i)=>aliases.has(h.toLowerCase().replace(/[\s_\-.]/g,''))?[i]:[]);
    return {headers,records,blank,email:possible.length===1?possible[0]:-1};
  }
  function index(source) {
    const {records,headers,email}=source;
    if(!Number.isInteger(email) || email<0 || email>=headers.length) throw Object.assign(new Error("mapping"),{code:"mapping"});
    const seen=new Map(),bad=[];
    for(const {row,line} of records) {
      const label=trim(row[email]);
      const addr=key(label);
      const err=row.length!==headers.length?"width":!addr?"format":"";
      if(err) { bad.push({line,err});continue; }
      if(!seen.has(addr)) seen.set(addr,{label,lines:[]});
      seen.get(addr).lines.push(line);
    }
    return {seen,bad};
  }
  function check(a,b) {
    const A=index(a), B=index(b);
    const hits=[],open=[],review=A.bad.map(({line,err})=>({a:[line],b:[],reason:err,label:""}));
    let total=0,id=0;
    for(const [addr, {label,lines}] of A.seen){
      const found=B.seen.get(addr);
      const group={label,a:lines,b:found?.lines||[],reason:'',group:"G"+(++id)};
      if(found){
        group.reason='hit';hits.push(group);total+=lines.length;
      } else if(B.bad.length){
        group.reason='incomplete';review.push(group);
      } else {
        group.reason='unknown';open.push(group);
      }
    }
    for(const {line,err} of B.bad) review.push({a:[],b:[line],reason:err,label:""});
    const countOpen=open.reduce((x,g)=>x+g.a.length,0);
    return {hits,review,open,badB:B.bad.length,badA:A.bad.length,
      counts:[total,a.records.length-total-countOpen,countOpen],
      lines:[a.records.length,b.records.length],distinct:A.seen.size,blocked:B.seen.size};
  }
  function receipt(result) {
    // Fixed labels, row numbers and anonymous group references only. No imported text.
    const rows=['source,line,local_group,decision'];
    for(const g of [...result.hits,...result.review,...result.open]){
      const id=g.group||"";
      const action={hit:"exclude",width:"review_width",format:"review_format",
                    incomplete:"review_incomplete_list",unknown:"no_match_check_permission"}[g.reason];
      for(const n of g.a) rows.push(["candidate",n,id,action].join(","));
      for(const n of g.b) rows.push(["optout",n,id,g.reason==="hit"?"matched_optout":action].join(","));
    }
    return rows.join("\r\n")+"\r\n";
  }
  function examples(){
    const proposed = [
      'email,source','mina@example.org,shop','juno@example.org,studio',
      'alex+work@example.org,workshop','MINA@example.org,studio','no-address,web',
      'kai@example.org,shop','sol@example.org,web','lin@example.org,market'
    ];
    const past=['email','kai@example.org','mina@example.org','alex@example.org','rui@example.org'];
    return [proposed,past].map(arr=>arr.join('\r\n')+'\r\n');
  }
  return {table,check,key,receipt,examples,decode:LocalCSV.decode};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=StopCheck;
