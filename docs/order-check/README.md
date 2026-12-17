# 两张订单，只差一位

[打开模拟页面](https://a88132100.github.io/RowReceipt/order-check/) · [繁體中文](https://a88132100.github.io/RowReceipt/order-check/#tw) · [English](https://a88132100.github.io/RowReceipt/order-check/#en)

试着在两种模式下各点一次茶杯。两张订单都属于同一个虚构顾客。页面用 Java 17 和 Jackson 2.19.4 实际输出的两段 JSON，模拟列表选中、详情查询和按原值查找三步。前端使用默认的 `JSON.parse`。下载 `index.html` 后也可以离线打开。

| 选中的订单 | 数字 ID 查询到 | 字符串 ID 查询到 |
| --- | --- | --- |
| 高山茶 × 2 · …992 | 高山茶 × 2 | 高山茶 × 2 |
| 陶瓷杯 × 1 · …993 | 高山茶 × 2 | 陶瓷杯 × 1 |

**验收要看两笔。** 第一笔查对仍可能掩盖两笔 ID 已相同。把标识符按字符串传输，前端保持字符串，数量等需要计算的字段仍是数字。已有客户端若依赖数字类型，需要先约定迁移方案。例如先增加并行字符串字段，所有调用方改用它后再下线旧字段。

这是浏览器里的独立示范，使用模拟数据和本地查找。未接入客户系统，未在微信真机上测试。由 RowReceipt 借助 AI 制作。

## 自行复核

在此目录运行 `node --test verify.cjs`。Node.js 22 自带测试工具可跑前四项，最后一项需要 Java 输出。下面两组命令都假定项目目录下另备 `lib/`，其中放有 `jackson-annotations`、`jackson-core` 和 `jackson-databind` 三个 2.19.4 版本的 JAR。可在空白副本中复核，无需网络服务。

### PowerShell

```powershell
javac --release 17 -encoding UTF-8 -cp "lib/*" OrderProof.java
java -cp ".;lib/*" OrderProof | Set-Content -Encoding ascii proof.jsonl
$env:ORDER_PROOF = 'proof.jsonl'
node --test verify.cjs
```

### macOS / Linux

```sh
javac --release 17 -encoding UTF-8 -cp 'lib/*' OrderProof.java
java -cp '.:lib/*' OrderProof > proof.jsonl
ORDER_PROOF=proof.jsonl node --test verify.cjs
```

完整检查会逐字符比对两个 JSON 样本，并核对 10 个正整数 ID，包括 `2^53 − 1`、`2^53`、`2^53 + 1` 与 Java `Long.MAX_VALUE`。某些大于安全上限的整数可以单独表示，但相邻编号未必能区分。可参阅 [MDN 的安全整数说明](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER) 和 [RFC 8259 第 6 节](https://www.rfc-editor.org/rfc/rfc8259#section-6)。

## What the check proves

The Java fixture emits both representations of the same two rows. The browser reads those exact payloads. It queries a synthetic catalog with the selected ID, so a client-side rounding error is visible even when the first lookup happens to work. The Node checks compare the fixture and page and confirm that counts remain numeric. This is a local example with fictional records and no customer integration.
