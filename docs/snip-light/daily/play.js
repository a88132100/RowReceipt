/* A Snip of Light Daily · RowReceipt with OpenAI Codex.
   Date, guesses and results stay on this device. No third-party scripts. */
;(()=>{
'use strict'
const $=id=>document.getElementById(id)
const put=(id,t)=>$(id).textContent=t
const ns='rr.lamp.daily.1.'
let privateMode=false
const read=k=>{let data;try{data=localStorage.getItem(ns+k)}catch{privateMode=true;return null}try{return JSON.parse(data)}catch{return null}}
const write=(k,v)=>{try{localStorage.setItem(ns+k,JSON.stringify(v))}catch{privateMode=true}}
const day=864e5,origin=Date.UTC(2026,11,21)
const current=()=>Math.floor((Date.now()-origin)/day)
const mod=(x,m)=>((x%m)+m)%m
const dayName=q=>new Date(origin+day*q).toISOString().slice(0,10)
const issue=q=>String(mod(q,BANK.length)+1).padStart(3,'0')
const url='https://a88132100.github.io/RowReceipt/snip-light/daily/'
const qlang=new URLSearchParams(location.search).get('lang')
const choice=['en','zh'].includes(qlang)?qlang:read('lang')
let zh=choice==='zh'||(choice!=='en'&&/^zh/i.test(navigator.language))
const t=(en,tw)=>zh?tw:en
let sound=read('sound')===true
function ring(kind,n){Chime.enable(sound,true);if(sound)Chime.play(kind,n)}
function label(id,text){$(id).setAttribute('aria-label',text)}
function button(id,key,text){let el=$(id);el.innerHTML=ico(key);el.append(document.createTextNode(text));label(id,text)}
function foldName(k){
 return ({H:t('Left & right','左右對摺'),V:t('Top & bottom','上下對摺'),O:t('Half turn','旋轉半圈'),D:t('Diagonal ↘','沿 ↘ 對摺'),A:t('Diagonal ↗','沿 ↗ 對摺'),X:t('Double fold','上下左右雙摺'),Q:t('Quarter turns','連轉四方')})[k]
}
function rule(k){
 return ({H:t('Mirror across the vertical centre line.','以正中央的直線為軸，左右相對。'),V:t('Mirror across the horizontal centre line.','以正中央的橫線為軸，上下相對。'),D:t('Reflect across the top-left to bottom-right line.','沿左上到右下的斜線，找鏡像的一對。'),A:t('Reflect across the bottom-left to top-right line.','沿左下到右上的斜線，找鏡像的一對。'),O:t('Turn 180° around the centre.','繞紙張中心轉 180 度，找另一顆。'),Q:t('Turn 90° three times around the centre.','繞中心每次轉 90 度，共找四顆。'),X:t('Mirror both across and down for four diamonds.','左右和上下都對摺，四顆會疊在一起。')})[k]
}
let q,level,art,steps,selected,reason,rollback,undoCount,hints,practice,roving,hover
const ended=()=>steps.length===level.order.length
const index=()=>steps.map(g=>g[0])
const seq=()=>level.order[steps.length]
const good=g=>Folds.fits(Folds.left(level,steps),g)
const group=i=>Folds.group(6,seq(),i)
const safe=n=>Number.isSafeInteger(n)&&n>=0?n:0
function resetPick(){selected=[];rollback=0;hover=null;reason=''}
function loadPuzzle(q0,again=false){
 Souvenir.settle()
 q=q0
 const [order,mask]=BANK[mod(q,BANK.length)].split(' ')
 level={n:6,order,mask}
 art=mod(q*7,24)
 BOOK[art]=level
 practice=again
 const old=again?null:read('day.'+q)
 steps=Folds.recover(level,old?.moves)
 const valid=steps.length===old?.moves?.length
 hints=valid?safe(old.hints):0
 undoCount=valid?safe(old.undo):0
 resetPick()
 roving=Folds.left(level,steps)[0]??0
 $('msg').textContent=''
 $('result').hidden=true
 redraw()
}
function persist(){
 // A replay, including one in another tab, never replaces the first solution.
 if(practice)return
 const k='day.'+q,old=read(k)
 if(Folds.recover(level,old?.moves).length===level.order.length){
  practice=true;return
 }
 write(k,{moves:index(),undo:undoCount,hints})
 if(ended()){
  const wins=completed()
  wins.add(q)
  write('wins',Array.from(wins).sort((a,b)=>a-b).slice(-BANK.length))
 }
}
function completed(){
 const a=read('wins')
 return new Set(Array.isArray(a)?a.filter(Number.isSafeInteger):[])
}
function stretch(){const a=completed();let n=1;while(a.has(q-n)&&n<=BANK.length)n++;return n}
function stamp(){
 const d=new Date(origin+day*q)
 $('date').dateTime=dayName(q)
 put('date',d.toLocaleDateString(t('en-US','zh-TW'),{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'})+' UTC')
 put('issue',practice?t('Practice #','重玩第 ')+issue(q)+t('',' 盞'):t('Lantern #','第 ')+issue(q)+t('',' 盞燈'))
 const now=current()
 const reset=new Date(origin+(now+1)*day)
 const at=reset.toLocaleTimeString(t('en-GB','zh-TW'),{hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
 put('clock',privateMode?t('Progress unsaved · Resets 00 UTC','無法存檔・UTC 00:00 換題'):
 (q!==now?t('A new puzzle is ready','新題目已開放'):t('Next puzzle at '+at+' local','當地時間 '+at+' 換題')))
 $('today').hidden=now===q
 put('today',t('Play today’s puzzle','玩今天的新題目'))
}
function top(){
 document.documentElement.lang=t('en','zh-Hant')
 document.title=t('A Snip of Light Daily · Paper cutting puzzle','一剪燈花・每日一燈｜剪紙解謎')
 $('badge').innerHTML=ico('scissors')
 put('series',t('DAILY LANTERN','每 日 一 燈'))
 put('title',t('A Snip of Light','一剪燈花'))
 put('lang',t('繁中','EN'))
 label('lang',t('切換繁體中文','Switch to English'))
 label('nav',t('Settings','設定'))
 renderSound()
 button('how','help',t('How to play','玩法'))
 put('about',t('RowReceipt · Credits','RowReceipt・製作'))
 label('grid',t('Six by six sheet of paper','六乘六方格紙'))
 put('key',t('Move with arrow keys. Space or Enter previews a cut. Press again to cut. Escape clears a preview.','方向鍵移動。按空白鍵或 Enter 預覽，再按一次剪下。按 Esc 取消預覽。'))
 put('goal',t('Light every gold diamond in '+level.order.length+' cuts.','照順序剪 '+level.order.length+' 次，點亮所有金色菱形。'))
 button('undo','undo',t('Undo','復原'))
 button('hint','hint',t('Hint','提示'))
 label('folds',t('Folds from left to right','由左到右的摺法'))
 label('lantern',t('Your illuminated paper lantern for ','你的燈花，')+dayName(q))
 stamp()
}
function renderSound(){
 $('sound').innerHTML=ico(sound?'sound':'muted')
 $('sound').setAttribute('aria-pressed',String(sound))
 label('sound',t('Music and sound','音樂與音效'))
 $('sound').title=sound?t('Mute sound','靜音'):t('Turn sound on','開啟音效')
}
function redraw(animate=false){
 top()
 const done=ended()
 $('story').classList.toggle('finished',done)
 $('sheet').hidden=$('game').hidden=done
 $('lantern').hidden=$('won').hidden=!done
 if(done){
  Souvenir.settle()
  if(animate)Souvenir.illuminate($('lantern'),art,index())
  else Souvenir.emblem($('lantern'),art,index())
  victory()
  if(animate)$('lit').focus({preventScroll:true})
  return
 }
 Craft.board($('paper'),level,steps,art)
 $('folds').innerHTML=''
 Array.from(level.order).forEach((k,i)=>{
  const li=document.createElement('li')
  li.className=i<steps.length?'past':i===steps.length?'now':''
  li.innerHTML=i<steps.length?ico('tick'):foldIcon(k)
  li.title=(i+1)+' · '+foldName(k)+' · '+rule(k)
  li.setAttribute('aria-label',li.title+(i<steps.length?t(' done',' 已完成'):''))
  if(i===steps.length)li.setAttribute('aria-current','step')
  $('folds').append(li)
 })
 put('fold',foldName(seq())+t(' · Cut ','・剪 ')+Folds.counts[seq()]+t('',' 顆'))
 $('undo').disabled=!steps.length
 paint()
}
const cells=[]
const pos=i=>t('Row '+(1+Math.floor(i/6))+', column '+(1+i%6),'第 '+(1+Math.floor(i/6))+' 列第 '+(1+i%6)+' 欄')
function paint(){
 if(ended())return
 const remain=Folds.left(level,steps)
 const locked=!Folds.moves(level,steps).length
 const legal=good(selected)
 const message=rollback?t('This path is blocked. Go back '+rollback+(rollback===1?' cut':' cuts')+' to try the suggested fold.','這條路剪不完，退回 '+rollback+' 步就能換一組。按下方按鈕才會退回。'):
  locked?t('No group fits this fold. Undo a cut or ask for a hint.','這一摺已經湊不齊。試試復原，或按提示。'):
  reason==='axis'?t('The fold runs through that diamond. Choose one off the fold.','那顆剛好在摺線上，請選摺線以外的菱形。'):
  reason==='empty'?t('Pick a gold diamond. The quiet flowers are empty.','請選金色菱形。沒有菱形的格子不能剪。'):
  reason==='spent'?t('That flower is already lit. Try a gold diamond.','這朵花已經亮了，請找金色菱形。'):
  reason==='bad'?t('One or more partners are missing. Try a different diamond.','紅框裡缺了金色菱形，換一顆試試。'):
  legal?(reason==='hint'?t('This group works. Press Snip to cut.','這組可以解開。按「剪下」繼續。'):t('Tap a highlighted diamond again or press Snip.','再點一次框內菱形，或按「剪下」。')):
  t('Tap a gold diamond to preview its '+(Folds.counts[seq()]===2?'partner.':'group.'),'先點一顆金色菱形，看看會和誰一起剪。')
 put('note',message)
 $('note').classList.toggle('alert',!!(rollback||locked||reason&&reason!=='hint'))
 button('snip',rollback?'undo':'scissors',rollback?t('Back '+rollback,'退 '+rollback+' 步'):t('Snip','剪下'))
 $('snip').disabled=!legal&&!rollback
 const show=selected.length?selected:remain.includes(hover)?group(hover):[]
 Craft.preview($('guide'),level,show,good(show),true)
 for(let i=0;i<36;i++){
  const el=cells[i],live=remain.includes(i),done=steps.some(g=>g.includes(i))
  el.classList.toggle('live',live)
  el.tabIndex=i===roving?0:-1
  el.setAttribute('aria-pressed',String(legal&&selected.includes(i)))
  const g=live?group(i):[]
  const description=live?t('gold diamond','金色菱形')+(good(g)?t(' with ','，同組 ')+g.filter(n=>n!==i).map(pos).join(' · '):t(', missing partner','，這一摺缺少配對')):done?t('lit flower','已亮的花'):t('empty','空白')
  el.setAttribute('aria-label',pos(i)+' · '+description)
 }
}
function choose(i){
 if(ended())return
 roving=i
 if(selected.includes(i)&&good(selected)){cut();return}
 resetPick()
 if(!Folds.left(level,steps).includes(i))reason=steps.some(g=>g.includes(i))?'spent':'empty'
 else{
  const g=group(i)
  selected=g.length?g:[i]
  reason=!g.length?'axis':good(g)?'':'bad'
  if(reason==='axis'){selected=[];hover=null}
 }
 ring(reason?'no':'tap');paint()
}
function cut(){
 if(ended())return
 if(rollback){
  const choice=Folds.hint(level,steps)
  if(!choice||choice.back!==rollback){resetPick();paint();return}
  steps=steps.slice(0,-rollback);undoCount+=rollback
  resetPick()
  selected=choice.group;reason='hint';roving=selected[0]
  ring('back');persist();redraw();return
 }
 if(!good(selected))return
 const next=Folds.play(level,steps,selected[0])
 if(!next)return
 steps=next
 resetPick()
 ring(ended()?'end':'cut',steps.length-1)
 persist()
 redraw(true)
}
for(let i=0;i<36;i++){
 const b=document.createElement('button')
 b.dataset.i=String(i)
 b.addEventListener('click',()=>choose(i))
 b.addEventListener('pointerenter',e=>{
  if(e.pointerType==='touch'||selected.length||ended()||rollback||reason)return
  if(Folds.left(level,steps).includes(i)){
   hover=i;const g=group(i);Craft.preview($('guide'),level,g,good(g),true)
  }
 })
 b.addEventListener('pointerleave',()=>{
  if(hover===i&&!selected.length&&!ended()){hover=null;Craft.preview($('guide'),level,[],false)}
 })
 b.addEventListener('keydown',e=>{
  const key=e.key
  if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End'].includes(key))return
  e.preventDefault()
  const row=Math.floor(i/6)*6
  const j=({ArrowUp:Math.max(i-6,i%6),ArrowDown:Math.min(i+6,30+i%6),ArrowLeft:Math.max(row,i-1),ArrowRight:Math.min(row+5,i+1),Home:row,End:row+5})[key]
  cells[roving].tabIndex=-1;roving=j;cells[j].tabIndex=0;cells[j].focus()
 })
 cells.push(b);$('grid').append(b)
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!$('info').open&&!ended()){resetPick();paint()}
})
$('undo').onclick=()=>{
 if(!steps.length||ended())return
 roving=steps.at(-1)[0];steps.pop();undoCount++
 resetPick();ring('back');persist();redraw()
}
$('snip').onclick=cut
$('hint').onclick=()=>{
 if(ended()||rollback||reason==='hint')return
 const pick=Folds.hint(level,steps)
 if(!pick)return
 resetPick();hints++;ring('help')
 if(pick.back)rollback=pick.back
 else {selected=pick.group;roving=selected[0];reason='hint'}
 persist();stamp();paint()
}
$('sound').onclick=()=>{sound=!sound;write('sound',sound);ring('tap');renderSound();stamp()}
$('lang').onclick=()=>{
 zh=!zh;write('lang',t('en','zh'))
 try{const u=new URL(location.href);u.searchParams.set('lang',t('en','zh'));history.replaceState(null,'',u)}catch{}
 put('msg','');$('result').hidden=true
 redraw()
}
$('today').onclick=()=>{if(current()!==q)loadPuzzle(current())}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)stamp()})
setInterval(stamp,30000)
function victory(){
 put('lit',practice?t('Lantern relit','燈花又亮了'):t('Your lantern is lit','今天的燈，亮了'))
 put('score',t(steps.length+' cuts · '+undoCount+' step'+(undoCount===1?'':'s')+' back · '+hints+' hint'+(hints===1?'':'s'),'剪了 '+steps.length+' 次・復原 '+undoCount+' 步・提示 '+hints+' 次'))
 const n=stretch()
 put('history',practice?t('Practice round. Your first result is safe.','這次是重玩，保留第一次通關紀錄。'):privateMode?t('Save a card to remember this puzzle.','可以存一張燈花卡留念。'):t(n===1?'Day one of your streak.':n+' days in a row','連續點亮 '+n+' 天'))
 button('share','card',t('Copy result','複製成績'))
 button('save','down',t('Save card','存燈花卡'))
 button('replay','redo',t('Play again','再剪一次'))
 put('more',t('24 free puzzles →','免費玩 24 關 →'))
 $('more').href='../?lang='+t('en','zh')
 put('host',t('Hosting an event? Try the separate workshop demo →','想辦活動？試玩另一款「燈花工房」活動版 →'))
 $('host').href='../../lantern-workshop/#'+t('en','zh')
 label('result',t('Your result','成績'))
}
$('replay').onclick=()=>{loadPuzzle(q,true);cells[roving].focus({preventScroll:true})}
$('share').onclick=async()=>{
 const s=t('A Snip of Light Daily','一剪燈花・每日一燈')+' #'+issue(q)+' · '+dayName(q)+(practice?t(' (practice)','（重玩）'):'')+'\n'+'✦'.repeat(steps.length)+'\n'+$('score').textContent+'\n'+url
 try{await navigator.clipboard.writeText(s);put('msg',t('Copied without spoilers.','已複製，不含解法。'));$('result').hidden=true}
 catch{$('result').value=s;$('result').hidden=false;$('result').focus();$('result').select();put('msg',t('Select and copy this text.','請選取下方文字複製。'))}
}
function card(){
 const canvas=document.createElement('canvas')
 canvas.width=1080;canvas.height=1350
 const c=canvas.getContext('2d')
 const {line,dot,oct,grad,rhomb,glow}=Craft
 c.fillStyle=grad(c,0,0,780,1350,['#071c25','#0c4741','#062c2e','#001b22'])
 c.fillRect(0,0,1080,1350)
 c.fillStyle=glow(c,540,622,620,'#e2ac612b','#0b1f2900');c.fillRect(0,0,1080,1350)
 const gold='#e4b66c',cream='#fff0cd'
 for(const pad of [35,45]){
  oct(c,pad,pad,1080-pad*2,1350-pad*2,48);c.strokeStyle=gold;c.lineWidth=pad===35?4:1.5;c.stroke()
 }
 for(let j=0;j<2;j++){
  const x=j?1035:45
  for(const y of [136,226,1124,1214])rhomb(c,x,y,7,gold)
 }
 for(let i=0;i<79;i++){
  const x=80+mod(i*383+q*31,920),y=220+mod(i*83+q*7,870)
  if((x-540)**2+(y-646)**2>462**2)rhomb(c,x,y,i%3+1,'#ffe0a078')
 }
 c.textAlign='center';c.textBaseline='middle'
 const display=zh?'LumenHan,"Songti TC","PMingLiU",serif':'LumenDisplay,Georgia,serif'
 function title(s,y,size,col,family){c.fillStyle=col;c.font=size+'px '+family;c.fillText(s,540,y,908)}
 title(t('DAILY LANTERN  ','每日一燈  ')+'#'+issue(q)+'    ·    '+dayName(q),108,30,gold,'system-ui,sans-serif')
 title(t('A Snip of Light','一剪燈花'),188,77,cream,display)
 Souvenir.draw(c,540,660,418,art,index())
 for(const a of [-1,1]){
  line(c,540+100*a,1110,540+294*a,1110,gold,2)
  rhomb(c,540+310*a,1110,6,gold)
 }
 for(let i=0;i<steps.length;i++)rhomb(c,540+(i-(steps.length-1)/2)*27,1110,8,'#ffde87')
 title($('score').textContent+(practice?t(' · Practice','・重玩'):''),1172,35,cream,'system-ui,sans-serif')
 title(url.slice(8),1247,26,gold,'system-ui,sans-serif')
 return canvas
}
$('save').onclick=async()=>{
 try{
  await document.fonts.ready
  const image=card(),file='Snip-of-Light-'+dayName(q)+'.png'
  const blob=await new Promise(resolve=>image.toBlob(resolve,'image/png'))
  if(!blob)throw Error()
  const a=document.createElement('a')
  a.href=URL.createObjectURL(blob);a.download=file
  document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(a.href),60000)
  put('msg',t('If a picture opens, hold it to save.','若開啟圖片，長按即可儲存。'))
 }catch{put('msg',t('Could not export. You can still take a screenshot.','本次無法存圖，也可以截圖保留。'))}
}
function sample(k){
 const cells=Folds.group(6,k,1)
 let body=''
 for(let i=0;i<36;i++)body+='<circle cx="'+(3+i%6*6)+'" cy="'+(3+Math.floor(i/6)*6)+'" r="'+(cells.includes(i)?2.65:1.13)+'" stroke="none" fill="'+(cells.includes(i)?'#ffe398':'#63918b')+'"/>'
 return svg(body,36)
}
function modal(guide){
 put('head',guide?t('How to play','怎麼剪？'):t('Credits','製作與授權'))
 put('resume',t('Back to the lantern','回到燈花'))
 label('dismiss',t('Close','關閉'))
 let content=''
 if(guide){
  content='<p>'+t('Read the folds from left to right. Tap a gold diamond to see which diamonds will stack. Tap a highlighted one again, or press Snip.','從左到右照圖案摺。點一顆金色菱形，預覽會疊在一起的菱形。再點框內任一顆，或按「剪下」。')+'</p><p>'+t('Every partner must be gold. A red cross means a partner is missing. Keep some diamonds for later folds. Undo is unlimited.','同組都要有金色菱形才剪得下去，紅叉表示湊不齊。記得留給後面的摺法。可以不限次復原。')+'</p>'
  for(const k of new Set(level.order))content+='<div class="rule">'+foldIcon(k)+sample(k)+'<span><b>'+foldName(k)+'</b>'+rule(k)+'</span></div>'
  content+='<small>'+$('key').textContent+'</small>'
 }else{
  content='<p>'+t('By RowReceipt with OpenAI Codex. AI collaboration includes the game design, code, text, geometric paper artwork and synthesized audio. The village background was created with an OpenAI image model.','RowReceipt 與 OpenAI Codex 協作，包含遊戲設計、程式、文案、幾何剪紙圖樣及合成音效。村落背景使用 OpenAI 圖像模型製作。')+'</p><p>'+t('One puzzle worldwide at 00:00 UTC, from a calendar of 3,654 puzzles. Progress and settings are kept in this browser if storage is available. Only your first solve is recorded.','全球每天 UTC 零時換題，題庫共 3,654 題。瀏覽器允許時，進度與設定保存在這台裝置，只記第一次通關。')+'</p><p>'+t('Font licences','字型授權')+' · <a href="OFL-Fraunces.txt" target="_blank" rel="noopener">Fraunces</a> / <a href="OFL-NotoSerifTC.txt" target="_blank" rel="noopener">Noto Serif TC</a></p>'
 }
 $('copy').innerHTML=content
 $('info').showModal()
 $('info').scrollTop=0
}
$('how').onclick=()=>modal(true)
$('about').onclick=()=>modal(false)
$('resume').onclick=$('dismiss').onclick=()=>$('info').close()
loadPuzzle(current())
})()
