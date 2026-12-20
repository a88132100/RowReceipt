/* Frame access without loading complete files into memory. */
'use strict';
const RepointIO=(()=>{
  const problem=s=>{throw new Error(s);};
  function supported(){
    return typeof Mediabunny!=='undefined'&&typeof VideoDecoder==='function'&&typeof VideoFrame==='function'&&globalThis.isSecureContext;
  }
  async function inspect(file,limits){
    if(!supported())problem('此瀏覽器無法在本機解碼。請改用桌面版 Chrome 或 Edge。');
    if(!(file instanceof Blob)||!file.size||file.size>limits.mb*1048576)problem('請選擇檔案大小在 '+limits.mb+' MB 以內的影片。');
    const B=Mediabunny;
    const input=new B.Input({source:new B.BlobSource(file),formats:[B.MP4,B.WEBM,B.QTFF].filter(Boolean)});
    try {
      const track=await input.getPrimaryVideoTrack();
      if(!track)problem('找不到影像軌，請使用 H.264 格式的 MP4。');
      let width=await track.getDisplayWidth(),height=await track.getDisplayHeight();
      if(!(width>=24&&height>=24&&width*height<=2560*1440&&Math.max(width,height)<=2560))problem('畫面太大或比例異常，請輸出 1080p 的對片檔。');
      const first=await track.getFirstTimestamp(),duration=await track.computeDuration();
      if(!Number.isFinite(first)||Math.abs(first)>.105)problem('這支影片的起始時間不在零附近。請先從 0 秒重新輸出。');
      if(!Number.isFinite(duration)||duration<=.1)problem('影片長度異常，請換一份 MP4 對片檔。');
      if(duration>limits.seconds+.0005)problem('影片長度為 '+Repoint.label(duration)+'，超過每支 '+limits.seconds+' 秒的範圍。');
      if(!await track.canDecode())problem('這台電腦無法解碼其中一支影片。請改用 H.264 格式的 MP4。');
      return {input,track,width,height,first,duration,dispose(){input.dispose();}};
    }catch(e){input.dispose();throw e;}
  }
  async function scan(v,mask,onProgress=()=>{},signal=null){
    const portrait=v.width<v.height;
    let width=portrait?48:80,height=portrait?80:48;
    const grid=document.createElement('canvas');grid.width=width;grid.height=height;
    let ctx=grid.getContext('2d',{alpha:false,willReadFrequently:true});
    ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='medium';
    const rows=[],sink=new Mediabunny.VideoSampleSink(v.track);
    let frames=0,last=-Infinity,up=-Infinity,drawAt=0,lastEnd=0;
    for await(const frame of sink.samples()) {
      try{
        if(signal?.aborted)throw new DOMException('已中止比對','AbortError');
        const t=frame.timestamp;
        frames++;
        if(!Number.isFinite(t)||t<last-.0001||t>v.duration+.15||frames>45000)problem('偵測到異常時間碼。請重新輸出固定影格率的對片檔。');
        last=t;lastEnd=t+frame.duration;
        if(t+.0001<drawAt&&rows.length)continue;
        drawAt=Math.max(drawAt+1/30,t+.007);
        frame.draw(ctx,0,0,width,height);
        const mark=Repoint.fingerprint(ctx.getImageData(0,0,width,height).data,width,height,mask?Math.round(height*.05):0);
        rows.push({t:Math.max(0,t),...mark});
        const now=performance.now();
        if(now-up>=130){onProgress(t/v.duration);up=now;await new Promise(r=>setTimeout(r,0));}
      }finally{frame.close();}
    }
    if(!rows.length||!(lastEnd>=v.duration-.14))problem('影片未能完整讀取，請先確認兩個檔案都能播放到底。');
    onProgress(1);
    return {duration:v.duration,rows,frames,width:v.width,height:v.height};
  }
  async function still(v,t,canvas,max=1000){
    const s=new Mediabunny.VideoSampleSink(v.track);
    const stamp=Math.min(v.duration-.0001,Math.max(t,v.first,0));
    const f=await s.getSample(stamp);
    if(!f)problem('找不到這一格。請把時間往前或往後挪一點。');
    try {
      const k=Math.min(1,max/Math.max(v.width,v.height));
      canvas.width=Math.round(v.width*k);canvas.height=Math.round(v.height*k);
      const ctx=canvas.getContext('2d',{alpha:false});ctx.imageSmoothingQuality='high';
      f.draw(ctx,0,0,canvas.width,canvas.height);
      return f.timestamp;
    }finally{f.close();}
  }
  return {supported,inspect,scan,still};
})();
