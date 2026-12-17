"""Check only the two bundled subtitle examples, using a 30 fps sampling grid.

This is an independent test oracle for the fixed fixtures. It is deliberately
not a general aligner. Split cues, overlaps in one track, styled text, and
cues shorter than a frame are outside its scope. No dependencies or network.
"""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
FPS = 30
FRAMES = 887
POLICY = {"tol": 90, "cps": 16, "width": 36, "lines": 2, "min": 700}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def millis(value):
    require(len(value) == 12 and value[2:9:3] == "::,", "timestamp format")
    h, m, s, ms = (int(value[i:j]) for i, j in ((0, 2), (3, 5), (6, 8), (9, 12)))
    require(0 <= h < 24 and 0 <= m < 60 and 0 <= s < 60 and 0 <= ms < 1000,
            "timestamp range")
    return 3_600_000 * h + 60_000 * m + 1_000 * s + ms


def parse(text):
    cues = {}
    lines = iter(text.splitlines())
    for line in lines:
        if not line.strip():
            continue
        number = len(cues) + 1
        require(line == str(number), "unexpected cue number")
        start, end = map(millis, next(lines, "").split(" --> "))
        require(0 <= start < end and end * FPS <= FRAMES * 1000, "duration")
        require(not cues or cues[number - 1][1] <= start, "overlap in one track")
        words = []
        for line in lines:
            if not line.strip():
                break
            require(" --> " not in line, "missing separator")
            words.append(line.strip())
        require(words, "empty caption")
        cues[number] = (start, end, words)
    require(len(cues) == 12, "both fixtures must have 12 cues")
    return cues


def active(cues):
    frames = {}
    for frame in range(FRAMES):
        for index, (start, end, _) in cues.items():
            if start * FPS <= frame * 1000 < end * FPS:
                frames[frame] = index
    require(set(frames.values()) == set(cues), "cue absent on 30 fps grid")
    return frames


def match_on_grid(a, b):
    # An overlapping frame is enough for these unambiguous samples.
    common = {(a[f], b[f]) for f in a.keys() & b.keys()}
    left, right = dict(common), {y: x for x, y in common}
    require(len(left) == len(right) == len(common), "ambiguous overlap")
    pairs = [(x, left.get(x)) for x in sorted(set(a.values()))]
    pairs += [(None, y) for y in sorted(set(b.values()) - right.keys())]
    return pairs


def inspect_pair(x, y, source, target):
    flags = []
    start = end = speed = width = None
    if x is None:
        flags.append("extra")
    if y is None:
        flags.append("missing")
    else:
        t0, t1, lines = target[y]
        duration = t1 - t0
        if x is not None:
            start, end = t0 - source[x][0], t1 - source[x][1]
            if abs(start) > POLICY["tol"] or abs(end) > POLICY["tol"]:
                flags.append("timing")
        require(all(line.isascii() for line in lines), "plain English fixtures only")
        width = max(map(len, lines))
        count = sum(map(len, lines))
        speed = round(count * 1000 / duration, 2)
        if duration < POLICY["min"]:
            flags.append("short")
        if count * 1000 > POLICY["cps"] * duration:
            flags.append("fast")
        if len(lines) > POLICY["lines"]:
            flags.append("lines")
        if width > POLICY["width"]:
            flags.append("wide")
    return dict(source_position=x, translation_position=y, start_delta_ms=start,
                end_delta_ms=end, chars_per_second=speed, max_line_chars=width, flags=flags)


def verify(src, dst, report):
    source, target = parse(src), parse(dst)
    timeline, translated = active(source), active(target)
    pairs = match_on_grid(timeline, translated)
    rows = [inspect_pair(i, j, source, target) for i, j in pairs]
    matched = sum(x is not None and y is not None for x, y in pairs)
    totals = dict(source=len(source), translation=len(target), matched=matched,
                  unmatched_source=len(source) - matched,
                  unmatched_translation=len(target) - matched,
                  flagged_pairs_or_gaps=sum(bool(row["flags"]) for row in rows))
    require(set(report) == {"schema", "policy", "totals", "checks"}, "report fields")
    require(report["schema"] == "cueproof-1" and report["policy"] == POLICY, "policy")
    require(report["totals"] == totals, "totals differ")
    require(len(report["checks"]) == len(rows), "row count")
    for n, (actual, expected) in enumerate(zip(report["checks"], rows), 1):
        require(actual == expected, f"report differs at row {n}")
    return [(f, timeline.get(f), translated.get(f)) for f in range(FRAMES)]


def read(name):
    return (HERE / name).read_text(encoding="utf-8-sig")


def main():
    src = read("../RowReceipt-zh.srt")
    for name, audit in (("test-only-en.srt", "demo-audit.json"),
                        ("../RowReceipt-en.srt", "final-audit.json")):
        report = json.loads(read(audit))
        samples = verify(src, read(name), report)
        n = report["totals"]
        print(f'{audit}: {n["matched"]}/12 paired, {n["flagged_pairs_or_gaps"]} flagged')
        for sample, a, b in samples:
            if sample in (316, 365, 373, 869):
                print(f'  frame {sample}: original {a or "-"}, translation {b or "-"}')


if __name__ == "__main__":
    main()
