'use strict';
(function(w){
 // Every note is generated on demand. No recording, downloads or speech services.
 const bank={
  start:[[330,.16],[495,.15],[659,.22]],left:[[392,.32]],right:[[587.33,.32]],pick:[[493.88,.16],[659,.16]],
  retry:[[329.6,.18],[293.66,.28]],stamp:[[523,.13],[659,.12],[784,.16],[1046.5,.59]],finish:[[392,.18],[523,.16],[659,.16],[784,.24],[659,.14],[784,.33],[1046.5,.85]]
 };
 class Chime{
   constructor(){this.on=true;this.ctx=null;this.sinks=new Set();this.out=null}
   arm(){
     if(!this.on)return;
     try{
      const Audio=w.AudioContext||w.webkitAudioContext;
      if(!Audio)return;
      if(!this.ctx){
       this.ctx=new Audio();this.out=this.ctx.createGain();this.out.gain.value=.22;this.out.connect(this.ctx.destination)
      }
      if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{})
     }catch{}
   }
   toggle(){
     this.on=!this.on;
     if(this.on){this.arm();this.play('left')}else this.hush();
     return this.on
   }
   hush(){
     for(const n of this.sinks)try{n.stop()}catch{}
     this.sinks.clear();
   }
   note(hz,time,len,weight){
    if(!this.on||!this.ctx||this.ctx.state!=='running')return;
    const c=this.ctx;
    for(const [multiple,loud,length]of [[1,.66,1],[2.01,.16,.61],[3.01,.048,.26]]){
      const v=c.createOscillator(),a=c.createGain(),d=len*length,t=c.currentTime+time+.002;
      v.type='sine';v.frequency.setValueAtTime(hz*multiple*1.009,t);v.frequency.exponentialRampToValueAtTime(hz*multiple,t+.023);
      a.gain.setValueAtTime(.00001,t);a.gain.exponentialRampToValueAtTime(loud*weight,t+.007);
      a.gain.exponentialRampToValueAtTime(.00001,t+d+.017);
      v.connect(a);a.connect(this.out);v.start(t);v.stop(t+d+.036);this.sinks.add(v);
      v.onended=()=>{v.disconnect();a.disconnect();this.sinks.delete(v)}
    }
   }
   play(name,n=0){
     if(!this.on)return;
     let k=0;
     const notes=name==='fruit'?[[[392,440,523.25,659.25,784][Math.max(0,n-1)]||784,.32]]:bank[name]||[];
     for(const [hz,duration] of notes){
       this.note(hz,k,duration,name==='retry' ? .7 : .96);k+=Math.min(.166,duration*.78)
     }
   }
 }
 w.PierSound=Chime
})(window);
