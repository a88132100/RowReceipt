# 夜市有戲　小籠包開蓋

打開蒸籠，讓答案從蓋子底下冒出來。這份 2 秒的動畫附竹蓋輕叩、蒸氣與亮音，可以直接拿去剪自己的影片或客戶的廣告。

在「開蓋快報」輸入店名和消息，不用剪片就能製作 5 秒公告。試試完售、新品、預購和公休四種情境，切換海報配色，拖動時間軸選一張封面。

[免費試做一則公告](https://a88132100.github.io/RowReceipt/steam-pop/)　·　[Use the English editor](https://a88132100.github.io/RowReceipt/steam-pop/#en)

- 要發限時動態可選 9:16。要發貼文可試 4:5。兩種寬度均為 1080 像素。
- PNG 只存下目前畫格。MP4 從頭製作完整 5 秒，含兩次開蓋。下載前可關掉音效。
- 建議用電腦版 Chrome 或 Edge。沒有 AAC 編碼器時可存無聲影片，沒有影片編碼器時可存圖片。
- 文字和所選檔案都在本機處理，重整就會清除。請先儲存成品。想離線使用，可下載 [單檔 HTML](https://raw.githubusercontent.com/a88132100/RowReceipt/main/docs/steam-pop/index.html)，再用瀏覽器開啟。
- 內建小籠包可獨立使用。如果你已有其他款，展開「換素材」，從解壓後的 `05_WebP` 選一個動圖，再從 `04_WAV` 選同名音效。這樣就不用自己處理去背和聲音對位。

## 找到竹蓋響的那一格

[試聽 12 款與試算剪點](https://a88132100.github.io/RowReceipt/steam-pop/edit/) · [English cue desk](https://a88132100.github.io/RowReceipt/steam-pop/edit/#en)

1. 選小籠包，播放兩秒示範，點「竹蓋輕叩」。
2. 把聲音對在第 5 秒，選每秒 30 格，入點會是 00:04:21。把體驗包的影片放在 4 秒又 21 格，維持原速。
3. 改試第 0.1 秒，依照提示在專案中剪掉前 6 格。如果影片和 WAV 同用，請保持入點一致並將影片靜音。

預覽來自下方的公開示範片。波形是每段各自正規化的峰值，供定位用，不宜比較音量。聲音標記來自原始合成的起音時間。範例從 0 格起算，整數格率，非跳格時間碼。

## 下載原素材

[下載小籠包 ZIP，約 19 MB](https://github.com/a88132100/RowReceipt/releases/download/editor-samples-2026.12/Steamer.zip)　·　[試看 12 款動作和音效，26 秒](https://raw.githubusercontent.com/a88132100/RowReceipt/main/media/night-market/Preview.mp4)

<img src="Steamer.webp" alt="小籠包從竹蒸籠裡探頭，蓋子打開時有蒸氣和亮點" width="288">

想用影片裡其餘的 11 款？[夜市有戲・12 款商用素材與授權說明（Portaly）](https://portaly.cc/wunbai__0407/product/cm7ARVI61a4K2Ukrqkxq)。整包 NT$249，已含這一款。單用小籠包可直接下載上方免費版。

## 第一次試剪

1. 在電腦解開 ZIP，保留資料夾結構。用瀏覽器打開 `00-PLAY.html`，試聽聲音，切換深、淺兩種底色看邊緣。無須登入。
2. 先把一張照片放在時間軸上，再把 `01_MOV/02-Steamer.mov` 疊到上層。若有 Alpha 選項，先試 Straight（未預乘）。單獨播放時，有些播放器會把透明區顯示成黑色。
3. 找到開蓋動作，把要公布的字排在蒸籠上方。試著在第 1.2 秒左右讓字出現，微調到和自己的畫面同步。
4. MOV 已含音效。要單獨調整音量時，將這段影片靜音，把 `04_WAV/02-Steamer.wav` 對齊動畫起點，避免聲音重疊。

### 選哪個檔案？

| 情境 | 可先試用 | 留意 |
| --- | --- | --- |
| 能剪透明影片 | MOV · ProRes 4444 | 1024 × 1024，30 fps，含立體聲 |
| 只方便用綠幕 | MP4 · H.264 | 含聲音。取樣綠色後調整色度去背，檢查輪廓 |
| 做封面或菜單 | PNG · 2048 × 2048 | 單張透明圖 |
| 只要聲音 | WAV · 48 kHz，24 位元 | 立體聲，2 秒 |
| 想把動畫放進網頁 | WebP · 560 × 560 | 透明循環，無聲。有些軟體只顯示第一幀 |

影片可疊到橫式或直式底圖。請在預計使用的軟體試一次匯出，確認聲音與透明邊緣。壓縮檔沒有 3D 模型或工程檔。

## 26 秒影片索引

| 秒數 | 動畫 | 秒數 | 動畫 |
| --- | --- | --- | --- |
| 00 | 珍奶吸一口 | 12 | 滷肉飯剖蛋 |
| 02 | 小籠包開蓋 | 14 | 芒果冰挖一匙 |
| 04 | 鯛魚燒躍起 | 16 | 牛肉麵拉高高 |
| 06 | 布丁搖兩下 | 18 | 起司熱狗牽絲 |
| 08 | 鹽酥雞飛出紙袋 | 20 | 臭豆腐流淚 |
| 10 | 糖葫蘆比心 | 22 | 地瓜球三連跳 |

## 使用範圍

體驗版只授權第 02 款小籠包及配套音效。單人可不限次用於自己或客戶的商用完稿，可剪輯、改色及混音，免署名。請分享本頁連結，勿轉傳、拆售或再授權素材原檔。多人各自下載一份。完整條件見 ZIP 內的 `LICENSE.txt`。預覽影片只供試看，其他 11 款未包含在免費授權內。

RowReceipt 與 OpenAI Codex 協作。以程式在 Blender 建立 3D 造型、材質、燈光與動畫，音效以數位合成製作。

## English

[Find a sound and calculate the clip start](https://a88132100.github.io/RowReceipt/steam-pop/edit/#en). At 30 fps, start the dumpling at 00:04:21 for a bamboo tap at 00:05:00. The preview is from the public reel. Its audio markers come from the original sound design.

[Steam Pop](https://a88132100.github.io/RowReceipt/steam-pop/#en) turns the included dumpling into a five-second shop announcement. Try the four presets, type your own text and choose a 9:16 story or a 4:5 feed post. Save the selected frame as a PNG or render the full clip as an MP4 in recent desktop Chrome or Edge. Your edits stay in the tab and disappear on refresh. Video export depends on local H.264 support. Turn sound off if your browser lacks AAC. If you own other clips from the set, load a WebP and the matching WAV from your unzipped folders.

[Download the original steamer sample](https://github.com/a88132100/RowReceipt/releases/download/editor-samples-2026.12/Steamer.zip) and extract the entire folder. Open `00-PLAY.html` offline or import the clips directly. Choose the transparent ProRes 4444 MOV or key out the green background in the H.264 MP4. Both include sound. Mute the clip if you use the included WAV. You also get a transparent still and an animated, silent WebP.

One person can use this sample in unlimited finished commercial projects, including client work. No attribution required. Do not redistribute the source files or resell them as assets. The [26-second reel](https://raw.githubusercontent.com/a88132100/RowReceipt/main/media/night-market/Preview.mp4) is for viewing only. Created with OpenAI Codex using procedural Blender models and synthesized audio.

The [full 12-item set](https://portaly.cc/wunbai__0407/product/cm7ARVI61a4K2Ukrqkxq) includes this sample. You can use the free steamer on its own without purchasing the set.

SHA-256 · `Steamer.zip` · `d6f96153a42c34a8144cef983d3fc6c776dd44ba7620a7b91a6a7d8bcd27e2c7`
