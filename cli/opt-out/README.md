# RowReceipt · Opt-out check

[繁體中文](https://a88132100.github.io/RowReceipt/opt-out/#tw) · [简体中文](https://a88132100.github.io/RowReceipt/opt-out/#cn) · [English](https://a88132100.github.io/RowReceipt/opt-out/#en) · [Download the single HTML file](https://github.com/a88132100/RowReceipt/raw/refs/heads/main/docs/opt-out/index.html)

## Two addresses can require three exclusions

Start with the synthetic example. In A, the proposed list, lines 2 and 5 differ in capitalization. Both match B, line 3. A, line 7 matches B, line 2. Counting distinct addresses misses one line to remove. A, line 6 needs review. The other four rows have no observed match. They still need a separate check of consent.

![Synthetic example with the two matching groups](../../media/opt-out-cn.png)

## What the comparison does

- Load two CSV files with headers. A is the proposed list. **Every record in B is treated as an opt-out.** Export opt-outs separately from any file containing mixed statuses.
- Check the selected email columns. A single recognized header is selected automatically. If a source contains multiple candidates, choose one explicitly.
- Compare common ASCII mailbox shapes after trimming external whitespace and lowercasing the whole address. This is conservative for case-sensitive mailboxes. Dots and plus tags stay intact. Aliases may be missed. International or unusual addresses go to review. This is a matching heuristic, with no mailbox lookup, sending or subscription verification.
- If even one B record is malformed, unmatched candidates go to review. The tool never exports a send-ready list.
- The line report contains only source, physical starting line, a group ID for this report, and a decision code. A blank or quoted newline still advances the physical line number. A single matching opt-out can correspond to many input rows. Keep reports private because original files let someone reconnect the lines to people.
- Up to 50,000 data rows, 12 MiB, 200 columns and 1.2 million cells per file. Use comma, semicolon or tab separators. UTF-8, BOM-marked UTF-16 and manual Big5 are supported.

## Verify locally

Run from this folder with Node.js 22.

```sh
node --test test.js
node build.cjs
git diff --exit-code -- ../../docs/opt-out/index.html
```

The HTML embeds the program and its CSS. It contains no third-party scripts, analytics, cookies or file upload. The public GitHub form opens only if clicked. You can also save the HTML and open it offline.

Created with AI assistance. All names and addresses in the example are fictional.
