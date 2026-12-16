import unittest
from study import compare, load, quote_rate


class FuelStudy(unittest.TestCase):
    def test_weights(self):
        rows = load()
        pairs, raw, balanced = compare(rows)
        self.assertEqual([len(rows), len(pairs)], [234, 38])
        self.assertEqual(sum(r['change_mpg'] > 0 for r in pairs), 26)
        self.assertEqual(sum(r['change_mpg'] == 0 for r in pairs), 3)
        self.assertEqual(sum(r['change_mpg'] < 0 for r in pairs), 9)
        self.assertAlmostEqual(raw[1] - raw[0], 3/117)
        self.assertAlmostEqual(balanced[1] - balanced[0], .8123433584, places=6)
        for y in (1999, 2008):
            self.assertEqual(sum(p[f'records_{y}'] for p in pairs), 117)

    def test_repeated_rows(self):
        unique = list({tuple(r.items()): r for r in load()}.values())
        self.assertEqual(len(unique), 225)
        _, _, means = compare(unique)
        self.assertEqual(round(means[1] - means[0], 2), .75)


class RentalStudy(unittest.TestCase):
    def test_example(self):
        self.assertEqual(quote_rate(), 22)
        self.assertLess(21 * 27, 18 * 32)
        self.assertGreaterEqual(22 * 27, 18 * 32)

    def test_boundaries(self):
        self.assertEqual(quote_rate(offered=40), 18)
        self.assertEqual(quote_rate(offered=28, days=15), 24)
        self.assertEqual(quote_rate(offered=56), 12)
        self.assertIsNone(quote_rate(offered=8))
        self.assertIsNone(quote_rate(offered=10))
        self.assertIsNone(quote_rate(days=30))
        with self.assertRaises(ValueError):
            quote_rate(days=31)


if __name__ == '__main__':
    unittest.main()
