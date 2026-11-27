import tempfile
import unittest
from pathlib import Path

from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

from src.features import FEATURE_NAMES, extract_features
from src.predict import load_model_artifact, predict_url


class PredictionTests(unittest.TestCase):
    def test_prediction_uses_the_saved_feature_order(self) -> None:
        urls = [
            "https://example.com/",
            "http://192.0.2.1/login?account=1",
            "https://news.example.org/article",
            "http://bit.ly/verify",
        ]
        rows = [extract_features(url) for url in urls]
        labels = [0, 1, 0, 1]
        import pandas as pd

        model = make_pipeline(StandardScaler(), LogisticRegression(random_state=0))
        model.fit(pd.DataFrame(rows, columns=FEATURE_NAMES), labels)
        artifact = {
            "model": model,
            "feature_names": FEATURE_NAMES,
            "phishing_class": 1,
            "threshold": 0.5,
            "calibration": "sigmoid",
        }

        result = predict_url("example.com/", artifact)

        self.assertIn(result["prediction"], {"Legitimate", "Phishing"})
        self.assertGreaterEqual(result["phishing_probability"], 0)
        self.assertLessEqual(result["phishing_probability"], 1)
        self.assertEqual(len(result["features"]), len(FEATURE_NAMES))

    def test_model_artifact_schema_is_checked(self) -> None:
        with tempfile.TemporaryDirectory() as temporary_directory:
            path = Path(temporary_directory) / "model.joblib"
            import joblib

            joblib.dump({"model": object()}, path)
            with self.assertRaisesRegex(ValueError, "expected prediction artifact"):
                load_model_artifact(path)


if __name__ == "__main__":
    unittest.main()
