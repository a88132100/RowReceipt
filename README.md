# RowReceipt CLI

**5,000 input rows → 4,250 kept + 500 duplicates + 250 invalid.** This example uses synthetic names, email addresses and phone numbers. Of the duplicate groups, 100 contain differences worth reviewing. Those groups are already included in the counts.

RowReceipt picks one complete contact row per email and records the starting line of every excluded row. An optional offline check replays the job against the same input before producing a summary in English or Traditional Chinese.

[繁中操作](#zh) · [Browser demo](https://a88132100.github.io/RowReceipt/) · [Checked example](proof.png)

![Example report with all 5,000 records accounted for and 100 groups flagged for review](proof.png)

## Try it in a fresh folder

Use a current Node.js release with full ICU. Tested with Node.js 22.14.0 on Windows. No package install, API, account, key or outbound call is needed to run the scripts. The first command creates a **new** folder named `trial`. Run from the root of the `csv-cli` branch.

```sh
node cli/run.js --demo trial
node cli/receipt.js trial/synthetic.csv trial
node cli/receipt.js trial/synthetic.csv trial first auto zh
```

Open `trial/receipt.html` or `trial/receipt-zh.html`. Each command writes one JSON object to standard output on success. A nonzero exit means stop and investigate. Use a fresh folder for another run. A failed recheck does not delete or update an older receipt.

| File | What it tells you |
| --- | --- |
| `output.csv` | The retained contacts, in source order, with the mapped headers named `name`, `email` and `phone`. **Contains contact data.** |
| `review.csv` | One line per excluded record. Follow the original line number to the reason and, for duplicates, the retained row and differing columns. |
| `notes.json` | Counts, decision details, settings and source/output digests. Keep this and the review file private. |
| `receipt.html` or `receipt-zh.html` | Counts and policy only. No names, addresses, source paths, per-row details or file digests. Check whether even aggregate counts may be shared. |

The receipt uses the **same engine** to reproduce the three files byte for byte at the time of the check. It cannot prove identity, consent, deliverability or future file integrity. A change to the input or any output means you must check again. For the standard demo, a separate Python checker reads the files with a different parser.

```sh
node --test cli/test.js cli/receipt.test.js
python cli/verify_demo.py trial
```

## Use your own local CSV

Supply a header with unambiguous columns for name, email and phone. The simplest header is `name,email,phone`. Use a private working directory outside shared repositories. Only process data you are authorized to use.

```sh
node cli/run.js contacts.csv result first auto
node cli/receipt.js contacts.csv result first auto en
```

Use the same file, policy and encoding in both commands.

- **Policy.** Choose `first`, `last` or `fullest`. The last option counts nonempty fields and keeps the earliest row on ties. No fields are merged between people. Missing required fields, malformed email shapes and wrong column counts are rejected before matching. If all rows fail, no export is created.
- **Email.** The engine trims surrounding whitespace and selected invisible characters, then lowercases the address. Plus tags and dots stay distinct. It does not verify phone numbers or check a mailbox.
- **Format.** `auto` handles UTF-8 and BOM-marked UTF-16. Specify `big5` for Big5. Accepted delimiters are comma, tab and semicolon. A file must fit within 12 MiB, 50,000 data rows, 200 columns and 1.2 million fields. Import phone columns as text to preserve leading zeros.
- **Spreadsheet export.** Some formula-like values and colliding prefixes are escaped with apostrophes. Review flagged lines before using the output elsewhere. Preserve the source and compare the unedited files before opening and re-saving them in a spreadsheet.

<a id="zh"></a>
## 繁中操作

1. 在這個分支的根目錄執行上方三行範例。第一行會建立全新的 `trial` 資料夾，後兩行比對檔案並分別輸出英、中文版。
2. 開啟 `trial/receipt-zh.html`。範例有 100 組相同信箱的資料在其他欄位出現差異。這些記錄已計入總筆數，請依 `review.csv` 標示的原始行號逐筆確認。
3. 手邊有自己的名單時，先備份，確認有姓名、電子郵件、電話三欄。在本機執行上方的 `contacts.csv` 範例，最後一個參數可改成 `zh`。兩次請用同一份來源、保留規則和編碼。重做時請換新資料夾，核對失敗時不要沿用過去的核對單。

![虛構名單範例的中文核對單](proof-zh.png)

## Scope and questions

This branch is a free, focused CLI demo. No open-source licence is declared for these scripts. The original [cleaning engine and runner](https://github.com/a88132100/RowReceipt/tree/be37135a0dc1b653a0815a938973b8125a031f12/cli) are unchanged. Only the optional receipt step, its tests and this guide are new. RowReceipt was built with OpenAI Codex.

[Ask about a custom check / 詢問客製核對](https://github.com/a88132100/RowReceipt/issues/new?template=data-check.yml) if column mapping or a second input needs a separate rule. Custom work is quoted separately. **GitHub questions are public.** Use invented column names, rough counts and an example of the expected decision. Leave out attachments, real records and contact details.

[ToolIndex](https://toolindex.org/) reviews tools that agents can run. The directory asks for a link as part of its submission process.
