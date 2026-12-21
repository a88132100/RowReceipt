'use strict';
(()=>{
const items=[["珍珠奶茶","Bubble tea","第一口飲料","First sip",[[3.5,"珍珠啵","Bubble pop"],[19.7,"杯底落桌","Cup tap"],[39,"亮音","Chime"]]],["小籠包","Dumpling","掀蓋公布答案","The big reveal",[[7,"蓋子一震","Lid thump"],[9,"竹蓋輕叩","Bamboo tap"],[19,"第一聲叮","First chime"]]],["鯛魚燒","Taiyaki","下一攤轉場","Next stop",[[3,"撥弦","Pluck"],[20.7,"水泡","Bubble"],[42.5,"落地","Landing"]]],["布丁","Pudding","軟嫩口感","A little wobble",[[8,"彈一下","Wobble"],[17.22,"再彈一次","Rebound"],[44,"瓷盤聲","Plate clink"]]],["鹽酥雞","Fried chicken","咬下酥脆外皮","Crunchy bite",[[9.36,"第一口","First crunch"],[14,"脆裂尾音","Last crack"],[24,"高音","High note"]]],["糖葫蘆","Candied fruit","私藏名單亮相","A favourite",[[3,"玻璃音","Glass note"],[21,"心跳","Heartbeat"],[42,"比心亮音","Sparkle"]]],["滷肉飯","Pork rice","剖開滷蛋","Egg reveal",[[10.14,"蛋殼響","Crack"],[15,"第一個啵","First pop"],[21,"亮音","Chime"]]],["芒果冰","Mango ice","冰匙挖下去","Dig in",[[4,"刨冰聲","Ice scrape"],[7.426,"金屬匙","Spoon tap"],[20.238,"清脆高音","Glass note"]]],["牛肉麵","Beef noodles","夾起長麵條","Noodle pull",[[2.7,"竹筷聲","Chopsticks"],[23.65,"亮音","Chime"],[32,"吸麵聲","Slurp"]]],["起司熱狗","Cheese dog","拉絲到極限","Cheese pull",[[5,"咬下","Bite"],[7.31,"拉長音","Stretch"],[53,"回彈","Snap back"]]],["臭豆腐","Stinky tofu","兩顆眼淚","Two teardrops",[[1.547,"下滑音","Pitch drop"],[28,"第一滴","First drop"],[48,"第二滴","Second drop"]]],["地瓜球","Yam puffs","三個重點依序出現","Three quick points",[[3.4,"第一跳","Hop one"],[11.95,"第二跳","Hop two"],[21.5,"第三跳","Hop three"]]]], waves=[[0,4,14,24,35,76,63,74,70,60,90,67,64,69,80,86,67,49,45,88,66,51,47,91,85,61,42,32,24,91,84,72,100,92,72,60,53,96,92,68,51,37,26,19,12,5,4,3,2,1,0,0,0,0,0,0,0,0,0,1,3,95,90,70,54,76,67,63,59,56,53,79,78,71,67,66,64,64,78,79,70,67,63,59,56,51,49,48,46,44,40,39,39,37,36,33,31,31,20,6],[0,1,8,74,59,52,82,67,68,63,80,100,99,90,83,92,76,75,73,68,68,88,95,94,80,76,72,73,72,66,64,86,87,75,77,76,76,65,87,84,82,77,73,70,70,80,76,69,67,66,64,60,58,59,60,59,58,56,53,49,47,46,45,42,40,37,35,32,31,29,29,28,28,26,25,22,24,37,38,54,55,40,43,36,36,23,29,18,10,8,83,72,59,49,42,53,45,27,11,4],[0,0,0,1,9,67,64,63,58,55,76,74,69,60,56,89,86,100,100,98,91,91,88,90,84,91,78,85,72,67,48,60,46,42,93,83,72,54,45,36,26,20,16,86,74,62,50,44,32,25,18,43,85,69,55,45,34,27,20,18,20,22,42,42,66,56,52,60,47,44,94,96,80,55,53,42,57,60,61,77,57,49,42,38,36,30,30,27,24,22,21,19,17,16,15,13,9,3,2,1],[0,0,0,0,3,70,67,62,55,52,46,79,74,75,92,98,94,94,98,94,96,100,90,84,68,50,32,23,24,80,85,86,83,85,85,87,85,82,80,71,58,33,17,16,58,75,77,77,73,77,77,77,76,69,62,49,35,21,12,35,64,65,66,65,66,82,77,74,72,63,52,46,26,73,69,64,57,51,46,42,63,66,65,63,61,59,58,55,50,46,44,42,41,40,39,39,34,30,21,6],[0,8,36,42,47,43,62,65,62,67,73,57,53,52,94,100,99,91,96,95,83,69,55,83,80,80,67,61,67,44,50,46,39,63,68,54,50,45,44,38,60,69,58,53,48,73,59,54,43,61,51,47,56,51,45,42,70,59,51,42,67,56,50,42,46,46,56,28,65,72,63,85,83,64,58,62,51,36,33,46,47,46,29,41,40,50,29,11,44,13,8,7,5,3,1,0,0,0,0,0],[0,0,1,1,7,91,96,98,83,74,68,61,56,98,93,100,86,79,71,64,59,94,98,99,96,85,75,71,69,63,97,93,78,78,75,96,82,78,65,64,61,77,70,91,85,76,69,64,54,49,55,55,54,56,53,85,74,75,67,53,87,72,70,65,61,53,74,64,49,43,66,64,62,58,56,54,64,65,60,57,56,56,53,49,47,45,46,46,44,42,39,38,38,37,35,33,31,31,21,6],[0,0,0,0,6,73,62,50,46,39,34,74,59,47,40,37,73,98,99,81,79,74,77,64,60,100,88,67,59,88,81,63,52,44,35,67,65,63,61,57,54,52,75,74,72,69,64,63,62,78,77,73,66,62,62,81,83,78,75,70,62,77,71,68,65,56,58,57,56,54,53,52,52,49,48,42,43,38,30,26,26,26,27,61,55,44,55,51,44,36,27,25,21,18,16,13,7,3,2,0],[0,0,0,0,0,1,26,62,69,84,59,68,83,92,81,88,87,97,86,70,70,76,74,83,82,80,68,75,70,60,44,34,32,86,84,80,74,69,60,53,91,88,82,76,71,67,66,100,96,89,86,75,87,76,70,70,76,71,67,61,56,52,53,52,51,45,36,29,29,33,34,35,34,32,29,23,15,16,19,20,20,19,16,63,70,63,63,60,55,51,51,46,44,41,39,37,31,24,9,3],[0,0,1,3,100,95,83,69,96,91,89,79,73,73,91,71,70,81,86,73,80,78,83,84,73,81,90,85,76,66,58,54,48,45,41,38,35,30,28,65,64,59,56,54,52,50,49,48,47,45,43,40,39,38,38,62,55,52,70,72,74,73,74,81,78,65,85,70,79,86,79,76,77,72,79,72,78,75,47,52,42,27,18,13,7,3,2,1,1,5,70,56,46,42,37,31,24,13,5,2],[0,0,0,0,0,39,56,60,100,96,100,77,53,75,75,76,81,84,82,81,78,82,81,81,83,82,82,79,79,78,82,82,78,83,76,73,67,53,44,32,17,62,62,54,49,45,43,41,67,64,54,51,47,41,39,36,33,30,28,25,23,21,20,18,17,14,21,57,61,66,64,66,66,64,66,64,64,65,60,57,51,43,31,23,16,9,6,5,77,66,78,61,52,36,28,20,14,9,4,2],[0,0,26,62,65,66,66,64,66,68,69,69,67,60,54,50,37,31,15,44,61,61,62,61,63,64,64,67,67,67,67,65,62,56,48,40,29,21,24,52,62,62,62,63,64,63,94,100,90,80,76,83,75,71,69,64,59,55,48,39,33,26,19,12,6,4,3,2,1,0,0,0,0,0,0,0,1,1,2,17,93,75,67,60,64,66,46,38,30,24,19,14,9,5,3,2,1,0,0,0],[0,0,0,1,3,83,90,89,87,74,65,53,43,70,56,39,31,27,23,78,92,84,100,83,71,58,49,69,58,45,37,30,22,19,14,83,91,84,100,83,66,55,48,69,56,48,38,28,20,74,59,53,70,62,52,38,34,26,23,15,10,4,3,2,1,1,0,0,0,0,0,0,0,0,0,5,71,62,49,68,61,53,40,31,74,63,54,71,62,52,38,33,29,21,16,11,5,3,2,1]];
const $=id=>document.getElementById(id);
const two=n=>String(n).padStart(2,'0'), FRAME_FOR_POSTER=30;
const byPair=(zh,en)=>english?en:zh;
const text=(id,x)=>{$(id).textContent=x};
const labels=[...document.querySelectorAll('[data-en]')].map(el=>[el,el.textContent,el.dataset.en]);
const title=document.title, menu=[...$('grid').querySelectorAll('button')];
let active=1,beat=1,english=location.hash.endsWith('en'),muted=false,video=$('film'),snippet='',loadId=0,watch=0,ani=0,manualId=0,position=FRAME_FOR_POSTER,awaiting=null,ready=false;
const hashMatch=location.hash.match(/^#(0[1-9]|1[0-2])(?:-en)?$/);
if(hashMatch){ active=Number(hashMatch[1])-1;beat=active===1?1:0 }
function sound(){return items[active][4][beat]}
function labelOf(data){return data[english?1:0]}
function cueOf(c){return c[english?2:1]}
function publicLink(){
 const hash='#'+two(active+1)+(english?'-en':'');
 if(location.hash!==hash){try{history.replaceState(null,'',hash)}catch{}}
}
function paintPos(index){
 const frame=Math.max(0,Math.min(59,Math.floor(index)));
 position=frame;$('scrub').value=frame;text('pos',two(frame)+' / 59');$('needle').style.left=(frame*99.5/59)+'%';
 $('scrub').setAttribute('aria-valuetext',byPair('第 '+frame+' 格，共 60 格，從 0 起算','Frame '+frame+' of 59, starting at 0'));
}
function updatePlay(){
 const running=ready&&!video.paused&&!video.ended;
 $('play').classList.toggle('on',running);
 text('playLabel',running?byPair('暫停','Pause'):video.ended?byPair(muted?'重播 2 秒':'再聽 2 秒','Replay'):muted?byPair('試播 2 秒','Play 2s'):byPair('試聽 2 秒','Play 2s'));
 text('mute',muted?byPair('有聲','Sound'):byPair('靜音','Mute'));
 $('mute').setAttribute('aria-pressed',String(muted));$('mute').setAttribute('aria-label',byPair('將試看片靜音','Mute preview'));
}
function pause(){video.pause();cancelAnimationFrame(ani);updatePlay()}
function playhead(){
 if(!ready||video.ended||video.paused)return;
 paintPos(video.currentTime*30+.0001);ani=requestAnimationFrame(playhead)
}
function seekFrame(f){
 const v=video;
 f=Math.max(0,Math.min(59,Math.floor(f)));pause();paintPos(f);
 if(!ready){awaiting=f;return}
 awaiting=null;
 try{v.currentTime=(f+.40)/30}catch{return}
 if(v.readyState>=2&&!v.seeking)$('poster').hidden=true;
}
function errorText(kind){
 $('playErr').hidden=false;$('retry').hidden=kind!=='source';
 text('playErr',kind==='play'?byPair('未能播放，請再點一次試聽。','Tap Play to try again.'):byPair('這裡無法載入影片。可改看頁尾原版示範，照常使用時間換算。','Video unavailable. Use the full reel below. The cue calculator still works.'))
}
function loadFilm(n){
 const id=++loadId;clearTimeout(watch);$('retry').hidden=true;
 pause();ready=false;awaiting=null;$('playErr').hidden=true;$('poster').src=two(n+1)+'.jpg';$('poster').hidden=false;
 paintPos(FRAME_FOR_POSTER);$('play').disabled=true;updatePlay();
 const test=document.createElement('video');
 let fmts=test.canPlayType('video/mp4; codecs="avc1.4D401F, mp4a.40.2"')?['.mp4','.webm']:['.webm','.mp4'];
 function attempt(){
  if(loadId!==id)return;
  const ext=fmts.shift();
  if(!ext){++loadId;video.pause();video.removeAttribute('src');video.load();ready=false;$('play').disabled=true;updatePlay();errorText('source');return}
  const prev=video,v=video=document.createElement('video');
  v.id='film';v.width=432;v.height=768;v.preload='auto';v.playsInline=true;v.defaultMuted=true;v.muted=true;v.setAttribute('aria-label',labelOf(items[active])+byPair('動作示範',' preview'));
  prev.replaceWith(v);prev.removeAttribute('src');prev.load();
  const only=fn=>()=>{if(v===video&&loadId===id)fn()};
  const onFailure=only(()=>{clearTimeout(watch);ready=false;$('poster').hidden=false;$('play').disabled=true;attempt()});
  v.addEventListener('error',onFailure,{once:true});
  watch=setTimeout(onFailure,7200);
  v.addEventListener('loadedmetadata',only(()=>{clearTimeout(watch);ready=true;v.muted=muted;$('play').disabled=false;if(awaiting!==null)seekFrame(awaiting);updatePlay()}),{once:true});
  v.addEventListener('seeked',only(()=>{$('poster').hidden=true;updatePlay()}));
  v.addEventListener('playing',only(()=>{cancelAnimationFrame(ani);$('poster').hidden=true;$('playErr').hidden=true;updatePlay();playhead()}));
  v.addEventListener('pause',only(()=>{cancelAnimationFrame(ani);updatePlay()}));
  v.addEventListener('ended',only(()=>{if(v.ended){pause();paintPos(59)}}));
  v.src=two(n+1)+ext;
 }
 attempt()
}
async function start(){
 const v=video;
 if(!ready)return;
 if(!v.paused&&!v.ended){pause();return}
 try{
  v.muted=muted;v.currentTime=0;paintPos(0);await v.play()
 }catch(e){if(v!==video||e.name==='AbortError')return;errorText('play');updatePlay()}
}
function drawTrack(){
 const wave=waves[active];
 $('bars').setAttribute('d',wave.map((y,j)=>{let m=Math.max(.6,y*.228);return 'M'+(j*4+1)+' '+(24-m)+'h2.6v'+(m*2)+'h-2.6Z'}).join(' '));
}
function marks(){
 const el=$('sounds');el.replaceChildren();
 items[active][4].forEach((m,i)=>{
  const b=document.createElement('button');b.type='button';b.className='mark';
  const span=document.createElement('span');span.textContent=cueOf(m);
  const sec=document.createElement('small');sec.textContent=(m[0]/30).toFixed(3)+'s';
  b.append(span,sec);b.addEventListener('click',()=>{beat=i;selectBeat();seekFrame(Math.round(m[0]))});el.append(b)
 })
}
function selectBeat(){
 [...$('sounds').children].forEach((s,i)=>s.setAttribute('aria-pressed',String(i===beat)));
 $('pin').style.left=sound()[0]*100/60+'%'; recalculate()
}
function resetCopy(){
 manualId++;$('copy').disabled=false;$('manual').hidden=true;text('copy',byPair('複製剪點','Copy cue'))
}
function timecode(f,rate){
 return [Math.floor(f/rate/60),Math.floor(f/rate)%60,f%rate].map(two).join(':')
}
function recalculate(){
 resetCopy();const raw=$('time').value.trim().replace(/[０-９]/g,x=>String(x.charCodeAt(0)-65296)).replace(/．/,'.');
 const rate=Number($('fps').value),snd=sound(),name=labelOf(items[active]),hit=cueOf(snd);
 const ok=/^(?:\d{1,4}(?:\.\d{1,3})?|\.\d{1,3})$/.test(raw)&&Number(raw)<3600&&[24,25,30,50,60].includes(rate);
 text('label',byPair('從這裡放 · 分秒格','Clip in · MM:SS:FF'));
 $('time').setAttribute('aria-invalid',String(!ok));$('copy').disabled=!ok;
 if(!ok){
  text('answer','—');text('hint',byPair('請輸入 0 到 3599.999 秒，最多三位小數。','Enter 0–3599.999 seconds, up to three decimal places.'));snippet='';return
 }
 const msec=Math.round(Number(raw)*1000);
 const target=Math.floor((msec*rate+500)/1000);
 const offset=Math.floor((Math.round(snd[0]*1000)*rate+15000)/30000);
 const cut=target-offset,tc=timecode(Math.max(0,cut),rate),at=timecode(target,rate);
 const phrase=cut<0?
   byPair('從 0 秒開始，在專案中先剪掉片頭 '+(-cut)+' 格，讓「'+hit+'」對準 '+at+'。','Start at zero. Trim '+(-cut)+' timeline frames from the front so '+hit+' falls at '+at+'.'):
   byPair('提早 '+offset+' 格放入素材，「'+hit+'」就會對上 '+at+'。','Start '+offset+' frames early for '+hit+' at '+at+'.');
 text('answer',tc);text('hint',phrase);
 snippet=byPair('夜市有戲','Night Market')+' '+two(active+1)+' · '+name+' · '+rate+' fps\n'+byPair('入點 ','Clip in ')+tc+' · '+byPair('原速','Normal speed')+'\n'+phrase
}
function setLanguage(){
 document.documentElement.lang=english?'en':'zh-Hant';document.title=english?'Night Market · Cue desk for video editors | RowReceipt':title;
 labels.forEach(([tag,zh,en])=>{tag.textContent=byPair(zh,en)});
 $('lang').lang=english?'zh-Hant':'en';text('lang',byPair('EN','繁中'));$('lang').setAttribute('aria-label',byPair('Switch to English','切換繁體中文'));
 $('grid').setAttribute('aria-label',byPair('選小吃','Choose a snack'));
 $('sounds').setAttribute('aria-label',byPair('選一個聲音','Choose a sound'));
 $('scrub').setAttribute('aria-label',byPair('在 60 格預覽中移動','Seek within 60 preview frames'));
 $('editor').href=english?'../#en':'../';paintPos(position);
 menu.forEach((b,i)=>b.querySelector('b').textContent=labelOf(items[i]));
 if(!$('playErr').hidden)errorText(ready?'play':'source');
 syncLabels();updatePlay()
}
function syncLabels(){
 const item=items[active];
 text('what',labelOf(item));text('use',item[english?3:2]);
 menu.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===active)));
 video.setAttribute('aria-label',labelOf(item)+byPair('動作示範',' preview'));
 drawTrack();marks();selectBeat()
}
function choose(i){
 if(i!==active){active=i;beat=i===1?1:0;loadFilm(active);syncLabels();publicLink()}
 else{seekFrame(FRAME_FOR_POSTER)}
}
menu.forEach((el,i)=>el.addEventListener('click',e=>{choose(i);if(e.detail>0&&$('poster').parentElement.getBoundingClientRect().top<-12){document.querySelector('.desk').scrollIntoView({block:'start',behavior:'instant'})}}));
$('lang').onclick=()=>{english=!english;setLanguage();publicLink()};
$('retry').onclick=()=>{loadFilm(active);const v=video;v.muted=muted;v.play().catch(()=>{if(v===video&&ready&&v.paused)errorText('play')})};
$('play').onclick=start;$('mute').onclick=()=>{muted=!muted;video.muted=muted;updatePlay()};
$('scrub').addEventListener('input',()=>seekFrame(Number($('scrub').value)));
$('time').addEventListener('input',recalculate);$('fps').onchange=recalculate;
$('copy').onclick=async()=>{
 if(!snippet)return;
 const id=++manualId,old=snippet;
 try{
  await navigator.clipboard.writeText(old);
  if(id===manualId){text('copy',byPair('已複製 ✓','Copied ✓'));$('manual').hidden=true}
 }catch{
  if(id!==manualId)return;
  $('manual').hidden=false;$('note').value=old;$('note').focus();$('note').select()
 }
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('pagehide',pause);
window.addEventListener('hashchange',()=>{
 const m=location.hash.match(/^#(0[1-9]|1[0-2])(-en)?$/);
 if(!m&&location.hash!=='#en'&&location.hash!=='')return;
 const next=m?Number(m[1])-1:1;
 english=location.hash.endsWith('en');if(active!==next){active=next;beat=active===1?1:0;loadFilm(active)}setLanguage();
});
loadFilm(active);setLanguage()
})();
