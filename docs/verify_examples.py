"""Standalone reference checks for Exception. Python 3.11+, no dependencies.

These checks validate worked examples, not application code or learner outcomes.
Run with python verify_examples.py from the folder containing this file.
"""
import itertools
import sqlite3
import unittest
from collections import Counter

def counts(db, values):
    db.execute("DELETE FROM jobs")
    db.executemany("INSERT INTO jobs(code) VALUES (?)", [(v,) for v in values])
    return db.execute("SELECT COUNT(*), COUNT(code), COUNT(DISTINCT code) FROM jobs").fetchone()

def trace(array, target):
    lo, hi, probes = 0, len(array) - 1, []
    while lo <= hi:
        mid = (lo + hi) // 2
        probes.append(mid)
        if array[mid] == target:
            return mid, probes
        if array[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return None, probes

class ReferenceChecks(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(":memory:")
        self.addCleanup(self.db.close)
        self.db.execute("CREATE TABLE jobs(code INTEGER)")

    def test_sql_lab_and_notebook(self):
        examples = [
            ([82,76,91], (3,3,3)), ([82,82,91], (3,3,2)),
            ([82,None,91], (3,2,2)), ([82,82,None], (3,2,1)),
            ([7,8,7], (3,3,2)), ([0,7], (2,2,2)), ([], (0,0,0)),
            ([105,107,121,105,None,107,None,105], (8,6,3)),
            ([41,None,18,0,41,None,6,18,41,8,6,None], (12,9,5)),
        ]
        for data, expected in examples:
            with self.subTest(data=data):
                self.assertEqual(counts(self.db, data), expected)

    def test_missing_codes(self):
        # Six ordered jobs. The four observed codes can be relabelled 0,14,23,36.
        # Only one column is modelled, and SQL NULL is the only missing marker.
        observed = Counter()
        witnesses = {}
        for row in itertools.product((0, 14, 23, 36, None), repeat=6):
            n, recorded, distinct = counts(self.db, row)
            non_null = [x for x in row if x is not None]
            self.assertEqual((n, recorded, distinct), (6, len(non_null), len(set(non_null))))
            if distinct == 4:
                observed[n-recorded] += 1
                witnesses.setdefault(n-recorded, row)
                self.assertEqual(n-distinct, row.count(None) + len(non_null)-len(set(non_null)))
        self.assertEqual(set(observed), {0, 1, 2})
        print("15,625 synthetic logs checked. Matching logs grouped by missing count:", dict(sorted(observed.items())))
        for k, row in sorted(witnesses.items()):
            print(f"{k} missing: {row}")

    def test_binary_search(self):
        a = [1,9,3,5]
        self.assertEqual(trace(a,9), (1,[1]))
        self.assertEqual(trace(a,3), (None,[1,0]))
        self.assertEqual(a.index(3), 2)
        self.assertEqual(trace(sorted(a),3), (1,[1]))

if __name__ == '__main__':
    unittest.main(verbosity=2)
