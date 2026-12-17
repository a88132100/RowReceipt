"""Offline checks for the fixed demo, including a simulated lost reply."""
import copy
import json
import unittest

from check_demo import read, verify


class SampleTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.original = read("../RowReceipt-zh.srt")
        cls.translation = read("test-only-en.srt")
        cls.faulty = json.loads(read("demo-audit.json"))
        cls.fixed = json.loads(read("final-audit.json"))

    def test_which_frames_lost_a_sentence(self):
        samples = verify(self.original, self.translation, self.faulty)
        lost = [i for i, a, b in samples if a == 6 and b is None]
        self.assertEqual(lost, list(range(316, 366)))
        self.assertEqual(samples[373], (373, 7, 6))
        self.assertEqual(samples[869], (869, None, 12))
        clean = verify(self.original, read("../RowReceipt-en.srt"), self.fixed)
        self.assertEqual(len(clean), 887)
        self.assertTrue(all(a == b for _, a, b in clean))

    def test_every_row_is_checked_even_when_summary_is_unchanged(self):
        for i, row in enumerate(self.faulty["checks"]):
            with self.subTest(row=i + 1):
                edited = copy.deepcopy(self.faulty)
                # Move the reference without changing a single total or flag.
                edited["checks"][i]["translation_position"] = (
                    (row["translation_position"] or 0) + 1
                )
                with self.assertRaisesRegex(ValueError, f"row {i + 1}$"):
                    verify(self.original, self.translation, edited)

    def test_two_time_changes_that_cancel(self):
        edited = copy.deepcopy(self.faulty)
        rows = edited["checks"]
        rows[0]["start_delta_ms"] += 1
        rows[1]["start_delta_ms"] -= 1
        self.assertEqual(sum((r["start_delta_ms"] or 0) for r in rows), 260)
        self.assertEqual(edited["totals"], self.faulty["totals"])
        with self.assertRaisesRegex(ValueError, "row 1$"):
            verify(self.original, self.translation, edited)

    def test_bad_inputs_stop_the_check(self):
        for src in (
            self.original.replace("00:00:10,533", "00:00:60,533", 1),
            self.original.replace("00:00:05,700", "00:00:08,000", 1),
            self.original.replace("00:00:05,700", "00:00:04,000", 1),
            self.original.split("\n\n12\n")[0],
        ):
            with self.subTest(length=len(src)), self.assertRaises(ValueError):
                verify(src, self.translation, self.faulty)

    def test_lost_acknowledgement(self):
        """An intentionally non-idempotent in-memory sink. No real deliveries."""
        def simulate(read_first):
            log = []
            ack_timeouts = holds = 0
            for i, event in enumerate(("ok", "reply_lost", "before_write", "unclear") * 5):
                report = self.fixed if i % 2 == 0 else self.faulty
                key = f"example-{i}"
                entry = (key, json.dumps(report, sort_keys=True))
                if event != "before_write":
                    log.append(entry)
                if event == "ok":
                    continue
                ack_timeouts += 1
                if read_first:
                    if event == "unclear":
                        holds += 1
                        continue
                    if entry in log:
                        continue
                # Here an authoritative read found no prior entry, or the
                # comparison policy blindly retries after a lost reply.
                log.append(entry)
            return ack_timeouts, holds, len(log), len(set(log))

        self.assertEqual(simulate(True), (15, 5, 20, 20))
        self.assertEqual(simulate(False), (15, 0, 30, 20))


if __name__ == "__main__":
    unittest.main()
