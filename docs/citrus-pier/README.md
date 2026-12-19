# 橘子港 Citrus Pier

[跟小船長玩三關](https://a88132100.github.io/RowReceipt/citrus-pier/)

一隻手就能玩的海港小遊戲。無倒數、不扣分。可以點、按鍵盤，或選擇讓鏡頭辨識揮手。三種玩法都能走完同一趟旅程。

| 任務 | 點按或揮手 | 鍵盤 |
| --- | --- | --- |
| 摘橘子 | 依自己喜歡的順序摘五顆橘子 | 數字 1 到 5 |
| 分水果 | 先選中間的水果，再送到相同圖案的籃子 | 空白鍵拿起，左右鍵放下 |
| 跟著敲 | 等示範結束，照畫面上的左右順序敲鈴 | 左右鍵，也可重播提示 |

## 怎麼玩鏡頭版

使用支援鏡頭和 WebAssembly 的瀏覽器，從上方遊戲網址開啟。請先確認有足夠空間，一次一人，坐著也能玩。小朋友請找大人陪同。感到不適就休息。這是一款遊戲，沒有醫療或復健效能評估。

1. 選「鏡頭揮手」並閱讀說明。選「準備辨識檔」後會從本站載入約 21 MB 的元件和模型，此時還沒開啟鏡頭。
2. 選「同意開啟鏡頭」後，由瀏覽器處理鏡頭權限。正面入鏡，讓肩膀及至少一隻手保持可見。
3. 讓手掌游標在橘子上停到圓圈填滿。畫面左右像照鏡子。手不必伸很遠，連敲同一個鈴時要先移開再回來。
4. 使用「關鏡頭」可隨時停止。遊戲進行時也可以按 Esc 暫停。離開分頁時會停止取像。

選「直接玩」不需要鏡頭或辨識模型。遊戲不取用麥克風，沒有錄影、影像上傳、姿勢儲存或帳號註冊功能。瀏覽器載入頁面和所需檔案時，網站主機會收到一般連線請求。[GitHub 隱私說明](https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement) · [MediaPipe 隱私說明](https://developers.google.com/edge/mediapipe/solutions/tasks#mediapipe_tasks_privacy_notice)

## 測試範圍

Windows Chrome 和 Edge 桌面瀏覽器。已測點按、鍵盤、不同視窗尺寸、減少動態、拒絕及取消鏡頭權限、暫停和離頁。動作測試使用程式繪製的虛構人物和模擬影像串流，經過實際辨識模型。尚未測試真人、實體攝影機、平板或手機。光線、手部遮擋和裝置效能都可能影響操作。

## 製作與元件

RowReceipt 與 OpenAI Codex 協作。港口背景由生成式 AI 製作，小船長和遊戲物件使用向量圖形，音效由 Web Audio 即時合成。此處提供免費遊玩。原創部分的商用授權、重製、轉售或代製須另行約定。第三方元件各自依原授權提供。

| 元件 | 來源及授權 |
| --- | --- |
| Pier Round | [Huninn](https://github.com/justfont/Huninn) 的子集，已更名。Copyright 2025 The Huninn Project Authors. [SIL OFL 1.1](OFL-Huninn.txt) |
| MediaPipe Tasks Vision | [@mediapipe/tasks-vision 0.10.35](https://www.npmjs.com/package/@mediapipe/tasks-vision/v/0.10.35) 的 JavaScript 及 WebAssembly 執行檔，未修改。[Apache 2.0](mp/LICENSE-Apache-2.0.txt) |
| Pose Landmarker Full | [Google MediaPipe 模型](https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task) 的 float16 第 1 版，原始內容，更名為 `pose_full.task`。[授權說明](https://github.com/google-ai-edge/mediapipe/issues/6306) · [Apache 2.0](mp/LICENSE-Apache-2.0.txt) |
