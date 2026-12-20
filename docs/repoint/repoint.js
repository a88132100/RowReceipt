/* 改到哪 · RowReceipt · core matching is entirely local. */
'use strict';
const Repoint = (() => {
  function readNotes(text,limit=60) {
    const notes=[],bad=[];
    for (const [i,raw] of text.replace(/^\uFEFF/,'').split(/\r\n?|\n/).entries()) {
      if(!raw.trim())continue;
      const v=raw.trim().replace(/：/g,':');
      const m=/^(?:(\d{1,2}):)?(\d{1,3}):([0-5]\d)(?:[.,](\d{1,3}))?(\s+)(\S.*)$/u.exec(v);
      if(!m||m[1]!=null&&+m[2]>59||m[6].length>320||/[\u0000-\u0008\u000B-\u001F\u007F]/.test(m?.[6]||'')){ bad.push(i+1); continue; }
      const t=(+m[1]||0)*3600+Number(m[2])*60+Number(m[3])+Number('0.'+(m[4]||'0'));
      notes.push({t:Math.round(t*1000)/1000,body:raw.trim().slice(v.length-m[6].length).replace(/\t/g,' '),line:i+1});
    }
    if(bad.length)throw Error('第 '+bad.slice(0,12).join('、')+' 行請用「分:秒 空格 意見」格式，秒數須小於 60，每則限 320 字。');
    if(!notes.length)throw Error('請貼上至少一則附舊版時間的意見。');
    if(notes.length>limit)throw Error('目前有 '+notes.length+' 則，一次最多處理 '+limit+' 則。請分批貼上。');
    return notes;
  }
  function label(t) {
    if(!Number.isFinite(t)||t<0)return '—';
    let ms=Math.round(t*1000);
    return [Math.floor(ms/60000),Math.floor(ms/1000)%60].map(n=>String(n).padStart(2,'0')).join(':')+'.'+String(ms%1000).padStart(3,'0');
  }
  function nearest(rows,t) {
    let a=0,b=rows.length-1;
    while(a<b) {
      const i=(a+b)>>1;
      if (rows[i].t<t) a=i+1;
      else b=i;
    }
    return a>0 && Math.abs(rows[a-1].t-t)<=Math.abs(rows[a].t-t)?a-1:a;
  }
  function fingerprint(bytes,W,H,mask) {
    const w=W>>2,h=(H>>2)-mask;
    const plane=w*h, v=new Int16Array(plane*3);
    let n=0, s=0, sq=0;
    for(let y=0;y<h;y++){
      for(let x=0;x<w;x++){
        let r=0,g=0,b=0;
        for(let yy=0;yy<4;yy++){
          let p=((4*y+yy)*W+x*4)*4;
          for(let xx=0;xx<4;xx++,p+=4){ r+=bytes[p];g+=bytes[p+1];b+=bytes[p+2]; }
        }
        let l=Math.round((r*3+g*6+b)/160);
        v[n]=l;v[n+plane]=Math.round((r-g)/32);v[n+plane*2]=Math.round((b-g)/32);
        s+=l;sq+=l*l;
        n++;
      }
    }
    return {v,mean:Math.round(s/n),sd:Math.sqrt(Math.max(0,sq/n-(s/n)**2)),plane};
  }
  function diff(a,b) {
    const n=a.plane, x=a.v, y=b.v;
    const bias=Math.max(-10,Math.min(10,a.mean-b.mean));
    let d=0;
    for(let i=0;i<n;i++) d+=Math.abs(x[i]-y[i]-bias);
    for(let i=n;i<n*3;i++) d+=.52*Math.abs(x[i]-y[i]);
    return d/n+.11*Math.abs(bias);
  }
  function match(oldV,newV,t) {
    if(!Number.isFinite(t)||t<0||t>=oldV.duration)throw Error('時間超出舊版長度。');
    const A=oldV.rows,B=newV.rows;
    if(!A?.length||!B?.length||A[0].plane!==B[0].plane)throw Error('請使用兩支相同比例的影片。');
    const anchor=A[nearest(A,t)],bias=t-anchor.t;
    const support=[-.13,.13,-.32,.32,-.67,.67,-1.06,1.06].map(offset=>{
      const z=anchor.t+offset;if(z<0||z>=oldV.duration)return null;
      const frame=A[nearest(A,z)];return {frame,offset:frame.t-anchor.t};
    }).filter(Boolean);
    let local=0;
    for(const k of support)if(Math.abs(k.offset)<.8)local+=diff(k.frame,anchor);
    const nearA=support.filter(k=>Math.abs(k.offset)<.8).length;
    local/=Math.max(1,nearA);
    let candidates=B.map((b,i)=>({i,base:diff(anchor,b),t:b.t}));
    const lo=candidates.reduce((m,k)=>Math.min(m,k.base),Infinity);
    candidates=candidates.filter(k=>k.base<=lo+Math.min(7,3.2+.54*lo));
    for(const c of candidates) {
      let neighbors=0,weight=0,close=0,checks=0;
      for(const {frame,offset} of support){
        const when=c.t+offset,abs=Math.abs(offset),w=abs<.4?1:abs<.9?.7:.42;
        const d=when<0||when>=newV.duration?20:diff(frame,B[nearest(B,when)]);
        neighbors+=Math.min(20,d)*w; weight+=w;
        if(abs<.9){if(d<7.5)close++;checks++;}
      }
      c.neighbor=weight?neighbors/weight:c.base;
      c.score=.52*c.base+.48*c.neighbor;
      c.close=close; c.checks=checks;
    }
    candidates.sort((a,b)=>a.score-b.score||a.base-b.base||a.t-b.t);
    const best=candidates[0], chosen=[];
    for(const c of candidates) {
      if(chosen.every(x=>Math.abs(x.t-c.t)>.84))chosen.push(c);
      if(chosen.length===3)break;
    }
    const contrast=(chosen[1]?.score??999)-best.score;
    const neighbor=candidates.find(c=>Math.abs(c.t-best.t)>.29);
    const found=B[best.i];
    let again=null,againCost=Infinity;
    // Check visual recurrence even at the ends of an inserted or repeated shot.
    for(const x of candidates)if(Math.abs(x.t-best.t)>.69){
      let cost=diff(found,B[x.i])+.16*x.base;
      if(cost<againCost) { again=x; againCost=cost; }
    }
    let alternative=Infinity,backDist=Infinity;
    for(const a of A){
      if(Math.abs(a.t-anchor.t)<.23)continue;
      const sim=diff(a,found);
      if(sim<backDist)backDist=sim;
      if(sim<best.base+2)alternative=Math.min(alternative,diff(a,anchor));
    }
    const repeated=again&&againCost<1.76+best.base*.54;
    const tooStill=alternative<.83||backDist+.37<best.base;
    if(repeated&&chosen.every(k=>Math.abs(k.t-again.t)>.35))chosen.splice(1,0,again);
    let kind='one';
    if(best.base>12||best.score>11.7||best.neighbor>16&&best.base>5.8) kind='weak';
    else if(repeated||contrast<=Math.max(.95,best.score*.62))kind='many';
    else if(tooStill||anchor.sd<7||nearA<3||local<1.65||best.score>5.4||best.base>5.6||best.neighbor>Math.max(4.1,best.base*1.7+1.03)||best.close<Math.min(best.checks,2)||(neighbor&&neighbor.score-best.score<Math.max(.45,best.score*.24))) kind='soft';
    const picks=chosen.filter((c,i)=>!i||c===again&&repeated||c.score<=best.score+Math.max(3,best.score*.95)).slice(0,3).map(c=>({
      t:Math.max(0,Math.min((Math.round(newV.duration*1000)-1)/1000,Math.round((c.t+bias)*1000)/1000)),
      score:c.score,base:c.base,context:c.neighbor
    }));
    return {kind,picks,contrast,local,againCost,backDist,alternative};
  }
  return {match,fingerprint,label,readNotes,nearest};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Repoint;
