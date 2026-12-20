'use strict'
;(()=>{
const letters='ABC'
const rounds=[
 {seed:8,rule:'Q'},
 {seed:1,rule:'H'},
 {seed:12,rule:'O'}
]
const options=['Q','O','H']
const coord=i=>'ABCD'[i%4]+(1+Math.floor(i/4))
function turns(i,style){
 const x=i%4,y=Math.floor(i/4)
 const quarter=x*4+3-y
 if(style==='Q')return [i,quarter,15-i,15-quarter]
 if(style==='O')return [i,15-i]
 if(style==='H')return [i,4*y+3-x]
 return []
}
const boardPos=i=>[100+100*(i%4),114+100*Math.floor(i/4)]
function solve(index,choice){
 const {seed,rule}=rounds[index]
 const targets=turns(seed,rule),attempt=turns(seed,choice)
 const hit=attempt.filter(p=>targets.includes(p))
 const extra=attempt.filter(p=>!targets.includes(p))
 const missing=targets.filter(p=>!attempt.includes(p))
 return {seed,rule,targets,hit,extra,missing,attempt,correct:!extra.length&&!missing.length}
}
function picture(index,choice='',sheet=false){
 const {seed,targets,attempt,hit,extra}=solve(index,choice)
 let flowers='',cells='',arcs=''
 for(let j=0;j<8;j++)flowers+='<path transform="rotate('+j*45+')" d="M0 -3 Q-19 -19 0 -39 Q19 -19 0 -3Z"/>'
 for(let i=0;i<16;i++){
  let [x,y]=boardPos(i)
  let mark=hit.includes(i),bad=extra.includes(i),lit=targets.includes(i)
  const fill=sheet?'none':mark?'#155158':bad?'#79251b':lit?'#7a1818':'url(#redink)'
  let glyph=''
  if(i===seed)glyph='<g fill="'+(sheet?'none':'#ffe6a0')+'" stroke="'+(sheet?'#171817':'#fff3ca')+'" stroke-width="2">'+flowers+'</g><circle r="10" fill="'+(sheet?'white':'#882217')+'"/><path d="M0 -7 L7 0 0 7 -7 0Z" fill="'+(sheet?'black':'#ffd67a')+'"/>'
  else if(lit)glyph=(sheet?'':'<circle r="46" fill="url(#aureole)"/><circle r="28" fill="none" stroke="#eaa852" stroke-width="1.4"/>')+'<path d="M0 -24 L24 0 0 24 -24 0Z" stroke="'+(sheet?'black':'#ffe4a4')+'" stroke-width="'+(sheet?3:1.8)+'" fill="none"/><path d="M0 -12 L12 0 0 12 -12 0Z" fill="'+(sheet?'#101010':'#fff3da')+'"/>'
  else if(!sheet&&!bad)glyph='<g fill="none" stroke="#621413" opacity=".62" stroke-width="2.7"><path d="M0 0 Q-25 -16 0 -33 Q25 -16 0 0 Q16 -25 33 0 Q16 25 0 0 Q25 16 0 33 Q-25 16 0 0 Q-16 25 -33 0 Q-16 -25 0 0Z"/></g>'
  if(bad)glyph='<path d="M-16 -16 L16 16 M-16 16 L16 -16" fill="none" stroke-linecap="round" stroke="#fff2da" stroke-width="6.5"/>'
  if(mark)glyph+='<circle class="orbit" r="42" fill="none" stroke="#bcf4dd" stroke-width="2"/><path d="M20 -34l5 5 11 -12" stroke="#efffee" fill="none" stroke-width="3.8" stroke-linecap="round"/>'
  cells+='<g transform="translate('+x+' '+y+')" class="'+(mark?'matched':bad?'missed':'plain')+'"><path d="M-38 -48 H38 L48 -38 V38 L38 48 H-38 L-48 38 V-38Z" fill="'+fill+'" stroke="'+(sheet?'#272927':mark?'#a4eed1':bad?'#ffedc7':'#dc8442')+'" stroke-width="'+(sheet?2:mark||bad?3.6:1.4)+'"/>'+glyph+'</g>'
 }
 if(sheet){
  let axes=''
  for(let i=0;i<4;i++){
   axes+='<text x="'+(100+i*100)+'" y="48">'+'ABCD'[i]+'</text><text x="24" y="'+(124+i*100)+'">'+(i+1)+'</text>'
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 468 478" aria-hidden="true"><g font-size="32" font-family="sans-serif" text-anchor="middle" fill="#161616">'+axes+'</g>'+cells+'</svg>'
 }
 if(choice==='Q'||choice==='O'){
  const [x,y]=boardPos(seed)
  const radius=Math.hypot(x-250,y-264)
  arcs='<circle cx="250" cy="264" r="'+radius+'" stroke="#ffedbc" stroke-width="2" stroke-dasharray="3 9" opacity=".78" fill="none"/>'
  if(choice==='O')arcs+='<path d="M'+x+' '+y+' L'+(500-x)+' '+(528-y)+'" fill="none" stroke="#fff2bc" stroke-width="2.5" stroke-dasharray="8 8"/>'
  arcs+='<g transform="translate(250 264)"><circle r="20" fill="#67211a" stroke="#ffcb78" stroke-width="2"/><path d="M-5 10 A11 11 0 1 1 11 0M6 -3L11 2L15 -4" fill="none" stroke="#ffd184" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>'
 }
 if(choice==='H')arcs='<path d="M250 65V463" stroke="#fff5c7" fill="none" stroke-width="3.5" stroke-dasharray="12 8"/>'
 let rivets=''
 for(let j=0;j<4;++j){
  rivets+='<g fill="#ffedba" font-size="16" font-family="Georgia,serif" font-weight="bold" text-anchor="middle"><text x="'+(100+j*100)+'" y="58">'+'ABCD'[j]+'</text><text x="42" y="'+(119+j*100)+'">'+(j+1)+'</text></g>'
 }
 for(let j=1;j<4;j++)for(let k=1;k<4;k++)rivets+='<path d="M0 -5l5 5 -5 5 -5 -5Z" fill="#fcb859" transform="translate('+(50+100*j)+' '+(64+100*k)+')"/>'
 return '<svg aria-hidden="true" focusable="false" viewBox="0 0 500 528" xmlns="http://www.w3.org/2000/svg">'+
 '<defs><linearGradient id="redink" x2="0" y2="1"><stop stop-color="#ad3829"/><stop offset="1" stop-color="#92251e"/></linearGradient>'+
 '<radialGradient id="aureole"><stop stop-color="#ffcc65" stop-opacity=".86"/><stop offset="1" stop-color="#ffc14b" stop-opacity="0"/></radialGradient>'+
 '<linearGradient id="stick" x2="0" y2="1"><stop stop-color="#f3a548"/><stop offset=".28" stop-color="#fcd695"/><stop offset=".55" stop-color="#9f421b"/><stop offset="1" stop-color="#4b2117"/></linearGradient>'+
 '<g id="pole"><rect x="56" y="-9" width="388" height="18" rx="7" fill="url(#stick)"/><path d="M76 -11h15v22H76zM409 -11h15v22h-15z" fill="#ffd48b"/><path d="M82 -11v22M418 -11v22" stroke="#b25624" stroke-width="3"/></g>'+
 '<g id="seam" stroke="#ffc778" fill="none" stroke-width="1.4"><path d="M48 0H452L474 22V442L452 464H48L26 442V22Z"/><path d="M55 8H445L466 29V435L445 456H55L34 435V29Z"/></g>'+
 '<g id="blossom"><path d="M0 0Q-9 -10 0 -15 Q9 -10 0 0 Q10 -9 15 0Q10 9 0 0Q9 10 0 15Q-9 10 0 0Q-10 9 -15 0Q-10 -9 0 0Z" fill="#ffd48a"/><path d="M0 -4L4 0 0 4 -4 0Z" fill="#fff4d6"/></g></defs>'+
 '<path fill="#6d1914" stroke="#d17036" stroke-width="7" d="M46 31H454L476 53V474L451 497H49L24 474V54Z"/>'+
 '<use href="#seam" y="32"/><use href="#pole" y="24"/><use href="#pole" y="504"/>'+
 '<use href="#blossom" x="43" y="50"/><use href="#blossom" x="457" y="50"/><use href="#blossom" x="43" y="478"/><use href="#blossom" x="457" y="478"/>'+
 rivets+cells+arcs+'</svg>'
}
const zh=document.documentElement.lang.startsWith('zh')
const fmt=(en,tw)=>zh?tw:en
const select=q=>document.querySelector(q)
const optionsUI=Array.from(document.querySelectorAll('[data-rule]'))
const tabs=Array.from(document.querySelectorAll('[data-task]'))
const labels=zh?{Q:'每次轉四分之一圈',O:'轉半圈',H:'左右對摺'}:{Q:'Quarter turns',O:'Half turn',H:'Left–right fold'}
let ix=0
let pick=''
let completed=new Set()
const coords=cells=>cells.map(coord).join(zh?'、':', ')
function draw(tell=false){
 const {targets,hit,extra,missing,correct,seed}=solve(ix,pick)
 select('#drawing').innerHTML=picture(ix,pick)
 select('#coordinates').textContent=fmt('Flower at '+coord(seed)+'. Diamonds at '+coords(targets.slice(1))+'. Columns A to D, rows 1 to 4, starting from the top left.','花朵在 '+coord(seed)+'，菱形在 '+coords(targets.slice(1))+'。從左上角算起，橫向為 A 到 D，直向為 1 到 4。')
 select('#number').textContent=letters[ix]
 select('#instruction').textContent=fmt('Start at the flower. Which pattern reaches '+(targets.length===4?'all three diamonds':'the diamond')+' without cutting an extra square?','從花朵出發，哪一種剪法能剪到'+(targets.length===4?'三個金色菱形':'那一個金色菱形')+'，又不會多剪？')
 for(let j=0;j<tabs.length;++j){
  tabs[j].setAttribute('aria-pressed',String(j===ix))
  const done=completed.has(j)
  tabs[j].classList.toggle('done',done)
  tabs[j].setAttribute('aria-label',fmt('Puzzle ','第 ')+letters[j]+fmt(done?', solved':'',done?' 題，已解開':' 題'))
 }
 for(let option of optionsUI){
  option.setAttribute('aria-pressed',String(pick===option.dataset.rule))
  option.classList.toggle('right',correct && pick===option.dataset.rule)
 }
 let message=fmt('Choose one pattern. You can try again.','選一種剪法試試，隨時可以再選。')
 if(pick){
  if(correct)message=fmt('That fits! ','剪對了！')+[
   fmt('Three quarter turns carry the flower to B1, D2 and C4.','從 A3 開始，每次轉四分之一圈，依序到 B1、D2、C4。'),
   fmt('B1 and C1 sit the same distance from the vertical fold.','B1 和 C1 到中央直摺線的距離一樣。'),
   fmt('A half turn takes A4 straight across the center to D1.','A4 繞著中心轉半圈，剛好到 D1。')
  ][ix]
  else if(!extra.length)message=fmt('That pair fits. Which pattern gets the other two as well?','剪對了一對！哪一種剪法能同時剪到另外兩格？')
  else message=fmt((extra.length===1?'One extra cut at ':'Extra cuts at ')+coords(extra)+'. '+(missing.length?'Try another pattern.':'Try fewer cuts.'),'叉號在 '+coords(extra)+'，'+(missing.length?'還有菱形沒剪到。':'這次多剪了，換一種剪法試試。'))
 }
 const label=fmt('Puzzle ','第 ')+letters[ix]+fmt('. ',' 題。')+(pick?labels[pick]+fmt('. ','。'):'')
 select('#feedback').textContent=message
 select('#feedback').dataset.kind=correct?'right':pick?'retry':'ask'
 select('#readout').textContent=fmt(hit.length+' of '+targets.length+' squares matched','對上 '+hit.length+' / '+targets.length+' 格')
 if(tell)select('#announce').textContent=label+(pick?message:select('#instruction').textContent+' '+select('#coordinates').textContent)
 const next=select('#next')
 next.hidden=!correct
 next.textContent=completed.size===3?fmt('See the explanation ↓','看解法 ↓'):fmt('Next puzzle →','下一題 →')
}
function change(j,move=false){ix=j;pick='';draw(true);if(move)optionsUI[0].focus({preventScroll:true})}
optionsUI.forEach(b=>b.addEventListener('click',()=>{
 pick=b.dataset.rule
 if(rounds[ix].rule===pick)completed.add(ix)
 draw(true)
 const box=select('.feedback').getBoundingClientRect()
 if(box.bottom>innerHeight-8 && innerHeight>390)window.scrollBy({top:box.bottom-innerHeight+12,behavior:'instant'})
}))
tabs.forEach((b,j)=>b.addEventListener('click',()=>change(j)))
select('#next').addEventListener('click',()=>{
 if(completed.size===3){
  select('#key').open=true
  select('#key summary').focus({preventScroll:true})
  select('#key').scrollIntoView({block:'center'})
 }else{
  const now=[1,2,3].map(i=>(i+ix)%3).find(j=>!completed.has(j))
  change(now,true)
 }
})
select('#start-over').addEventListener('click',()=>{completed.clear();change(0)})
select('#print').addEventListener('click',()=>window.print())
select('#print').hidden=false
select('#riddle-controls').hidden=false
const movie=select('video')
document.querySelectorAll('[data-mark]').forEach(b=>b.addEventListener('click',()=>{
 const seek=()=>{movie.currentTime=Number(b.dataset.mark)}
 if(movie.readyState>=1)seek()
 else movie.addEventListener('loadedmetadata',seek,{once:true})
 movie.play().catch(()=>{select('#playback').textContent=fmt('Use the play control on the video or read the transcript.','請用影片的播放鍵，或閱讀下方逐段說明。')})
 movie.focus({preventScroll:true});movie.scrollIntoView({block:'center'})
}))
draw()
})()
