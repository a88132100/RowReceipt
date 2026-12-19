'use strict';
(function(w){
  const ink='#143d46';
  const svg=(box,v,tag='')=>`<svg viewBox="${box}" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="${tag}" stroke-linecap="round" stroke-linejoin="round">${v}</svg>`;
  const P=(d,fill,stroke=ink,k=4)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${k}"/>`;
  const L=(d,s=ink,k=4)=>P(d,'none',s,k);
  const C=(x,y,r,f=ink)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  const E=(x,y,a,b,f=ink)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/>`;
  const g=(to,v,s='')=>`<g transform="${to}" class="${s}">${v}</g>`;
  const warm='#fff5cc';
  function fruit(type=0,face=false){
    let pear=type===1;
    const d=pear?'M56 31C41 30 38 45 34 53C28 64 15 68 16 84C16 101 32 109 56 108C79 108 96 97 94 80C93 68 81 60 77 51C72 39 71 30 56 31Z':'M55 34C31 25 10 43 10 69C9 94 27 108 54 108C81 108 101 92 100 68C99 41 79 27 55 34Z';
    let base=P(d,pear?'#c1d74b':'#ff931b',ink,4);
    base+=P(pear?'M19 84Q26 104 60 96Q85 91 90 73C99 115 24 116 19 84':'M13 72C23 97 72 111 96 59C103 110 18 124 13 72',pear?'#86ae45':'#ea5d24','none');
    base+=P(pear?'M35 53Q45 29 63 35Q74 40 74 55Q57 45 35 53':'M16 62Q17 35 51 37C29 39 30 59 16 62',pear?'#e6ec74':'#ffc33e','none');
    base+=L(pear?'M32 68Q35 64 40 60':'M27 60Q30 51 39 48','#fff3b3',7);
    base+=L(pear?'M55 35Q54 21 65 11':'M55 38L50 18',ink,5);
    base+=P(pear?'M57 26Q53 5 25 13C31 25 39 31 57 26Z':'M53 27Q61 2 91 10Q79 32 53 27Z',pear?'#40945e':'#41ae6c',ink,3.8);
    base+=L(pear?'M52 23L41 19':'M61 23L76 16','#a5d765',3);
    for(let [x,y] of [[24,79],[31,84],[32,75],[72,91],[79,86],[81,78]]){
      base+=C(x,y,1.9,pear?'#769b44':'#d76520');
    }
    if(face){base+=E(44,70,3.6,5.2)+E(69,70,3.6,5.2)+L('M50 79Q56 86 62 79',ink,3.6)+E(35,76,5,3,'#eb7851')+E(78,76,5,3,'#eb7851')}
    return base
  }
  function basket(type){
   let straw='#ffc25e',band=type?'#499361':'#c94a28';
   let s=P('M17 55Q64 -8 112 55','#bc7f47',ink,4)+P('M26 55Q64 7 104 55','#fff0be',ink,3);
   s+=P('M8 47H124L111 102Q109 109 100 109H30Q21 109 19 101Z',straw,ink,4);
   s+=P('M14 63H119L116 77H17Z','#df8c47','none');
   for(let i=0;i<5;i++)s+=L('M'+(25+i*20)+' 61l'+((2-i)*3)+' 41','#ca7436',3);
   s+=L('M21 92H110','#e08a35',4)+P('M11 46H120Q128 46 128 53V59Q128 64 121 64H10Q4 64 4 57V52Q4 46 11 46Z',band,ink,4)+L('M13 53H40M93 53H114','#fffbdf',3);
   s+=C(65,66,33,ink)+C(65,66,29,'#fff9e2')+g('translate(39 38) scale(.48)',fruit(type));
   return svg('0 0 132 117',s)
  }
  function bell(type){
    const body=type?'#60ccb0':'#ffc449',shade=type?'#128a7e':'#ea7831';
    let s=C(58,20,13)+C(58,20,9,shade)+C(58,20,4,ink)+C(58,94,15)+C(58,94,11,'#ed7741');
    s+=P('M13 77C18 73 25 66 25 50C26 9 88 11 91 50C92 68 98 72 103 77L97 87H18Z',body);
    s+=P('M74 28Q91 52 71 76H97Q88 70 88 51Q87 37 74 28',shade,'none');
    s+=L('M39 52Q40 40 52 36',warm,7)+L('M35 64L35 63',warm,6);
    s+=P('M15 75H100Q108 75 108 84Q108 92 99 92H16Q8 92 8 84Q8 75 15 75Z',shade,ink,4)+L('M17 82H62',body,4);
    return svg('0 0 116 116',s)
  }
  function skipper(){
   let s=E(267,326,185,13,'#06576980')+L('M40 317q24 8 51 0M344 331h76M129 341h97M422 308h47','#ddfdf1',4);
   let boat=P('M78 234Q264 263 457 216L430 267Q414 303 382 312L161 318Q108 300 78 234Z','#f7d790',ink,6);
   boat+=P('M90 256Q265 295 440 239L424 273Q387 305 185 294L122 282Z','#ed7430',ink,4);
   boat+=P('M116 280Q233 312 424 271Q418 304 380 314Q240 319 159 319Q132 313 116 280Z','#167378',ink,5);
   boat+=L('M178 306L247 309M255 309L266 309','#55bca5',5);
   let cargo=P('M86 190L125 143L196 171L186 237L80 225Z','#d89d44',ink,5);
   cargo+=g('translate(85 118) rotate(-14 60 60) scale(.7)',fruit(0))+g('translate(147 110) rotate(12 50 50) scale(.8)',fruit(1))+g('translate(121 138) scale(.68)',fruit(0));
   cargo+=P('M71 183L212 200L207 259L67 237Z','#cf793a',ink,5)+P('M67 178L218 196L215 214L64 196Z','#ffd67d',ink,5);
   cargo+=L('M84 214L185 227M83 225L162 236','#f9c270',5);
   cargo+=g('translate(136 217) rotate(8)',C(0,0,18)+C(0,0,15,'#fdf1ce')+C(0,1,8,'#fa8b1f')+P('M1 -5Q0 -12 10 -11Q9 -4 1 -5','#217a55','none'));
   let tail=P('M228 193Q170 145 164 159Q157 170 178 193Q150 188 161 211Q183 245 227 231Z','#799b9d',ink,5);
   let bird=P('M228 116Q272 73 330 120Q370 156 359 243Q302 272 198 240Q176 192 228 116Z','#fff8e7',ink,5);
   bird+=P('M204 184Q194 238 300 218Q355 217 350 181Q365 230 344 245Q245 266 199 237Q188 208 204 184','#e7dabc','none');
   let wing=P('M240 167Q192 155 176 211Q188 217 202 208Q193 229 210 226Q241 221 260 187Q264 173 240 167Z','#779fa0',ink,5);
   wing+=L('M198 192Q207 174 227 177','#e7f1de',5);
   let wave=P('M345 157Q373 163 386 132Q398 89 413 106Q423 116 411 139Q445 110 442 134Q441 150 415 165Q445 157 439 174Q430 213 357 213Z','#f9f6e6',ink,5);
   wave+=P('M401 163Q384 196 350 190L357 210Q410 212 431 183Q397 199 401 163','#83acac','none');
   let scarf=P('M217 154L249 176L247 205L219 183L193 177L207 149Z','#d83c25',ink,4)+P('M219 126Q245 169 347 138L352 161Q285 197 211 147Z','#f35a2e',ink,5);
   scarf+=L('M275 165Q303 166 326 157','#ff9865',5);
   let head=P('M219 87Q214 41 269 39Q328 30 349 90L357 110Q374 147 322 159Q266 174 230 146Q200 128 219 87Z','#fffcf2',ink,5.5);
   head+=P('M220 103Q220 138 286 152Q331 158 348 138Q342 159 281 159Q209 150 216 113Z','#faebcd','none');
   head+=E(257,118,15,8,'#ffab80')+E(344,105,10,6,'#ffab80');
   head+=g('translate(0 0)',E(270,99,6.5,9.3)+E(330,90,6,9)+C(271,96,2.6,'white')+C(331,87,2.3,'white'),'eyes');
   head+=P('M290 113Q312 86 344 112Q350 119 322 128Q299 136 290 113Z','#ffad28',ink,4)+L('M295 115Q311 119 325 115',ink,3.6);
   let hat=P('M213 95Q188 29 238 21Q286 0 325 51L326 63Z','#0a7977',ink,6);
   hat+=C(219,24,17)+C(219,24,13,'#ffac1d')+L('M225 71Q223 42 245 28M304 58Q289 29 272 28','#37a699',6);
   hat+=P('M207 80Q248 62 326 44Q336 41 340 54L343 65L214 101Q201 95 207 80Z','#ed6330',ink,4.5)+P('M270 86Q335 79 361 55Q371 41 343 45L313 53Z','#175361',ink,5);
   hat+=C(277,58,23)+C(277,58,19,'#fff5d3')+C(277,61,11,'#f98b25')+P('M277 50Q281 39 291 44Q289 52 277 51','#34885b','none');
   let trim=P('M66 222Q289 274 454 204Q478 198 472 222Q281 300 65 241Q48 236 55 223Z','#f29637',ink,6)+L('M83 232Q245 261 375 238','#fff0ac',5);
   trim+=C(371,261,41)+C(371,261,36,'#fff7dc')+C(371,261,21)+C(371,261,16,'#075767');
   for(let r of [25,115,205,295])trim+=g('rotate('+r+' 371 261)',P('M359 227Q371 221 383 227L378 241Q371 239 364 241Z','#da472a','none'));
   const hull=tail+g('rotate(0 357 194)',wave,'wave')+bird+scarf+wing+g('translate(0 0)',head+hat,'head')+cargo+boat+trim;
   s+=g('translate(0 0)',hull,'bob')+L('M36 304Q77 324 101 310Q134 331 180 315M339 317Q380 304 404 316Q438 323 459 307','#ddfbf0',8);
   s+=L('M53 290q11 9 23 6M448 293q8 1 18-8M474 306l7-5','#fcf7d8',6);
   return svg('26 -8 470 360',s,'skipper')
  }
  const icons={
    speaker:'M3 9H7L13 4V20L7 15H3ZM17 9Q20 12 17 15M20 6Q25 12 20 18',
    quiet:'M3 9H7L13 4V20L7 15H3ZM17 10L22 15M17 15L22 10',
    expand:'M3 9V4H9M15 4H21V9M21 15V20H15M9 20H3V15',
    shrink:'M9 4V9H3M21 9H15V4M3 15H9V20M15 20V15H21',
    about:'M4 4H9Q12 4 12 7Q12 4 15 4H21V19H15Q12 19 12 21Q12 19 9 19H3V4ZM12 7V19',
    close:'M5 5L19 19M5 19L19 5',pause:'M8 5V19M16 5V19',
    right:'M3 12H20M13 5L20 12L13 19',left:'M21 12H4M11 5L4 12L11 19',
    cam:'M5 5H14Q16 5 16 7V17Q16 19 14 19H5Q3 19 3 17V7Q3 5 5 5ZM16 10L22 7V17L16 14',
    camoff:'M3 3L21 21M3 8V16Q3 18 5 18H13M9 5H14Q16 5 16 7V10L22 7V17L16 14',
    again:'M3 12A9 9 0 1 1 5 18M3 5V12H10',
    done:'M4 12L10 18L21 6',
    home:'M2 11L12 3L22 11M5 10V21H10V14H14V21H19V10',
    hand:'M7 13V6A1.6 1.6 0 0 1 10 6V12V4A1.6 1.6 0 0 1 13 4V12V6A1.6 1.6 0 0 1 16 6V13V9A1.6 1.6 0 0 1 19 9V15C19 26 8 23 6 18L3 13Q2 9 7 13Z',
    tap:'M8 14V5A2 2 0 0 1 12 5V10L18 11Q21 12 20 16L18 21H10L4 15Q3 12 6 13L8 14ZM3 4L2 7M17 4L18 7'
  };
  const icon=(key,n=24)=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="${key==='pause'?4:2.2}" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[key]||icons.right}"/></svg>`;
  w.PierArt={skipper,icon,fruit:(k,face=false)=>svg('0 0 110 116',fruit(k,face)),basket,bell}
})(window);
