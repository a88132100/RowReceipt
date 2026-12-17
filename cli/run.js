'use strict';
const fs=require('node:fs'), path=require('node:path'), crypto=require('node:crypto');
const rr=require('./engine');
function run([input,target,policy='first',enc='auto']){
  if(!input||!target||!['first','last','fullest'].includes(policy))
    throw Error('Usage: node run.js input.csv|--demo new-output-directory [first|last|fullest] [auto|big5|utf-8]');
  if(input!=='--demo'&&fs.statSync(input).size>12*1024*1024)throw Error('size');
  const source=input==='--demo'?Buffer.from(rr.sample()):fs.readFileSync(input);
  const table=rr.read(rr.decode(source,enc));
  const r=rr.processTable(table,rr.suggest(table.headers),{policy});
  const csv=rr.output(r);
  const parsed=rr.read(csv),ids=new Set(), key=r.indices[1];
  if(parsed.records.length!==r.valid.length)throw Error('row_count');
  for(const {row} of parsed.records) {
    if(r.indices.some(n=>!row[n].trim())||ids.has(row[key].trim().toLowerCase()))throw Error('check_output');
    ids.add(row[key].trim().toLowerCase());
  }
  const digest=b=>crypto.createHash('sha256').update(b).digest('hex');
  const notes={...JSON.parse(rr.notes(r)),source_sha256:digest(source),output_sha256:digest(csv)};
  const files={'output.csv':csv,'notes.json':JSON.stringify(notes,null,2)+'\n','review.csv':rr.audit(r)};
  if(input==='--demo')files['synthetic.csv']=source;
  fs.mkdirSync(target,{recursive:false});
  for(const [file,contents] of Object.entries(files))fs.writeFileSync(path.join(target,file),contents,{flag:'wx',mode:0o600});
  console.log(JSON.stringify({input:notes.input_rows,kept:ids.size,duplicates:notes.duplicates_removed,errors:notes.validation_errors,differences:notes.duplicate_groups_with_differences,output_sha256:notes.output_sha256}));
}
try {run(process.argv.slice(2));}catch(e){console.error(e.code||e.message);process.exitCode=1;}
