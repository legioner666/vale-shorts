import datetime as dt, unittest
import analyze as a

T0 = dt.datetime(2026, 1, 1)


def hist(series, days=12):
    h = {}
    for d in range(1, days + 1):
        t = T0 + dt.timedelta(days=d)
        a.add(h, "FulFilms", {"t": t.isoformat(timespec="minutes"), "v": {k: f(d) for k, f in series.items()},
                              "pub": {k: T0.isoformat(timespec="minutes") for k in series}})
    return h


class T(unittest.TestCase):
    S = {"ep01": lambda d: 10 * d, "ep02": lambda d: 100 * d, "ep03": lambda d: 10 * d, "ep04": lambda d: 10 * d,
         "ep05": lambda d: min(150, 50 * d)}

    def rows(self, blocked=()):
        return {r["key"]: r for r in a.analyze(hist(self.S)["FulFilms"], set(blocked))[0]}

    def test_norm_week_and_stuck(self):
        r = self.rows()
        self.assertAlmostEqual(r["ep02"]["x"], 10)
        self.assertEqual(r["ep02"]["week"], 700)
        self.assertTrue(r["ep05"]["stuck"])
        self.assertFalse(r["ep02"]["stuck"])

    def test_blocked_not_in_norm_and_reported(self):
        self.assertFalse(self.rows(["ep05"])["ep05"]["stuck"])
        self.assertIn("заблоковано в усіх країнах (1):** ep05", a.render(hist(self.S), {"ep05"}))

    def test_one_snapshot_per_day(self):
        h = {}
        for hour, v in ((6, 1), (20, 3), (13, 2)):
            a.add(h, "x", {"t": f"2026-01-01T{hour:02d}:00", "v": {"ep01": v}, "pub": {}})
        self.assertEqual(h["x"]["days"]["2026-01-01"]["v"]["ep01"], 3)

    def test_parse_pip_and_private(self):
        t = ("Updated: 2026-01-02T03:04:05Z.\n| pip-001 | scheduled | 2026-01-01T22:00:00Z | public | 7 | 0 | x | y |\n"
             "| pip-002 | scheduled | 2026-01-09T22:00:00Z | private | 0 | 0 | x | y |")
        self.assertEqual(a.parse(t, 4, 3, 2)["v"], {"pip-001": 7})


if __name__ == "__main__":
    unittest.main()
