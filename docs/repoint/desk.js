'use strict';
(()=>{
const $=id=>document.getElementById(id), edition=EDITION;
const {label,match,readNotes}=Repoint;
const {supported,inspect,scan,still}=RepointIO;
const addon=typeof EditionTools==='undefined'?null:EditionTools;
const limits='每支 '+edition.seconds+' 秒、'+edition.mb+' MB 內，一次 '+edition.n+' 則。';
const states={one:'找到線索',soft:'再看一次',weak:'差異大',many:'多處相似',ok:'已採用',gone:'已刪除'};
const tips={one:'畫面和附近的變化接近。請對看前後，再決定是否採用。',soft:'附近動作不夠明確，或剪接點有變化。請對看前後再調整。',weak:'找不到夠相似的畫面。請用滑桿手動找位置。確定刪除了再標記。',many:'有多處很像。請切換候選時間，比對附近的動作，也可直接調整。'};
const sampleText='00:09.375 「找到了！」多留半秒\n00:03.625 加蛋價格改成紅色\n00:06.625 飯糰認證的字卡縮小\n00:15.625 番茄落地時加音效';
const buttons=['a','b'];
const shots=[$('va'),$('vb')],images=[$('frameA'),$('frameB')];
const own=[null,null];
let active=null,media=[],urls=[],rows=[],notes=[],index=0,isExample=false,revision=0;
let previewToken=0,pauseTimer,slideTimer,busy=false,loadState=null;
function node(tag,text,cls){
  const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;
}
function show(section) {
  for(const id of ['start','working','bench'])$(id).hidden=section!==id;
  $('alert').hidden=true;
}
function err(x){
  let message=x?.message||String(x);
  if(!/[\u3400-\u9fff]/.test(message))message='無法讀取影片。請試用 1080p H.264 MP4、縮短影片，或改用新版桌面 Chrome、Edge。';
  $('alert').textContent=message;$('alert').hidden=false;
  $('alert').scrollIntoView({block:'nearest'});
}
function focus(id) {$(id).focus({preventScroll:true}); $(id).scrollIntoView({block:'center'});}
function nlines() {
  $('nlines').textContent=$('brief').value.split(/\r?\n/).filter(x=>x.trim()).length+' / '+edition.n+' 則';
}
function choose(i,file) {
  if(!file)return;
  own[i]=file;let id=buttons[i];
  $(id+'Name').textContent=file.name+' · '+(file.size/1048576).toFixed(1)+' MB';
  $(id+'Name').title=file.name;
  $(id+'Drop').classList.add('filled');$('alert').hidden=true;
}
function drop(i) {
  const id=buttons[i],target=$(id+'Drop'),input=$(id+'File');
  input.onchange=()=>choose(i,input.files[0]);
  target.ondragover=e=>{e.preventDefault();target.classList.add('drag');};
  target.ondragleave=()=>target.classList.remove('drag');
  target.ondrop=e=>{
    e.preventDefault();target.classList.remove('drag');
    if(e.dataTransfer.files.length!==1)return err('每個位置請各放一支影片。');
    input.value='';choose(i,e.dataTransfer.files[0]);
  };
}
function sampleFiles(){
  if(typeof DEMO==='undefined'||DEMO.length!==2)throw Error('缺少示範短片，請保留完整解壓縮的資料夾。');
  return DEMO.map((b,i)=>new File([Uint8Array.from(atob(b),c=>c.charCodeAt(0))],i?'便當 B.mp4':'便當 A.mp4',{type:'video/mp4'}));
}
function halt(){
  previewToken++;clearTimeout(pauseTimer);
  for(const [i,v]of shots.entries()){
    v.pause();v.hidden=true;
    images[i].hidden=i===1&&rows[index]?.at==null;
  }
  $('play').textContent='▷ 對看前後';
}
function dispose(){
  halt();clearTimeout(slideTimer);revision++;
  for(const v of shots){v.removeAttribute('src');v.load();}
  for(const path of urls)URL.revokeObjectURL(path);
  for(const v of media)v.dispose();
  urls=[];media=[];active=null;rows=[];notes=[];
  images.forEach(c=>{c.width=c.height=1;});
}
function advance(value,title,subtitle){
  const pr=document.querySelector('progress');pr.value=Math.min(100,Math.round(value*100));
  $('doing').textContent=title;$('workDetail').textContent=subtitle+'　'+pr.value+'%';
}
async function start(demo) {
  if(active)return;
  try{
    let files=demo?sampleFiles():own.slice();
    if(files.some(v=>v===null))throw Error('請先選取舊版和新版兩個影片檔。');
    const mask=!demo&&$('mask').checked;
    const input=readNotes(demo?sampleText:$('brief').value,edition.n);
    isExample=demo;
    active=new AbortController();const signal=active.signal;
    const check=()=>{if(signal.aborted)throw new DOMException('已停止','AbortError');};
    show('working');advance(0,'檢查兩支短片','正在讀取影像軌');
    $('stop').disabled=false;focus('doing');
    for(const f of files){media.push(await inspect(f,edition));check();}
    const [a,b]=media;
    if(Math.abs((a.width/a.height)/(b.width/b.height)-1)>.028||(a.width<a.height)!==(b.width<b.height))throw Error('新舊版比例不同。請選相同比例的橫式或直式短片。');
    const out=input.filter(r=>r.t>=a.duration);
    if(out.length)throw Error('第 '+out.map(v=>v.line).join('、')+' 行超出舊版片長 '+label(a.duration)+'，請修正後再試。');
    if(!demo&&loadState)await addon.validate(loadState,files,input,mask);
    check();
    let data=[];
    for(const [i,v] of media.entries()){
      const tag=i?'新版 B':'舊版 A';
      advance(.43*i,'讀取'+tag,'整理前後畫面');
      data.push(await scan(v,mask,x=>advance(.43*(i+x),'讀取'+tag,'整理前後畫面'),signal));check();
    }
    notes=input;
    for(const [i,n] of notes.entries()){
      check();advance(.86+.14*i/input.length,'逐則找回畫面',String(i+1)+' / '+input.length);
      const result=match(data[0],data[1],n.t);
      const guess=result.kind==='weak'?null:result.picks[0].t;
      rows.push({n,...result,verdict:'',at:guess,remark:'',manual:false});
      if(i%3===0)await new Promise(r=>setTimeout(r,0));
    }
    if(!demo&&loadState)addon.apply(loadState,rows,b.duration);
    check();
    images[0].parentElement.parentElement.parentElement.classList.toggle('tall',a.height>a.width);
    $('resultNote').textContent=(demo?'範例為「字卡便當」無聲節錄，重排、刪除並重複部分畫面。':'')+
      '讀取 '+data[0].frames+' ＋ '+data[1].frames+' 格，舊版 '+label(a.duration)+'，新版 '+label(b.duration)+'。'+
      (mask?'已略過下緣約五分之一。':'')+'顯示到毫秒，配對位置為估計值。';
    data=[];
    for(const [i,file] of files.entries()){
      urls.push(URL.createObjectURL(file));shots[i].src=urls[i];
    }
    $('label').textContent=demo?'午餐大逃亡　／　試片':'核對新版位置';
    $('where').textContent=demo?'02　試著核對 4 則意見':'02　逐則看畫面';
    $('bRange').max=Math.max(0,(Math.round(b.duration*1000)-1)/1000);
    show('bench');window.scrollTo(0,0);$('label').focus({preventScroll:true});
    if(addon)addon.bind({getRows:()=>rows,files,media,mask,demo,still,save});
    select(0);
  }catch(x){
    dispose();show('start');
    if(x?.name!=='AbortError')err(x);else focus('formTitle');
  }
}
function summary() {
  const used=rows.filter(r=>r.verdict==='ok').length,removed=rows.filter(r=>r.verdict==='gone').length;
  return {used,removed,pending:rows.length-used-removed};
}
function list(reveal=false) {
  const nav=$('items'),pos=nav.scrollTop,x=nav.scrollLeft;
  nav.replaceChildren();
  for(const [i,r]of rows.entries()){
    const b=node('button'),top=node('span',null,'timeLine'),k=r.verdict||r.kind;
    top.append(node('code',label(r.n.t)),node('span',states[k],'state '+k));
    b.append(top,node('strong',r.n.body));
    b.setAttribute('aria-current',String(index===i));
    b.setAttribute('title',r.n.body);b.onclick=()=>select(i);
    nav.append(b);
  }
  nav.scrollTop=pos;nav.scrollLeft=x;
  const target=nav.children[index];
  if(reveal&&target){
    if(nav.scrollWidth>nav.clientWidth)nav.scrollLeft=target.offsetLeft-nav.children[0].offsetLeft;
    else {
      const box=target.getBoundingClientRect(),parent=nav.getBoundingClientRect();
      if(box.bottom>parent.bottom)nav.scrollTop+=box.bottom-parent.bottom;
      else if(box.top<parent.top)nav.scrollTop+=box.top-parent.top;
    }
  }
  $('count').textContent='待查 '+summary().pending+' / '+rows.length;
}
function info() {
  let r=rows[index];
  $('tip').textContent=r.verdict==='ok'?'已採用新版 '+label(r.at)+'。改動時間後，這則會重新列為待查。':
    r.verdict==='gone'?'已標為刪除，匯出時會保留原意見，新版位置留白。':
    r.manual?'手動調整中。請確認畫面再採用。':tips[r.kind];
  $('tip').classList.toggle('positive',r.verdict==='ok');
  $('tb').textContent=label(r.at);$('ta').textContent=label(r.n.t);
  const delta=r.at==null?null:r.at-r.n.t;
  $('distance').textContent=delta==null?'尚未指定位置':Math.abs(delta)<.0005?'時間相同':(delta<0?'提前 ':'延後 ')+Number(Math.abs(delta).toFixed(3))+' 秒';
  $('bText').value=r.at!=null?label(r.at):'';
  $('bRange').value=r.at??Math.min(r.n.t,Number($('bRange').max));
  $('bRange').setAttribute('aria-valuetext',r.at!=null?label(r.at):'尚未指定');
  $('alts').replaceChildren();
  if(r.kind!=='weak'&&r.picks.length>1){
    for(const [i,k]of r.picks.entries()){
      const b=node('button',label(k.t));
      b.setAttribute('aria-label','候選 '+(i+1)+'，'+label(k.t));
      b.setAttribute('aria-pressed',String(r.at===k.t));
      b.onclick=()=>adjust(k.t,false);
      $('alts').append(b);
    }
  }
  $('prevRow').disabled=index===0;$('nextRow').disabled=index===rows.length-1;
  $('skip').disabled=r.verdict==='gone';$('unjudge').disabled=!r.verdict;
  $('use').disabled=r.at==null||!!busy||r.verdict==='ok';$('play').disabled=busy||r.at==null;
}
let drawn=-1;
function render(delay=0) {
  halt();clearTimeout(slideTimer);
  const current=++revision,r=rows[index],slot=index;
  busy=true;info();$('alert').hidden=true;
  $('missing').hidden=r.at!=null;images[1].hidden=true;
  const showA=drawn!==index;
  if(showA)images[0].hidden=true;
  slideTimer=setTimeout(async()=>{
    try {
      const canvases=[node('canvas'),node('canvas')];
      await Promise.all([showA?still(media[0],r.n.t,canvases[0]):null,r.at==null?null:still(media[1],r.at,canvases[1])]);
      if(current!==revision||!rows.length)return;
      for(const [k,c] of canvases.entries()) {
        if(k===0&&!showA||k===1&&r.at==null)continue;
        const target=images[k];target.width=c.width;target.height=c.height;
        target.getContext('2d').drawImage(c,0,0);target.hidden=false;
        target.setAttribute('aria-label',(k?'新版 ':'舊版 ')+label(k?r.at:r.n.t));
      }
      drawn=slot;busy=false;info();
    }catch(e){
      if(current===revision){busy=true;info();err(e);}
    }
  },delay);
}
function select(i) {
  if(i<0||i>=rows.length)return;
  index=i;const r=rows[i];if(i===0)drawn=-1;
  $('idx').textContent=String(i+1).padStart(2,'0');
  $('comment').textContent=r.n.body;
  if(addon)addon.row(r);list(true);render();
}
function bound(t){return Math.max(0,Math.min(Math.round(t*1000)/1000,Number($('bRange').max)));}
function adjust(t,manual=true,delay=0) {
  if(!Number.isFinite(t)||!rows[index])return;
  const r=rows[index];t=bound(t);
  if(r.at!==t){r.at=t;r.manual=manual;r.verdict='';}
  list();render(delay);
}
function decide(value) {
  const r=rows[index];
  if(!r||value==='ok'&&(busy||r.at==null))return;
  halt();r.verdict=value;info();list();
}
function translateInput(){
  let txt=$('bText').value.trim().replace(/：/g,':'),t=NaN;
  try {
    if(/^\d{1,4}(?:[,.]\d{1,3})?$/.test(txt))t=Number(txt.replace(',','.'));
    else if(!/\s/.test(txt))t=readNotes(txt+' .',1)[0].t;
  } catch{}
  if(!Number.isFinite(t)||t<0||t>Number($('bRange').max)){
    $('bText').value=label(rows[index].at)==='—'?'':label(rows[index].at);
    return err('請輸入範圍內的新版時間，例如 00:07.625 或 7.625。');
  }
  adjust(t);
}
function seek(video,t){
  return new Promise((resolve,reject)=>{
    let timer;
    const finish=ok=>{
      clearTimeout(timer);
      video.removeEventListener('error',fail);video.removeEventListener('seeked',done);
      video.removeEventListener('loadeddata',loaded);
      ok?resolve():reject(Error('無法試播。請用兩張靜態畫面核對，或改用 H.264 MP4。'));
    };
    function fail(){finish(false);}
    function done(){finish(true);}
    function loaded(){if(!video.seeking&&Math.abs(video.currentTime-t)<.08)done();}
    if(video.readyState>=2&&!video.seeking&&Math.abs(video.currentTime-t)<.012)return done();
    video.addEventListener('seeked',done);video.addEventListener('error',fail);
    video.addEventListener('loadeddata',loaded);timer=setTimeout(fail,5000);
    video.currentTime=t;
  });
}
async function play(){
  if($('play').disabled)return;
  if($('play').textContent.includes('停止')){halt();return;}
  let token=++previewToken;let r=rows[index];const bias=Math.min(1,r.n.t,r.at);
  $('play').textContent='■ 停止試播';
  try {
    const spans=[r.n.t-bias,r.at-bias];
    await Promise.all(shots.map((v,i)=>seek(v,spans[i])));
    if(token!==previewToken)return;
    for(const i of [0,1]){shots[i].hidden=false;images[i].hidden=true;}
    await Promise.all(shots.map(v=>v.play()));
    if(token!==previewToken)return;
    const stop=Math.min(bias+1.2,media[0].duration-spans[0],media[1].duration-spans[1]);
    pauseTimer=setTimeout(()=>{if(token===previewToken)halt();},Math.max(80,stop*1000));
  }catch(e){if(token===previewToken){halt();err(e);}}
}
function save(name,payload,type){
  const blob=payload instanceof Blob?payload:new Blob([payload],{type});
  const link=node('a'),url=URL.createObjectURL(blob);
  link.href=url;link.download=name;document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),25000);
}
function handoff(){
  halt();const s=summary();
  $('finSummary').textContent='已採用 '+s.used+' 則　／　已刪 '+s.removed+' 則　／　待查 '+s.pending+' 則';
  $('memo').value=(isExample?'午餐大逃亡 ・ 示範\n':'')+'修改意見　舊版 → 新版\n'+rows.map((x,i)=>
   (i+1)+'. '+label(x.n.t)+' → '+(x.verdict==='ok'?label(x.at):x.verdict==='gone'?'這幕已刪':'待查')+'　'+x.n.body+
   (x.remark?'\n   回覆　'+x.remark:'')).join('\n');
  $('finNote').textContent='只有採用的位置會列出新版時間。';
  $('finish').showModal();
}
function reset(){
  dispose();drawn=-1;index=0;loadState=null;
  for(const id of ['items','comment','finSummary','alert','restored','resultNote','alts'])$(id).replaceChildren();
  $('memo').value='';$('bText').value='';
  $('restored').hidden=true;
  if(addon)addon.reset();
  $('brief').readOnly=false;$('mask').disabled=false;
  $('alert').hidden=true;$('reportLine').replaceChildren();
  if(!isExample){
    $('setup').reset();own.fill(null);
    for(const [i,id] of buttons.entries()){
      $(id+'Name').textContent=i?'要找回位置的那一版':'客戶看到的那一版';
      $(id+'Name').removeAttribute('title');
      $(id+'Drop').classList.remove('filled');
    }
  }
  show('start');nlines();focus('formTitle');
}
function toggle(aligned) {
  $('hit').setAttribute('aria-pressed',String(aligned));$('miss').setAttribute('aria-pressed',String(!aligned));
  $('preview').src='sample/'+(aligned?'aligned':'drift')+'.jpg';
  $('preview').alt=aligned?'新版「找到了！」字卡，番茄還在便當盒。':'沿用舊時間，已經變成「自由的味道」，番茄在桌上。';
}
$('brief').addEventListener('input',nlines);
$('setup').addEventListener('submit',e=>{e.preventDefault();start(false);});
$('bring').onclick=()=>focus('formTitle');
$('miss').onclick=()=>toggle(false);$('hit').onclick=()=>toggle(true);
$('sample').onclick=()=>start(true);
$('stop').onclick=()=>{active?.abort();$('stop').disabled=true;$('doing').textContent='正在停止';};
$('restart').onclick=()=>{halt();$('reset').returnValue='keep';$('reset').showModal();};
$('reset').onclose=()=>{if($('reset').returnValue==='reset')reset();};
$('help').onclick=()=>{halt();$('guide').showModal();};$('about').onclick=()=>{halt();$('license').showModal();};
$('bText').onchange=translateInput;
$('bText').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('bText').blur();}if(e.key==='Escape'){$('bText').value=rows[index].at==null?'':label(rows[index].at);$('bText').blur();}};
$('bRange').oninput=e=>adjust(Number(e.currentTarget.value),true,130);
$('back').onclick=()=>adjust((rows[index].at??Number($('bRange').value))-.1,true,60);
$('next').onclick=()=>adjust((rows[index].at??Number($('bRange').value))+.1,true,60);
$('prevRow').onclick=()=>select(index-1);$('nextRow').onclick=()=>select(index+1);
$('use').onclick=()=>decide('ok');$('skip').onclick=()=>decide('gone');$('unjudge').onclick=()=>decide('');
$('play').onclick=play;
$('handoff').onclick=handoff;
$('copy').onclick=async()=>{
  const value=$('memo').value;
  try{await navigator.clipboard.writeText(value);$('finNote').textContent='已複製，請在送出前再確認一次。';}
  catch{$('memo').focus();$('memo').select();$('finNote').textContent='瀏覽器未允許複製，已選取全文。請按 Ctrl+C 或 Command+C。';}
};
$('txt').onclick=()=>save('改到哪-修改清單.txt','\uFEFF'+$('memo').value.replace(/\n/g,'\r\n'),'text/plain;charset=utf-8');
$('edition').textContent=edition.title;$('introLimit').textContent=limits+'免登入。';
$('shape').textContent=limits+'建議同畫面比例的 H.264 MP4。';
$('storeNote').textContent=addon?'資料只在此分頁。關閉前可下載進度檔，下次選原來兩支影片接著核對。':'資料只在目前分頁。關閉前請先下載清單。';
$('rights').textContent=addon?'工作版限個人使用，可處理商用案件及分享交接結果。請依隨附說明使用。':'這份免費工具可用來處理自己的工作。請勿轉售或重新分發程式。';
if(addon)addon.init(p=>{loadState=p;nlines();});
else{
 const guide=node('a','操作與實測');
 guide.href='https://github.com/a88132100/RowReceipt/tree/main/docs/repoint';guide.rel='noopener noreferrer';guide.target='_blank';$('more').prepend(guide);
 const link=node('a','看字卡便當示範');
 link.href='https://a88132100.github.io/RowReceipt/cuebento/';link.rel='noopener noreferrer';link.target='_blank';$('more').prepend(link);
}
drop(0);drop(1);nlines();
if(!supported()){
 $('support').hidden=false;$('support').textContent='目前環境不支援本機影片解碼。請用桌面版 Chrome 或 Edge，並確認資料夾已完整解壓縮。';
 $('go').disabled=$('sample').disabled=true;
}
})();
