# Parcelwing · 雲上郵務所

[Try the two buttons](https://a88132100.github.io/RowReceipt/parcelwing/#en) · [繁中實驗頁](https://a88132100.github.io/RowReceipt/parcelwing/#zh) · [Watch the 24-second film](https://a88132100.github.io/RowReceipt/parcelwing/Parcelwing.mp4)

How do you fit a longer label without stretching the rounded corners? Drag the width control and watch the small white highlight on the left of each button. Both start with the same 96 × 60 px image.

[![The cloud post office and a form for picking a courier name](../../docs/parcelwing/Route.jpg)](https://a88132100.github.io/RowReceipt/parcelwing/#en)

## Reproduce the comparison

1. Set the width to 96 px. A and B should look the same.
2. Drag to the right. A scales the entire image. B keeps each side at 22 px. Its middle 52 px absorb the change in width.
3. Press both. Each label moves down 4 px. Select **Disable both** to see the inactive state. **Reset** restores the default and clears the press count.

The top, right, bottom and left image slices for B are 26, 22, 25 and 22 px. Use the dimensions of the source image when specifying slices. In CSS the values before the slash are in source pixels. After the slash, set the rendered border widths.

```css
.post-button {
  box-sizing: border-box;
  border: 0 solid transparent;
  width: 344px;
  max-width: 100%;
  height: 60px;
  border-image: var(--art) 26 22 25 22 fill / 26px 22px 25px 22px stretch;
}
```

The [example page](../../docs/parcelwing/index.html) switches the image in `--art` for idle, hover, press and disabled states. The slider adapts to the space available.

## From browser to Godot

![Native Godot runtime with a teal button at 424 px and four letters sent](../../docs/parcelwing/Workshop.png)

In the [Godot 4.7 StyleBoxTexture](https://docs.godotengine.org/en/4.7/classes/class_styleboxtexture.html), assign the image and set each named texture margin to the values above. Keep text padding separate. We used 14 px at the top and 21 px at the bottom for the idle state. On press, shift those to 18 px and 17 px. The total padding stays the same, so the row does not jump.

The film shows two working prototypes. The first 18 seconds cover a six-letter route, settings and atlas in a browser. The final six seconds show a native Godot 4.7.2 test scene where a Button changes width, label and theme. Inputs were scripted for recording. The jingle and effects were added for the film.

- The design study contains 62 UI parts, including 25 stretchable parts. The web comparison uses four images from one button family.
- The Godot test used a Theme with 14 variations across Button, PanelContainer, LineEdit, ProgressBar, HSlider and CheckButton. The web demo and the Godot scene are separate. We have not tested import into GDevelop.
- RowReceipt made this study with OpenAI Codex. The controls are drawn in code. The sky illustration was generated with OpenAI. This is a portfolio sample. No separate asset pack or reuse license is distributed here.

## 繁體中文操作

把滑桿拉到 96 像素，兩邊會一樣。再慢慢拉寬，觀察左上角的白色反光。B 的左右各保留 22 像素，中央原本的 52 像素負責增加寬度。按下時文字下移 4 像素，按鈕本身的高度不變。切換「停用兩邊」也能比較停用外觀。

九宮格在原圖上由上、右、下、左各保留 26、22、25、22 像素。Godot 的文字內距要另設。這裡一般狀態為上 14、下 21，按下時改成上 18、下 17。

這是 RowReceipt 與 OpenAI Codex 協作的原創介面樣品。元件用程式繪製，天空場景用 OpenAI 圖像工具生成。短片前 18 秒是網頁遊戲，最後 6 秒是原生 Godot 4.7.2 場景。按腳本操作並另配音樂和音效。完整設計含 62 個元件，網頁僅示範一組按鈕的四張狀態圖。這裡提供作品展示，未釋出整包素材或另授使用權。

## Feedback · 需求討論

[Ask about the sample or request a custom estimate · 詢問用法或客製費用](https://github.com/a88132100/RowReceipt/issues/new?template=game-ui.yml)

The form is public. Choose general options only and leave out project files, account details and contact information. A request creates no order or fee. Replies may use AI assistance.

表單內容與 GitHub 帳號會公開。請只選一般需求，勿附專案檔、私人資料、聯絡方式或金鑰。詢問不會成立訂單或產生費用，回覆可能使用 AI 協助。
