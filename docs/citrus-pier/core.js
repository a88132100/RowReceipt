'use strict';
// Independent of display size and input device, so we can replay the same game in tests.
(function(global){
 const clip=(v,a,b)=>Math.max(a,Math.min(b,v));
 const labels=['摘橘子','分水果','跟著敲'];
 const steps=[5,4,3],defaultFruit=[0,1,1,0],phrases=[[0,1],[1,0,0],[0,1,1,0]];
 class Game{
   constructor(tell=()=>{},random=Math.random){
    this.emit=tell;this.random=random;this.level=-1;this.phase='home';this.cooldown=0;this.clock=0;
    this.done=0;this.wrong=0;this.seq=0;this.pattern=[];this.lit=-1;this.fruits=[];this.held=false;
    this.played=[];this.cleared=[];this.nextCue=0;this.prompt='';this.paused=false;
   }
   signal(name,extra={}){this.emit({name,...extra})}
   enter(n){
    if(!Number.isInteger(n)||n<0||n>=steps.length)return false;
    if(n===0){this.cleared=[];this.wrong=0}
    this.level=n;this.phase='play';this.done=0;this.cooldown=0;this.held=false;this.clock=0;
    this.paused=false;this.prompt='';this.played=[];this.lit=-1;
    if(n===0)this.items=new Set([0,1,2,3,4]);
    if(n===1){
      const alt=this.random()>.5;
      this.fruits=defaultFruit.map(x=>alt?1-x:x);
    }
    if(n===2){const flip=this.random()>.5;this.tunes=phrases.map(p=>p.map(k=>flip?1-k:k));this.listen()}
    this.signal('stage',{level:n});return true
   }
   get goal(){return steps[this.level]||0}
   get fruit(){return this.fruits[this.done]}
   get ready(){return !this.paused&&this.cooldown<=0&&this.phase==='play'}
   listen(){
    if(this.level!==2||this.done>=steps[2]||this.paused)return false;
    this.phase='show';this.seq=0;this.played=[];this.lit=-1;this.gap=.43;this.cooldown=0;this.prompt='';
    this.pattern=this.tunes[this.done].slice();
    this.signal('listen');return true
   }
   tick(dt){
    if(this.paused||!Number.isFinite(dt)||dt<=0)return;
    dt=Math.min(.25,dt);this.clock+=dt;
    if(this.cooldown>0){
      this.cooldown=Math.max(0,this.cooldown-dt);
      if(!this.cooldown){
        this.prompt='';
        if(this.phase==='reward'){
         if(this.done===this.goal){this.phase='card';this.cleared[this.level]=true;this.signal('card')}
         else if(this.level===2)this.listen();
         else{this.phase='play';this.signal('change')}
        }else{this.lit=-1;this.signal('change')}
      }
    }
    if(this.phase==='show'){
      this.gap-=dt;
      if(this.gap<=0){
        if(this.lit!==-1){this.lit=-1;this.gap=.27;this.signal('change')}
        else if(this.seq<this.pattern.length){this.lit=this.pattern[this.seq++];this.gap=.57;this.signal('cue',{side:this.lit})}
        else{this.phase='play';this.lit=-1;this.signal('turn')}
      }
    }
   }
   success(id){
    this.done++;this.phase='reward';this.cooldown=this.done===this.goal ? .78 : this.level===2 ? .85 : this.level===0 ? .24 : .48;
    this.signal('score',{id,n:this.done,last:this.done===this.goal});
   }
   retry(id,prompt){
     this.wrong++;this.cooldown=.47;this.prompt=prompt;this.signal('retry',{id});return false
   }
   input(id){
    if(!this.ready)return false;
    if(this.level===0){
     if(!Number.isInteger(id)||!this.items.has(id))return false;
     this.items.delete(id);this.success(id);return true;
    }
    if(this.level===1){
      if(id==='fruit'){
        if(this.held)return false;
        this.held=true;this.signal('pick',{fruit:this.fruit});return true;
      }
      if(id!==0&&id!==1)return false;
      if(!this.held)return this.retry(id,'先選中間的水果');
      if(this.fruit!==id)return this.retry(id,'看看另一邊的籃子');
      this.held=false;this.success(id);return true;
    }
    if(this.level===2&&(id===1||id===0)){
      let next=this.pattern[this.played.length];
      if(id!==next)return this.retry(id,next?'再試右邊的鈴':'再試左邊的鈴');
      this.played.push(id);this.lit=id;this.cooldown=.23;
      this.signal('bell',{side:id});
      if(this.played.length===this.pattern.length)this.success(id);
      return true;
    }
    return false
   }
   title(){
    if(this.prompt)return this.prompt;
    if(this.level===0)return this.done===5?'滿滿一籃！':'碰一碰，摘下五顆橘子';
    if(this.level===1){
      if(this.phase==='reward')return '放對了！';
      if(!this.held)return '先選中間的水果';
      return this.fruit===0?'送到左邊的橘子籃':'送到右邊的梨子籃';
    }
    if(this.level===2){
     if(this.phase==='reward')return '敲對了！';
     return this.phase==='show'?'先聽小船長示範':'換你了，照順序敲鈴'
    }
    return ''
   }
 }
 // A dwell needs a fresh measurement on the same control. Stale or missing
 // samples reset the clock, and rearming needs an observed exit.
 class Dwell{
   constructor(){this.clear()}
   clear(){this.active=null;this.prev=null;this.at=null;this.lock=null;this.off=0;this.ratio=0}
   wait(){this.active=null;this.at=null;this.ratio=0}
   read(id,time,threshold=245){
    if(!Number.isFinite(time))return false;
    if(this.prev!==null&&(time<=this.prev||time-this.prev>350)){this.wait();this.off=0}
    this.prev=time;
    if(this.lock!==null){
      if(id===this.lock){this.off=0;this.wait();return false}
      if(this.off<=0)this.off=Math.max(1,time);
      if(time-this.off<80){this.wait();return false}
      this.off=0;this.lock=null
    }
    if(id===null||id===undefined){this.wait();return false}
    if(this.active!==id){this.active=id;this.at=time;this.ratio=0;return false}
    this.ratio=clip((time-this.at)/threshold,0,1);
    if(this.ratio<1)return false;
    this.lock=id;this.wait();return true
   }
 }
 // Camera x is mirrored. Express distances in shoulder widths to accommodate
 // seated players and different distances from the lens.
 class Motion{
  constructor(small=true){this.small=small;this.reset()}
  reset(){this.center=null;this.history=[null,null];this.last=-1;this.seen=-1;this.raw=null}
  map(points,ratio,ts){
   if(!Array.isArray(points)||points.length<6||!Number.isFinite(ratio)||ratio<.3||ratio>3.5||!Number.isFinite(ts)||ts<=this.last)return [];
   const valid=(p,min)=>p&&p.length>=3&&p.slice(0,3).every(Number.isFinite)&&p[2]>=min&&p[0]>=-.01&&p[0]<=1.01&&p[1]>=-.01&&p[1]<=1.01;
   const [a,b]=points;
   if(!valid(a,.51)||!valid(b,.51))return [];
   const span=Math.abs(a[0]-b[0]);
   if(span<.088||span>.72||Math.abs(a[1]-b[1])>span*ratio*.8)return [];
   const target=[(a[0]+b[0])/2,(a[1]+b[1])/2,span];
   const dt=ts-this.last;
   if(!this.center||dt>480){this.center=target;this.history=[null,null]}
   else {let u=clip(1-Math.exp(-dt/295),.02,.48);this.center=target.map((v,i)=>this.center[i]+(v-this.center[i])*u)}
   this.last=ts;
   const [cx,cy,width]=this.center,result=[],s=this.small?1:1.44;
   for(let i=0;i<2;i++){
    const wrist=points[4+i],elbow=points[2+i],hand=points[6+i];
    if(!valid(wrist,.55)||(!valid(elbow,.32)&&wrist[2]<.8)){this.history[i]=null;continue}
    let x=wrist[0],y=wrist[1];
    if(valid(hand,.53)&&Math.hypot(hand[0]-x,(hand[1]-y)/ratio)<width*.46){x+=(hand[0]-x)*.34;y+=(hand[1]-y)*.34}
    if(Math.abs(x-cx)>width*2.05||Math.abs(y-cy)>width*ratio*1.95){this.history[i]=null;continue}
    const dx=(cx-x)/(width*2.14*s),dy=(y-cy)/(width*ratio*1.78*s);
    let point={id:i,x:clip(.5+dx,0,1),y:clip(.40+dy,0,1)};
    const prev=this.history[i];
    if(prev){
      const speed=Math.hypot(point.x-prev.x,point.y-prev.y);
      const u=clip(1-Math.exp(-dt/(speed>.13?46:98)),.15,.91);
      point.x=prev.x+u*(point.x-prev.x);point.y=prev.y+u*(point.y-prev.y);
    }
    this.history[i]=point;result.push(point);
   }
   if(result.length)this.seen=ts;return result
  }
 }
 const api={Game,Dwell,Motion,labels,steps,clip};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 else global.PierCore=api
})(globalThis);
