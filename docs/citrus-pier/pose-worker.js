'use strict';
/* One user-initiated session per worker. Only shoulder, elbow and hand points leave this worker. */
let pose, state='idle', lastTime=-1;
const emit=(type,other={})=>postMessage({type,...other});
const sample=[11,12,13,14,15,16,19,20];
async function load(){
  if(state!=='idle') return;
  state='loading';
  const dir=typeof assetsURL==='string'?new URL(assetsURL):new URL('./mp/',self.location.href);
  const mp=await import(new URL('vision_bundle.mjs',dir).href);
  const set=await mp.FilesetResolver.forVisionTasks(dir.href.slice(0,-1));
  const response=await fetch(new URL('pose_full.task',dir),{credentials:'omit',redirect:'error'});
  if(!response.ok) throw Error('model');
  const data=new Uint8Array(await response.arrayBuffer());
  const fingerprint=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),b=>b.toString(16).padStart(2,'0')).join('');
  if(fingerprint!=='5134a3aad27a58b93da0088d431f366da362b44e3ccfbe3462b3827a839011b1')throw Error('model');
  if(state!=='loading') return;
  pose=await mp.PoseLandmarker.createFromOptions(set,{
    baseOptions:{modelAssetBuffer:data,delegate:'CPU'},
    runningMode:'VIDEO',numPoses:1,outputSegmentationMasks:false,
    minPoseDetectionConfidence:0.5,minPosePresenceConfidence:0.5,minTrackingConfidence:0.5
  });
  state='ready';
  emit('ready');
}
function identify(m){
  const bmp=m.bmp;
  if(!bmp) return;
  const begin=performance.now();
  try{
    if(state!=='ready')return;
    const time=lastTime=Math.max(lastTime+1,Math.round(m.time));
    const res=pose.detectForVideo(bmp,time);
    const t=res.landmarks?.[0];
    const points=t?sample.map(i=>[t[i].x,t[i].y,t[i].visibility??0]):null;
    res.close?.();
    emit('motion',{points,time:m.time,ms:Math.round(performance.now()-begin),ratio:bmp.width/bmp.height});
  }finally{bmp.close()}
}
self.onmessage=async e=>{
  try{
    if(e.data?.type==='load') await load();
    if(e.data?.type==='frame') identify(e.data);
    if(e.data?.type==='close'){state='closed';pose?.close();pose=null;self.close()}
  }catch(err){
    state='failed';
    emit('error',{reason:err.name||'Error',area:e.data?.type==='load'?'load':'frame'});
  }
};
