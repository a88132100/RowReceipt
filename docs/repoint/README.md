# 改到哪　｜　新版剪完，還能找到客戶說的那一幕嗎？

[開啟免費版](https://a88132100.github.io/RowReceipt/repoint/) · [拿「午餐大逃亡」練習字幕](https://a88132100.github.io/RowReceipt/cuebento/)

片頭剪短了。客戶說「第 9 秒那行字，多留半秒」，新版第 9 秒卻已經換了畫面。用同一支短片的兩個版本，把原本那張字卡找回來。

![用兩個版本核對「找到了！」的位置](preview.jpg)

## 先試一輪

在 Windows 桌面版 Chrome 或 Edge 按「用範例跑一次」。範例是自製影片和四則模擬意見。

| 客戶在舊版看到的畫面 | 新版要找的位置 | 試著怎麼回 |
| --- | --- | --- |
| 00:09.375 的「找到了！」 | 00:07.625 | 先看前後動作，再採用 |
| 00:03.625 的加蛋價格 | 已移除 | 確認不用修改後標為已刪 |
| 00:06.625 的「飯糰認證」 | 00:04.875、00:15.625 都有 | 保留待查，問清楚要改哪一次 |
| 00:15.625 的番茄落地 | 00:09.375 | 確認位置，另開有聲原片聽音效 |

在「整理與匯出」檢查清單。只有按過「採用這個時間」的項目才會寫入新版位置。核對後可以複製或存成 TXT。確認位置和完成修改是兩件事。

## 換你的兩支影片

A 選客戶看過的檔案，B 選目前的剪輯。兩支影片須同畫面比例，從零開始計時。建議 1080p H.264 MP4。免費版每支至多 60 秒、180 MB，每次 4 則意見。每行開頭填「分:秒」和空格，支援毫秒，每則最多 320 字。

```text
00:05 標題多留半秒
00:12.500 左下角的價格刪掉
```

- 按「對看前後」靜音檢查動作。可以拖曳滑桿、按正負 0.1 秒，或輸入新版時間後按 Enter。
- 上下兩版只有字幕不同時，可試著略過底部約 20%。主要動作也在下方時，請先看完整畫面。
- 沒有相近畫面時新版會留白。手動拉動滑桿再找一次。只有確定那一幕已移除時才標為已刪。
- 以畫面與前後變化比對，不分析人聲或逐字稿。靜止畫面、片段重複、裁切、變速和調色都容易誤判。顯示到毫秒不保證逐格精確。
- 檔案由瀏覽器在本機讀取，程式不傳送影片或意見。關閉或換片前請存出結果。試用時不要在公開討論區貼上原片、客戶資料或真實意見。

## 實測與限制

用自製片段重新剪接，依剪接安排推算每個舊時間對應的新版時間。每隔約 0.25 秒取樣，前後相差約 0.2 秒內視為找對。Windows 的 Chrome、Edge 測試結果相同，兩次測試使用相同影片。這些時間點彼此有關，只能說明這幾支片的表現。

| 未略過字幕的測試 | 6 組調整用影片 | 另外 3 組影片 |
| --- | ---: | ---: |
| 只有一個對應位置 | 711 | 459 |
| 顯示「找到線索」 | 312 | 52 |
| 上一列中符合預期位置 | 312 | 52 |
| 已刪除，未標「找到線索」 | 160 / 160 | 75 / 75 |
| 有多個位置，未標「找到線索」 | 73 / 73 | 34 / 34 |

如果不管提示，一律拿系統排第一的候選位置，兩組分別只有 634 / 711、417 / 459 落在上述範圍內。不要把所有候選直接寫回時間軸。未經真實客戶驗收或實體手機測試。

## Repoint for short video revisions

[Run the demo](https://a88132100.github.io/RowReceipt/repoint/) in desktop Chrome or Edge. The interface is in Traditional Chinese. Select the first dark button to try four sample notes. Compare two local video cuts and review the suggested time for each note. The text export includes a new timestamp only after you accept it. The free tool supports up to four notes per batch and two clips up to 60 seconds and 180 MB each. It does not match audio.

## 來源與使用

RowReceipt 與 OpenAI Codex 協作製作。免費版可以處理自己的委託，請勿轉售或再散布程式與範例。請自行確認手上的影片與意見允許如何使用。

影片讀取採用未修改的 Mediabunny 1.66.8。Copyright (c) 2026-present, Vanilagy and contributors。此元件獨立適用 [Mozilla Public License 2.0](vendor/LICENSE-MPL-2.0.txt)，前述限制不適用於該元件。[原廠發行檔及原始碼](https://registry.npmjs.org/mediabunny/-/mediabunny-1.66.8.tgz)包含 `package/src` 目錄。
