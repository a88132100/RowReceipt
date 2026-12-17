"""Mark merged or split SRT cues for a reader. Standard library, Python 3.10+."""

import argparse
import json
import re
from collections import Counter
from pathlib import Path

TIMESTAMP = re.compile(r"([0-9]{2}):([0-5][0-9]):([0-5][0-9]),([0-9]{3})")
DIGITS = re.compile(r"[0-9]+")


def millis(s):
    m = TIMESTAMP.fullmatch(s)
    if m is None:
        raise ValueError("expected HH:MM:SS,mmm")
    h, mm, ss, ms = map(int, m.groups())
    return ((h * 60 + mm) * 60 + ss) * 1000 + ms


def parse(text):
    cues = []
    for block in re.split(r"\n(?:[ \t]*\n)+", text.removeprefix("\ufeff").strip()):
        lines = block.splitlines()
        if len(lines) < 3 or not lines[0].isascii() or not lines[0].isdigit():
            raise ValueError("expected cue number, time range and text")
        if any("-->" in line or "<" in line or "{" in line for line in lines[2:]):
            raise ValueError("expected plain text and a blank line between cues")
        start, stop = map(millis, lines[1].split(" --> "))
        if stop <= start or (cues and start < cues[-1][1]):
            raise ValueError("expected sequential, non-overlapping cues")
        cues.append((start, stop, Counter(DIGITS.findall("\n".join(lines[2:])))))
    return cues


def review(a, b):
    # On two individually disjoint tracks, a connected overlap component
    # extends until the next start reaches its rightmost (exclusive) end.
    events = sorted(
        (s, t, side, pos, nums)
        for side, track in enumerate((a, b))
        for pos, (s, t, nums) in enumerate(track, 1)
    )
    groups = []
    end = -1
    for s, t, side, pos, nums in events:
        if s >= end:
            group = [s, t, [[], []], [Counter(), Counter()], [0, 0]]
            groups.append(group)
        end = max(t, end)
        group[1] = end
        group[2][side].append(pos)
        group[3][side].update(nums)
        group[4][side] += t - s

    results = []
    for start, stop, (src, dst), (left, right), lengths in groups:
        kinds = []
        if not src or not dst:
            kinds.append("unpaired")
        elif len(src) != 1 or len(dst) != 1:
            kinds.append("check_group")
        if left != right:
            kinds.append("digit_mismatch")
        # Union coverage of a connected group is stop - start. Each track
        # has no internal overlap, so this also detects offset one-to-ones.
        unshared = 2 * (stop - start) - sum(lengths)
        if unshared:
            kinds.append("time_gap")
        if kinds:
            results.append(
                {
                    "source": src,
                    "target": dst,
                    "start_ms": start,
                    "end_ms": stop,
                    "unshared_ms": unshared,
                    "flags": kinds,
                }
            )
    return {
        "source_count": len(a),
        "target_count": len(b),
        "groups": len(groups),
        "review": results,
    }


def read(path):
    return parse(path.read_text(encoding="utf-8-sig"))


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("source", type=Path)
    cli.add_argument("target", type=Path)
    args = cli.parse_args()
    try:
        report = review(read(args.source), read(args.target))
    except (ValueError, OSError):
        cli.error("Check both files. Use plain UTF-8 SRTs with sequential, non-overlapping cues.")
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
