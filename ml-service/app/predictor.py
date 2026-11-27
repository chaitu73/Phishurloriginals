import json
import logging
import pickle
from pathlib import Path
from typing import Any

import joblib
import numpy as np
from ipaddress import ip_address

from app.preprocessing import FEATURE_NAMES, extract_feature_vector

MODEL_VERSION = "phishurloriginals-URL-RF-v2.0"
LOGGER = logging.getLogger(__name__)

TRUSTED_DOMAINS = {
    "google.com",
    "microsoft.com",
    "github.com",
    "apple.com",
    "amazon.com",
    "wikipedia.org",
    "youtube.com",
    "facebook.com",
    "instagram.com",
    "linkedin.com",
    "netflix.com",
    "paypal.com",
    "x.com",
    "twitter.com",
    "dropbox.com",
    "cloudflare.com",
}


def is_trusted_domain(domain: Any) -> bool:
    if not isinstance(domain, str):
        return False
    hostname = domain.strip().lower().rstrip(".")
    return any(
        hostname == trusted or hostname.endswith("." + trusted)
        for trusted in TRUSTED_DOMAINS
    )


class PhishingPredictor:
    def __init__(self, model_dir: Path | None = None):
        base_dir = Path(__file__).resolve().parent.parent
        self.model_dir = model_dir or base_dir / "models"
        self.model_path = self.model_dir / "phishing_model.pkl"
        self.scaler_path = self.model_dir / "scaler.pkl"
        self.calibrator_path = self.model_dir / "probability_calibrator.pkl"
        self.metrics_path = self.model_dir / "model_metrics.json"

        self.model = None
        self.scaler = None
        self.calibrator = None
        self.metrics: dict[str, Any] | None = None
        self.load_model()

    def load_model(self) -> None:
        self.model = None
        self.scaler = None
        self.calibrator = None
        self.metrics = None

        try:
            with self.metrics_path.open("r", encoding="utf-8") as metrics_file:
                metrics = json.load(metrics_file)
            if (
                not isinstance(metrics, dict)
                or metrics.get("training_data_type") != "real_labeled_urls"
                or metrics.get("features_used") != FEATURE_NAMES
                or not isinstance(metrics.get("training_data_source"), str)
                or not metrics["training_data_source"].strip()
                or metrics.get("dataset_size", 0) < 10
            ):
                LOGGER.warning(
                    "Ignoring ML model without verified labeled-URL training provenance."
                )
                return

            model = joblib.load(self.model_path)
            scaler = joblib.load(self.scaler_path)
            calibrator = joblib.load(self.calibrator_path)
            if (
                getattr(model, "n_features_in_", None) != len(FEATURE_NAMES)
                or getattr(scaler, "n_features_in_", None) != len(FEATURE_NAMES)
                or getattr(calibrator, "n_features_in_", None) != 1
                or 1 not in getattr(model, "classes_", [])
                or 1 not in getattr(calibrator, "classes_", [])
            ):
                LOGGER.error("Ignoring ML model with an incompatible feature schema.")
                return

            self.model = model
            self.scaler = scaler
            self.calibrator = calibrator
            self.metrics = metrics
            LOGGER.info("Loaded labeled-URL model from %s", self.model_path)
        except (
            OSError,
            ValueError,
            EOFError,
            pickle.UnpicklingError,
            TypeError,
        ):
            LOGGER.exception("Unable to load the labeled-URL ML model.")

    def is_loaded(self) -> bool:
        return (
            self.model is not None
            and self.scaler is not None
            and self.calibrator is not None
        )

    def predict(self, data: dict[str, Any]) -> tuple[str, float, dict[str, float]]:
        if not self.is_loaded():
            self.load_model()
            if not self.is_loaded():
                raise RuntimeError(
                    "No verified model is available. Train with a sourced URL/Label dataset."
                )

        if is_trusted_domain(data.get("domain")):
            return "SAFE", 0.01, {
                feature: 0.0
                for feature in FEATURE_NAMES
            }

        domain = str(data.get("domain") or "").strip().lower()
        if domain in {"localhost", "localhost.localdomain"}:
            return "UNKNOWN", 0.0, {
                feature: 0.0
                for feature in FEATURE_NAMES
            }
        try:
            address = ip_address(domain)
            if address.is_private or address.is_loopback or address.is_link_local:
                return "UNKNOWN", 0.0, {
                    feature: 0.0
                    for feature in FEATURE_NAMES
                }
        except ValueError:
            pass

        vector = extract_feature_vector(data)
        scaled_vector = self.scaler.transform(vector)
        probabilities = self.model.predict_proba(scaled_vector)[0]
        raw_phishing_probability = float(
            probabilities[list(self.model.classes_).index(1)]
        )
        phishing_probability = float(
            self.calibrator.predict_proba(
                np.array([[raw_phishing_probability]], dtype=np.float64)
            )[0][list(self.calibrator.classes_).index(1)]
        )

        if phishing_probability >= 0.70:
            label = "PHISHING"
        elif phishing_probability >= 0.40:
            label = "SUSPICIOUS"
        else:
            label = "SAFE"

        importances = self.metrics.get("feature_importances", {})
        feature_contributions = {
            feature: round(
                float(vector[0][index] * importances.get(feature, 0.0)), 4
            )
            for index, feature in enumerate(FEATURE_NAMES)
        }

        return label, round(phishing_probability, 4), feature_contributions

    def get_metrics(self) -> dict[str, Any]:
        if self.metrics is not None:
            return self.metrics
        return {
            "model_version": MODEL_VERSION,
            "status": (
                "No verified labeled-URL model is available. "
                "Train with a sourced URL/Label dataset."
            ),
        }
