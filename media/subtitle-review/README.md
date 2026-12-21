# Two SRTs, 12 cues each, one missing line

[Try the six-second alignment exercise](https://a88132100.github.io/RowReceipt/cuebento/review/en.html) · [繁中互動示範](https://a88132100.github.io/RowReceipt/cuebento/review/)

[Mandarin video](../RowReceipt-zh.mp4) · [Source SRT](../RowReceipt-zh.srt) · [Final English captions](../RowReceipt-en.srt)

**What if every frame has subtitles?** [Check a merged cue that drops an instruction](merge/). A second example shows how even the right row numbers can lead to the wrong deletion.

Both tracks in the test pair have 12 cues. At 00:10.533 the Chinese speaker says to keep row four. The [deliberately flawed translation](test-only-en.srt) has no matching cue there. It adds “Thanks!” at the end. A count check passes and a line-by-line comparison puts every later cue beside the wrong sentence.

![English desktop view of the two cue tracks and time deltas](desktop.png)

### Reproduce the mismatch

1. Compare the [source](../RowReceipt-zh.srt) with the [test track](test-only-en.srt). Use the timestamps to align overlapping cues in file order. Ignore numbering.
2. Source position 6 is unpaired. Source position 7 and translation position 6 start together at 00:12.433. The last translated cue starts at 00:28.960, after the original captions end.
3. Translation position 2 starts 260 ms late. Position 10 lasts 560 ms. The [sample JSON](demo-audit.json) shows the exact positions, timing offsets, limits and flags. It omits the words and filenames.

| Pair | Source | Translation | Matched | Unpaired A / B | Flagged review rows |
| --- | ---: | ---: | ---: | ---: | ---: |
| Test track | 12 | 12 | 11 | 1 / 1 | 7 |
| Final English track | 12 | 12 | 12 | 0 / 0 | 0 |

This example uses a 90 ms tolerance, 16 characters per second, 36 characters per line, two lines, and 700 ms minimum display time. Change these for the delivery spec. Timing alone cannot verify translation quality.

<img alt="CueProof in Traditional Chinese" src="mobile.png" width="320">

兩份字幕各有 12 段，試錯檔漏了第 6 段「改留第四行」，卻在片尾多了一句。依時間配對，下一句就能重新對上。實際播放請用上方的正式英文字幕。

### Check the example without installing a subtitle editor

From the repository root, run these two files with Python 3.10 or newer. Both work offline with the standard library.

```sh
python media/subtitle-review/check_demo.py
python media/subtitle-review/test_demo.py
```

The first script reads the SRTs directly. It samples all **887 frame timestamps** at 30 fps, starting at frame 0. A cue is active at its start and inactive at its end. At frame 316 the original says “改留第四行”. The test translation leaves that sentence off the screen for all 50 sampled frames of cue 6.

| Frame index | Time in seconds | Original position | Test translation | [Final translation](../RowReceipt-en.srt) |
| ---: | ---: | ---: | ---: | ---: |
| 316 | 10.533… | 6 | — | 6 |
| 365 | 12.166… | 6 | — | 6 |
| 373 | 12.433… | 7 | 6 | 7 |
| 869 | 28.966… | — | 12 | — |

The JavaScript audit tool paired cues using timestamp intervals. This separate Python check pairs positions that share at least one sampled frame. It rejects ambiguous pairs and compares each row, including timing offsets and reading-speed flags, with the [test](demo-audit.json) and [final](final-audit.json) reports. The two paths share the same SRT files and limits. The frame check is specific to these short, plain-text examples. It does not inspect pixels, rate a translation or establish how a player renders subtitles.

**What catches a wrong report?** The tests change one translation position at a time across the 13 test rows, leaving all totals untouched. The checker rejects each altered report. Another test moves one timestamp difference up by 1 ms and another down by 1 ms. Their sum stays at 260 ms. The row check still fails.

### If a delivery times out

The last test simulates 20 deliveries to an in-memory log. Five receive a reply, five lose a reply after writing, five time out before writing, and five write but cannot be read back. These are deliberately arranged examples. No reports were sent to customers.

| Policy after 15 simulated timeouts | Writes in log | Unique deliveries in log | Pending confirmation |
| --- | ---: | ---: | ---: |
| Send again immediately | 30 | 20 | 0 |
| Read back the ID and content first | 20 | 20 | 5 |

Only the test harness can see the complete log. The second policy holds five unresolved cases for confirmation. It retries only where the log can authoritatively confirm that no write occurred. A delayed or unreliable read cannot do that.

These are original RowReceipt sample assets and screenshots of CueProof. The media, translations, QA tool and example were made with AI assistance. No customer files were used.
