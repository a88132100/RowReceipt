# 裝盒日　·　把 12 盒餅乾拆成 4 種口味

[用 5 張示範單試算](https://a88132100.github.io/RowReceipt/boxday/) · [免費 Excel 預購單](https://raw.githubusercontent.com/a88132100/RowReceipt/main/media/boxday/Boxday-Orders.xlsx) · [填寫教學](#餅乾禮盒預購單-excel-範本) · [查看 CSV 範例](orders-example.csv) · [單檔原始碼](index.html)

[預覽 5 頁 A4 樣張](../../media/boxday/Boxday-A4.pdf) · [下載 PDF](https://raw.githubusercontent.com/a88132100/RowReceipt/main/media/boxday/Boxday-A4.pdf) · [用相同預留量試算](https://a88132100.github.io/RowReceipt/boxday/#sample-5)

第 2 頁是免費版也能印的每日工作單。第 3 至 4 頁是工作室版的裝盒核對單，第 5 頁是逐盒小卡。試著找出 A03，依取貨時間核對 3 盒經典、1 盒雙味和 NT$820 尾款，再看看客人拿到的四張小卡。稱呼、金額和備註只留在店內單據上。範例資料皆為虛構。

[![預留 5% 後還要烤幾顆奶油餅乾？點圖開啟 24 秒操作示範](../../media/boxday/preview.png)](https://raw.githubusercontent.com/a88132100/RowReceipt/main/media/boxday/Boxday.mp4)

[下載示範影片 · 24 s MP4](https://raw.githubusercontent.com/a88132100/RowReceipt/main/media/boxday/Boxday.mp4) · [繁中字幕](../../media/boxday/Boxday.zh-Hant.srt) · [English subtitles](../../media/boxday/Boxday.en.srt)

Five orders, twelve boxes, four flavors. The video shows how to count the butter cookies still needed after rounding up the spare quantities for each flavor. Scan the last frame to open the free demo in Traditional Chinese.

要出 6 盒經典、3 盒午後、3 盒雙味。就算知道總共 72 顆，還得知道每種口味各缺多少。打開工具，點「厚焙可可」，可以從需要的 24 顆一路查到每張單。

| 範例盒款 | 盒數 | 厚焙可可 | 鹽花奶油 | 莓果紅茶 | 小山抹茶 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 經典六入 | 6 | 12 | 18 | 0 | 6 |
| 午後四入 | 3 | 0 | 3 | 3 | 6 |
| 雙味八入 | 3 | 12 | 0 | 12 | 0 |
| 當日共需 | 12 | 24 | 21 | 15 | 12 |
| 已經備好 | | 12 | 16 | 6 | 12 |
| 還要做 | | 12 | 5 | 9 | 0 |

### 預留 5% 後，為什麼要準備 78 顆？

在「填寫已備」把預留比例改成 5%。以鹽花奶油為例，21 顆的 5% 是 1.05 顆，進位後要多做 2 顆。扣掉已烤好的 16 顆，還缺 **7 顆**。

直接把 72 顆加 5% 再進位會得到 76 顆，但奶油少一顆時，抹茶不能代替。四種口味分開進位，各多備 2、2、1、1 顆，合計 78 顆。扣掉已備的 46 顆，今天還得烤 **可可 14、奶油 7、莓果 10、抹茶 1，共 32 顆**。裝進客人盒裡的仍是 72 顆。

### 已取貨，怎麼還有尾款？

打開 A03。這張單共 NT$1,820，已收 NT$1,000。即使標為「已取貨」，確認保留尾款後仍有 NT$820 待收。只有更新收款記錄才改變尾款，工具無法實際扣款。

### 餅乾禮盒預購單 Excel 範本

[下載可填寫的 Excel 預購單](https://raw.githubusercontent.com/a88132100/RowReceipt/main/media/boxday/Boxday-Orders.xlsx)　[看填寫範例](../../media/boxday/Boxday-Orders.png)　[比較免費版和工作室版](#版本差異)

先打開「填寫範例」看 A03。三盒經典和一盒雙味共 NT$1,820，已收 NT$1,000，還要收 **NT$820**。把這筆已收改成 1,820，待收會歸零，全批待收會從 2,540 變成 1,720。

1. 用「預購登記」記自己的單。第 6 列填單價，第 8 列的 F 到 H 欄填盒款名稱。每批最多 8 張單，改價會重算整批。每張單請用代號或暱稱，無須電話和地址。
2. 核對重複單號、盒數與已收金額。清除篩選後複製 `B8:J16`，只帶標題與訂單。右邊的金額試算會留在 Excel 裡。
3. 在[新分頁開啟裝盒日](https://a88132100.github.io/RowReceipt/boxday/)。確認是示範單後，按「換成我的訂單」和「從零開始」。如有自己的資料，請先下載 JSON 備份。
4. 到「盒款」對好名稱、單價及每盒口味，接著到「備貨台」選「貼上訂單」。**網頁使用盒款設定的單價**。檢查預覽，確認與試算表相符再匯入。

用未修改的範例練習，取貨日為 2027 年 2 月 3 日，共 5 張單、12 盒、72 顆。已收 NT$2,560，待收 NT$2,540。匯入後再填已備量和預留比例。若有備註或金額，請留作店內使用，不要公開檔案。

### 換成自己的訂單

點「換成我的訂單」清空示範單，再編輯盒款。每個口味在不同盒款裡請用同樣的名稱。每張訂單可包含多種盒款。從試算表複製帶標題的區域，選「貼上訂單」。範例如下。

```csv
單號,取貨日,時間,稱呼,經典六入,午後四入,雙味八入,已收,備註
K01,2027-02-03,11:00,小麥,2,1,0,300,分兩袋
K02,2027-02-03,12:30,小島,0,0,1,0,
```

這兩筆共 4 盒、24 顆、待收 NT$1,400。另附的 [6 筆 CSV](orders-example.csv) 使用固定日期，分成 2027 年 2 月 3 日與 4 日。匯入只會建立待裝盒訂單，進度和已備數要另外填。內建練習資料則以打開當天與次日為取貨日，已經填了部分進度。

### 下載與備份

- 在電腦的 Chrome 或 Edge 開啟，頁尾可下載單檔 HTML。離線時開啟下載的檔案即可，不必安裝外掛。
- 網頁不使用追蹤碼、外部字型或訂單伺服器。打開網頁會連到 GitHub Pages，輸入的資料只在分頁處理。請用代號練習。關閉或重新整理前按「備份 → 下載 JSON 備份」。檔案未加密，請私下保存。
- 還原會取代當前工作區。對帳 CSV 可交給試算表查看，完整還原請用 JSON。用完共用電腦時請移除自己的下載檔案。
- 列印時建議 A4 直式，關閉頁首頁尾。每日工作單包含稱呼、備註與金額，供店內核對。

### 版本差異

| 功能 | 本頁免費版 | 獨立的工作室版 |
| --- | --- | --- |
| 同時存放的訂單及盒款 | 8 筆、3 款 | 2,000 筆、24 款 |
| 備貨總數、每日工作單、對帳、備份 | 有 | 有 |
| 每單裝盒核對單、逐盒小卡、生產明細 CSV | 無 | 有 |
| 本機暫存 | 關頁前下載 JSON | 可選，仍建議下載 JSON |

這個目錄提供免費版。若要印逐盒小卡或處理超過 8 筆訂單，可在 [Portaly 查看工作室版的實際畫面與授權](https://portaly.cc/wunbai__0407/product/PazmAN3UqF0XXdYiLy7l)。工作室版供一間工作室內部使用，一次 NT$420。

從免費版換到工作室版時，先下載 JSON 備份，再用電腦開啟解壓縮後的 `Boxday.html`，選「備份 → 還原備份」。先核對取貨日、總盒數和待收尾款，再開始加單。兩版都無法讓不同裝置即時共同編輯。

### 提問與試算檢查

用法、功能建議或客製詢價可在[公開表單](https://github.com/a88132100/RowReceipt/issues/new?template=data-check.yml)選「裝盒日禮盒備貨與口味核對」。只要選選項，無須附檔。若算出的數字不符預期，也可[回報簡化範例](https://github.com/a88132100/RowReceipt/issues/new)，列出虛構盒款、數字、預期與實際結果。

**帳號與內容會公開。** 請勿貼真實訂單、聯絡資料或備份。用 Node.js 在此目錄執行 `node --test verify.cjs` 可重跑範例核對。

由 RowReceipt 與 OpenAI Codex 協作開發。所有示範訂單均為虛構。
