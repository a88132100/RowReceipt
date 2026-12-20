'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const ask=$('ask'), choices=$('choices'), tip=$('feedback'), proof=$('proof');
  const initial = [ask, choices, proof].map(x=>x.cloneNode(true));
  function message(v, style='') {
    tip.className='tip '+style;
    tip.textContent=v;
  }
  function start(tag,title){
    $('tag').textContent=tag;
    $('counter').textContent=title;
    tip.className='tip';
    proof.className='photos';
    proof.replaceChildren();
    choices.replaceChildren();
    ask.replaceChildren();
  }
  function button(v,caption,primary=false){
    const b=document.createElement('button');
    b.type='button'; b.dataset.q=v; b.textContent=caption;
    if(primary)b.className='chosen';
    choices.append(b);
    return b;
  }
  function art(id,alt) {
    const img=new Image(760,494);
    img.alt=alt;
    img.src=id+'.jpg';
    return img;
  }
  function explain(text) {
    message(text,'ok');
    choices.querySelector('.chosen')?.focus({preventScroll:true});
  }
  function show(value){
    return document.createTextNode(value);
  }
  function turn(){
    proof.classList.add('appear');
    ask.focus({preventScroll:true});
    const frame=$('practice').getBoundingClientRect();
    if(frame.top < 0 || frame.bottom > window.innerHeight) {
      $('practice').scrollIntoView({block:'start',behavior:'instant'});
    }
  }
  function first(){
    start('線索 1 ／ 2','待分配的照片');
    for(const [i,x] of [ask, choices, proof].entries()){
      x.replaceChildren(...initial[i].cloneNode(true).childNodes);
    }
    message('檔名裡沒有樓層，看看牆上的標示。');
    turn();
  }
  function second() {
    start('線索 2 ／ 2','東梯 2 樓 · E02');
    ask.append(show('這兩張都是施工前的同一張圖。'),document.createElement('br'),show('哪一格放錯了？'));
    proof.classList.add('duo');
    for(const name of ['施工前','施工中']){
      const fig=document.createElement('figure'),cap=document.createElement('figcaption');
      cap.textContent=name+' 格';
      fig.append(art('E020','牆上有裂縫，圖下方標示「E02 施工前」。'),cap);
      proof.append(fig);
    }
    button('before','施工前');button('during','施工中');
    message('檔名可以不同。核對圖裡的裂縫和階段。');
    turn();
  }
  function done(){
    start('查找單　／　2 張','已取回的原圖');
    ask.append(show('移出重複圖後，請同事找這兩張。'),document.createElement('br'),show('找回的照片恰好同名。'));
    proof.classList.add('result');
    for(const [label,key] of [['E02　東梯 2 樓','E021'],['W08　西梯 8 樓','W082']]){
      const row=document.createElement('div'),body=document.createElement('div'),strong=document.createElement('b'),small=document.createElement('small');
      strong.append(show(label),document.createElement('br'),show(key==='E021'?'施工中':'施工後'));
      small.textContent='IMG_0047.jpg';
      body.append(strong,small);
      row.append(art(key,key==='E021'?'牆面施工中，旁邊有油漆桶。':'西梯 8 樓完工照。'),body);
      proof.append(row);
    }
    button('again','重來一次');button('see','看收圖示範 ↓',true);
    message('分開放進兩個資料夾，就能依路徑收圖。交接前仍要人工核對內容和拍攝日期。','ok');
    turn();
  }
  choices.addEventListener('click',event=>{
    const target=event.target.closest('button');
    if(!target)return;
    const q=target.dataset.q;
    if(q==='again')return first();
    if(q==='see'){
      const film=document.querySelector('video');
      film.scrollIntoView({block:'center',behavior:'instant'});
      film.focus({preventScroll:true});
      return;
    }
    if(q==='next')return second();
    if(q==='during')return done();
    if(q==='W07'){
      choices.replaceChildren();
      button('next','接著查東梯 2 樓 →',true);
      return explain('對，W07 是西梯 7 樓。還有一張 X09 不屬於本案，西梯 8 樓依然缺圖。');
    }
    if(q==='W08'||q==='before'){
      target.className='no';
      message(q==='W08'?'再看一次樓層牌。W 代表西梯，07 代表樓層。':'施工前那格和照片標示相符。要把重複的那一張從另一格移出。','retry');
    }
  });
  choices.hidden=false;
})();
