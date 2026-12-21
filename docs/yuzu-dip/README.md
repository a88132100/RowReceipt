# 水豚藏橘子 · Yuzu Dip

[玩三局](https://a88132100.github.io/RowReceipt/yuzu-dip/?lang=zh) · [Play in English](https://a88132100.github.io/RowReceipt/yuzu-dip/?lang=en) · [30 秒示範](https://a88132100.github.io/RowReceipt/yuzu-dip/Yuzu-Dip-zh.mp4) · [Watch a round](https://a88132100.github.io/RowReceipt/yuzu-dip/Yuzu-Dip-en.mp4)

![Three capybaras in a snowy hot spring. Watch the one with the orange. 雪地溫泉裡三隻水豚，頭上有橘子的那隻就是目標。](cover.jpg)

等雪蓋住木桶，你還能跟上那顆橘子嗎？第一局有三桶，第二局會假裝換位，最後兩對木桶可以同時交錯。

- **自己玩**。停好後點木桶、點號碼或按數字鍵。三局結束會顯示答對幾題。
- **全場一起猜**。用一個螢幕。先讓大家看清楚橘子。按空白鍵讓水豚潛水，木桶停好後請每人用手指比出號碼。再按空白鍵揭曉，全場自行計分，不收集答案。投票沒有倒數。
- **有人跟丟了**。公布答案後按 R。半速回放會在同一桶上加橘子和亮圈。換位途中按空白鍵暫停或繼續。

試播時從最後一排看看能不能辨認橘子和數字。若看不到，先放大全螢幕。這是線上作品試玩，未實測實體投影距離。預設靜音。可用 M 切換遊戲音效，影片另加原創配樂。

## How to play

Follow the capybara carrying the orange. Snow covers the tubs before they move. Look out for a feint in round two and simultaneous swaps in round three.

| Action | Solo | Hosting on one screen |
| --- | --- | --- |
| Start a round | Select Start shuffle or press Space | Wait until everyone has spotted the fruit, then press Space |
| Cast votes | Tap a tub or press its number | Ask for a show of fingers. Give the room as much time as it needs |
| Reveal | Your choice reveals the answer | Press Space. Players keep their own scores |
| Check the result | Press R for a half-speed replay | Follow the orange marker and the bright ring on the same route |

Space pauses and resumes the shuffle. Audio is opt-in with M. The videos include an original backing track. The browser game uses sound effects only.

## What was checked

The demo is a single HTML file with a WebGL 2 scene. A round chooses its path and target before accepting a vote. Replay samples the same path at half speed. No account, analytics script, remote asset loader or score service is included. The hosting provider still handles normal page requests.

The route tests used 8,000 seeded rounds over four difficulty settings, including one extra test setting outside the three-round demo. Separate play and replay tests compared 150,000 tub positions over 600 rounds. Browser checks used Windows desktop browsers and simulated touch viewports. Physical phones, venue projectors and iOS Safari have not been verified. Some WebKit configurations may play without audio.

## Feedback · 公開回饋

[操作、活動使用或單站授權問題 · Play, event or licensing questions](https://github.com/a88132100/RowReceipt/issues/new?template=yuzu-dip.yml)

這是公開留言區。只選問題類型，請勿附聯絡資料、真實公司或活動資訊。商用、重刊、嵌入與代管須另行確認。留言不構成交易或授權。

This public form is for general questions. Leave out personal details, event names, files and links. This is a playable review sample. Publication, embedding, redistribution and commercial use require separate agreement. No rights are granted by an inquiry.

RowReceipt made the game and motion study with OpenAI Codex. The capybaras, tubs, snowy garden and effects use original procedural geometry. Three.js is distributed under the MIT license, included in the HTML. The library license applies to Three.js.
