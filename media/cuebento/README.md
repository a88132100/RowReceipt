# 字卡便當　CueBento

把一段 SRT 做成有聲音的動態字卡。用桌面 Chrome 或 Edge 選兩個關鍵字，改成另一種顏色，試試它跳進畫面時的聲音。繁體中文介面，不用登入，不加浮水印。

[直接開啟體驗版](https://a88132100.github.io/RowReceipt/cuebento/)　·　[下載試剪包，約 15 MB](https://raw.githubusercontent.com/a88132100/RowReceipt/main/media/cuebento/CueBento-Trial.zip)　·　[看 30 秒示範](https://a88132100.github.io/RowReceipt/cuebento/Demo.mp4)

[字卡便當剪輯版 NT$249](https://portaly.cc/wunbai__0407/product/n6lnkLLBH0GJ8LQ11mBg)　·　12 款字卡、每段最多 60 句與 90 秒。建議先用免費檔案在自己的剪輯軟體試剪。

[![字卡便當，免費體驗版有兩款字卡，可製作三句字幕](../../docs/cuebento/Trial.jpg)](https://a88132100.github.io/RowReceipt/cuebento/)

## 先確認剪輯軟體吃得下這些檔案

下載試剪包，解壓縮後開啟 `00-Start.html`。裡面有一段 4.5 秒原創動畫，可以先測試匯入，也可以用自己的字幕。用 1920 × 1080、24 fps 練習。

1. 把 `02-Lunch/02-Footage.mp4` 放在最底層，將畫面放大至填滿。
2. 把 `03-Test/01_Cards.mov` 放在上方一軌，透明度選 Straight。
3. 把 `03-Test/02_Hits.wav` 放到音軌。三個檔案的頭都對齊 0 秒。
4. 對照 `02-Lunch/04-Result.mp4`。第二句「開飯倒數」約在 1.54 秒出現。

軟體若讀不到 QuickTime Animation 透明影片，可以選 `Green.mp4` 或 `Blue.mp4` 做色鍵去背。色鍵的半透明邊緣可能有殘色，也可以用 Stills 內的透明 PNG。已用 Windows 版 Chrome、Edge 和 FFmpeg 驗證，未在商用剪輯軟體實測。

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

[Try CueBento in a desktop browser](https://a88132100.github.io/RowReceipt/cuebento/) or [download the offline test kit](https://raw.githubusercontent.com/a88132100/RowReceipt/main/media/cuebento/CueBento-Trial.zip). The interface is in Traditional Chinese. Build a motion-caption track and a separate 48 kHz effects track from SRT or WebVTT. The test kit contains a 4.5-second scene, a straight-alpha MOV, green and blue MP4s for chroma keying, transparent stills and a reference composite. Place the picture and audio tracks at the same timeline origin.

The free edition supports two styles, three cues and a 15-second timeline. One person may deliver finished commercial work to clients. Please share the link to this page and keep the editor, samples and source assets out of redistributed packs.
