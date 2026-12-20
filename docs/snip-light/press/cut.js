/* The Last Alley. This preview walks one choice and its consequences. */
(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const zh=document.documentElement.lang.startsWith('zh');
 const t=(a,b)=>zh?b:a;
 const message=$('outcome'), prompt=message.textContent;
 const dots=Array.from($('grid').children), choices=Array.from($('choices').children);
 const steps=document.querySelectorAll('.sequence li');
 const next=$('next'), reset=$('reset'), trial=$('trial');
 const moves=[[0,12],[1,7,8,14],[2,13]];
 const start=[0,1,2,7,8,12,13,14];
 let removed=[], preview=[], stage=0;
 function show(){
   reset.hidden=false;
   const remaining=start.filter(i=>!removed.includes(i));
   const rows=[];
   dots.forEach((dot,i)=>{
     dot.classList.toggle('gone',removed.includes(i));
     dot.classList.toggle('marked',preview.includes(i));
     if(i%4===0)rows.push([]);
     if(remaining.includes(i))rows[rows.length-1].push(i%4+1);
   });
   $('grid').setAttribute('aria-label',t('Gold diamonds by row. ','金色菱形位置。')+rows.map((a,i)=>t('Row '+(i+1)+' has columns ','第'+(i+1)+'列，')+(a.length?a.join(', '):t('none','無'))).join(t('. ','。')));
   $('grid').classList.toggle('lit',stage===3);
   steps.forEach((s,i)=>{
     if(i===stage)s.setAttribute('aria-current','step');
     else s.removeAttribute('aria-current');
     s.classList.toggle('done',stage>i);
   });
   $('choices').hidden=stage!==0;
   next.hidden=stage<1||stage>2;
   trial.hidden=stage!==3;
   reset.disabled=stage===0;
 }
 function stopPreview(){
   if(stage===0){preview=[];show()}
 }
 choices.forEach((button,i)=>{
   const paint=()=>{if(!stage){preview=[i,i+12];show()}};
   button.addEventListener('focus',paint);
   button.addEventListener('pointerenter',paint);
   button.addEventListener('blur',stopPreview);
   button.addEventListener('pointerleave',stopPreview);
   button.onclick=()=>{
     if(stage!==0)return;
     removed=[i,i+12];stage=i===0?1:-1;
     preview=stage===1?moves[1]:[];
     if(stage<0){

       message.textContent=t('Both diamonds were gold. But the next fold needs four matches, and you just cut one of them away. Try a different column.', '兩顆都是金色，這一刀可以剪。但下一次旋轉需要的四顆，剛好被剪掉一顆。換一欄試試。');
       reset.textContent=t('↺ Try a different column','↺ 換一欄試試');
     }else{
       next.textContent=t('Cut the four ringed spots','剪下亮圈裡的四顆');
       message.textContent=t('You left four diamonds that match as the paper turns. Follow the rings through a quarter turn.', '你留下了四顆能旋轉重合的菱形。沿著亮圈看，每轉四分之一圈就對上一顆。');
     }
     show();(stage===1?next:reset).focus({preventScroll:true});
   };
 });
 next.onclick=()=>{
   if(stage!==1&&stage!==2)return;
   removed=removed.concat(moves[stage]);stage++;
   preview=stage===2?moves[2]:[];
   message.textContent=stage===2?
    t('Two diamonds left. Rotate the paper halfway and they trade places. One cut finishes the lantern.', '剩下兩顆，紙轉半圈後兩顆剛好交換位置。最後一刀就能點燈。'):
    t('The Last Alley is lit. Play the full game to turn each lantern into a card.', '巷尾的燈亮了。在完整遊戲裡，每盞燈都能存成賀卡。');
   next.textContent=t('Make the final cut','剪最後一刀');
   show();if(stage===3)trial.focus({preventScroll:true});
 };
 reset.onclick=()=>{
   stage=0;removed=[];preview=[];reset.textContent=t('↺ Reset puzzle','↺ 重來');
   message.textContent=prompt;show();choices[0].focus({preventScroll:true});
 };
 show();
})();
