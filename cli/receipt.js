'use strict';
// Replay a local RowReceipt CLI job. Only engine-generated counts and fixed labels enter the HTML.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const rr = require('./engine');
const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
function readFile(file, maxSize) {
  const st = fs.lstatSync(file);
  if (!st.isFile() || st.size > maxSize) throw Error('file');
  return fs.readFileSync(file);
}
function same(file, expected) {
  const bytes = Buffer.from(expected);
  if (!readFile(file, bytes.length).equals(bytes)) throw Error('mismatch');
}
function replay(src, dir, policy, encoding = 'auto') {
  if (!['first', 'last', 'fullest'].includes(policy) ||
      !['auto', 'big5', 'utf-8'].includes(encoding)) throw Error('settings');
  if (!fs.lstatSync(dir).isDirectory()) throw Error('folder');
  const input = readFile(src, 12 * 1024 * 1024);
  const table = rr.read(rr.decode(input, encoding));
  const result = rr.processTable(table, rr.suggest(table.headers), {policy});
  const csv = rr.output(result);
  const notes = {...JSON.parse(rr.notes(result)), source_sha256: sha(input), output_sha256: sha(csv)};
  same(path.join(dir, 'notes.json'), JSON.stringify(notes, null, 2) + '\n');
  same(path.join(dir, 'output.csv'), csv);
  same(path.join(dir, 'review.csv'), rr.audit(result));
  // Filenames, digests, headers, row numbers and field values stay out of the page.
  return {total: notes.input_rows, kept: notes.output_rows, duplicates: notes.duplicates_removed,
    invalid: notes.validation_errors, differing: notes.duplicate_groups_with_differences,
    blanks: notes.blank_lines_skipped, policy};
}
function report(t, zh) {
  const l = (a, b) => zh ? b : a;
  const num = n => n.toLocaleString('en-US');
  const rules = {first: l('First valid row', '第一筆有效資料'),
    last: l('Last valid row', '最後一筆有效資料'),
    fullest: l('Most filled fields, first on ties', '填寫欄位最多，同分取第一筆')};
  if (![t.total, t.kept, t.duplicates, t.invalid, t.differing, t.blanks].every(n => Number.isSafeInteger(n) && n >= 0) ||
      t.total !== t.kept + t.duplicates + t.invalid || !Object.hasOwn(rules, t.policy)) throw Error('counts');
  const items = [
    ['keep', l('Kept', '保留'), t.kept, l('Whole records in output.csv', '完整記錄，存入 output.csv')],
    ['dupe', l('Duplicates', '重複'), t.duplicates, l('Extra rows with the same email', '相同信箱，多出來的列')],
    ['err', l('Invalid', '未通過檢查'), t.invalid, l('Check the reason in review.csv', '在 review.csv 查原因')]
  ];
  const bars = items.map(([c, , count]) => '<i class="'+c+'" style="flex-grow:'+count+'"></i>').join('');
  const rows = items.map(([c, title, count, desc]) =>
    '<div class="row"><b><i class="'+c+'"></i>'+title+'</b><span>'+desc+'</span><strong>'+num(count)+'</strong></div>').join('');
  return `<!doctype html>
<html lang="${l('en', 'zh-Hant')}"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="no-referrer">
<title>${l('Contact CSV receipt','名單核對單')} · RowReceipt</title>
<style>
:root{--pine:#135641;--ink:#142f2a;--quiet:#486159;--line:#d2ddd4;--ochre:#ce8425;--red:#b74832;--paper:#fffefa}
*{box-sizing:border-box}body{margin:0;background:#e8ede6;color:var(--ink);font:16px/1.45 "Segoe UI","Microsoft JhengHei",system-ui,sans-serif;font-variant-numeric:tabular-nums}
main{max-width:756px;margin:36px auto;background:var(--paper);padding:32px 46px 27px;border-top:7px solid var(--pine);box-shadow:0 12px 46px #18392b16}
header,footer,.row,.overview{display:flex;align-items:center;justify-content:space-between;gap:12px}
header{padding-bottom:19px;border-bottom:1px solid var(--line)}
.brand{font:700 23px/1.2 Georgia,serif;letter-spacing:-.7px;color:var(--pine)}
.state{display:inline-flex;align-items:center;gap:8px;font-weight:650;color:var(--pine);background:#e5f2e7;font-size:14px;padding:6px 11px;border-radius:4px}
.check{display:inline-block;width:13px;height:7px;border-left:2px solid;border-bottom:2px solid;transform:translateY(-2px) rotate(-45deg)}
h1{font-size:27px;line-height:1.22;margin:0 0 6px;letter-spacing:-.6px}
p{margin:0;color:var(--quiet)}
.overview{padding:27px 0 17px;align-items:end;flex-wrap:wrap}
.total{color:var(--pine);font-size:55px;line-height:1;font-weight:710;letter-spacing:-2.3px}
.bar{display:flex;height:13px;border-radius:3px;overflow:hidden;gap:0;background:#e5eae7;margin:0 0 12px}
.bar i{flex-basis:0}.keep{background:var(--pine)}.dupe{background:var(--ochre)}.err{background:var(--red)}
.row{display:grid;grid-template-columns:minmax(142px,1fr) 2.4fr 74px;align-items:center;padding:12px 0;border-bottom:1px solid var(--line)}
.row i{display:inline-block;vertical-align:1px;width:11px;height:11px;margin-right:11px;border-radius:2px}
.row span{color:var(--quiet);font-size:15px}.row strong{font-size:22px;text-align:right}
aside{margin-top:21px;padding:14px 18px 15px;background:#f9f2e3;border-left:4px solid var(--ochre)}
aside b{font-size:17px}aside p{font-size:15px;color:#504932;margin-top:3px}
dl{margin:21px 0 18px;display:grid;grid-template-columns:150px 1fr;gap:7px 14px;font-size:15px}
dt{color:var(--quiet)}dd{margin:0}footer{font-size:13px;color:var(--quiet);border-top:1px dashed #a2b5a9;padding-top:14px;line-height:1.6}
@media(max-width:710px){main{margin:0;padding:22px 5vw}header{flex-wrap:wrap}.overview{align-items:start;gap:14px}.row{grid-template-columns:1fr auto;gap:3px 14px}.row span{grid-column:1/-1;grid-row:2}dl{display:block}dd{margin:1px 0 10px}.brand{font-size:21px}.state{font-size:13px}h1{font-size:25px}.total{font-size:44px}}
@page{size:A4;margin:16mm}
@media print{main{box-shadow:none;margin:0;padding:24px 4px}html,body{background:#fff}*{print-color-adjust:exact;-webkit-print-color-adjust:exact}}
</style></head>
<body><main>
<header><span class="brand">RowReceipt</span><span class="state"><span aria-hidden="true" class="check"></span>${l('3 files match the rerun', '重跑結果與 3 個檔案一致')}</span></header>
<div class="overview"><div><h1>${l('Contact list check', '名單核對單')}</h1><p>${l('Input records, excluding the header','原始資料筆數，未計標題列')}</p></div>
<strong class="total">${num(t.total)}</strong></div>
<div class="bar" aria-hidden="true">${bars}</div>
${rows}
<aside><b>${l('Email groups with differing fields', '同一信箱，有其他欄位不同')} · ${num(t.differing)}</b>
<p>${t.differing ? l('Review these groups before using the list. They are included in the counts above.','使用名單前請先核對這些群組。上方筆數已包含這些記錄。') : l('No conflicting groups reported for this run.', '這批沒有回報欄位差異。')}</p></aside>
<dl><dt>${l('Keep rule','保留方式')}</dt><dd>${rules[t.policy]}</dd>
<dt>${l('Email comparison','比對方式')}</dt><dd>${l('Trim and lowercase. Keep dots and plus tags.','去掉前後空白後轉小寫。保留句點和加號標籤。')}</dd>
<dt>${l('Blank lines skipped','略過的空白行')}</dt><dd>${num(t.blanks)}</dd></dl>
<footer>${l('Replayed with the same engine. The cleaned CSV, review and notes matched byte for byte. This checks reproducibility only. It cannot confirm the person or address. This page shows counts without contact details.','用相同程式重跑，清理結果、排除明細和紀錄三檔逐位元組一致。這只核對結果能否重現，無法確認身分或信箱是否存在。本頁列出統計，沒有聯絡資料。')}</footer>
</main></body></html>
`;
}
function main([input, dir, policy = 'first', encoding = 'auto', lang = 'en', ...extra]) {
  if (!input || !dir || !['en', 'zh'].includes(lang) || extra.length)
    throw Error('usage');
  const data = replay(input, dir, policy, encoding);
  const name = lang === 'zh' ? 'receipt-zh.html' : 'receipt.html';
  fs.writeFileSync(path.join(dir, name), report(data, lang === 'zh'), {flag: 'wx', mode: 0o600});
  console.log(JSON.stringify({match: true, receipt: name, ...data}));
}
if (require.main === module) {
  try { main(process.argv.slice(2)); }
  catch (e) {
    console.error(e.message === 'usage'
      ? 'Usage: node cli/receipt.js source.csv results [first|last|fullest] [auto|big5|utf-8] [en|zh]'
      : e.code === 'EEXIST' ? 'Receipt already exists. Use a new run folder.'
      : 'Could not reproduce all three files. Check input, folder, encoding and keep policy.');
    process.exitCode = 1;
  }
}
module.exports = {replay, report};
