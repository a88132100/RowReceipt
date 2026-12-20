# 字卡便當　CueBento

把一段 SRT 做成有聲音的動態字卡。用桌面 Chrome 或 Edge 選兩個關鍵字，改成另一種顏色，試試它跳進畫面時的聲音。繁體中文介面，不用登入，不加浮水印。

[直接開啟體驗版](https://a88132100.github.io/RowReceipt/cuebento/)　·　[下載試剪包，約 15 MB](https://github.com/a88132100/RowReceipt/releases/download/editor-samples-2026.12/CueBento-Trial.zip)　·　[看 30 秒示範](https://a88132100.github.io/RowReceipt/cuebento/Demo.mp4)

[字卡便當剪輯版 NT$249](https://portaly.cc/wunbai__0407/product/n6lnkLLBH0GJ8LQ11mBg)　·　12 款字卡、每段最多 60 句與 90 秒。建議先用免費檔案在自己的剪輯軟體試剪。

[![字卡便當，免費體驗版有兩款字卡，可製作三句字幕](../../docs/cuebento/Trial.jpg)](https://a88132100.github.io/RowReceipt/cuebento/)

## 想先聽聽字卡怎麼進場？

[凍檸茶的三句粵語字卡，第二句拿掉音效](https://a88132100.github.io/RowReceipt/cuebento/tea/)。先聽 A，再聽 B。用免費版開啟附贈的任一份專案即可重做，另附 2 份 48 kHz WAV 和同一份 SRT。這是 RowReceipt 與 OpenAI Codex 協作的虛構示範，影片沒有真人配音。

[逐款點播](https://a88132100.github.io/RowReceipt/cuebento/listen/)，或[試聽「偷笑、警告、溜走」三句](https://a88132100.github.io/RowReceipt/cuebento/listen/#set=4-9-10)。可重排、重複選，最多三句。分享連結只記錄選擇的款式。短片示範含音樂，專案檔保留字卡及音效設定。

1. 先按「試聽這組」。01 與 02 可以在免費版改字。選到其他款式時，選單會列出免費的替代款。
2. 將專案存成 JSON。先另存自己的工作，再從對應版本按「開啟」選取小樣。
3. 要交給剪輯師看時間點，可另下載 SRT。檔案使用相對時間，沒有動畫、配樂或便當背景。

## 字幕從第 94 秒開始，要剪哪一段？

[打開字幕檢查](https://a88132100.github.io/RowReceipt/cuebento/#fit)，按「用 5 句範例試試」。也可[下載同一份 SRT](../../docs/cuebento/fit-example.srt) 在自己的剪輯軟體比對。這是虛構的便當短片，用 OpenAI Codex 協作製作。

| 想做的事 | 對應的原片時間 | 看片段時要注意什麼 |
| --- | --- | --- |
| 免費試剪前 3 句 | 01:34.000 → 01:39.900 | 勾選首句對齊 0 秒，取代目前字幕後，可匯出 5.9 秒的字幕片段。 |
| 剪輯版做完整 5 句 | 01:34.000 → 01:44.100 | 原始出點超過 90 秒。首句歸零後，5 句合計跨 10.1 秒，可一次匯入。 |
| 保留原片全部時碼 | 最後一句到 01:44.100 | 兩版都無法原樣匯入這份範例。要保留時間，請在原片上從 01:34.000 疊入歸零後的字卡。 |

[![五句字幕的完整判斷和前三句試剪範圍](../../docs/cuebento/Middle.png)](https://a88132100.github.io/RowReceipt/cuebento/#fit)

換成自己的 SRT 或 WebVTT，檔案只在瀏覽器內處理。單軌，依序排列，不可重疊。每句至少 3 格、至多 96 個字元與 3 行。檢查會使用目前專案的每秒影格數，比對原時碼與歸零後兩種情況。超過 60 句或歸零仍超過 90 秒請先分段。檢查通過只代表字幕能匯入，影片格式和裝置效能仍要實際試剪。

## 先確認剪輯軟體吃得下這些檔案

下載試剪包，解壓縮後開啟 `00-Start.html`。裡面有一段 4.5 秒原創動畫，可以先測試匯入，也可以用自己的字幕。用 1920 × 1080、24 fps 練習。

1. 把 `02-Lunch/02-Footage.mp4` 放在最底層，將畫面放大至填滿。
2. 把 `03-Test/01_Cards.mov` 放在上方一軌，透明度選 Straight。
3. 把 `03-Test/02_Hits.wav` 放到音軌。三個檔案的頭都對齊 0 秒。
4. 對照 `02-Lunch/04-Result.mp4`。第二句「開飯倒數」約在 1.54 秒出現。

軟體若讀不到 QuickTime Animation 透明影片，可以選 `Green.mp4` 或 `Blue.mp4` 做色鍵去背。色鍵的半透明邊緣可能有殘色，也可以用 Stills 內的透明 PNG。已用 Windows 版 Chrome、Edge 和 FFmpeg 驗證，未在商用剪輯軟體實測。

## 用 Blender 打開排好的三條軌道

[下載 LunchBreak.blend 練習專案，約 275 KB](https://raw.githubusercontent.com/a88132100/RowReceipt/main/media/cuebento/LunchBreak.blend)。這個檔案只記錄軌道和設定，搭配上方的**免費試剪包**使用。

1. 解壓縮免費試剪包。把 `LunchBreak.blend` 放在 `00-Start.html` 旁，保留 `02-Lunch` 和 `03-Test` 的原名。請勿放進另外兩個資料夾或直接在 ZIP 內開啟。
2. 用 Blender 5.2 開啟專案，回到第 1 格播放。第 1 軌放底片，第 2 軌是透明字卡，第 3 軌是音效。第 5、38、74 格是三句的入場標記。畫面全粉紅通常表示素材沒在對的位置。
3. 想改字就先複製整個練習資料夾。在字卡便當開啟 `02-Lunch/01-Edit.json`，只修改台詞，保留 24 fps、橫式和秒數。匯出剪輯包，關閉 Blender，把副本內 `03-Test` 的 MOV 和 WAV 換成新檔，檔名維持一致，再開啟副本的專案。

在 Windows 用 Blender 5.2.2 影片剪輯器做過背景合成測試。試剪版 108 格、剪輯版練習片 432 格都能以 1920 × 1080、24 fps 輸出。另將試剪檔移到中文路徑重開，重新輸出的畫面與音訊解碼後一致。這項測試僅涵蓋 Blender，購買前仍請在自己慣用的軟體試剪。

## 做自己的版本

在編輯器選「開啟」，用 `02-Lunch/01-Edit.json` 改一個字。再按「原片對位」，選擇同個資料夾的影片。預覽是靜音的。想從已有的字幕開始，在「匯入 SRT / VTT」選擇檔案或貼上時間碼。關閉分頁前，請按「另存專案」。

| 功能 | 免費體驗版 | 剪輯版 |
| --- | --- | --- |
| 動態字卡與入場音效 | 2 款 | 12 款 |
| 每次可製作 | 3 句、15 秒 | 60 句、90 秒 |
| 原創練習 | 4.5 秒試剪 | 4.5 秒試剪、18 秒完整動畫、甜點廣告、訪談和遊戲字幕專案 |
| 匯出 | MOV、色鍵 MP4、PNG、WAV、SRT、JSON | 同左 |

兩版皆支援固定 24、25、30 fps 與 16:9、9:16、4:5。原片只供預覽，字卡軌和音效軌要在剪輯軟體中與原片合成。色鍵包需要瀏覽器支援 H.264 編碼。示範片前 18 秒用剪輯版製作，左上方款名標籤和背景配樂另加。

想用 12 種字卡剪完一支 90 秒短片？[在 Wunbai 製作室查看剪輯版和授權](https://portaly.cc/wunbai__0407/product/n6lnkLLBH0GJ8LQ11mBg)。一次購買，下載後可在 Windows 離線使用。

### 使用範圍

每份限一人使用，可重複製作自己與客戶的商用完稿。可交付合成後的影片與成圖。請勿分享、轉售或打包工具、範例、字卡與音效原始素材。示例角色與底片供練習。自選字型、影片和商標請自行確認授權。可以分享本頁連結。

在本機處理輸入的檔案、文字與字型。下載包內的字幕與專案可能含有你的文字，請妥善保存。由 RowReceipt 與 OpenAI Codex 協作開發、測試與製作動畫。

## In English

[Try CueBento in a desktop browser](https://a88132100.github.io/RowReceipt/cuebento/) or [download the offline test kit](https://github.com/a88132100/RowReceipt/releases/download/editor-samples-2026.12/CueBento-Trial.zip). The interface is in Traditional Chinese. Build a motion-caption track and a separate 48 kHz effects track from SRT or WebVTT. The test kit contains a 4.5-second scene, a straight-alpha MOV, green and blue MP4s for chroma keying, transparent stills and a reference composite. Place the picture and audio tracks at the same timeline origin.

The free edition supports two styles, three cues and a 15-second timeline. One person may deliver finished commercial work to clients. Please share the link to this page and keep the editor, samples and source assets out of redistributed packs.

[Download the Blender practice timeline](https://raw.githubusercontent.com/a88132100/RowReceipt/main/media/cuebento/LunchBreak.blend) and place it next to `00-Start.html` in the **extracted free kit**. Keep both media folders together. Open the project in Blender 5.2 and play frames 1–108. The card layer uses straight alpha over the source video. Frame markers 5, 38 and 74 show where each title starts. The timeline references the free kit and contains no media or scripts.
