(()=>{
'use strict';
const material={"s":[{"n":1,"a":133,"b":1567,"t":"五千筆名單"},{"n":2,"a":1667,"b":3733,"t":"怎麼少了七百五十筆？"},{"n":3,"a":4000,"b":5700,"t":"先看這兩行"},{"n":4,"a":5733,"b":8533,"t":"信箱一樣，電話卻不同"},{"n":5,"a":8733,"b":10533,"t":"核對後，點一下"},{"n":6,"a":10533,"b":12200,"t":"改留第四行"},{"n":7,"a":12433,"b":14600,"t":"這裡有五百筆重複"},{"n":8,"a":14700,"b":17733,"t":"另外兩百五十筆，少了電話"},{"n":9,"a":17967,"b":21333,"t":"加上保留的四千兩百五十筆"},{"n":10,"a":21400,"b":23167,"t":"剛好五千筆"},{"n":11,"a":23433,"b":25200,"t":"下載對帳表"},{"n":12,"a":25233,"b":28900,"t":"這七百五十筆，原始行號都在"}],"d":[{"n":1,"a":133,"b":1567,"t":"A list of 5,000 contacts."},{"n":2,"a":1927,"b":3733,"t":"Why did 750 disappear?"},{"n":3,"a":4000,"b":5700,"t":"Start with these two."},{"n":4,"a":5733,"b":8533,"t":"Same email, different phone."},{"n":5,"a":8733,"b":10533,"t":"Check, then click."},{"n":6,"a":12433,"b":14600,"t":"Here are 500 duplicates."},{"n":7,"a":14700,"b":17733,"t":"Another 250 entries have no phone number."},{"n":8,"a":17967,"b":21333,"t":"Add the 4,250 we kept."},{"n":9,"a":21400,"b":23167,"t":"That makes 5,000."},{"n":10,"a":23433,"b":23993,"t":"Download the audit."},{"n":11,"a":25233,"b":28900,"t":"All 750 original row numbers are here."},{"n":12,"a":28960,"b":29560,"t":"Thanks!"}],"f":[{"n":1,"a":133,"b":1567,"t":"5,000 contacts."},{"n":2,"a":1667,"b":3733,"t":"Where did 750 go?"},{"n":3,"a":4000,"b":5700,"t":"Look at these two."},{"n":4,"a":5733,"b":8533,"t":"Same email, different phones."},{"n":5,"a":8733,"b":10533,"t":"Check, then click."},{"n":6,"a":10533,"b":12200,"t":"Keep row four."},{"n":7,"a":12433,"b":14600,"t":"500 duplicates here."},{"n":8,"a":14700,"b":17733,"t":"250 more lack a phone number."},{"n":9,"a":17967,"b":21333,"t":"Add the 4,250 we kept."},{"n":10,"a":21400,"b":23167,"t":"That makes 5,000."},{"n":11,"a":23433,"b":25200,"t":"Save the audit."},{"n":12,"a":25233,"b":28900,"t":"Find all 750 by source line."}]};
const $=s=>document.querySelector(s),many=s=>Array.from(document.querySelectorAll(s));
const zh=document.documentElement.lang==='zh-Hant',say=(cn,en)=>zh?cn:en;
const {s,d,f}=material,v=$('#v'),pic=$('#still'),bar=$('#bar'),under=$('#under'),modes=many('[data-s]'),rows=many('[data-i]');
const middle=[900,2800,4900],offset=8600,span=6000;
const overlap=q=>d.find(k=>Math.min(q.b,k.b)>Math.max(q.a,k.a));
const find=(i,j)=>j===0?d[i]:j===1?overlap(s[i]):f[i];
const gap=say('沒有對應英文','No matching line');
const notes=[
 [say('初稿 · 編號相同，內容錯位','Draft · right number, wrong line'),
  say('第 6 句應該告訴你留哪一行。照編號配，卻會讀到下一幕的「五百筆重複」。','Line 6 should tell you which row to keep. Matching cue numbers puts a count of 500 duplicates there instead.'),
  say('改用時間比對','Match by time')],
 [say('初稿 · 第 6 句空了 1.667 秒','Draft · a 1.667 s gap at line 6'),
  say('英文字軌沒有這句。「五百筆重複」其實從 12.433 秒才開始，正好對到中文第 7 句。','No English cue covers “改留第四行”. The count of 500 starts at 12.433, matching Chinese line 7.'),
  say('補上第 6 句','Restore the line')],
 [say('修稿 · 保留第 4 行','Final · keep row four'),
  say('補回指令，縮短下一句，刪掉片尾多出的 Thanks!。總數仍然是 12 句。','The edit restores the instruction, shortens the next cue and drops a stray “Thanks!” at the end. Still twelve lines.'),
  say('試剪這三句','Try the edit')]
];
let armed=false,watchdog=0,useVideo=false,method=1,position=2800,first=true,broken=false,af=0,waiting=null,stillIndex=5,current=-9;
const display=ms=>'00:'+String(Math.floor(ms/1000)).padStart(2,'0')+'.'+String(ms%1000).padStart(3,'0');
const onlyStill=i=>{
 if(i!==stillIndex){pic.src='still-'+(i+1)+'.jpg';stillIndex=i}
 pic.alt=say('原片第 '+(i+1)+' 句截圖，','Still for line '+(i+1)+', ')+s[i].t;
 pic.hidden=false;v.hidden=true;
};
function paint(t){
 position=Math.min(span-1,Math.max(0,Math.round(t)));
 const now=offset+position;
 const i=[4,5,6].find(k=>s[k].a<=now&&now<s[k].b)??-1;
 bar.value=position;
 const tc=display(now);
 $('#clock').textContent=tc;
 bar.setAttribute('aria-valuetext',tc);
 if(current===i)return;
 current=i;
 rows.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k+4)));
 const line=i<0?null:find(i,method);
 under.textContent=line?line.t:i<0?'':say('英文空白','No English caption');
 under.lang=line?'en':document.documentElement.lang;
 under.classList.toggle('empty',!line);
}
function health(){
 clearTimeout(watchdog);
 if(broken||!useVideo)return;
 const start=performance.now();
 function check(){
  if(broken||!useVideo||v.readyState>=2&&!v.seeking)return;
  const elapsed=performance.now()-start;
  if(elapsed>7500||(!v.readyState&&elapsed>1100&&v.currentTime>0.5)){
   fallback();return
  }
  watchdog=setTimeout(check,240)
 }
 watchdog=setTimeout(check,240);
}
function playState(){
 const p=$('#play'),paused=v.paused||v.ended;
 p.setAttribute('aria-label',paused?say('播放 6 秒片段','Play clip'):say('暫停','Pause'));
 p.querySelector('path').setAttribute('d',paused?'M7 4 20 12 7 20Z':'M6 4h4v16H6zM14 4h4v16h-4z');
}
function still(i){
 useVideo=false;v.pause();waiting=null;onlyStill(i);paint(middle[i-4]);playState()
}
function announce(){
 $('#say').textContent=modes[method].textContent+' · '+s[stillIndex].t+' · '+under.textContent;
}
function update(j,reset){
 method=j;current=-9;
 modes.forEach((b,k)=>b.setAttribute('aria-pressed',String(j===k)));
 $('#mode').textContent=modes[j].textContent;
 rows.forEach((b,k)=>{
  const l=find(k+4,j),e=b.querySelector('.en');
  e.textContent=l?l.t:gap;e.lang=l?'en':document.documentElement.lang;
  const stamp=b.querySelector('.tim');
  stamp.textContent=display(s[k+4].a);
  const num=document.createElement('span');
  num.className='cueNum';
  num.textContent=l?'EN '+String(l.n).padStart(2,'0'):'EN —';
  stamp.append(num);
  b.classList.toggle('gap',!l);b.classList.toggle('off',j===0&&k>=1);
 });
 const [a,b,c]=notes[j];
 $('#tag').textContent=a;$('#lesson').textContent=b;$('#advance').firstChild.nodeValue=c+' ';
 if(reset){
  first=true;still(5);announce();
 }else paint(position)
}
function fallback(){
 if(broken)return;
 broken=true;v.pause();cancelAnimationFrame(af);clearTimeout(watchdog);
 $('#fail').hidden=false;bar.disabled=true;$('#play').disabled=true;$('#audio').disabled=true;
 still(position<1933?4:position<3833?5:6);
 v.replaceChildren();v.removeAttribute("src");v.load()
}
function show(){
 if(!useVideo||broken||waiting!==null||v.seeking||v.readyState<2)return;
 v.hidden=false;pic.hidden=true;paint(v.currentTime*1000);
}
function keyframe(){
 if(broken||waiting===null||v.readyState===0)return;
 const t=waiting;waiting=null;
 v.currentTime=t/1000;
 if(!v.seeking&&v.readyState>=2)show();
}
function seek(t){
 if(broken)return;
 useVideo=true;waiting=t;paint(t);
 health();
 if(!armed){armed=true;v.append(...sources);v.load();return}
 if(v.readyState>0)keyframe();
 else if(v.networkState===v.NETWORK_EMPTY||v.networkState===v.NETWORK_IDLE)v.load();
}
function loop(){
 cancelAnimationFrame(af);show();
 if(!v.paused&&!v.ended&&!broken)af=requestAnimationFrame(loop);
}
function enableSound(){
 v.muted=!v.muted;
 const b=$('#audio');
 b.setAttribute('aria-pressed',String(!v.muted));
 b.setAttribute('aria-label',v.muted?say('開啟聲音','Enable sound'):say('靜音','Mute'));
 b.querySelector('.wave').setAttribute('d',v.muted?'m16 9 6 6m0-6-6 6':'M15 8q4 4 0 8m3-11q7 7 0 14');
}
modes.forEach((b,k)=>b.addEventListener('click',()=>update(k,true)));
rows.forEach((b,k)=>b.addEventListener('click',()=>{first=false;still(k+4);announce()}));
$('#advance').addEventListener('click',()=>{
 if(method<2)update(method+1,true);
 else{const next=$('#edit');next.tabIndex=-1;next.focus({preventScroll:true});next.scrollIntoView({block:'start'})}
});
v.addEventListener('error',()=>{if(armed)fallback()});
const sources=['mp4','webm'].map(key=>{
 const source=document.createElement('source');
 source.type='video/'+key;source.src=v.dataset[key];return source
});
sources[sources.length-1].addEventListener('error',()=>{if(!v.readyState)fallback()});
v.addEventListener('loadedmetadata',keyframe);
v.addEventListener('waiting',health);
v.addEventListener('stalled',health);
v.addEventListener('loadeddata',show);
v.addEventListener('seeked',show);
v.addEventListener('playing',()=>{playState();loop()});
v.addEventListener('pause',()=>{cancelAnimationFrame(af);playState()});
v.addEventListener('ended',()=>{cancelAnimationFrame(af);if(!v.hidden)paint(5999);playState()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!v.paused)v.pause()});
bar.addEventListener('input',()=>{first=false;v.pause();seek(+bar.value)});
bar.addEventListener('keydown',e=>{
 const sign={ArrowLeft:-1,ArrowRight:1,ArrowDown:-1,ArrowUp:1}[e.key];
 if(!sign)return;
 e.preventDefault();first=false;v.pause();seek(Math.min(5999,Math.max(0,position+sign*(e.shiftKey?500:100))));
});
$('#play').addEventListener('click',()=>{
 if(broken)return;
 if(!v.paused&&!v.ended){v.pause();return}
 const t=first||position>=5999?0:position;
 first=false;seek(t);
 v.play().catch(e=>{if(e.name!=='AbortError')fallback()});
});
$('#audio').addEventListener('click',enableSound);
update(method,false);onlyStill(5);playState();
if(!Array.from(sources).some(s=>v.canPlayType(s.type)))fallback();

})();
