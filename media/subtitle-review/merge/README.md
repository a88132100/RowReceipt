# A missing instruction with no gap on screen

[開啟中文原稿](source-zh.srt) · [漏譯版](missing-en.srt) · [修正版](right-en.srt)

**Which row gets deleted?** The [Chinese source](source-zh.srt) says to keep row 4 and drop row 7. A translator combined two cues into a single English caption from 1.500 to 4.500 seconds. The second line repeats the first instruction. Nothing disappears from the screen.

| Source cue | Frames at 30 fps | [English cue 2, missing](missing-en.srt) | [English cue 2, corrected](right-en.srt) |
| --- | ---: | --- | --- |
| 2 · 保留第 4 列。 | 45–89 | Keep row 4. | Keep row 4. |
| 3 · 刪掉第 7 列。 | 90–134 | Save row 4. | **Drop row 7.** |

The table pairs the instructions for reading. Both English lines appear together for all 90 frames of cue 2. The missing and corrected files have identical timestamps, line widths and counts. Each line in cue 2 has eleven characters including spaces and punctuation.

中文第 2、3 段合成英文第 2 段。漏譯版把「保留第 4 列」講了兩次。驗收時請逐句核對動作和列號，再確認是否需要拆開時間軸。

## Try the two ways this check can mislead you

All four examples cover 180 out of 180 sampled frames and flag the same group for reading.

| English version | What the reader sees | Digit mismatch | Correct instructions |
| --- | --- | --- | --- |
| [Missing](missing-en.srt) | Keep row 4. Save row 4. | Yes | No |
| [Corrected](right-en.srt) | Keep row 4. Drop row 7. | No | Yes |
| [Actions reversed](reversed-en.srt) | Drop row 4. Keep row 7. | No | No |
| [Numbers spelled out](spelled-en.srt) | Keep row four. Drop row seven. | Yes | Yes |

A digit mismatch is a prompt for a reader. In these deliberately chosen cases it catches one of two bad translations and flags one of two good translations. The source and labels are synthetic. These counts cannot estimate real-world accuracy.

## Run the local check

From this directory, use Python 3.10 or later. No installation or upload is needed.

```sh
python review_merge.py source-zh.srt missing-en.srt
python test_merge.py -v
```

The first command returns one review group. It covers source positions 2 and 3 and target position 2, with **0 ms unshared**. It reports `check_group` and `digit_mismatch`. Reports omit dialogue, filenames and the digits from the dialogue. Timing and position data remain.

- The script joins cues through positive-duration overlaps. End times are exclusive. A chain of very small overlaps may create a large review group. A split or merge stays on the list even if all the digits agree.
- It counts occurrences of each consecutive run of ASCII digits. Repeated digits matter. It has no translation model or rules for units, localized numbers or punctuation.
- Use sequential, non-overlapping, plain UTF-8 SRTs with blank separators and standard comma timestamps. The output uses positions from 1 in file order. The script assumes valid SRT and checks common format errors. It cannot verify timing against video.

A second reader uses a 30 fps grid and checks each source/target pairing against the intended frames. Separately, the test suite enumerates all **88 × 88 = 7,744** pairs of nonempty tracks on five 1 ms cells. It checks the interval sweep against a graph of shared time cells for group count, split/merge and unpaired positions, and total unshared time. These checks concern timing and grouping only.

[Back to the 29-second subtitle example](../) · [Ask about the trial review](https://github.com/shaodi2026/shaodi-landing/issues/24). For a quote, share the cue counts and timing tolerance. Keep private scripts, client details and payment information out of public issues.

Original demonstration by RowReceipt, created with OpenAI Codex. No client footage or captions were used.
