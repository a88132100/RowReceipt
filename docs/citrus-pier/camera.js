'use strict';
(function(w){
 const closeStream=s=>s?.getTracks()?.forEach(t=>{try{t.stop()}catch{}});
 const errors={
   NotAllowedError:'沒有取得鏡頭許可。可以直接改用點按。',
   SecurityError:'瀏覽器不允許這一頁使用鏡頭。請直接點按。',
   NotFoundError:'找不到鏡頭，改用點按也能玩完三關。',
   NotReadableError:'現在讀不到鏡頭，可能正在被其他程式使用。',
   OverconstrainedError:'這個鏡頭的畫面格式暫時無法使用。',
   AbortError:'鏡頭連線中斷，已停止取像。'
 };
 class GestureCamera{
   constructor(tell){
    this.tell=tell;this.key=0;this.phase='idle';this.motion=new PierCore.Motion();
    this.source=null;this.stream=null;this.proc=null;this.raf=0;this.timer=null;
    this.busy=false;this.last=-1;this.videoTime=-1;this.frameNo=0;
   }
   get live(){return this.phase==='live'}
   phaseTo(phase,message=''){this.phase=phase;this.tell({phase,message})}
   stop(){
    this.key++;clearTimeout(this.timer);cancelAnimationFrame(this.raf);
    const s=this.stream,v=this.source,p=this.proc;
    this.stream=null;this.proc=null;this.source=null;this.busy=false;this.phase='idle';
    closeStream(s);if(v){v.pause();v.srcObject=null}
    if(p){p.onmessage=null;p.onerror=null;p.terminate()}
    this.motion.reset();this.last=-1;this.videoTime=-1;this.frameNo=0;
   }
   fail(key,m){
     if(this.key!==key)return;
     this.stop();this.phaseTo('idle',m)
   }
   guard(key,ms,err){
     clearTimeout(this.timer);
     this.timer=setTimeout(()=>this.fail(key,err),ms)
   }
   async prepare(){
     this.stop();const key=this.key;
     if(!w.isSecureContext||location.protocol==='file:'||!navigator.mediaDevices?.getUserMedia||!w.Worker||!w.OffscreenCanvas||!w.createImageBitmap){
       this.fail(key,'這個環境無法用鏡頭。請從安全網址開啟新版 Chrome 或 Edge，也可以直接點按。');return;
     }
     this.phaseTo('loading');
     this.guard(key,52000,'模型載入較久，這次先用點按。');
     try{
      // Use a local blob worker so its network permissions inherit the page CSP.
      const res=await fetch('./pose-worker.js',{credentials:'omit',redirect:'error'});
      if(!res.ok)throw Error('worker');
      const body=await res.text();
      if(this.key!==key)return;
      const base=new URL('./mp/',location.href);
      if(base.origin!==location.origin)throw Error('origin');
      const src=URL.createObjectURL(new Blob(['"use strict";const assetsURL=',JSON.stringify(base.href),';\n',body],{type:'text/javascript'}));
      let p;
      try{p=new Worker(src,{name:'pier-motion'});this.proc=p}
      finally{URL.revokeObjectURL(src)}
      p.onerror=()=>this.fail(key,'這個瀏覽器暫時不能啟動動作辨識。');
      p.onmessage=({data:d})=>{
        if(this.key!==key)return;
        if(d.type==='error'){this.fail(key,'動作辨識暫時無法使用，請改用點按或重新準備。');return}
        if(d.type==='ready'){
          clearTimeout(this.timer);this.phaseTo('armed');return
        }
        if(d.type==='motion'&&this.live){
          this.busy=false;
          this.guard(key,7000,'影像沒有更新，鏡頭已關閉。');
          const now=performance.now();
          // An old pose must never count as a dwell after a stalled frame.
          const pts=now-d.time<640?this.motion.map(d.points,d.ratio,d.time):[];
          this.tell({phase:'points',points:pts,now,stamp:d.time,ms:d.ms})
        }
      };
      p.postMessage({type:'load'});
     }catch{this.fail(key,'無法載入完整模型。網路恢復後可以再試。')}
   }
   async consent(){
    if(this.phase!=='armed'||document.hidden)return;
    const k=this.key;
    this.phaseTo('waiting');
    this.guard(k,42000,'未完成相機授權。你可以先用點按模式。');
    try{
     const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'user'},width:{ideal:640},height:{ideal:480},frameRate:{ideal:24,max:30}},audio:false});
     if(k!==this.key||document.hidden){closeStream(s);if(k===this.key)this.stop();return}
     this.stream=s;
     const track=s.getVideoTracks()[0];
     if(!track)throw Error('video');
     track.addEventListener('ended',()=>this.fail(k,'攝影機已中斷，請改用點按或再開一次。'),{once:true});
     const v=document.createElement('video');
     this.source=v;v.autoplay=true;v.playsInline=true;v.muted=true;v.srcObject=s;
     this.guard(k,11000,'無法讀取畫面，已關閉鏡頭。');
     await v.play();if(k!==this.key)return;
     this.guard(k,16000,'瀏覽器未能及時辨識，已關閉鏡頭。');
     this.phaseTo('live');this.pump(k,performance.now())
    }catch(e){this.fail(k,errors[e.name]||'鏡頭沒有啟動，請改用點按或稍後再試。')}
   }
   pump(k,t){
    if(k!==this.key||!this.live)return;
    const v=this.source;
    if(document.hidden){this.fail(k,'頁面已離開前景，鏡頭已關閉。');return}
    if(!this.busy&&v.readyState>=2&&t-this.last>=54&&v.currentTime!==this.videoTime){
      this.last=t;this.busy=true;this.videoTime=v.currentTime;
      createImageBitmap(v).then(bmp=>{
        if(k!==this.key||!this.live){bmp.close();return}
        try{this.proc.postMessage({type:'frame',bmp,time:t},[bmp])}
        catch{bmp.close();this.fail(k,'無法辨識畫面，已關閉鏡頭。')}
      },()=>this.fail(k,'瀏覽器無法讀取畫面，已關閉鏡頭。'))
    }
    this.raf=requestAnimationFrame(ts=>this.pump(k,ts))
   }
 }
 w.GestureCamera=GestureCamera
})(window);
