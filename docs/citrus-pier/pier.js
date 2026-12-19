'use strict';
(()=>{
 const $=id=>document.getElementById(id),act=name=>document.querySelector('[data-act="'+name+'"]');
 const {skipper,icon,fruit,basket,bell}=PierArt;
 const {Game,Dwell,labels,clip}=PierCore;
 const root=$('scene'),box=$('dialog'),field=$('field'),audio=new PierSound();
 const motion=new GestureCamera(onCamera),game=new Game(onGame);
 const quiet=matchMedia('(prefers-reduced-motion: reduce)'),hands=[...document.querySelectorAll('.palm')];
 const timers=[new Dwell(),new Dwell()],lastSeen=[-1,-1];
 let view='home',modal='',backFocus=null,notice=0,started=0,missing=true,usingKeys=false,liveSince=0;
 const picture=n=>n===0?fruit(0,true):n===1?basket(1):bell(0);
 const fruitName=n=>n===0?'橘子':'梨子';
 const side=n=>n===0?'左':'右';
 const setText=(el,v)=>{if(el.textContent!==v)el.textContent=v};
 const setHold=(el,k)=>el.setAttribute('aria-pressed',String(k));
 function msg(text){
   clearTimeout(notice);$('alert').hidden=!text;$('alert').textContent=text;
   if(text)notice=setTimeout(()=>$('alert').hidden=true,3500)
 }
 const art=(svg,tag='')=>'<span class="item">'+svg+'</span>'+(tag?'<span class="tag">'+tag+'</span>':'');
 function fill(){
  document.querySelector('.sail').innerHTML=skipper();$('mini').innerHTML=skipper();
  for(const [k,v] of Object.entries({sound:'speaker',help:'about',full:'expand',pause:'pause',camera:'cam',play:'tap',off:'camoff',replay:'again'})){
    const el=act(k);el.insertAdjacentHTML('afterbegin',icon(v))
  }
  if(!document.fullscreenEnabled||!root.requestFullscreen)act('full').hidden=true;
  $('practice').innerHTML=art(fruit(0,true),'開始');
  hands.forEach((el,i)=>{el.innerHTML=icon('hand');el.dataset.side=i});
 }
 function resetHands(){
  timers.forEach(t=>t.clear());hands.forEach(el=>{el.hidden=true;el.classList.remove('filled')});
  lastSeen.fill(-1);missing=true;
 }
 function show(v){
  resetHands();msg('');view=v;root.dataset.screen=v;
  for(const id of ['game','home','win','calibrate'])$(id).hidden=v!==id;
  act('pause').hidden=v!=='game';
  root.classList.toggle('live',motion.live);$('cameraTray').hidden=!motion.live;
  act('help').hidden=v==='calibrate';
 }
 function halt(){
  motion.stop();resetHands();root.classList.remove('live');$('cameraTray').hidden=true;
  if(view==='game')prompt();
 }
 function home(){
  dismiss();halt();audio.hush();game.phase='home';game.level=-1;game.paused=false;show('home');
  field.replaceChildren();particles.length=0;paint(0);if(usingKeys)act('play').focus()
 }
 function focusPlay(){
  if(!usingKeys)return;
  const el=view==='win'?$('forward'):view==='game'?field.querySelector('.orb:not([disabled])'):act('play');
  el?.focus({preventScroll:true})
 }
 function start(n=0){
  dismiss();audio.arm();audio.hush();started=performance.now();
  show('game');game.enter(n);focusPlay();if(n<2)audio.play('start')
 }
 function add(key,svg,tag,title){
  const el=document.createElement('button');
  el.className='orb';el.type='button';el.innerHTML=art(svg,tag);
  el.setAttribute('aria-label',title);el.dataset.key=String(key);field.append(el);return el
 }
 const find=key=>field.querySelector('[data-key="'+key+'"]');
 function place(key,x,y){
  const el=find(key);if(!el)return;el.style.left=x+'%';el.style.top=y+'%'
 }
 function arrange(){
   const tall=innerHeight>=innerWidth;
   if(game.level===0){
    const points=tall?[[21,19],[79,19],[50,49],[21,79],[79,79]]:[[21,25],[50,21],[79,25],[35,71],[65,71]];
    points.forEach(([x,y],i)=>place(i,x,y))
   }else if(game.level===1){
    place('fruit',50,tall?23:24);place(0,tall?23:24,68);place(1,tall?77:76,68)
   }else if(game.level===2){
    place(0,tall?24:29,48);place(1,tall?76:71,48)
   }
 }
 function board(){
  field.replaceChildren();$('game').dataset.kind=game.level;
  if(game.level===0){
    for(let i=0;i<5;i++)add(i,fruit(0,true),String(i+1),'摘第'+(i+1)+'顆橘子')
  }else if(game.level===1){
    add('fruit',fruit(game.fruit,true),fruitName(game.fruit),'拿起'+fruitName(game.fruit));
    for(const i of [0,1])add(i,basket(i),side(i)+'・'+fruitName(i),side(i)+'邊的'+fruitName(i)+'籃')
  }else{
    for(const i of [0,1])add(i,bell(i),side(i),side(i)+'邊的船鈴')
  }
  arrange()
 }
 function notes(){
   const isBell=game.level===2;$('notes').hidden=!isBell;$('replay').hidden=!isBell;
   if(!isBell)return;
   $('replay').disabled=game.phase==='reward'||game.phase==='show';
   const showing=game.phase==='show',count=showing?game.seq:game.played.length;
   $('notes').innerHTML=game.pattern.map((k,i)=>{
     const state=showing?(i>=count?'pending':i===count-1&&game.lit!==-1?'active':'sounded'):i<count?'sounded':i===count?'active':'';
     return `<span class="c${k} ${state}">${icon(k?'right':'left')}${side(k)}</span>`
   }).join('')
 }
 function prompt(){
   const action=game.title();
   setText($('instruction'),action);
   const touch=matchMedia('(pointer: coarse)').matches&&!usingKeys;
   let hint;
   if(motion.live)hint=missing?'面向鏡頭，露出肩膀和手':game.level===2?'同一個鈴，移開再碰':'停一下，等圓圈繞滿';
   else if(touch)hint=['碰到橘子就能摘下來','先碰水果，再碰籃子','跟著上面的左右順序點'][game.level];
   else hint=['點橘子，或按數字 1 到 5','空白鍵拿起，方向鍵放入','點船鈴，或按左右方向鍵'][game.level];
   if(game.level===2&&game.phase==='show')hint='先看順序，等兩個鈴都停下';
   setText($('hint'),hint||'');
 }
 function refresh(){
  $('badge').innerHTML=`${labels[game.level]} <i></i><b>${game.done} / ${game.goal}</b>`;
  prompt();notes();
  field.classList.toggle('inactive',game.phase==='show');
  for(const el of field.children){
   const k=el.dataset.key;
   el.classList.toggle('shine',game.level===2&&Number(k)===game.lit);
   el.classList.toggle('held',game.level===1&&k==='fruit'&&game.held);
   if(!game.prompt)el.classList.remove('nope')
  }
 }
 function victory(){
   const n=game.level,last=n===2;
   if(last)halt();
   show('win');audio.play(last?'finish':'stamp');
   $('stamp').innerHTML=last?skipper():picture(n);
   $('cheer').textContent=['摘了五顆橘子！','水果全回家了！','小船長，出航囉！'][n];
   $('tally').textContent=['取得橘子章。接著來分水果。','取得果籃章。最後來敲船鈴。','三枚印章都到手了，謝謝你來玩。'][n];
   document.querySelector('.stamps').innerHTML=labels.map((label,i)=>`<span class="${game.cleared[i]?'':'todo'}" aria-label="${label}${game.cleared[i]?'已完成':'未完成'}">${picture(i)}${label}</span>`).join('');
   $('forward').innerHTML=last?'再玩一輪'+icon('again'):'下一關'+icon('right');
   focusPlay();shower($('stamp'),last?66:35)
 }
 function onGame(e){
  if(e.name==='card'){victory();return}
  if(e.name==='stage')board();
  if(e.name==='pick')audio.play('pick');
  if(e.name==='retry'){find(e.id)?.classList.add('nope');audio.play('retry')}
  if(e.name==='change'&&game.level===1&&!game.held){
    const el=find('fruit'),name=fruitName(game.fruit);
    el.classList.remove('hit');el.innerHTML=art(fruit(game.fruit,true),name);el.setAttribute('aria-label','拿起'+name)
  }
  if(e.name==='score'){
   const el=find(e.id);shower(el,game.level===2?25:17);
   if(game.level<2)audio.play('fruit',e.n);
   if(game.level===0){
    const active=document.activeElement===el;
    el.disabled=true;el.classList.add('hit');if(active)focusPlay()
   }
   if(game.level===1)find('fruit').classList.add('hit');
  }
  if(e.name==='cue'||e.name==='bell')audio.play(e.side?'right':'left');
  refresh()
 }

 // Dialog contents are local game instructions; no camera or URL values are interpolated.
 const button=(id,txt,c='big amber')=>`<button data-act="${id}" class="${c}">${txt}</button>`;
 const link=(url,txt)=>`<a href="${url}" rel="noreferrer noopener" target="_blank">${txt}</a>`;
 const privacy=link('https://developers.google.com/edge/mediapipe/solutions/tasks#mediapipe_tasks_privacy_notice','MediaPipe 隱私說明');
 let resumeTo=null,hadCamera=false;
 function dialog(type,title,content,actions=''){
   if(!box.open)backFocus=document.activeElement;
   modal=type;
   box.innerHTML=`<div class="head"><h2 id="dtitle" tabindex="-1">${title}</h2><button class="circle" aria-label="關閉" data-act="close">${icon('close')}</button></div>${content}<div class="actions">${actions}</div>`;
   if(!box.open)box.showModal();
   $('dtitle').focus({preventScroll:true});box.scrollTop=0
 }
 function dismiss(){
   modal='';
   if(box.open)box.close();
   box.replaceChildren();backFocus=null
 }
 function resume(){
   const el=backFocus;
   if(motion.phase!=='idle'&&!motion.live)halt();
   dismiss();game.paused=false;
   resumeTo=null;
   if(el&&el.isConnected&&!el.disabled)el.focus({preventScroll:true});
   else focusPlay();
   if(game.level===2&&view==='game'&&game.phase==='show')game.listen()
 }
 function guide(){
  if(motion.live){halt();hadCamera=true}else hadCamera=false;
  game.paused=true;audio.hush();
  dialog('help','一隻手就能玩',`<ol><li><b>摘橘子</b>　碰五顆橘子，順序隨你選。也可以按數字 1 到 5。</li>
    <li><b>分水果</b>　先選水果，再碰對應的籃子。鍵盤用空白鍵拿起，按左右鍵放下。</li>
    <li><b>跟著敲</b>　先看示範，依上方順序碰左右船鈴。可以重聽，關聲音也可以玩。</li></ol>
    <p class="tip">不倒數，也不扣分。用鏡頭時讓手掌在目標停一下，同一個鈴要移開手再碰。</p>
    <p>按 Esc 可以暫停。暫停、開說明或離開分頁，遊戲會關掉鏡頭。${hadCamera?'剛才的鏡頭已關閉。':''}</p>`,button('close',view==='home'?'知道了':'繼續點按')+(hadCamera?button('camera','再開鏡頭','big teal'):''))
 }
 function about(){
   dialog('about','關於橘子港',`<p>RowReceipt 與 OpenAI Codex 協作的互動遊戲展示。港口背景由生成式 AI 製作，角色與物件以向量繪製，音效由瀏覽器合成。</p>
   <p>這裡可免費遊玩三關。鏡頭功能屬實驗性質，已用合成人物測試辨識，尚未測真人或實機平板。辨識會受環境、設備和姿勢影響。</p>
   <p class="meta">遊戲不錄影、不啟用麥克風，也不儲存或傳送動作點。載入遊戲與模型時，網站主機會收到一般瀏覽請求。</p>
   <p class="meta">動作辨識使用 Google MediaPipe Tasks Vision 0.10.35 與 Pose Landmarker Full v1。${link('./mp/LICENSE-Apache-2.0.txt','Apache 2.0')}　${privacy}</p>
   <p class="meta">Pier Round 為 Huninn 字型子集，已更名。${link('./OFL-Huninn.txt','SIL OFL 1.1')}</p>
   <p class="meta">體驗版 1.0　•　RowReceipt 製作</p>`,button('close','回港口'))
 }
 function pause(){
   if(view!=='game'||box.open)return;
   hadCamera=motion.live;halt();game.paused=true;audio.hush();
   dialog('pause','休息一下',`<p>這一關的進度會保留。${hadCamera?'鏡頭已關閉。':''}</p>`,
    button('close',hadCamera?'繼續點按':'繼續玩')+button('camera',hadCamera?'再開鏡頭':'改用鏡頭','big teal')+button('repeat','這一關重來','flat')+button('home','回港口','flat'))
 }
 function setupCamera(){
   resumeTo=view==='game'||view==='win'?view:null;
   game.paused=true;audio.hush();
   dialog('explain','準備好揮手了嗎？',`<p>坐著也可以玩。請先確認周圍有空間，讓鏡頭只拍到你。小朋友請找大人陪同，覺得累就停下。</p>
    <p class="tip">先下載約 21 MB 的辨識檔，再由你選擇是否開啟鏡頭。畫面在這台裝置處理，遊戲不錄影、不上傳影像、不開麥克風。</p>
    <p class="meta">實驗功能，僅用合成人物測試。需要新版瀏覽器。${privacy}</p>`,
    button('load',icon('cam')+'準備辨識檔','big teal')+button('manual',resumeTo?'繼續點按':'直接玩','flat'))
 }
 function cameraStart(){
   const dest=resumeTo;resumeTo=null;
   if(dest){show(dest);game.paused=false;refresh();if(dest==='game'&&game.phase==='show')game.listen();focusPlay()}
   else start(0)
 }
 function manual(){
   halt();dismiss();
   if(view==='calibrate')cameraStart();
   else if(view==='home')start(0);
   else resume()
 }
 function off(){
   halt();
   if(view==='calibrate'){if(resumeTo)cameraStart();else home()}
   msg('鏡頭已關閉')
 }
 function onCamera(e){
   if(e.phase==='points'){aim(e);return}
   if(e.phase==='idle'){
     const here=view;
     halt();audio.hush();game.paused=true;
     if(here==='calibrate'){show(resumeTo||'home')}
     dialog('failed','先改用點按',`<p>${e.message}</p>`,button('manual','用點按玩')+button('camera','重新準備','flat'));
   }else if(e.phase==='loading'){
     dialog('loading','正在準備辨識檔…','<p>目前還沒使用鏡頭。載入速度會受網路與裝置影響。</p>',button('manual','改用點按','flat'))
   }else if(e.phase==='armed'){
     dialog('armed','辨識檔準備好了','<p>下一步會請瀏覽器使用前置鏡頭。遊戲只在本機處理畫面。離開分頁或按「關鏡頭」即可停止。</p>',button('consent',icon('cam')+'同意開啟鏡頭','big teal')+button('manual','用點按玩','flat'))
   }else if(e.phase==='waiting'){
     dialog('waiting','等待鏡頭…','<p>請查看瀏覽器的鏡頭權限提示。若取消，稍後也能再試。</p>',button('manual','取消，改用點按','flat'))
   }else if(e.phase==='live'){
     dismiss();show('calibrate');liveSince=performance.now();setText($('cameraHint'),'找一找你的手…');
     if(usingKeys)$('practice').focus()
   }
 }
 function seen(yes){
   if(missing===!yes)return;
   missing=!yes;
   if(view==='calibrate')setText($('cameraHint'),yes?'有手掌了，碰橘子試試':'退後一點，讓肩膀和手都入鏡');
   if(view==='game')prompt();
 }
 function target(px,py){
   const opts=view==='game'?[...field.querySelectorAll('.orb:not([disabled])')]:view==='calibrate'?[$('practice')]:view==='win'?[$('forward')]:[];
   let best=Infinity,hit=null;
   for(const el of opts){
    const r=el.getBoundingClientRect(),dx=px-r.x-r.width/2,dy=py-r.y-r.height/2;
    const d=Math.hypot(dx/(r.width/2+12),dy/(r.height/2+12));
    if(d<=1&&d<best){best=d;hit=el}
   }
   return hit
 }
 function aim({points,now,stamp}){
   if(!motion.live||box.open)return;
   const byId=hands.map((_,i)=>points.find(p=>p.id===i));
   if(points.length||now-liveSince>2200)seen(!!points.length);
   if(!points.length&&view==='calibrate'&&now-liveSince>2200)setText($('cameraHint'),'退後一點，讓肩膀和手都入鏡');
   let fired=false;
   for(let i=0;i<2;i++){
    const hand=hands[i],dw=timers[i],pt=byId[i];
    if(!pt){hand.hidden=true;dw.wait();continue}
    lastSeen[i]=now;
    const margin=clip(Math.min(innerWidth,innerHeight)*.037,26,45)+4;
    const px=clip(pt.x*root.clientWidth,margin,root.clientWidth-margin),py=clip(pt.y*root.clientHeight,margin,root.clientHeight-margin);
    hand.hidden=false;hand.style.left=px+'px';hand.style.top=py+'px';
    const el=target(px,py);
    const id=el?.dataset.key??el?.dataset.act??null;
    let trigger=false;
    const active=view!=='game'||(game.ready&&(game.level!==1||(game.held?id!=='fruit':id==='fruit')));
    if(fired||!active||now-started<220)dw.wait();
    else trigger=dw.read(id,stamp,view==='win'?680:view==='calibrate'?460:285);
    hand.classList.toggle('filled',id!==null&&dw.lock===id);
    hand.style.setProperty('--angle',Math.round(dw.ratio*360)+'deg');
    if(trigger&&el){
      fired=true;
      if(view==='calibrate'){cameraStart();return}
      if(view==='win'){start((game.level+1)%3);return}
      pick(el);timers[1-i].wait()
    }
   }
 }

 // Confetti runs in screen space with a fixed gravitational acceleration.
 const particles=[],canvas=$('confetti'),pen=canvas.getContext('2d',{alpha:true});
 let width,height,dirty=false;
 function fit(){
   const r=Math.min(2,devicePixelRatio||1);width=root.clientWidth;height=root.clientHeight;
   canvas.width=Math.round(width*r);canvas.height=Math.round(height*r);pen?.setTransform(r,0,0,r,0,0);
   arrange();resetHands()
 }
 function shower(el,n){
   if(!pen||!el||quiet.matches)return;
   const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
   for(let i=0;i<n;i++){
     const a=Math.random()*Math.PI*1.6-.3*Math.PI,s=(.17+Math.random()*.38)*Math.min(height,width),size=clip(width/150,5,12);
     particles.push({x,y,vx:Math.cos(a)*s,vy:-Math.sin(a)*s-.125*height,angle:a,spin:Math.random()*14-7,t:.8+Math.random()*.45,size,color:['#f59825','#ffe064','#dffff1','#22bf99','#f56240'][i%5]})
   }
 }
 function paint(dt){
  if(!pen||(!particles.length&&!dirty))return;
  pen.clearRect(0,0,width,height);dirty=particles.length>0;
  for(let i=particles.length-1;i>=0;i--){
   const p=particles[i];p.t-=dt;
   if(p.t<=0||p.y>height+16){particles.splice(i,1);continue}
   p.vy+=height*.9*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.angle+=dt*p.spin;
   pen.save();pen.globalAlpha=clip(p.t*3,0,1);pen.translate(p.x,p.y);pen.rotate(p.angle);pen.fillStyle=p.color;
   pen.fillRect(-p.size/2,-p.size*.34,p.size,p.size*.68);pen.restore()
  }
 }
 let lastFrame=performance.now();
 function tick(t){
   const dt=Math.min(.1,(t-lastFrame)/1000);lastFrame=t;
   if(!document.hidden){
     if(view==='game')game.tick(dt);
     if(motion.live){
       hands.forEach((el,i)=>{if(!el.hidden&&t-lastSeen[i]>350){el.hidden=true;timers[i].wait()}});
       if(hands.every(h=>h.hidden))seen(false)
     }
     paint(dt)
   }
   requestAnimationFrame(tick)
 }
 function pick(el){
   if(!el||view!=='game'||box.open)return;
   const k=el.dataset.key;if(k!==undefined)game.input(k==='fruit'?k:Number(k))
 }
 const actions={
   play:()=>start(0),camera:setupCamera,load:()=>motion.prepare(),consent:()=>motion.consent(),manual,ready:cameraStart,off,
   range(){
     motion.motion.small=!motion.motion.small;motion.motion.reset();resetHands();
     setHold(act('range'),motion.motion.small);msg(motion.motion.small?'小幅度就能移動':'切換成大動作')
   },
   advance:()=>start((game.level+1)%3),repeat:()=>start(game.level),home,
   replay:()=>{if(game.phase==='play'){audio.hush();resetHands();game.listen()}},
   close:resume,help:guide,about,pause,
   sound(){const on=audio.toggle();act('sound').innerHTML=icon(on?'speaker':'quiet');setHold(act('sound'),on)},
   async full(){try{if(document.fullscreenElement)await document.exitFullscreen();else await root.requestFullscreen()}catch{msg('這裡無法使用全螢幕')}}
 };
 root.addEventListener('click',e=>{
   const el=e.target.closest('button');
   if(!el||el.disabled||(box.open&&!box.contains(el)))return;
   if(el.dataset.act!=='sound')audio.arm();
   const k=el.dataset.act;
   if(k&&Object.hasOwn(actions,k))actions[k]();else pick(el)
 });
 root.addEventListener('pointerdown',()=>{usingKeys=false});
 document.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey)return;
   usingKeys=true;
   if(box.open)return;
   if(e.key==='Escape'){
    if(view==='game'){e.preventDefault();pause()}else if(view==='calibrate')off();
    return
   }
   if(view!=='game'||game.paused)return;
   let k=null;
   if(game.level===0&&/^[1-5]$/.test(e.key))k=Number(e.key)-1;
   if(game.level>0&&['ArrowLeft','ArrowRight'].includes(e.key))k=Number(e.key==='ArrowRight');
   if(game.level===1&&e.code==='Space'&&!game.held&&!document.activeElement?.closest('.toolbar,#cameraTray'))k='fruit';
   if(k!==null){e.preventDefault();if(!e.repeat){audio.arm();game.input(k)}}
 });
 box.addEventListener('cancel',e=>{e.preventDefault();resume()});
 document.addEventListener('fullscreenchange',()=>{act('full').innerHTML=icon(document.fullscreenElement?'shrink':'expand');fit()});
 function background(){
   audio.hush();
   if(motion.phase!=='idle'){
     if(view==='game'&&!box.open){pause();return}
     halt();
     if(view==='calibrate')show(resumeTo||'home');
     if(['loading','armed','waiting'].includes(modal))dismiss();
     if(view==='game'&&!box.open){pause();return}
     if(!box.open)game.paused=false;
     msg('已停止使用鏡頭')
   }else if(view==='game'&&!box.open)pause()
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)background()});
 window.addEventListener('pagehide',background);
 window.addEventListener('resize',fit);
 fill();fit();show('home');requestAnimationFrame(tick)
})();
