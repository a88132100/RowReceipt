'use strict';
(()=>{
const $=(s,e=document)=>e.querySelector(s), all=(s,e=document)=>[...e.querySelectorAll(s)];
const reports=all('article'), byid=new Map(reports.map(r=>[r.id,r]));
const select=$('.compact select'), nav=all('[data-product]'), lists=all('[data-questions]'), idx=all('[data-key]');
let active;
const page='https://a88132100.github.io/RowReceipt/help/';
const mark=(el,on)=>on ? el.setAttribute('aria-current','true') : el.removeAttribute('aria-current');
function show(move,key=location.hash.slice(1)){
 if(key==='practice'&&active)return;
 const current=byid.get(key)||reports[0];
 const group=current.dataset.group;
 reports.forEach(el=>el.hidden=el!==current);
 nav.forEach(el=>mark(el,el.dataset.product===group));
 lists.forEach(el=>el.hidden=el.dataset.questions!==group);
 idx.forEach(el=>mark(el,el.dataset.key===current.id));
 select.value=current.id;
 document.title=$('h2',current).textContent+'｜'+$('.folio span',current).textContent+' · RowReceipt';
 active=current;
 if(move){
  $('h2',current).focus({preventScroll:true});
  const t=$('.tabs').getBoundingClientRect().top;
  if(t<0||current.getBoundingClientRect().top>innerHeight*.6)$('.tabs').scrollIntoView({block:'start'});
 }
}
function go(hash){
 if(!byid.has(hash))return;
 if(location.hash!=='#'+hash){
  try{history.pushState(null,'','#'+hash)}catch{try{location.hash=hash}catch{ /* The card and its copy link still work. */ }}
 }
 show(true,hash);
}
function open(card){
 $('.result',card).hidden=false;
 const r=$('.reveal',card);
 r.setAttribute('aria-expanded','true');
 r.textContent='收起步驟 ↑';
}
function outcome(card,button){
 const right=card.dataset.correct;
 const letter='AB'[Number(right)];
 for(const b of all('[data-answer]',card)){
  b.setAttribute('aria-pressed',String(b===button));
  b.dataset.state=b.dataset.answer===right?'yes':(b===button?'no':'');
 }
 $('.note',card).textContent=button?.dataset.answer===right?'答對了，照下面三步核對。':(button?'建議改選 '+letter+'，原因見下方。':'建議選 '+letter+'，跟著下方步驟做。');
 open(card);
}
function printReady(){if(active&&$('.result',active).hidden)outcome(active)}
function hide(card){
 $('.result',card).hidden=true;
 const r=$('.reveal',card);
 r.setAttribute('aria-expanded','false');
 r.textContent='直接看步驟 ↓';
 $('.note',card).textContent='試選一個做法，或直接看步驟。';
 for(const b of all('[data-answer]',card)){
  b.removeAttribute('data-state');b.setAttribute('aria-pressed','false');
 }
}
select.addEventListener('change',()=>go(select.value));
document.addEventListener('click',async e=>{
 const el=e.target.closest('a,button');
 if(!el) return;
 if(el.matches('[data-product],[data-key],[data-next]')){
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
  e.preventDefault();
  go(el.hash.slice(1));
  return;
 }
 if(el.classList.contains('skip')){
  e.preventDefault();$('h2',active).focus();return;
 }
 const card=el.closest('article');
 if(!card)return;
 if(el.hasAttribute('data-answer'))outcome(card,el);
 if(el.matches('.reveal')){
  if($('.result',card).hidden)outcome(card);else hide(card);
 }
 if(el.matches('.copy')){
  const address=page+'#'+card.id, label=$('.flash',card);
  try{await navigator.clipboard.writeText(address);label.textContent='已複製這題的公開網址，不含作答內容。'}
  catch{label.textContent='請手動複製　'+address}
 }
 if(el.matches('.print')){printReady();window.print()}
});
window.addEventListener('hashchange',()=>show(true));
window.addEventListener('popstate',()=>show(false));
window.addEventListener('beforeprint',printReady);
reports.forEach(hide);
show(false);
document.documentElement.classList.add('enhanced');
})();
