(()=>{'use strict'
let toggle=document.getElementById('lang')
let en=false
function show(){
 en=location.hash==='#en'||location.hash!=='#zh'&&!/^zh/i.test(navigator.language)
 document.documentElement.lang=en?'en':'zh-Hant'
 document.title=en?'Lantern Workshop · RowReceipt':'燈花工房 ｜ Lantern Workshop · RowReceipt'
 toggle.textContent=en?'繁中':'English'
 document.querySelector('nav').setAttribute('aria-label',en?'Navigation':'選單')
 document.getElementById('reel').setAttribute('aria-label',en?'Tea party game demo':'晚茶會操作短片')
 document.querySelectorAll('[data-play]').forEach(a=>a.href=a.dataset.play+(en?'?lang=en':'?lang=zh'))
 const alt=['A tea party sign. Its QR code opens the six-puzzle demo.','The postcard from the sixth puzzle, with a green lantern.','Workshop settings and live preview.']
 document.querySelectorAll('.pair img,.product img').forEach((a,i)=>{
  a.dataset.zh=a.dataset.zh||a.alt;a.alt=en?alt[i]:a.dataset.zh
 })
}
toggle.addEventListener('click',()=>{history.replaceState(null,'',en?'#zh':'#en');show()})
addEventListener('hashchange',()=>{if(['#zh','#en'].includes(location.hash))show()})
show()
})()
