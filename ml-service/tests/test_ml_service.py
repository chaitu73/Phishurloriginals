import json

import pandas as pd
import pytest
from fastapi.testclient import TestClient

import app.main as ml_main
from app.predictor import PhishingPredictor
from app.preprocessing import extract_url_features
from training.train import load_labeled_dataset, train_and_evaluate

client = TestClient(ml_main.app)


@pytest.fixture
def trained_test_model(tmp_path, monkeypatch):
    rows = [
        {
            "URL": f"https://docs{index}.example.com/articles/{index}",
            "Label": 0,
        }
        for index in range(30)
    ] + [
        {
            "URL": (
                f"http://secure-account{index}.login-verify.test/"
                f"account/login?user={index}&ref=urgent"
            ),
            "Label": 1,
        }
        for index in range(30)
    ]
    dataset_path = tmp_path / "labeled_urls.csv"
    pd.DataFrame(rows).to_csv(dataset_path, index=False)
    models_dir = tmp_path / "models"

    metrics = train_and_evaluate(
        dataset_path,
        source="unit-test URL fixtures",
        models_dir=models_dir,
    )
    predictor = PhishingPredictor(models_dir)
    monkeypatch.setattr(ml_main, "predictor", predictor)
    return predictor, metrics


def test_extract_url_features_match_scanner_schema():
    features = extract_url_features("https://sub.example.com/login?user=1")

    assert features["url_length"] == len("https://sub.example.com/login?user=1")
    assert features["domain_length"] == len("sub.example.com")
    assert features["path_length"] == len("/login")
    assert features["subdomain_count"] == 1
    assert features["has_https"] is True
    assert features["keyword_count"] == 1


def test_trusted_domains_are_not_penalized_by_model_drift(trained_test_model):
    predictor, _ = trained_test_model
    label, probability, _ = predictor.predict({
        "domain": "www.google.com",
        "url_length": 22,
        "domain_length": 14,
        "path_length": 0,
        "subdomain_count": 1,
        "special_character_count": 0,
        "has_ip": False,
        "has_https": True,
        "dot_count": 2,
        "hyphen_count": 0,
        "digit_count": 0,
        "keyword_count": 1,
    })

    assert label == "SAFE"
    assert probability < 0.10


def test_dataset_requires_url_and_label_columns(tmp_path):
    dataset_path = tmp_path / "feature_only.csv"
    pd.DataFrame({"url_length": [10], "label": [0]}).to_csv(dataset_path, index=False)

    with pytest.raises(ValueError, match="URL and Label columns"):
        load_labeled_dataset(dataset_path)


def test_dataset_can_map_source_specific_numeric_labels(tmp_path):
    rows = [
        {"URL": f"https://site{index}.example.com", "Label": 1}
        for index in range(5)
    ] + [
        {"URL": f"http://phish{index}.test/login", "Label": 0}
        for index in range(5)
    ]
    dataset_path = tmp_path / "source_labels.csv"
    pd.DataFrame(rows).to_csv(dataset_path, index=False)

    _, labels, _ = load_labeled_dataset(
        dataset_path,
        legitimate_label=1,
        phishing_label=0,
    )

    assert labels.iloc[:5].eq(0).all()
    assert labels.iloc[5:].eq(1).all()


def test_unverified_legacy_model_is_not_loaded(tmp_path):
    (tmp_path / "model_metrics.json").write_text(
        json.dumps({"accuracy": 1.0, "features_used": []}),
        encoding="utf-8",
    )

    predictor = PhishingPredictor(tmp_path)

    assert predictor.is_loaded() is False
    assert "accuracy" not in predictor.get_metrics()


def test_health(trained_test_model):
    response = client.get("/health")

    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "UP"
    assert data["model_loaded"] is True


def test_predict(trained_test_model):
    payload = {
        "url_length": 100,
        "domain_length": 38,
        "path_length": 38,
        "subdomain_count": 1,
        "special_character_count": 18,
        "has_ip": False,
        "has_https": False,
        "dot_count": 3,
        "hyphen_count": 2,
        "digit_count": 5,
        "keyword_count": 4,
    }

    response = client.post("/predict", json=payload)

    assert response.status_code == 200
    data = response.json()
    assert data["prediction"] in ["PHISHING", "SUSPICIOUS", "SAFE"]
    assert 0.0 <= data["probability"] <= 1.0
    assert data["model_version"]


def test_metrics_reflect_labeled_dataset(trained_test_model):
    response = client.get("/metrics")

    assert response.status_code == 200
    data = response.json()
    assert data["training_data_type"] == "real_labeled_urls"
    assert data["training_data_source"] == "unit-test URL fixtures"
    assert data["dataset_size"] == 60
    assert set(data["model_comparison"]) == {
        "Random Forest",
        "Decision Tree",
        "Logistic Regression",
        "Support Vector Machine",
        "XGBoost",
    }
    for model_metrics in data["model_comparison"].values():
        assert set(model_metrics) == {"accuracy", "precision", "recall", "f1_score", "roc_auc"}
        assert all(0.0 <= score <= 1.0 for score in model_metrics.values())
    for key in (
        "true_positives",
        "true_negatives",
        "false_positives",
        "false_negatives",
        "specificity",
        "balanced_accuracy",
        "false_positive_rate",
        "false_negative_rate",
        "negative_predictive_value",
        "error_rate",
        "matthews_correlation_coefficient",
    ):
        assert key in data


def test_extract_features_endpoint():
    response = client.post("/extract-features", json={
        "url": "http://192.168.1.10/login?token=1"
    })

    assert response.status_code == 200
    data = response.json()
    assert data["hostname"] == "192.168.1.10"
    assert data["features"]["has_ip"] is True
    assert data["features"]["has_https"] is False


def test_private_url_is_not_labelled_safe(trained_test_model):
    predictor, _ = trained_test_model
    label, probability, _ = predictor.predict({
        "domain": "127.0.0.1",
        "url_length": 30,
        "domain_length": 9,
        "path_length": 10,
        "subdomain_count": 0,
        "special_character_count": 4,
        "has_ip": True,
        "has_https": False,
        "dot_count": 3,
        "hyphen_count": 0,
        "digit_count": 10,
        "keyword_count": 1,
    })

    assert label == "UNKNOWN"
    assert probability == 0.0


def test_detect_evasion_endpoint():
    response = client.post("/detect-evasion", json={
        "url": "http://127.0.0.1:8080/login"
    })

    assert response.status_code == 200
    data = response.json()
    assert data["is_private_or_local"] is True
