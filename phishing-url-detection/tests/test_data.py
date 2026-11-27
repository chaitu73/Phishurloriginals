import tempfile
import unittest
from pathlib import Path

import pandas as pd

from src.data import load_dataset


class DatasetLoadingTests(unittest.TestCase):
    def test_loads_url_labels_and_deduplicates_without_conflicting_labels(self) -> None:
        with tempfile.TemporaryDirectory() as temporary_directory:
            path = Path(temporary_directory) / "sample.csv"
            pd.DataFrame(
                {
                    "URL": ["https://good.example/", "https://bad.example/"] * 2,
                    "label": [1, 0, 1, 0],
                    "unneeded_webpage_feature": [99, 99, 99, 99],
                }
            ).to_csv(path, index=False)

            frame, summary = load_dataset(path)

        self.assertEqual(list(frame.columns), ["URL", "label"])
        self.assertEqual(len(frame), 2)
        self.assertEqual(summary.duplicate_urls_removed, 2)
        self.assertEqual(summary.class_counts, {"Phishing": 1, "Legitimate": 1})

    def test_rejects_conflicting_labels_for_same_url(self) -> None:
        with tempfile.TemporaryDirectory() as temporary_directory:
            path = Path(temporary_directory) / "sample.csv"
            pd.DataFrame(
                {"URL": ["https://same.example/", "https://same.example/"], "label": [0, 1]}
            ).to_csv(path, index=False)

            with self.assertRaisesRegex(ValueError, "conflicting target labels"):
                load_dataset(path)


if __name__ == "__main__":
    unittest.main()
