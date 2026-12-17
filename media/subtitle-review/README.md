# Two SRTs, 12 cues each, one missing line

[Mandarin video](../RowReceipt-zh.mp4) · [Source SRT](../RowReceipt-zh.srt) · [Final English captions](../RowReceipt-en.srt)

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

These are original RowReceipt sample assets and screenshots of CueProof. The media, translations, QA tool and example were made with AI assistance. No customer files were used.
