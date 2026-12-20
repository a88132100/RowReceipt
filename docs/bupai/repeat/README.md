# 補拍簿｜Word 重複圖片檢查

[用兩份虛構文件試一次](https://a88132100.github.io/RowReceipt/bupai/repeat/) · [English interface](https://a88132100.github.io/RowReceipt/bupai/repeat/#en) · [單檔 HTML](index.html)

A 是東梯的施工照，B 是西梯的。兩份加起來有 12 個圖片位置，卻只用了 9 張不同的圖。按「用範例試試」，找出下面三組。練習表可在頁尾下載。

| 原圖 | 第一個位置 | 再次出現 |
|---|---|---|
| E01 施工後 | A 表 1 第 3 列 | B 表 1 第 3 列 |
| E02 施工前 | A 表 2 第 1 列 | B 表 1 第 1 列 |
| E01 施工中 | A 表 1 第 2 列 | A 表 2 第 2 列 |

## 檢查自己的文件

1. 按「下載離線版」並在瀏覽器開啟存下來的 HTML，或直接用網頁版。選一或兩份未加密的 DOCX。
2. 確認代號 A 和 B，按「開始比對」。表格、列、儲存格和段落按本文結構從 1 起算。遇到合併儲存格或浮動圖片，勾「顯示附近文字」一起看。
3. 回 Word 確認每一組。報告封面與內文可能刻意使用同一張圖。「已核對」僅記錄進度，不代表那張圖一定貼錯。
4. 「下載核對單 TXT」會保存全部組別、位置與勾選狀態，省略圖片、附近文字和檔名。重選、移除或離開前，請先存下需要保留的結果。

整個檢查器和兩份範例都在一個 HTML 檔內，沒有外部程式、追蹤碼或伺服器比對。選取的報告留在本機。查看完整原圖時，Word 裁掉的區域也可能出現。分享畫面前請先確認內容。

## 什麼情況需要人工再看

- 只找一般 DOCX 本文裡資料完全相同的內嵌圖片。重新命名或顯示尺寸不同不影響比對。壓縮、重存或截圖會改變圖片資料。沒有找到相同原圖，不能據此斷定照片齊備或查證影像真偽。
- 重複引用同一份圖片和不同名稱的獨立副本都能找。獨立副本先依檔案長度與 ZIP 的 CRC 分組，再逐位元組比較。頁首頁尾、註腳、外部圖、特殊物件與部分修訂內容不在完整檢查範圍內。向量圖可能只比較到備用圖。
- 合計上限 120 MB、800 個可比對位置。單張原圖最多 32 MB，單份本文 XML 最多 10 MB，讀取各部分解開後合計最多 192 MB。特殊、過度複雜或毀損的文件可能無法讀取。舊版 DOC、PDF 和 DOCM 不適用。

## 驗證範圍

在 Windows 的 Chrome、Edge、Firefox 和 WebKit 各測 59 組虛構輸入，包括另一套製表程式產生的兩份共 798 個位置、頁首和頁尾、同一圖重貼、不同圖片檔內容相同、外連、空白、格式錯誤及超過上限。每款另測 26 個視窗尺寸的中英文首頁與結果頁。使用模擬觸控，未在實體手機、桌面 Word 或客戶文件驗證。WebKit 是測試引擎，未使用 Safari 本機。

這個檢查器可獨立免費使用。需要逐一找出施工前、中、後哪格沒照片，可做[另一個 48 張照片練習](https://a88132100.github.io/RowReceipt/bupai/48/)。公開回報問題請使用虛構的表格和圖號，不要附上實際文件、照片或聯絡資料。

## English

Select one or two DOCX reports, then choose **Compare**. The two fictional sample files contain three groups of identical embedded images. Two groups cross reports. One repeats within A. The checker compares exact image data in the main document, lists structural positions, and can save a plain-text review list. It excludes linked pictures, headers and footers. It cannot catch every visual match, establish authenticity or determine whether reuse was appropriate.

Save the single HTML file to work offline. Report data stays on your device. A full preview may show regions hidden by cropping in Word. Use synthetic examples only when reporting a problem.

RowReceipt 與 OpenAI Codex 協作製作。範例均為虛構，重用本專案的樓梯間示意圖。
