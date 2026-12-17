/* RowReceipt. One engine for browser files and repeatable CLI runs.
   No network, system command, spreadsheet formula evaluation or telemetry. */
const RowReceipt = (() => {
  'use strict';
  const labels = ['name','email','phone'];
  const aliases = [
    ['name','fullname','customer','姓名','全名','客戶','客戶名稱','聯絡人','名稱','客戶姓名','名字','收件人'],
    ['email','emailaddress','mail','電子郵件','電子信箱','電子郵箱','信箱','郵箱','電郵','電子郵件地址','電子郵件信箱'],
    ['phone','phoneNumber','mobile','mobilephone','tel','telephone','cell','cellphone','手機','聯絡電話','電話','手機號碼','電話號碼','行動電話','聯絡手機']
  ];
  const fault = (code, at) => { const e=new Error(code+(at?' #'+at:''));e.code=code;e.at=at;throw e; };
  const clean = s => String(s??'').replace(/^[\s\u200b\u200c\u200d\u2060\ufeff]+|[\s\u200b\u200c\u200d\u2060\ufeff]+$/gu,'');
  const canon = s => clean(s).normalize('NFKC').toLowerCase().replace(/[\s_.-]/g,'');
  const suggest = heads => aliases.map(names=>{
    const matches = heads.map((h,i)=> names.some(n=>canon(n)===canon(h))?i:-1).filter(i=>i>=0);
    return matches.length===1 ? matches[0] : -1;
  });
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
    if(headers.length<3)fault('few');
    if(headers.some(h=>!h)||new Set(headers.map(h=>h.toLowerCase())).size!==headers.length)fault('header');
    if(!all.length)fault('empty');
    return {headers,records:all,sep,blank};
  }
  const risk = v => /^(?:[=+@\-\t\r\n＝＋＠－])/u.test(clean(v)) && !/^\+[\d ().-]{3,30}$/.test(clean(v));
  // A literal apostrophe can coincide with the spreadsheet prefix. Extend
  // only colliding sequences so that unique column names and emails stay unique.
  function prefixCollisions(values){
    const keys=new Map(values.map((s,i)=>[s.toLowerCase(),i]));
    const extra=[];
    for(let s of keys.keys()){
      if(!risk(s))continue;
      while(keys.has(s="'"+s))extra.push(keys.get(s));
    }
    return new Set(extra);
  }
  function processTable(table,indices=suggest(table.headers),options={}){
    if(!Array.isArray(indices)||indices.length!==3||new Set(indices).size!==3||
       indices.some(i=>!Number.isInteger(i)||i<0||i>=table.headers.length))fault('mapping');
    const headers=table.headers.slice();
    indices.forEach((n,i)=>headers[n]=labels[i]);
    if(new Set(headers.map(h=>h.toLowerCase())).size!==headers.length)fault('collision');
    const [name,email,phone]=indices;
    const valid=[],invalid=[],dupes=[],decisions=[],groups=new Map(),conflicts=[];
    for(const item of table.records){
      const row=item.row.slice(), errors=[];
      if(row.length!==headers.length)errors.push('width');
      else {
        for(const i of indices)row[i]=clean(row[i]);
        indices.forEach((n,i)=>{if(!row[n])errors.push(labels[i])});
        if(row[email]&&!/^[^\s@\u0000-\u001f\u007f\u200b\ufeff]+@[^\s@\u0000-\u001f\u007f\u200b\ufeff]+$/u.test(row[email]))errors.push('format');
      }
      const r={row,line:item.line,errors};
      if(errors.length){invalid.push(r);continue;}
      const key=row[email].toLowerCase();
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push(r);
    }
    const fullness=r=>r.row.reduce((n,cell)=>n+(clean(cell)?1:0),0);
    for(const group of groups.values()){
      let keep=group[0];
      if(group.length>1){
        if(options.policy==='last')keep=group[group.length-1];
        if(options.policy==='fullest')keep=group.reduce((a,b)=>fullness(b)>fullness(a)?b:a);
        const selected=options.choices?.get(group[0].line);
        keep=group.find(r=>r.line===selected)||keep;
        const diff=headers.map((_,i)=>i).filter(i=>i!==email&&group.some(other=>other.row[i]!==keep.row[i]));
        if(diff.length)conflicts.push({anchor:group[0].line,lines:group.map(r=>r.line),fields:diff.map(i=>i+1),kept:keep.line});
        for(const r of group)if(r!==keep){
          r.kept=keep.line; r.diff=diff.filter(i=>r.row[i]!==keep.row[i]);r.anchor=group[0].line;dupes.push(r);
          decisions.push({line:r.line,kept:keep.line});
        }
      }
      valid.push(keep);
    }
    const order=(a,b)=>a.line-b.line;
    valid.sort(order);dupes.sort(order);decisions.sort(order);
    const extraIds=prefixCollisions(valid.map(r=>r.row[email])),extraHeads=prefixCollisions(headers);
    const riskLines=valid.filter((r,i)=>extraIds.has(i)||r.row.some(risk)).map(r=>r.line);
    const summary={
      input_rows:table.records.length,output_rows:valid.length,duplicates_removed:dupes.length,
      validation_errors:invalid.length,blank_lines_skipped:table.blank,
      duplicate_groups_with_differences:conflicts.length,
      validation_details:invalid.map(r=>({line:r.line,errors:r.errors})),
      duplicate_decisions:decisions,differences:conflicts,formula_like_lines:riskLines,
      protected_header_columns:headers.flatMap((v,i)=>risk(v)||extraHeads.has(i)?[i+1]:[]),
      prefix_collision_lines:[...extraIds].map(i=>valid[i].line),
      column_numbers:Object.fromEntries(labels.map((k,i)=>[k,indices[i]+1])),
      policy:options.policy||'first',manual_choices:options.choices?.size||0,
      rules:['Line references are one-based starting lines of CSV records. Blank physical lines outside records are skipped.',
       'Reject width mismatches, missing required values or invalid simple mailbox shape before counting duplicates.',
       'Compare trimmed emails case-insensitively, retaining the chosen spelling. No guessed data or cross-row merges.',
       'Dotted aliases and plus tags remain distinct. No mailbox existence or phone validation.',
       'Input rows = output rows + duplicates removed + validation errors.']
    };
    if(summary.input_rows!==valid.length+dupes.length+invalid.length)fault('invariant');
    return {headers,indices,valid,invalid,dupes,conflicts,summary,extraIds,extraHeads};
  }
  const csvField = (value,protect=false) => {
    let s=String(value??'');
    if(protect&&risk(s))s="'"+s;
    return '"'+s.replace(/"/g,'""')+'"';
  };
  const csv=(headers,rows,protect=false)=>[headers,...rows].map(row=>row.map(v=>csvField(v,protect)).join(',')).join('\r\n')+'\r\n';
  function output(r,protect=true){
    if(!r.valid.length)fault('no_valid');
    if(!protect||(!r.extraHeads.size&&!r.extraIds.size))return csv(r.headers,r.valid.map(x=>x.row),protect);
    const heads=r.headers.map((h,i)=>r.extraHeads.has(i)?"'"+h:h);
    return csv(heads,r.valid.map((x,i)=>{
      if(!r.extraIds.has(i))return x.row;
      const row=x.row.slice(),email=r.indices[1];row[email]="'"+row[email];return row;
    }),true);
  }
  function notes(r,protect=true){
    return JSON.stringify({...r.summary,formula_like_cells_prefixed:protect},null,2)+'\n';
  }
  function audit(r){
    const rows=r.dupes.map(x=>[x.line,'duplicate',x.kept,x.diff.map(n=>n+1).join('|')]);
    rows.push(...r.invalid.map(x=>[x.line,'invalid','',x.errors.join('|')]));
    return csv(['source_start_line','reason','kept_line','different_columns_or_errors'],rows.sort((a,b)=>a[0]-b[0]));
  }
  function sample(){
    const data=[],p=n=>String(n).padStart(4,'0');
    for(let i=0;i<4250;i++){
      const row=['Demo '+p(i+1),'demo'+p(i+1)+'@example.invalid','0200-'+p(i+1),['West','North','East','South'][i%4],i===7?'two\nlines':i===3?'A, "B"':''];
      if(i%17===0)data.push([row[0],row[1],'',row[3],'Incomplete']);
      data.push(row);
      if(i%8===0&&i<4000)data.push([row[0],' '+row[1].toUpperCase()+' ',i%40===0?'0201-'+p(i+1):row[2],row[3],row[4]]);
    }
    return csv(['name','email','phone','region','note'],data);
  }
  return {decode,read,processTable,output,notes,audit,csv,suggest,sample,risk};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=RowReceipt;
