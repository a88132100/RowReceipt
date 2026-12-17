"""Reconstruct the four fixed examples on a 30 fps grid and check the report."""

import unittest
from collections import Counter
from datetime import datetime
from pathlib import Path

from review_merge import parse, read, review

HERE = Path(__file__).resolve().parent
SOURCE = HERE / "source-zh.srt"
CASES = ("right", "missing", "reversed", "spelled")


def grid(path):
    # Separate fixture reader, sharing neither parsing nor grouping code.
    result = {}
    blocks = path.read_text(encoding="utf-8").strip().split("\n\n")
    widths = []
    for i, block in enumerate(blocks, 1):
        index, interval, *text = block.splitlines()
        if index != str(i):
            raise ValueError("unexpected fixture index")
        times = [datetime.strptime(t, "%H:%M:%S,%f") for t in interval.split(" --> ")]
        if any(t.hour or t.minute or t.second > 6 for t in times):
            raise ValueError("unexpected fixture time")
        start, end = [t.second * 1000000 + t.microsecond for t in times]
        for f in range(180):
            if start * 30 <= f * 1000000 < end * 30:
                if f in result:
                    raise ValueError("overlap")
                result[f] = i
        widths.append([len(line) for line in text])
    return result, widths


class Checks(unittest.TestCase):
    def test_four_controls(self):
        src, _ = grid(SOURCE)
        self.assertEqual(set(src), set(range(180)))
        for name in CASES:
            with self.subTest(name=name):
                path = HERE / (name + "-en.srt")
                dst, widths = grid(path)
                self.assertEqual(set(dst), set(src))
                self.assertEqual(
                    Counter((src[f], dst[f]) for f in src),
                    {(1, 1): 45, (2, 2): 45, (3, 2): 45, (4, 3): 45},
                )
                if name != "spelled":
                    self.assertEqual(widths, [[14], [11, 11], [15]])
                flags = ["check_group"]
                if name in ("missing", "spelled"):
                    flags.append("digit_mismatch")
                self.assertEqual(
                    review(read(SOURCE), read(path)),
                    {
                        "source_count": 4,
                        "target_count": 3,
                        "groups": 3,
                        "review": [
                            {
                                "source": [2, 3],
                                "target": [2],
                                "start_ms": 1500,
                                "end_ms": 4500,
                                "unshared_ms": 0,
                                "flags": flags,
                            }
                        ],
                    },
                )

    def test_split(self):
        (item,) = review(read(HERE / "right-en.srt"), read(SOURCE))["review"]
        self.assertEqual(
            (item["source"], item["target"], item["flags"]), ([2], [2, 3], ["check_group"])
        )

    def test_one_ms_gap(self):
        track = (HERE / "right-en.srt").read_text("utf-8").replace("04,500\nKeep", "04,499\nKeep")
        (item,) = review(read(SOURCE), parse(track))["review"]
        self.assertEqual((item["unshared_ms"], item["flags"]), (1, ["check_group", "time_gap"]))

    def test_repeated_anchor(self):
        s = (HERE / "right-en.srt").read_text("utf-8").replace("Drop row 7.", "Drop 7 and 7.")
        (item,) = review(read(SOURCE), parse(s))["review"]
        self.assertIn("digit_mismatch", item["flags"])

    def test_boundaries(self):
        a = read(SOURCE)
        self.assertEqual(
            review(a, a), {"source_count": 4, "target_count": 4, "groups": 4, "review": []}
        )
        self.assertEqual(review(a[:1], a[1:2])["groups"], 2)

    def test_small_grids(self):
        # Every pair of nonempty cue tracks on five 1 ms cells. The reference
        # builds a bipartite graph, ignoring the sweep order used in review().
        def tracks(n):
            yield []
            for i in range(n):
                for j in range(i + 1, n + 1):
                    for tail in tracks(n - j):
                        yield [(i, j, Counter())] + [(s + j, e + j, c) for s, e, c in tail]

        examples = list(tracks(5))[1:]
        self.assertEqual(len(examples), 88)
        for a in examples:
            for b in examples:
                ticks = {
                    (k, pos): set(range(s, e))
                    for k, side in enumerate((a, b))
                    for pos, (s, e, _) in enumerate(side, 1)
                }
                union = [
                    set().union(*(ticks[key] for key in ticks if key[0] == k)) for k in (0, 1)
                ]
                remaining = set(ticks)
                groups = []
                while remaining:
                    block = {remaining.pop()}
                    while True:
                        more = {v for v in remaining if any(ticks[v] & ticks[w] for w in block)}
                        if not more:
                            break
                        remaining -= more
                        block |= more
                    groups.append(
                        tuple(sorted(pos for side, pos in block if side == k) for k in (0, 1))
                    )
                report = review(a, b)
                self.assertEqual(report["groups"], len(groups))
                self.assertEqual(
                    sum(r["unshared_ms"] for r in report["review"]), len(union[0] ^ union[1])
                )
                actual = [
                    (r["source"], r["target"])
                    for r in report["review"]
                    if "unpaired" in r["flags"] or "check_group" in r["flags"]
                ]
                self.assertCountEqual(actual, [g for g in groups if tuple(map(len, g)) != (1, 1)])

    def test_invalid(self):
        s = SOURCE.read_text("utf-8")
        for bad in (
            "",
            s.replace("01,500\n開", "01,501\n開"),
            s.replace("CSV", "<i>CSV</i>"),
            s.replace("\n\n", "\n"),
            s.replace("00:00:", "00:63:"),
        ):
            with self.assertRaises(ValueError):
                parse(bad)


if __name__ == "__main__":
    unittest.main()
