# A Snip of Light Daily · 一剪燈花・每日一燈

[Play in English](https://a88132100.github.io/RowReceipt/snip-light/daily/?lang=en) · [繁體中文](https://a88132100.github.io/RowReceipt/snip-light/daily/?lang=zh)

One new paper-cutting puzzle at **00:00 UTC** each day. Everyone gets the same six-by-six sheet. Four to six cuts reveal a lantern that you can save as a picture. No account, download or payment is required to play. Available in English and Traditional Chinese.

[Which pair goes first?](https://a88132100.github.io/RowReceipt/snip-light/daily/first-cut.html?lang=en) · [第一刀，剪哪一對？](https://a88132100.github.io/RowReceipt/snip-light/daily/first-cut.html?lang=zh)

Try three openings on a separate practice sheet. Two quick tests leave just one opening in 3,550 of the 3,654 daily puzzles. These counts describe the puzzle bank. We collected no player data.

另做一張練習紙，試剪三對菱形。攻略不含每日解答。實測 3,654 題，其中 3,550 題能用兩個條件推得第一刀。沒有收集玩家成績。

## How to play

1. Follow the fold symbols from left to right. Tap a gold diamond to preview the two or four positions that would lie on top of one another.
2. Each position must contain an uncut diamond. Red crosses mean that a partner is missing. Try a different diamond.
3. Tap a highlighted diamond again or press **Snip**. The diamonds turn into flowers. Keep enough diamonds for the next fold.
4. Light all the diamonds. Each puzzle has one sequence of groups. Any diamond in a group makes the same cut.
5. If you get stuck, **Undo** steps back once. **Hint** previews a way forward. When you need to undo several moves, it asks before taking you back.

The question mark opens examples for today's folds. Use the arrow keys to move, Enter or Space to preview and cut, and Escape to cancel a preview. Sound is optional. The saved card and copied result show your counts without giving away the cut order.

## Daily play

The calendar starts on 21 December 2026 with 3,654 daily puzzles. Your device clock determines the UTC date. When the date rolls over with the game open, finish the previous sheet or switch to today's puzzle. If your browser permits local storage, progress and the first result are stored on that device. Practice rounds do not overwrite the first result.

## 每天怎麼玩

全球在 UTC 零時換題，台灣時間每天早上 8 點。從左往右看摺法，先點一顆金色菱形，看看哪幾顆會疊在一起。框內都有菱形就能剪，再點一次或按「剪下」，菱形就會變成發光的花。記得留一些給下一摺。按問號可以看當天的摺法圖解。

每題剪 4 到 6 次，所有金色菱形都亮了就能存下燈花卡。卡關時可以復原。若需要退好幾步，提示會先說明，按下確認才會退回。網頁開著時遇到換題，可以先完成手上這一張。

全部題目免費，無須登入、下載或付費。允許儲存時，進度與第一次通關的紀錄保留在目前的瀏覽器。可以重玩，也能分享不含剪法的成績。

## Recheck the strategy

Save [the independent count](first-cut.cjs) and [the puzzle bank](paper.js) in the same directory. Inspect both files. Run `node first-cut.cjs` in Node.js 22. It reads only the text of the puzzle bank. The four checks are called `next`, `all`, `partner` and `both`. The table uses the `unique` count. The script also reports how many opening groups survive each test and the mean chance of choosing the solution if each puzzle and then each surviving group is sampled uniformly. It prints no solutions.

## Credits

RowReceipt with OpenAI Codex. AI collaboration covered game design, programming, writing, geometric paper artwork and synthesized audio. The village background was generated with an OpenAI image model. Font licences are included for [Fraunces](OFL-Fraunces.txt) and [Noto Serif TC](OFL-NotoSerifTC.txt).
