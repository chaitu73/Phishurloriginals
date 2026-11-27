"""Local model loading and URL prediction; this module never visits submitted URLs."""

from __future__ import annotations

from pathlib import Path
from typing import Any

import joblib
import pandas as pd

from src.data import PROJECT_ROOT
from src.features import FEATURE_NAMES, extract_features, normalize_input_url

MODEL_PATH = PROJECT_ROOT / "models" / "phishing_url_model.joblib"


def load_model_artifact(path: Path = MODEL_PATH) -> dict[str, Any]:
    if not path.is_file():
        raise FileNotFoundError(
            f"Trained model not found at {path}. Run `python -m src.train` first."
        )
    artifact = joblib.load(path)
    if not isinstance(artifact, dict) or not {
        "model",
        "feature_names",
        "phishing_class",
        "threshold",
    }.issubset(artifact):
        raise ValueError("Model file does not contain the expected prediction artifact.")
    if artifact["feature_names"] != FEATURE_NAMES:
        raise ValueError("Model feature schema does not match the current URL extractor.")
    return artifact


def predict_url(value: str, artifact: dict[str, Any]) -> dict[str, Any]:
    normalized_url = normalize_input_url(value)
    feature_values = extract_features(normalized_url)
    feature_row = pd.DataFrame(
        [{name: feature_values[name] for name in artifact["feature_names"]}],
        columns=artifact["feature_names"],
    )
    model = artifact["model"]
    phishing_class = artifact["phishing_class"]
    try:
        phishing_index = list(model.classes_).index(phishing_class)
    except ValueError as error:
        raise ValueError("Trained model is missing its phishing class.") from error

    phishing_probability = float(model.predict_proba(feature_row)[0, phishing_index])
    is_phishing = phishing_probability >= float(artifact["threshold"])
    return {
        "url": normalized_url,
        "prediction": "Phishing" if is_phishing else "Legitimate",
        "phishing_probability": phishing_probability,
        "features": feature_values,
        "calibrated": artifact.get("calibration") == "sigmoid",
    }
