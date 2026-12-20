'use strict';
const byId=id=>document.getElementById(id);
const player=byId('movie'),picks=['full','quiet'];
const state=byId('state');
let seq=0;
function draw(){
 const t=player.currentTime;
 const phase=t>=.25&&t<1.75?0:t>=2&&t<3.5?1:t>=3.75&&t<5.5?2:-1;
 [...byId('strips').children].forEach((el,k)=>el.classList.toggle('now',k===phase));
}
for(const name of picks){
 byId(name).addEventListener('click',()=>{
  const run=++seq,quiet=name==='quiet';
  player.pause();
  for(const btn of picks)byId(btn).setAttribute('aria-pressed',String(btn===name));
  byId('second').classList.toggle('off',quiet);
  byId('signal').textContent=quiet?'無聲':'有聲';
  state.textContent=quiet?'B 版只留下第一、三聲。字幕動畫仍有三句。':'A 版有三聲。第 2 秒的「少甜定走甜？」也有進場音效。';
  for(const src of player.querySelectorAll('source'))src.setAttribute('src',name+'.'+src.getAttribute('type').split('/')[1]);
  player.load();
  draw();
  const p=player.play();
  if(p&&p.catch)p.catch(()=>{if(run===seq)state.textContent='請按影片上的播放鍵。若無法播放，可用下方的影片連結或原始 WAV。'});
 });
}
['timeupdate','seeked','loadedmetadata','ended'].forEach(e=>player.addEventListener(e,draw));
player.addEventListener('error',()=>{if(player.error)state.textContent='影片暫時無法載入。請改用下方的影片連結，或下載兩份 WAV 比較。'});

const toggle=byId('toggle'),sound=byId('sound'),seek=byId('seek');
player.controls=false;byId('bar').hidden=false;
function prog(){
 const t=Math.min(player.currentTime||0,5.5);
 seek.value=String(t);
 seek.setAttribute('aria-valuetext',t.toFixed(2)+' 秒，總長 5.5 秒');
 byId('clock').value=t.toFixed(1)+' / 5.5';
 toggle.textContent=player.ended?'重播':player.paused?'播放':'暫停';
}
function pauseResume(){
 if(player.ended||player.paused){
  if(player.ended)player.currentTime=0;
  const play=player.play();
  if(play&&play.catch)play.catch(err=>{if(err.name!=='AbortError')state.textContent='無法直接播放，請試下方的影片連結。'});
 }else player.pause();
}
toggle.addEventListener('click',pauseResume);
player.addEventListener('click',pauseResume);
seek.addEventListener('input',()=>{if(Number.isFinite(player.duration))player.currentTime=+seek.value;prog()});
sound.addEventListener('click',()=>{player.muted=!player.muted});
player.addEventListener('volumechange',()=>{
 sound.setAttribute('aria-label',player.muted?'開聲':'靜音');
 sound.textContent=player.muted?'開聲':'靜音';
});
['loadstart','loadedmetadata','play','timeupdate','pause','ended','seeked'].forEach(e=>player.addEventListener(e,prog));
prog();
