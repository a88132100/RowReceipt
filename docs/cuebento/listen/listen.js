'use strict';
(() => {
 const sounds = [
    ["汽水爆字","啵啵","今天**吃什麼**？","剛打開便當盒，讓問題跟著第一聲「啵」冒出來。",1,"M4 14a5 5 0 1 0 10 0a5 5 0 1 0-10 0M14 6a3 3 0 1 0 6 0a3 3 0 1 0-6 0M17 16h4m-2-2v4M5 5h3M6.5 3.5v3"],
    ["速線特報","疾風","開飯**倒數**","把倒數放在筷子出現前一拍，讓觀眾知道有事要發生。",2,"M2 6h9M3 11h5M2 18h5M12 3h7l-5 7h7L9 21l3-8H7Z"],
    ["收據備註","走紙","加蛋 **＋10**","要報價格或加購金額時，讓數字像收據一樣跑出來。",1,"M5 21V3l3 2 4-2 4 2 3-2v18l-3-2-4 2-4-2zM8 9h8M8 13h4M15 13h1"],
    ["星糖氣泡","亮晶晶","牠在**偷笑**？","小表情被發現的那一刻，讓問句跟著亮一下。",1,"M10 3q0 8 8 9-8 1-8 9-1-8-8-9 7-1 8-9ZM18 2v6M15 5h6M18 16v5M15.5 18.5h5"],
    ["朱印認證","蓋印","飯糰**認證**","把結論留到最後一拍，落印時再說「認證」。",2,"M4 16v-2q0-2 3-2h3V9C5 1 19 1 14 9v3h3q3 0 3 2v2ZM5 20h14"],
    ["烏雲吐槽","失落","筷子**呢**…","畫面突然停住，讓滑下來的尾音接住尷尬。",1,"M6 14a4 4 0 0 1 0-8 6 6 0 0 1 11 2 3 3 0 0 1 0 6ZM7 17l-2 3M13 17l-2 4M19 17l-2 3"],
    ["像素連擊","加分","**找到**了！","在挑戰成功或找到東西的瞬間，補一個得分音。",2,"M5 5h14v3h2v10h-4v-3H7v3H3V8h2ZM6 10h4m-2-2v4m6-2h.3m2.7 2h.3"],
    ["螢光筆記","筆刷","**輕輕**夾起來","示範動作時，只標一個要訣，讓筆刷聲提醒觀眾。",1,"M4 16 15 5l5 5L9 21H4ZM13 7l5 5m-6 9h9M3 12l6-6"],
    ["警戒現場","下滑","**別動**啊！","快要失手的前一刻，先讓警告落在畫面上。",2,"M12 3 22 20H2ZM12 9v5m0 3v.4"],
    ["漫畫旁白","木扣","我先**溜了**","換角色說話時，把吐槽放在主動作之後。",1,"M3 4h18v12h-8l-5 5v-5H3ZM7 9h10M7 12h6"],
    ["晚風詩句","風鈴","自由的**味道**","拉長最後一個鏡頭，給風鈴的尾音一點空間。",1,"M5 12c0-12 14-12 14 0ZM12 12v6l-3 3h6l-3-3M12 4V2M2 15h4m12 0h4"],
    ["壓軸片名","低鼓","**午餐**大逃亡","揭曉片名時，讓低鼓和最後一個剪接點對齊。",2,"M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5M9 8l7 4-7 4Z"]
 ];
 const el=id=>document.getElementById(id);
 function tag(t,s){const out=document.createElement(t);out.textContent=s;return out}
 const num=n=>String(n).padStart(2,'0');
 const plain=t=>t.replaceAll('**','');
 const poster=el('poster'), video=el('movie'), screen=video.parentElement;
 const pad=el('pad'), progress=el('progress'), status=el('status');
 const cards=sounds.map(([name,fx,, , ,shape],i)=>{
   const b=tag('button',''), cap=tag('span',num(i+1));
   cap.className='cap';if(i<2)cap.append(tag('em','免費'));
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
   svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
   const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',shape);svg.append(path);
   b.append(cap,svg,tag('b',name),tag('i',fx));
   b.setAttribute('aria-label','試聽 '+num(i+1)+' '+name+'，'+fx+(i<2?'，可免費改字':'，剪輯版'));
   b.addEventListener('click',()=>play(i,false));pad.append(b);return b;
 });
 let current=3, picks=[], operation=0, mode='', start=0, target=0, raf=0, timeout=0;
 const codecs=[['listen.mp4','video/mp4; codecs="avc1.4D401F, mp4a.40.2"'],['listen.webm','video/webm; codecs="vp9, opus"']];
 const formats=codecs.filter(c=>video.canPlayType(c[1]));
 if(!formats.length)formats.push(...codecs);
 let source=0;
 function select(i){
   current=i;
   const [name,fx,words,hint]=sounds[i];
   el('name').textContent=num(i+1)+' '+name;
   el('spoken').textContent=fx;
   el('tip').textContent=hint;
   el('toggle').setAttribute('aria-label','播放'+name+'，'+fx);
   el('add').setAttribute('aria-label','加入 '+name+'，'+plain(words));
   cards.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
   if(mode!=='all')showPoster(i);
 }
 function showPoster(i){
   const address='still-'+num(i+1)+'.webp';
   if(poster.getAttribute('src')!==address)poster.src=address;
   poster.alt=sounds[i][0]+'，字幕「'+plain(sounds[i][2])+'」';
 }
 function stop(reset=false){
   ++operation;mode='';clearTimeout(timeout);cancelAnimationFrame(raf);
   video.pause();showPoster(current);screen.classList.remove('running');
   el('reel').textContent='試聽這組';quickLabel();el('one').textContent='▶ 播這款';el('all').textContent='連播 18 秒';
   if(reset)progress.value=0;
 }
 function report(msg){
   el('issue').hidden=!msg;
   el('issue').textContent=msg;
 }
 function reveal(){
   const r=screen.getBoundingClientRect();
   if(r.top< -5 || r.bottom>innerHeight+3)screen.scrollIntoView({block:'start',behavior:'instant'});
 }
 function play(i,all,retry=false,queue=null){
   stop(true);report('');select(i);reveal();
   const id=operation;
   mode=all?'all':queue?'queue':'one';
   start=i*1.5;target=all?18:start+1.5;
   (all?el('all'):el('one')).textContent='■ 停止';
   if(queue){el('one').textContent='■ 停止組合';el('reel').textContent='停止播放';quickLabel()}
   if(!video.hasAttribute('src')||retry)video.src=formats[source][0];
   function fail(err){
     if(id!==operation)return;
     if(err==='NotAllowedError'){
       stop();report('瀏覽器暫停了聲音。請再按一次播放，或先開靜音。');return;
     }
     if(source+1<formats.length){
       ++source;play(i,all,true,queue);return;
     }
     stop();video.removeAttribute('src');source=0;
     report('這次沒能播出。可重試或改看下方的 30 秒示範。');
   }
   let ready=false;
   function position(){
     if(id!==operation)return;
     try{video.currentTime=start;ready=true}catch(e){fail(e.name)}
   }
   if(video.readyState>=1)position();
   else video.addEventListener('loadedmetadata',position,{once:true});
   if(id!==operation)return;
   timeout=setTimeout(()=>{if(id===operation&&!screen.classList.contains('running'))fail('timeout')},12000);
   function tick(){
     if(id!==operation)return;
     const t=video.currentTime;
     if(ready && !video.seeking && t>=start-.018 && (video.readyState>=2||video.ended)){
       if(t>=target-.014||video.ended){
         if(all)select(11);
         progress.value=1;stop();
         if(queue?.length)play(queue[0],false,false,queue.slice(1));
         return;
       }
       if(!video.paused)screen.classList.add('running');
       progress.value=Math.max(0,(t-start)/(target-start));
       if(all){const k=Math.min(11,Math.floor(t/1.5));if(k!==current)select(k)}
     }
     if(video.error)return fail('unsupported');
     raf=requestAnimationFrame(tick);
   }
   video.play().then(()=>{if(id===operation)tick()}).catch(err=>fail(err.name));
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode)stop(true)});
 window.addEventListener('pagehide',()=>stop(true));
 el('toggle').onclick=()=>play(current,false);
 el('one').onclick=()=>mode==='one'||mode==='queue'?stop(true):play(current,false);
 el('all').onclick=()=>mode==='all'?stop(true):play(0,true);
 el('quiet').onclick=()=>{
   video.muted=!video.muted;
   el('quiet').textContent=video.muted?'開聲音':'靜音';
   el('quiet').setAttribute('aria-pressed',String(video.muted));
 };
 el('reel').onclick=()=>{
   if(mode==='queue'){stop(true);return}
   if(picks.length)play(picks[0],false,false,picks.slice(1));
 };
 // Only the preset numbers travel in the URL fragment. Play on an explicit click.
 function quickLabel(){
   const n=picks.length, btn=el('playHere');
   if(!btn)return;
   btn.textContent=mode==='queue'?'■ 停止播放':'▶ 聽 '+n+' 句・'+(n*1.5)+' 秒';
 }
 el('playHere')?.addEventListener('click',()=>el('reel').click());
 function redraw(){
   const hasPreset=picks.length>0&&/^#set=(?:[1-9]|1[0-2])(?:-(?:[1-9]|1[0-2])){0,2}$/.test(location.hash);
   if(el('quickMix')){
     el('quickMix').hidden=!hasPreset;el('welcomeLine').hidden=hasPreset;quickLabel();
   }
   const paid=picks.some(i=>i>=2), n=picks.length;
   const tray=el('basket');tray.replaceChildren();
   el('reel').disabled=!n;el('offers').hidden=!paid;el('clear').disabled=!n;el('kit').hidden=!n;el('full').hidden=!paid;
   el('add').disabled=n>=3;el('add').textContent=n>=3?'已選滿':'＋ 選這句';
   el('goto').textContent='已選 '+n+' / 3 ↓';el('copyline').hidden=true;
   for(let slot=0;slot<3;slot++){
     const li=tag('li','');li.append(tag('strong',num(slot+1)));
     if(slot>=n){li.className='blank';li.append(tag('span','等待選句'))}
     else{
       const [name,fx,t]=sounds[picks[slot]];
       const d=tag('div','');d.append(tag('b',plain(t)),tag('span',name+' · '+fx));
       li.append(d);
       if(slot>0){
         const up=tag('button','↑');up.className='shift';
         up.setAttribute('aria-label','將第 '+(slot+1)+' 句往前移');
         up.title='往前移一格';
         up.onclick=()=>{
           [picks[slot-1],picks[slot]]=[picks[slot],picks[slot-1]];
           update();(tray.children[slot-1].querySelector('.shift')||tray.querySelector('.shift')).focus();
         };
         li.append(up);
       }
       const drop=tag('button','×');drop.className='drop';
       drop.setAttribute('aria-label','移除第 '+(slot+1)+' 句「'+plain(t)+'」');
       drop.onclick=()=>{picks.splice(slot,1);update();(tray.querySelectorAll('.drop')[Math.min(slot,picks.length-1)]||el('add')).focus()};
       li.append(drop);
     }
     tray.append(li);
   }
   status.textContent=n?(n+' 句，'+(n*1.5).toFixed(1)+' 秒。'+(paid?'含剪輯版款式。':'這組用免費版就能開。')):'選一到三句，再把字幕專案帶走。';
   el('free').textContent=paid?'存免費替代版':'存免費專案';
   el('map').textContent=paid?'免費版保留文字和時間，款式改用'+picks.map(i=>'「'+sounds[alt(i)][0]+'」').join('、')+'。原款專案需另有剪輯版才能開。':'';
   el('full').textContent='存原款專案';
 }
 const alt=i=>sounds[i][4]-1;
 const pack=x=>x.split('-').map(k=>Number(k)-1);
 function readHash(){
   const raw=location.hash.slice(1);
   if(!/^set=(?:[1-9]|1[0-2])(?:-(?:[1-9]|1[0-2])){0,2}$/.test(raw))return false;
   stop(true);picks=pack(raw.slice(4));select(picks[0]);redraw();return true;
 }
 window.addEventListener('hashchange',readHash);
 function update(){
   if(mode==='queue')stop(true);
   if(location.hash.startsWith('#set='))history.replaceState(null,'',location.href.split('#')[0]);
   redraw();
 }
 el('add').onclick=()=>{if(picks.length<3){picks.push(current);update()}};
 el('clear').onclick=()=>{picks=[];update()};
 for(const b of document.querySelectorAll('[data-pack]')){
   b.onclick=()=>{picks=pack(b.dataset.pack);update()};
 }
 function save(name,type,body){
   const a=document.createElement('a');
   const url=URL.createObjectURL(new Blob([body],{type}));
   a.href=url;a.download='CueBento-'+name;
   document.body.append(a);a.click();a.remove();
   setTimeout(()=>URL.revokeObjectURL(url),30000);
 }
 function rows(free){
   return picks.map((v,j)=>({a:j*1500+(j===0?167:42),b:(j+1)*1500-(j===picks.length-1?0:83),
       t:sounds[v][2],s:free?alt(v):v,y:75,size:102,fx:true,tint:'',move:true}));
 }
 function project(free){
   if(!picks.length)return;
   const data={schema:'CueBento-1',format:'wide',fps:24,volume:62,rows:rows(free)};
   save(free?'Trial.json':'Editor.json','application/json;charset=utf-8',JSON.stringify(data,null,2));
   status.textContent=free?'在免費版按「開啟」，選 CueBento-Trial.json。':'在剪輯版按「開啟」，選 CueBento-Editor.json。';
 }
 el('free').onclick=()=>project(true);
 el('full').onclick=()=>project(false);
 function time(ms){return '00:00:'+num(Math.floor(ms/1000))+','+String(ms%1000).padStart(3,'0')}
 el('srt').onclick=()=>{
   if(!picks.length)return;
   const text=rows(false).map((r,i)=>[i+1,time(r.a)+' --> '+time(r.b),plain(r.t),''].join('\r\n')).join('\r\n');
   save('Sample.srt','application/x-subrip;charset=utf-8','\ufeff'+text);
   status.textContent='已產生字幕檔，只有文字和時間。在剪輯軟體中匯入 SRT。';
 };
 el('share').onclick=async()=>{
   const url='https://a88132100.github.io/RowReceipt/cuebento/listen/#set='+picks.map(i=>i+1).join('-');
   try{await navigator.clipboard.writeText(url);status.textContent='已複製連結。開啟時會保留這組款式和順序。'}
   catch(e){el('copyline').hidden=false;el('url').value=url;el('url').focus();el('url').select();status.textContent='請手動複製連結。'}
 };
 if(!readHash()){select(current);redraw()}
})();
