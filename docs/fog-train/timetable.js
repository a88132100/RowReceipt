/* 霧港末班車 ｜ 第 0 站。This sample has its own case. No other puzzle text is shipped. */
(function(root){
 'use strict';
 const defaults=[35,45,60,55,50,50,65,65,45,60,50,70,50,50,75];
 const stops=['紙船號','暖風號','燈塔號','飛魚號'],letters='ABCD';
 const variants=[
   [19*60+46,10,20,[20,16,13,10],1],
   [21*60+5,8,16,[12,16,9,8],2],
   [18*60+52,6,15,[6,10,15,13],1],
   [20*60+38,12,24,[17,21,12,24],0]
 ];
 function hm(minutes){
   return String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');
 }
 function ticket(index=0){
   const [arrival,lo,hi,waits,boat]=variants[index%variants.length];
   const options=waits.map((wait,i)=>({
     name:stops[i],code:letters[i],time:hm(arrival+wait),wait,stamp:i===boat?'船':'月',
     why:i===boat?'這張是船印。':wait===hi?'剛好滿 '+hi+' 分鐘。':wait===lo?'只有 '+lo+' 分鐘。':'等了 '+wait+' 分鐘，票上有月印。',
     valid:i!==boat&&wait>lo&&wait<hi
   }));
   const answer=options.findIndex(o=>o.valid);
   return {arrival:hm(arrival),lo,hi,options,answer};
 }
 function calculate({teams,rounds,pace,backup,names,extra}){
   if(!Number.isInteger(teams)||teams<1||teams>12||![6,9,12].includes(rounds)||![0,30,45,60,90].includes(pace))throw RangeError('請檢查題數、隊數與秒數');
   const use=rounds===6?[1,4]:rounds===9?[1,2,4]:[1,2,3,4];
   const ids=Array.from('ABC').flatMap((letter,j)=>use.map(i=>({id:letter+i,n:j*4+i-1})));
   const seconds=ids.reduce((s,x)=>s+(pace||defaults[x.n]),0);
   const estimate=Math.ceil(seconds/60+rounds*1.05+5);
   const tie=Boolean(extra)&&teams>1;
   const tieSeconds=tie?(pace?3*pace:defaults.slice(12).reduce((s,v)=>s+v,0)):0;
   const tieMinutes=tie?Math.ceil(tieSeconds/60+3*1.05):0;
   const pages=Array.from(new Set(ids.map(x=>1+Math.floor(x.n/2))));
   if(tie)pages.push(7,8);
   const counts=[teams,names?teams:0,backup?pages.length*teams:0,tie?4:3,1];
   return {
     teams,rounds,pace,backup,names,tie,seconds,tieSeconds,tieMinutes,
     min:estimate-2,max:estimate+4,ids:ids.map(x=>x.id),use,pages,
     counts,paper:counts.reduce((a,b)=>a+b,0)
   };
 }
 const api={calculate,ticket,letters,count:variants.length};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 else root.FogTrain=api;
})(typeof window==='undefined'?{}:window);
