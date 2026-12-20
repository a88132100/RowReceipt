(()=>{
 'use strict';
 const $=id=>document.getElementById(id), F=window.FogTrain;
 const text=(id,v)=>$(id).textContent=v;
 const amt=s=>Math.floor(s/60)+' 分 '+String(s%60).padStart(2,'0')+' 秒';
 const two=x=>String(x).padStart(2,'0');
 const used=t=>t.teams+' 隊　'+t.rounds+' 題';
 const interval=t=>t.min+'–'+t.max;
 const time=t=>t.pace?'每題 '+t.pace+' 秒':'依各題秒數';
 let selected=0,plan;
 let state,game,clockId,remaining,endAt,expandedHere=false;
 const seq=()=>F.ticket(selected);
 const clue=q=>'失主拿月印票，'+q.arrival+' 到站。等了超過 '+q.lo+' 分鐘、不到 '+q.hi+' 分鐘就發車了。';
 const stamp=s=>'<svg viewBox="0 0 48 48" aria-hidden="true" fill="currentColor">'+(s==='月'?
 '<path d="M34 4a21 21 0 1 0 11 31A21 21 0 0 1 34 4Z"/><path d="m38 12 2.1 5.9L46 20l-5.9 2.1L38 28l-2.1-5.9L30 20l5.9-2.1z"/>':
 '<path d="M2 28h44l-8 11H12zM26 3v21h15zM22 9v15H8zM9 42h30v3H9z"/>')+'</svg>';
 const schedule=t=>[
  '02　舉牌',
  '03　桌名牌',
  '04　備援題卡'+(t.backup?'（第 1–'+t.pages.length+' 頁）':''),
  '05　主持手卡（第 1–'+(t.tie?4:3)+' 頁）',
  '06　計分表'
 ];
 const papers=t=>schedule(t).map((label,i)=>'<div><dt>'+label+'</dt><dd>'+(t.counts[i]?t.counts[i]+' 張':'免印')+'</dd></div>').join('');
 function evaluate(){
  const teams=Number($('teams').value), slot=Number($('slot').value);
  const rounds=Number(document.querySelector('input[name=route]:checked').value);
  const pace=Number($('pace').value);
  const valid=Number.isInteger(slot)&&slot>=5&&slot<=240;
  $('slotError').hidden=valid;$('slot').setAttribute('aria-invalid',String(!valid));$('printPlan').disabled=!valid;
  $('extra').disabled=teams===1;
  const t=F.calculate({teams,pace,rounds,extra:$('extra').checked,backup:$('backup').checked,names:$('names').checked});
  for(const n of [6,9,12]){
   const r=F.calculate({teams,pace,rounds:n,extra:false});
   text('r'+n,interval(r)+' 分');
  }
  text('minutes',interval(t));text('chosen',used(t));
  text('buffer',t.tie?'並列時另抓 '+t.tieMinutes+' 分鐘加賽。':teams===1?'單隊練習，無加賽。':'這次不預留加賽時間。');
  const max=t.max+t.tieMinutes;
  const fit=!valid?'請填入可用時間。':slot>=max?'按上限還有 '+(slot-max)+' 分鐘空檔。':
    slot<t.min?'連主線下限都差 '+(t.min-slot)+' 分鐘。試著縮短倒數或減少題數。':
    slot<t.max?'主線可能超時 '+(t.max-slot)+' 分鐘，建議減題或加快節奏。':'主線放得下，若三題加賽都用上，可能多 '+(max-slot)+' 分鐘。';
  $('fits').classList.toggle('tight',!valid||slot<max);
  text('fits',fit);text('pieces',t.paper+' 張');$('breakdown').innerHTML=papers(t);
  text('math','主線倒數合計 '+amt(t.seconds)+'。每題另抓 63 秒讀題與記分，開場和轉場共抓 5 分鐘。合計進位至整分鐘後，減 2 分鐘至加 4 分鐘作為預估範圍。');
  plan={...t,valid,slot,fit};
 }
 for(let i=1;i<=12;i++)$('teams').add(new Option(i===1?'1 隊練習':i+' 隊',String(i)));
 $('teams').value='6';
 document.querySelector('.controls').addEventListener('input',evaluate);
 document.querySelector('.controls').addEventListener('change',evaluate);
 evaluate();
 function newCase(){
  selected=(selected+1)%F.count;text('caseNo','暖場題 '+two(selected+1));
 }
 $('nextCase').onclick=newCase;
 const htmlTag=o=>'<span class="line"><b>'+o.code+'</b><span>'+o.name+'</span></span><strong>'+o.time+'</strong><span class="mark">'+stamp(o.stamp)+o.stamp+'印</span>';
 const say=(s)=>{text('notice',s)};
 function letGo(){
  clearInterval(clockId);clockId=undefined;
 }
 function displayClock(){
  let v=Math.ceil(remaining/1000);text('count',two(v));$('bar').value=v;
  $('count').classList.toggle('soon',v<=10);
 }
 function stopTimer(){
  if(clockId!==undefined){remaining=Math.max(0,endAt-performance.now());letGo();displayClock()}
 }
 function tick(){
  remaining=Math.max(0,endAt-performance.now());displayClock();
  if(!remaining){
   letGo();$('begin').disabled=true;text('begin','時間到');
   say(state.host?'時間到了。請各桌蓋牌，按「一起舉牌」。':'時間到了。你仍可以選票、確認答案。');
  }
 }
 $('begin').onclick=()=>{
  if(state.step!=='pick'||remaining<=0)return;
  if(clockId!==undefined){stopTimer();text('begin','繼續倒數')}
  else{endAt=performance.now()+remaining;clockId=setInterval(tick,150);text('begin','暫停倒數');tick()}
 };
 $('hint').onclick=()=>{
  if(state.step!=='pick')return;
  say('先找月印。發車要晚於 '+calcTime(game.lo)+'，又要早於 '+calcTime(game.hi)+'。');
  $('hint').disabled=true;
 };
 function calcTime(delta){
  const [h,m]=game.arrival.split(':').map(Number);const total=h*60+m+delta;
  return two(Math.floor(total/60))+':'+two(total%60);
 }
 function choose(i){
  if(state.step!=='pick'||state.host)return;
  state.chosen=i;
  [...$('tickets').children].forEach((el,k)=>el.setAttribute('aria-pressed',String(i===k)));
  $('action').disabled=false;
  say('你選了 '+F.letters[i]+'，確認前還可以換票。');
 }
 function setup(host){
  letGo();remaining=45000;displayClock();game=seq();
  state={host,chosen:null,step:'pick',teams:plan.teams};
  text('roundType','第 0 站 · '+two(selected+1)+'　'+(host?'主持練習　'+state.teams+' 隊':'自己解'));
  text('clue',clue(game));text('begin','開始倒數');$('begin').disabled=false;
  $('hint').hidden=false;$('hint').disabled=false;
  $('redo').hidden=true;$('explanation').hidden=true;$('score').hidden=true;
  $('tallies').replaceChildren();$('tickets').replaceChildren();
  game.options.forEach((o,i)=>{
   let el=document.createElement(host?'div':'button');el.className='ticket';el.innerHTML=htmlTag(o);
   if(!host){el.type='button';el.setAttribute('aria-pressed','false');el.onclick=()=>choose(i)}
   $('tickets').append(el);
  });
  say(host?'讓各桌把答案蓋好。倒數結束也不會自動公布。':'點選一張車票。想計時再按「開始倒數」。');
  text('action',host?'一起舉牌':'確認答案');$('action').disabled=!host;
  if(!$('round').open)$('round').showModal();
  $('stage').scrollTop=0;
  $('round').scrollTop=0;$('caseTitle').focus({preventScroll:true});
 }
 function count(){
  const nums=[...$('tallies').querySelectorAll('input:checked')].map(e=>e.value);
  text('total',nums.length===state.teams?'全部答對，每桌 10 分。':nums.length?'第 '+nums.join('、')+' 桌'+(nums.length>1?'各':'')+'得 10 分。其餘桌 0 分。':'目前沒有桌次得分。');
 }
 function makeRoster(){
  const keep = new Set([...$('tallies').querySelectorAll('input:checked')].map(e=>Number(e.value)));
  $('tallies').replaceChildren();
  for(let i=1;i<=state.teams;i++){
   let label=document.createElement('label');
   label.innerHTML='<input type="checkbox" value="'+i+'"><span>第 '+i+' 桌</span>';
   label.querySelector('input').checked=keep.has(i);
   $('tallies').append(label)
  }
  count();
 }
 $('onStage').innerHTML=$('teams').innerHTML;
 $('onStage').onchange=()=>{
  if(state.step!=='score')return;
  state.teams=Number($('onStage').value);$('teams').value=$('onStage').value;
  text('roundType','第 0 站 · '+two(selected+1)+'　主持練習　'+state.teams+' 隊');
  makeRoster();evaluate();
 };
 function openScore(){
  state.step='score';$('score').hidden=false;$('onStage').disabled=false;
  $('onStage').value=String(state.teams);makeRoster();
  text('action','完成記分');
  $('tallies').querySelector('input').focus();
  $('score').scrollIntoView({block:'nearest'});
 }
 $('tallies').addEventListener('change',count);
 function answer(){
  stopTimer();text('begin','已揭曉');state.step='answer';$('begin').disabled=true;$('hint').hidden=true;
  const correct=game.options[game.answer];
  [...$('tickets').children].forEach((el,i)=>{
   if(el.tagName==='BUTTON')el.disabled=true;
   if(i===game.answer)el.classList.add('correct');
   if(i===state.chosen&&state.chosen!==game.answer)el.classList.add('mine');
  });
  const verdict=state.host?'正解是 ':state.chosen===game.answer?'找到失主了！':'你選了 '+F.letters[state.chosen]+'。正解是 ';
  say(verdict+correct.code+'，'+correct.name+'。');
  $('explanation').hidden=false;
  text('explanation',game.arrival+' 到站，'+correct.time+' 發車，等了 '+correct.wait+' 分鐘。'+game.options.filter(o=>!o.valid).map(o=>o.code+' '+o.why).join(' '));
  text('action',state.host?'幫各桌記分':'試當主持人');
  $('redo').hidden=false;
  $('action').scrollIntoView({block:'nearest'});
 }
 $('action').onclick=()=>{
  switch(state.step){
   case 'pick':
    if(state.host){
     stopTimer();state.step='sealed';$('begin').disabled=true;text('begin','已停止');
     $('hint').hidden=true;say('三、二、一，亮牌！每桌只舉一張，先看看有沒有人還在換牌。');text('action','公布解答');
    }else if(state.chosen!==null)answer();
    break;
   case 'sealed':answer();break;
   case 'answer':if(state.host)openScore();else{newCase();setup(true)}break;
   case 'score':
    $('onStage').disabled=true;
    $('tallies').querySelectorAll('input').forEach(i=>{i.disabled=true});
    text('action','排一場流程');state.step='finished';say('暖場結束。下方是這一題的記分結果。');break;
   case 'finished':
    $('round').close();$('teams').focus({preventScroll:true});$('plan').scrollIntoView();break;
  }
 };
 $('redo').onclick=()=>{newCase();setup(state.host)};
 $('start').onclick=()=>setup(false);$('show').onclick=()=>setup(true);
 $('close').onclick=()=>$('round').close();
 $('round').addEventListener('close',()=>{
  letGo();if(expandedHere && document.fullscreenElement===$('stage'))document.exitFullscreen().catch(()=>{});
  expandedHere=false;
 });
 $('expand').hidden=!document.fullscreenEnabled;
 $('expand').onclick=async()=>{
  try{
   if(document.fullscreenElement)await document.exitFullscreen();
   else {
    const stage=$('stage');
    await stage.requestFullscreen();
    expandedHere=document.fullscreenElement===stage;
    if(expandedHere&&!$('round').open){expandedHere=false;await document.exitFullscreen()}
   }
  }catch(e){say('未能切換全螢幕，仍可用一般視窗練習。')}
 };
 document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)expandedHere=false;text('expand',document.fullscreenElement?'縮小':'全螢幕')});
 const header=s=>'<header><b>霧港末班車　 ／　 '+s+'</b><span>RowReceipt　·　AI 協作</span></header>';
 function printCards(){
  const q=seq();
  $('paper').innerHTML=header('第 0 站　暖場題 '+two(selected+1))+
   '<h1>誰掉了鑰匙？</h1><p class="brief">'+clue(q)+'</p><div class="printgrid">'+q.options.map(o=>'<div class="ticket">'+htmlTag(o)+'</div>').join('')+'</div>'+
   '<p class="instructions">先沿下方虛線剪出四張牌。每桌選一位舉牌手，想好後蓋牌，等主持人倒數一起翻開。每桌只舉一張。</p>'+
   '<div class="placards">'+q.options.map(o=>'<div><b>'+o.code+'</b><span>第　　　　桌</span></div>').join('')+'</div>';
 }
 function printPlan(){
  const t=plan,q=seq(),o=q.options[q.answer];
  $('paper').innerHTML=header('主持人帶場單　含解答，請勿發給來賓')+
   '<h1>'+used(t)+'　／　'+interval(t)+' 分鐘</h1><p>'+time(t)+'，主線倒數共 '+amt(t.seconds)+'，已預估讀題、記分和轉場。'+(t.tie?'另留 '+t.tieMinutes+' 分鐘給最多三題加賽。':'未預留加賽。')+'空檔 '+t.slot+' 分鐘。'+t.fit+'</p>'+
   '<h2>路線與舉牌</h2><p>各站依序出第 '+t.use.join('、')+' 題。'+t.ids.join(' → ')+'</p>'+
   '<p>每桌準備 A、B、C、D 四張牌。唸完題目才開始倒數。時間到先蓋牌，再喊「三、二、一，舉牌！」每桌只舉一張。確認後揭曉答案，答對加 10 分。每站核對分數，匯出進度。</p>'+
   (t.tie?'<p>若並列第一，僅領先隊伍加賽，答對加 1 分。最多三題，仍同分就共享冠軍。</p>':'')+
   '<h2>主持包列印清單　／　單面 A4 共 '+t.paper+' 張</h2><dl>'+papers(t)+'</dl>'+
   '<p>02 沿十字線剪開，紙筆可代替。'+(t.backup?'04 每桌一套，每站 2 頁，裁好後按路線逐題發。':'目前沒有印 04，若場地無法投影，請改選紙本備援。')+'05 是解答，留給主持人。06 印一份給記分員。此張帶場單與暖場題卡另計。</p>'+
   '<h2>暖場題 '+two(selected+1)+'　／　'+o.code+' '+o.name+'</h2><p>'+clue(q)+' '+o.time+' 開車，等了 '+o.wait+' 分鐘。這題是獨立練習，不計入主線時間。</p>'+
   '<p class="tail">□ 後排試讀　　□ 試音　　□ 延伸螢幕或單螢幕　　□ 主持手卡避開投影</p>'+
   '<p>這張是排程樣張，不含主持包內容。請預留上菜、致詞與頒獎時間。</p>';
 }
 function print(kind){
  if(kind==='plan'&&!plan.valid){$('slot').focus();return}
  kind==='plan'?printPlan():printCards();window.print();
 }
 $('printPlan').onclick=()=>print('plan');$('cards').onclick=()=>print('cards');
 window.addEventListener('beforeprint',()=>{if(!$('paper').childElementCount)printCards()});
 window.addEventListener('afterprint',()=>$('paper').replaceChildren());
})();
