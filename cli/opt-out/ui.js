(() => {
  'use strict';
  const langs=['tw','cn','en'], htmlLangs=['zh-Hant','zh-Hans','en'];
  const $=key=>document.getElementById(key);
  const opts={max:12*1024*1024};
  const samples=StopCheck.examples();
  const symbols=['A','B'];
  const ROWS=6;
  let lang=0, demo=false, sources=[], report=null, tab=0, page=0, reveal=false, turn=0;
  const local=n=>n.toLocaleString(htmlLangs[lang]);
  const t=(k,...v)=>labels[k][lang].replace(/\{(\d+)\}/g,(_,i)=>v[Number(i)]??"");
  function node(type,cl,text){
    const el=document.createElement(type);
    if(cl)el.className=cl;
    if(text!=null)el.textContent=text;
    return el;
  }
  function icon(id){
    const root='http://www.w3.org/2000/svg';
    const el=document.createElementNS(root,'svg');
    el.setAttribute('aria-hidden','true');el.setAttribute('class','ico');
    const use=document.createElementNS(root,'use');
    use.setAttribute('href','#'+id);el.append(use);
    return el;
  }
  function btn(text,cl,fn,pic){
    const b=node('button',cl); b.type='button';
    if(pic)b.append(icon(pic));
    b.append(document.createTextNode(text));
    b.onclick=fn;return b;
  }
  function save(text,name){
    const u=URL.createObjectURL(new Blob(['\ufeff'+text],{type:'text/csv;charset=utf-8;'}));
    const a=node('a');a.href=u;a.download=name;document.body.append(a);
    a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000);
  }
  const clearOne=()=>({file:null,encoding:'auto',table:null,error:null,loading:false,id:0});
  function reset(example){
    turn++;demo=example;reveal=false;tab=page=0;
    sources=example?samples.map(s=>({...clearOne(),table:StopCheck.table(s)})):[clearOne(),clearOne()];
    for(const letter of symbols)$('pick'+letter).value='';
    compute();draw();
  }
  function parseLang(){
    const match=langs.indexOf(location.hash.slice(1));
    lang=match>=0?match:/^zh(-CN|-Hans|-SG)/i.test(navigator.language)?1:/^zh/i.test(navigator.language)?0:2;
  }
  function compute(){
    report=null;tab=page=0;reveal=false;
    if(sources.every(x=>x.table&&x.table.email>=0)){
      report=StopCheck.check(sources[0].table,sources[1].table);
      if(report.badB||!report.hits.length)tab=report.review.length?1:2;
    }
  }
  async function load(i,file,encoding='auto'){
    if(!file)return;
    if(demo)reset(false);
    const slot=sources[i],serial=++slot.id,epoch=turn;
    Object.assign(slot,{file,encoding,table:null,error:null,loading:true});
    compute();draw();
    try{
      if(file.size>opts.max)throw {code:'size'};
      const buf=await file.arrayBuffer();
      if(serial!==slot.id || epoch!==turn)return;
      slot.table=StopCheck.table(StopCheck.decode(buf,encoding));
    } catch(e){ if(serial===slot.id && epoch===turn)slot.error={code:e.code,at:e.at}; }
    finally{ if(serial===slot.id && epoch===turn){slot.loading=false;compute();draw();} }
  }
  function renderInput(s,i){
    const letter=symbols[i],pick=$('pick'+letter);
    const box=node('article','input'+(s.error?' invalid':''));
    const head=node('div','filehead'); head.append(node('b','tag tag'+letter,letter),node('h3','',t('files'+letter)));
    if(s.table)head.append(node('span','size',t('count',local(s.table.records.length))));
    box.append(head);
    const open=()=>pick.click();
    if(demo||s.file){
      const f=node('div','fileline');const n=demo?['mailing.csv','opt-outs.csv'][i]:s.file.name;
      f.append(icon('file'),node('bdi','filename',n));
      const act=demo?btn('','mini',()=>save(samples[i],n),'down'):btn('','mini',open,'reset');
      act.setAttribute('aria-label',demo?t('download',letter):t('replace')+' '+letter);act.title=act.getAttribute('aria-label');
      f.append(act);box.append(f);
    }
    if(!demo){
      if(!s.file){
        const area=btn(t('upload'),'drop',open,'up');
        area.append(node('span','',t('drag')));area.setAttribute('aria-label',t('files'+letter)+' '+t('upload'));box.append(area);
      }
      box.ondragover=e=>{e.preventDefault();box.classList.add('over')};
      box.ondragleave=()=>box.classList.remove('over');
      box.ondrop=e=>{
        e.preventDefault();box.classList.remove('over');
        const files=e.dataTransfer.files;
        if(files.length===1)load(i,files[0]);
        else { sources[i]={...clearOne(),error:{code:'file'}};turn++; for(const s of sources) if(s.loading){s.loading=false;s.error={code:'file'}}compute();draw(); }
      };
      if(s.file&&!s.loading){
        const row=node('div','fields');
        if(s.table){
          const col=node('label','',t('fe')), select=node('select');
          select.append(new Option(t("choose"),'-1'));
          s.table.headers.forEach((h,idx)=>select.append(new Option((idx+1)+' · '+h,idx)));
          select.value=String(s.table.email);
          select.onchange=()=>{ s.table.email=Number(select.value);compute();showReport();};
          col.append(select);row.append(col);
        }
        const enc=node('label','',t('charset')), choice=node('select');
        for(const [key,value] of [['auto',t('auto')],['big5','Big5']])choice.append(new Option(value,key));
        choice.value=s.encoding;choice.onchange=()=>load(i,s.file,choice.value);enc.append(choice);row.append(enc);
        box.append(row);
      }
      if(s.table?.blank)box.append(node('p','info',t('blank',s.table.blank)));
      if(s.loading)box.append(node('p','info',t('loading')));
      if(s.error){
        const bad=node('p','error',(failures[s.error.code]||failures.file)[lang]+(s.error.at?' '+t('line',s.error.at):''));
        bad.setAttribute('role','alert');box.append(bad);
      }
    }
    return box;
  }
  function draw(){
    document.documentElement.lang=htmlLangs[lang];document.title=t('name')+' · RowReceipt';
    $('more-tools').href='https://a88132100.github.io/RowReceipt/tools/#'+langs[lang]+'/csv';
    document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t(e.dataset.t));
    document.querySelectorAll('[data-lang]').forEach(e=>e.setAttribute('aria-pressed',String(e.dataset.lang===langs[lang])));
    $('mode').replaceChildren(icon(demo?'up':'reset'),document.createTextNode(t(demo?'mine':'demo')));
    $('modeNote').textContent=t(demo?'demoNote':'localNote');
    $('clear').hidden=demo||!sources.some(s=>s.file||s.error);
    $('pair').replaceChildren(...sources.map(renderInput));
    $('explain').replaceChildren(...[1,2,3].map(i=>node('p','',t('expl'+i))));
    $('explain2').replaceChildren(...[4,5].map(i=>node('p','',t('expl'+i))));
    showReport();
  }
  function showReport(){
    $('summary').replaceChildren();$('details').hidden=!report;$('idle').hidden=Boolean(report);
    $('volume').textContent=report?t('volume',local(report.lines[0])):'';
    $('live').replaceChildren();
    if(!report){
      $('idle').replaceChildren(icon('file'),node('h3','',t('waiting')),
         node('p','',t(sources.every(x=>x.table)?'mapnote':'hintA')),node('p','',t('hintB')),node('p','',t('caps')));
      for(const name of ['rows','pager','detailTitle','reason'])$(name).replaceChildren();
      return;
    }
    if(report.badB)$('live').append(node('p','warn',t('badB',local(report.badB))));
    const actions=['hit','review','unknown'];
    report.counts.forEach((count,i)=>{
      const b=node('button','stat s'+i);b.type="button";b.setAttribute('aria-pressed',String(tab===i));
      const top=node('span','statname',t(actions[i])); const number=node('strong','',local(count));
      b.append(top,number);
      if(i===1&&report.badB)b.append(node('span','plus','+ B '+local(report.badB)));
      b.onclick=()=>{tab=i;page=0;showReport();$('summary').children[i].focus({preventScroll:true})};
      $('summary').append(b);
    });
    showPage();
  }
  function lines(arr,type){
    const c=node('td','nums '+type);
    for(const n of arr.slice(0,4))c.append(node('span','chip',String(n)));
    if(arr.length>4)c.append(node('span','more','+'+local(arr.length-4)));
    if(!arr.length)c.append('—');
    return c;
  }
  function showPage(){
    const groups=[report.hits,report.review,report.open][tab];
    const title=tab===0?t('headerTitle',local(groups.length),local(report.counts[0])):t(tab===1?'reviewTitle':'restTitle');
    $('detailTitle').textContent=title;$('reason').textContent=t(['subhit','subreview','subopen'][tab]);
    $('reveal').hidden=demo||!groups.length||tab===1;
    $('reveal').replaceChildren(icon('eye'),document.createTextNode(t(reveal?'hide':'show')));
    const grid=node('table');grid.setAttribute('aria-label',title);
    const head=node('thead'),row=node('tr');
    for(const k of [tab===1?'colReason':'col0','colA','colB'])row.append(node('th','',t(k)));
    head.append(row);grid.append(head);
    const body=node('tbody');
    groups.slice(page*ROWS,page*ROWS+ROWS).forEach(g=>{
      const r=node('tr'); const label=tab===1?t(g.reason):(demo||reveal?g.label:(g.group+' · '+t('masked')));
      r.append(node('td','identifier',label),lines(g.a,'leftcol'),lines(g.b,'rightcol'));body.append(r);
    });
    grid.append(body);$('rows').replaceChildren(groups.length?grid:node('p','empty',t('nothing')));
    const p=$('pager');p.replaceChildren(); const pages=Math.ceil(groups.length/ROWS);
    if(pages>1){
      const prev=btn(t('prev'),'mini',()=>{page--;showPage()});prev.disabled=page===0;
      const next=btn(t('next'),'mini',()=>{page++;showPage()});next.disabled=page===pages-1;
      p.append(prev,node('span','',(page+1)+' / '+pages),next);
    }
    p.hidden=pages<2;
  }
  symbols.forEach((letter,i)=>{
    const field=$('pick'+letter);
    field.onchange=()=>{const file=field.files[0];field.value='';if(file)load(i,file);};
  });
  for(const name of ['drop','dragover'])window.addEventListener(name,e=>e.preventDefault());
  $('mode').onclick=()=>reset(!demo);$('clear').onclick=()=>reset(false);
  $('reveal').onclick=()=>{reveal=!reveal;showPage()};
  $('save').onclick=()=>{if(report)save(StopCheck.receipt(report),demo?'opt-out-example.csv':'opt-out-lines.csv')};
  document.querySelectorAll('[data-lang]').forEach(e=>e.onclick=()=>{location.hash=e.dataset.lang});
  window.addEventListener("hashchange",()=>{parseLang();draw()});
  window.addEventListener('pagehide',()=>{if(!demo)reset(false)});
  parseLang();reset(true);
})();
