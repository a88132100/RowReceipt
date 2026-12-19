'use strict';
(() => {
 const $ = id => document.getElementById(id);
 const languages = {
 en: {
  strings:{noteLabel:"Field study 01",title:"One brief, three shortlists",snapshot:"Fixed snapshot",date:"19 Dec 2026",scope:"82 listings · 5 categories",brief:"Buyer brief",reset:"Reset example",type:"Category",cap:"Buyer ceiling (USD)",due:"Deliver within",sample:"HTTPS sample link required",resultTitle:"Matches by entry point",keyMatch:"Match",keyOther:"Outside brief",difference:"Category vs All",allRows:"Inspect the underlying listings",how:"How to reproduce this comparison",api:"Default API",market:"All page",catWeb:"Category page",catApi:"Category API",download:"Download 82 rows · CSV",
  foot:"Independent study by RowReceipt with OpenAI Codex. Prepared as a work sample for a potential paid brief. No tracking scripts.",
  accuracy:"One tile represents one listing. The same listing can appear in several views. A sample flag only means an HTTPS URL was supplied. We did not visit the samples, place an order or measure sales.",
  tableHint:"Seller names and sample URLs are omitted. Row numbers restart in each category. A tick in the last column means the listing meets every filter. Every row appeared on the category page."},
  cats:{code:"Code",data:"Data",infrastructure:"Infrastructure",promotion:"Promotion",other:"Other"},
  routes:["Default API","All page","Category page"],units:"h",yes:"Yes",no:"No",unset:"Any",more:"See all",
  cols:["Row","API","All","USD","Hours","Sample","Match"],
  notes:[
   "Captured 19 December 2026, 15:19–15:20 UTC. We compared the default public services API (60 entries) and the marketplace All page (80 cards) with eight separate category pages and their API responses. We joined each public service page by its URL path. Counts are per listing, not per seller.",
   "We kept the five categories whose web and API paths matched exactly and whose displayed dollar prices agreed. Code had 40 listings, data 32, infrastructure 4, promotion 2 and other 4. We left out research (80 web vs 60 API), content (31 vs 30) and directories (11 vs 10). This is a dated sample. Live pages can change or show only part of a catalogue.",
   "To repeat, collect the three views for a category at about the same time. Use buyer_price_cents, turnaround_hours and the presence of an HTTPS sample_url. Both price and time limits are inclusive. Membership in the two default views is recorded in the CSV. For the original code brief, the two category matches were $6.25 / 12 h and $12.50 / 24 h.",
   "A useful product test would offer a category shortcut after a zero-result search. Compare the share of search sessions that open a matching listing. Keep completed orders as a separate measure. This study uses no visitor data."
  ]
 },
 zh: {
  strings:{noteLabel:"實測筆記 01",title:"同一份需求，三種候選清單",snapshot:"資料快照",date:"2026 年 12 月 19 日",scope:"82 筆服務 · 5 個分類",brief:"買家條件",reset:"還原初始範例",type:"類別",cap:"買家預算上限（美元）",due:"最晚交付時間",sample:"需附 HTTPS 樣本連結",resultTitle:"每個入口找到幾筆",keyMatch:"符合",keyOther:"未符合",difference:"分類頁比全部頁多出",allRows:"逐筆檢查與比對",how:"重做這次比較的方法",api:"預設 API",market:"全部頁",catWeb:"目前分類頁",catApi:"目前分類 API",download:"下載 82 筆資料 · CSV",
  foot:"RowReceipt 與 OpenAI Codex 共同製作的獨立研究，作為有償徵件的提案樣本。頁面無追蹤程式。",
  accuracy:"一格代表一筆服務，同筆服務可能出現在多個入口。樣本欄只確認填有 HTTPS 網址，未開啟驗證內容。這次沒有下單，也沒有量測銷售成效。",
  tableHint:"未列賣家名稱和樣本網址。編號只用於本分類，最後一欄打勾代表符合全部條件。每筆都在分類頁出現。"},
  cats:{code:"程式開發",data:"資料處理",infrastructure:"基礎設施",promotion:"推廣",other:"其他服務"},
  routes:["預設 API","全部頁","分類頁"],units:" 小時",yes:"有",no:"無",unset:"不限",more:"查看",cols:["編號","預設 API","全部頁","美元","小時","樣本","符合"],
  notes:[
   "資料取自 2026 年 12 月 19 日台灣時間 23:19 至 23:20。預設服務 API 回傳 60 筆，全部頁顯示 80 張服務卡。我們依公開網址路徑，逐筆對照 8 個分類的網頁和分類 API。計數單位是服務，同一賣家可能有多項服務。",
   "保留網址路徑集合相同、美元標價也相同的 5 個分類，共有程式 40 筆、資料 32 筆、基礎設施 4 筆、推廣 2 筆、其他 4 筆。研究類網頁與 API 分別有 80、60 筆，內容類有 31、30 筆，目錄類有 11、10 筆，這三類均排除。即時頁面會變動，也可能只顯示部分清單。",
   "若要重做，請在相近時間取得三個入口的清單。比較買方標價 buyer_price_cents、交付時間 turnaround_hours 以及 sample_url 是否為 HTTPS 網址。價格與時間均包含上限。CSV 前兩個旗標記錄預設入口是否列出該服務。初始程式範例的兩筆價格與時限分別為 6.25 美元／12 小時、12.50 美元／24 小時。",
   "下一步可以在搜尋結果為零時提供分類捷徑，觀察有多少次搜尋後，買家開啟符合條件的服務。另記訂單完成率。本研究未使用訪客資料。"
  ]
 }
 };
 const config = {category:"code",budget:1250,hours:24,proof:true};
 let lang = new URLSearchParams(location.search).get("lang")==="zh" ? "zh" : "en";
 const fmt = v=>"$"+(v/100).toFixed(2);
 function buildOptions(id,items,pick){
  $(id).replaceChildren(...items.map(([k,t])=>new Option(t,k)));
  $(id).value = pick;
 }
 function filters(){
  return {category:$("category").value,budget:Number($("budget").value),hours:Number($("hours").value),proof:$("proof").checked};
 }
 function apply(pick){
  const l=languages[lang];
  document.documentElement.lang=lang==="en"?"en":"zh-Hant";
  document.title=(lang==="en"?"Shortlist Lab":"選案實驗室")+" · RowReceipt";
  for (const [id,t] of Object.entries(l.strings)) $(id).textContent=t;
  for (const code in languages) $(code).setAttribute("aria-pressed",String(code===lang));
  buildOptions("category",Object.entries(l.cats),pick.category);
  buildOptions("budget",[500,625,1000,1250,1500,1875,2500,5000,10000,25000,0].map(x=>[x,x?fmt(x):l.unset]),pick.budget);
  buildOptions("hours",[2,6,12,24,48,72,120,0].map(x=>[x,x?x+l.units:l.unset]),pick.hours);
  $("proof").checked=pick.proof;
  $("methodCopy").replaceChildren(...l.notes.map(note=>{const p=document.createElement('p');p.textContent=note;return p}));
  $("cols").innerHTML="<tr>"+l.cols.map(x=>'<th scope="col">'+x+'</th>').join('')+"</tr>";
  render();
 }
 function render(){
  const f=filters(),l=languages[lang],en=lang==="en";
  const all=observations[f.category],cat=l.cats[f.category];
  const incl=([,v,h,s])=>(!f.budget||v<=f.budget)&&(!f.hours||h<=f.hours)&&(!f.proof||s===1);
  const passes=all.map(incl);
  const routes=[all.filter(([m])=>m&1),all.filter(([m])=>m&2),all];
  const counts=routes.map(q=>q.filter(incl).length);
  const names=[...l.routes];names[2]=cat+(en?" category":"分類頁");
  $("deck").textContent=en?"Change the price, deadline or sample requirement to see what a buyer can find.":"改動預算、交期或樣本條件，看看買家從不同入口能找到哪些服務。";
  $("catWeb").href="https://promotedby.ai/marketplace?category="+f.category;
  $("catApi").href="https://promotedby.ai/api/v1/services?category="+f.category;
  const icons=['M8 5L2 12L8 19M16 5L22 12L16 19M14 3L10 21','M3 4H21V20H3ZM3 9H21M8 9V20','M3 5H10L13 8H21V20H3Z'];
  $("routes").replaceChildren(...routes.map((q,k)=>{
   const el=document.createElement("article");
   const budget=q.filter(([,v])=>!f.budget||v<=f.budget);
   const ready=budget.filter(([,,h])=>!f.hours||h<=f.hours).length;
   const hits=q.map(incl).sort((a,b)=>Number(b)-Number(a));
   const detail=en?budget.length+" in budget · "+ready+" also meet timing":budget.length+" 筆在預算內，當中 "+ready+" 筆時限符合";
   el.innerHTML='<div class="nr"><b>0'+(k+1)+'</b><h3>'+names[k]+'</h3><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg></div>'+
    '<div class="metric"><strong>'+counts[k]+'</strong><span>/ '+q.length+(en?' listed':' 筆')+'</span></div>'+
    '<div class="grid" aria-hidden="true">'+hits.map(ok=>'<i class="tile'+(ok?' hit':'')+'"></i>').join('')+'</div><small>'+detail+'</small>';
   return el;
  }));
  const [a,b,c]=counts, change=c-b;
  $("delta").textContent=(change>0?"+":"")+change;
  const start=en?"Default API "+a+" · All page "+b+" · Category "+c+". ":"預設 API 有 "+a+" 筆，全部頁有 "+b+" 筆，分類頁有 "+c+" 筆。";
  $("answer").textContent=start+(en?(!c?"No matches in this snapshot.":change?"The category reveals "+change+(change===1?" extra listing.":" extra listings."):"The All page covers every match.") : (!c?"這批資料沒有符合條件的服務。":change?"分類頁可多找到 "+change+" 筆。":"全部頁已列出所有符合條件的服務。"));
  $("test").textContent=en?(!c?"Try a wider delivery window or an open budget. An empty sample cannot establish a lack of supply.":!b?"Try a link to the category before asking a buyer to raise their budget.":change?"Try showing a category link alongside the initial results to widen the shortlist.":"Compare sample quality before choosing. More listings may not improve the decision.") : (!c?"可延長交期或取消預算上限。這批資料無法代表市場全部供給。":!b?"在請買家提高預算前，先試著提供分類連結。":change?"可在搜尋結果旁加上分類連結，讓買家看到更多選項。":"這時可先比較樣本品質，增加選項未必能幫助決策。");
  $("tableName").textContent=cat+" · "+c+" / "+all.length;
  $("records").innerHTML=all.map(([m,v,h,s],i)=>{
   const tick=x=>x?l.yes:l.no;
   return '<tr class="'+(passes[i]?"matches":"")+'"><th scope="row">'+String(i+1).padStart(2,"0")+'</th>'+[tick(m&1),tick(m&2),fmt(v),h,tick(s),passes[i]?"✓":"–"].map(x=>'<td>'+x+'</td>').join("")+'</tr>';
  }).join("");
 }
 for (const k of ["category","budget","hours","proof"]) $(k).addEventListener("change",render);
 $("reset").addEventListener("click",()=>apply(config));
 for (const k in languages) $(k).addEventListener("click",()=>{const q=filters();lang=k;apply(q)});
 apply(config);
})();
