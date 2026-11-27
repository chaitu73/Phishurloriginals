import argparse
import json
import math
from pathlib import Path
from typing import Any

import joblib
import pandas as pd
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.calibration import CalibratedClassifierCV
from sklearn.svm import LinearSVC
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
)
from sklearn.model_selection import StratifiedGroupKFold
from sklearn.preprocessing import StandardScaler
from urllib.parse import urlsplit
from xgboost import XGBClassifier

from app.preprocessing import FEATURE_NAMES, extract_url_features

MODEL_VERSION = "phishurloriginals-URL-RF-v2.0"
TEXT_LABELS = {
    "legitimate": 0,
    "benign": 0,
    "safe": 0,
    "phishing": 1,
    "phish": 1,
    "malicious": 1,
}


def _label_value(
    value: Any,
    row_number: int,
    legitimate_label: int,
    phishing_label: int,
) -> int:
    normalized = str(value).strip().lower()
    if normalized in TEXT_LABELS:
        return TEXT_LABELS[normalized]

    try:
        numeric_label = float(normalized)
    except ValueError:
        numeric_label = None
    if numeric_label is not None and numeric_label.is_integer():
        if int(numeric_label) == legitimate_label:
            return 0
        if int(numeric_label) == phishing_label:
            return 1

    raise ValueError(
        f"Unsupported Label value on CSV row {row_number}: {value!r}. "
        "Use configured numeric labels or legitimate/phishing labels."
    )


def load_labeled_dataset(
    dataset_path: Path,
    legitimate_label: int = 0,
    phishing_label: int = 1,
) -> tuple[pd.DataFrame, pd.Series, list[str]]:
    """Load URL and Label columns, extracting features from each labeled URL."""
    if legitimate_label == phishing_label:
        raise ValueError("Legitimate and phishing numeric labels must be different.")

    try:
        raw = pd.read_csv(dataset_path)
    except (OSError, pd.errors.ParserError, UnicodeDecodeError) as error:
        raise ValueError(f"Unable to read labeled URL dataset '{dataset_path}': {error}") from error

    column_lookup = {str(column).strip().lower(): column for column in raw.columns}
    if "url" not in column_lookup or "label" not in column_lookup:
        raise ValueError(
            "Dataset must contain URL and Label columns; feature-only datasets are not accepted."
        )

    urls = raw[column_lookup["url"]]
    labels = raw[column_lookup["label"]]
    if urls.isna().any() or labels.isna().any():
        raise ValueError("Dataset contains empty URL or Label values.")

    records: list[dict[str, int | bool]] = []
    target: list[int] = []
    hostnames: list[str] = []
    seen: dict[str, int] = {}
    for row_number, (raw_url, raw_label) in enumerate(zip(urls, labels), start=2):
        url = str(raw_url).strip()
        if not url:
            raise ValueError(f"Dataset contains an empty URL on CSV row {row_number}.")

        label = _label_value(
            raw_label, row_number, legitimate_label, phishing_label
        )
        if url in seen:
            if seen[url] != label:
                raise ValueError(
                    f"URL has conflicting labels on CSV row {row_number}: {url!r}."
                )
            continue

        try:
            features = extract_url_features(url)
        except ValueError as error:
            raise ValueError(
                f"Invalid URL on CSV row {row_number}: {url!r}."
            ) from error
        seen[url] = label
        records.append(features)
        target.append(label)
        candidate = url if "://" in url else f"http://{url}"
        hostnames.append((urlsplit(candidate).hostname or url).lower().rstrip("."))

    y = pd.Series(target, name="label", dtype="int64")
    class_counts = y.value_counts()
    if len(class_counts) != 2 or class_counts.min() < 5:
        raise ValueError("Dataset must contain at least five distinct URLs for each label.")

    return pd.DataFrame(records, columns=FEATURE_NAMES), y, hostnames


def _classification_metrics(labels, probabilities: Any) -> dict[str, float]:
    predictions = (probabilities >= 0.5).astype("int8")
    return {
        "accuracy": round(float(accuracy_score(labels, predictions)), 4),
        "precision": round(float(precision_score(labels, predictions, zero_division=0)), 4),
        "recall": round(float(recall_score(labels, predictions, zero_division=0)), 4),
        "f1_score": round(float(f1_score(labels, predictions, zero_division=0)), 4),
        "roc_auc": round(float(roc_auc_score(labels, probabilities)), 4),
    }


def train_and_evaluate(
    dataset_path: Path,
    source: str,
    models_dir: Path | None = None,
    legitimate_label: int = 0,
    phishing_label: int = 1,
) -> dict[str, Any]:
    if not source.strip():
        raise ValueError("Provide the dataset source for model provenance.")

    base_dir = Path(__file__).resolve().parent.parent
    output_dir = models_dir or base_dir / "models"
    output_dir.mkdir(parents=True, exist_ok=True)

    features, labels, groups = load_labeled_dataset(
        dataset_path, legitimate_label, phishing_label
    )
    test_splitter = StratifiedGroupKFold(n_splits=5, shuffle=True, random_state=42)
    try:
        training_validation_indices, test_indices = next(
            test_splitter.split(features, labels, groups=groups)
        )
    except ValueError as error:
        raise ValueError(
            "Could not create a stratified hostname-grouped train/test split."
        ) from error
    training_validation_features = features.iloc[training_validation_indices]
    training_validation_labels = labels.iloc[training_validation_indices]
    training_validation_groups = [groups[index] for index in training_validation_indices]
    validation_splitter = StratifiedGroupKFold(
        n_splits=4, shuffle=True, random_state=43
    )
    try:
        train_indices, validation_indices = next(
            validation_splitter.split(
                training_validation_features,
                training_validation_labels,
                groups=training_validation_groups,
            )
        )
    except ValueError as error:
        raise ValueError(
            "Could not create a stratified hostname-grouped training/validation split."
        ) from error

    x_train = training_validation_features.iloc[train_indices]
    x_validation = training_validation_features.iloc[validation_indices]
    x_test = features.iloc[test_indices]
    y_train = training_validation_labels.iloc[train_indices]
    y_validation = training_validation_labels.iloc[validation_indices]
    y_test = labels.iloc[test_indices]
    if any(values.nunique() != 2 for values in (y_train, y_validation, y_test)):
        raise ValueError("Both classes must be represented in each data split.")

    train_groups = {training_validation_groups[index] for index in train_indices}
    validation_groups = {
        training_validation_groups[index] for index in validation_indices
    }
    test_groups = {groups[index] for index in test_indices}
    if (
        train_groups & validation_groups
        or train_groups & test_groups
        or validation_groups & test_groups
    ):
        raise RuntimeError("Hostname groups overlap across model data splits.")

    scaler = StandardScaler()
    x_train_scaled = scaler.fit_transform(x_train.to_numpy())
    x_validation_scaled = scaler.transform(x_validation.to_numpy())
    x_test_scaled = scaler.transform(x_test.to_numpy())

    model = RandomForestClassifier(n_estimators=100, max_depth=12, random_state=42)
    model.fit(x_train_scaled, y_train)
    phishing_class_index = list(model.classes_).index(1)
    validation_probabilities = model.predict_proba(x_validation_scaled)[
        :, phishing_class_index
    ]
    calibrator = LogisticRegression(random_state=42)
    calibrator.fit(validation_probabilities.reshape(-1, 1), y_validation)

    raw_test_probabilities = model.predict_proba(x_test_scaled)[:, phishing_class_index]
    probabilities = calibrator.predict_proba(
        raw_test_probabilities.reshape(-1, 1)
    )[:, list(calibrator.classes_).index(1)]
    predictions = (probabilities >= 0.5).astype("int8")

    comparison_models = {
        "Random Forest": probabilities,
    }
    comparison_estimators = {
        "Decision Tree": DecisionTreeClassifier(max_depth=12, random_state=42),
        "Logistic Regression": LogisticRegression(max_iter=1000, random_state=42),
        "Support Vector Machine": CalibratedClassifierCV(
            LinearSVC(max_iter=5000, random_state=42),
            method="sigmoid",
            ensemble=False,
        ),
        "XGBoost": XGBClassifier(
            n_estimators=100,
            max_depth=6,
            learning_rate=0.1,
            random_state=42,
            eval_metric="logloss",
            n_jobs=1,
        ),
    }
    for model_name, estimator in comparison_estimators.items():
        estimator.fit(x_train, y_train)
        class_index = list(estimator.classes_).index(1)
        comparison_models[model_name] = estimator.predict_proba(x_test)[:, class_index]
    model_comparison = {
        model_name: _classification_metrics(y_test, model_probabilities)
        for model_name, model_probabilities in comparison_models.items()
    }
    confusion = confusion_matrix(y_test, predictions, labels=[0, 1])
    tn, fp, fn, tp = (int(confusion[0][0]), int(confusion[0][1]),
                       int(confusion[1][0]), int(confusion[1][1]))
    specificity = tn / (tn + fp) if tn + fp else 0.0
    false_positive_rate = fp / (fp + tn) if fp + tn else 0.0
    false_negative_rate = fn / (fn + tp) if fn + tp else 0.0
    negative_predictive_value = tn / (tn + fn) if tn + fn else 0.0
    balanced_accuracy = (
        float(recall_score(y_test, predictions, zero_division=0)) + specificity
    ) / 2.0
    mcc_denominator = math.sqrt(
        (tp + fp) * (tp + fn) * (tn + fp) * (tn + fn)
    )
    mcc = ((tp * tn) - (fp * fn)) / mcc_denominator if mcc_denominator else 0.0
    error_rate = (fp + fn) / len(y_test) if len(y_test) else 0.0

    metrics = {
        "model_version": MODEL_VERSION,
        "training_data_type": "real_labeled_urls",
        "training_data_source": source.strip(),
        "source_label_mapping": {
            str(legitimate_label): "Legitimate",
            str(phishing_label): "Phishing",
        },
        "algorithm": "RandomForestClassifier",
        "accuracy": round(float(accuracy_score(y_test, predictions)), 4),
        "precision": round(float(precision_score(y_test, predictions, zero_division=0)), 4),
        "recall": round(float(recall_score(y_test, predictions, zero_division=0)), 4),
        "f1_score": round(float(f1_score(y_test, predictions, zero_division=0)), 4),
        "roc_auc": round(float(roc_auc_score(y_test, probabilities)), 4),
        "confusion_matrix": confusion.tolist(),
        "true_positives": tp,
        "true_negatives": tn,
        "false_positives": fp,
        "false_negatives": fn,
        "specificity": round(specificity, 4),
        "balanced_accuracy": round(balanced_accuracy, 4),
        "false_positive_rate": round(false_positive_rate, 4),
        "false_negative_rate": round(false_negative_rate, 4),
        "negative_predictive_value": round(negative_predictive_value, 4),
        "error_rate": round(error_rate, 4),
        "matthews_correlation_coefficient": round(mcc, 4),
        "dataset_size": len(features),
        "train_size": len(y_train),
        "validation_size": len(y_validation),
        "features_used": FEATURE_NAMES,
        "feature_importances": {
            name: float(importance)
            for name, importance in zip(FEATURE_NAMES, model.feature_importances_)
        },
        "test_size": len(y_test),
        "random_state": 42,
        "split_strategy": "stratified hostname-grouped 60/20/20 split",
        "probability_calibration": "Platt scaling on hostname-separated validation data",
        "model_comparison": model_comparison,
    }

    joblib.dump(model, output_dir / "phishing_model.pkl")
    joblib.dump(scaler, output_dir / "scaler.pkl")
    joblib.dump(calibrator, output_dir / "probability_calibrator.pkl")
    with (output_dir / "model_metrics.json").open("w", encoding="utf-8") as metrics_file:
        json.dump(metrics, metrics_file, indent=2)

    print(f"Trained model using {len(features)} labeled URLs from: {source.strip()}")
    print(f"Model artifacts saved to {output_dir}")
    print(
        "Holdout metrics: "
        f"accuracy={metrics['accuracy']:.4f}, "
        f"precision={metrics['precision']:.4f}, "
        f"recall={metrics['recall']:.4f}, "
        f"f1={metrics['f1_score']:.4f}"
    )
    return metrics


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Train phishurloriginals on a sourced CSV containing URL and Label columns."
    )
    parser.add_argument("--dataset", required=True, type=Path, help="Path to the labeled CSV")
    parser.add_argument(
        "--source",
        required=True,
        help="Dataset name, publisher, and/or version for model provenance",
    )
    parser.add_argument(
        "--legitimate-label",
        type=int,
        default=0,
        help="Numeric Label value meaning legitimate (default: 0)",
    )
    parser.add_argument(
        "--phishing-label",
        type=int,
        default=1,
        help="Numeric Label value meaning phishing (default: 1)",
    )
    args = parser.parse_args()
    train_and_evaluate(
        args.dataset,
        args.source,
        legitimate_label=args.legitimate_label,
        phishing_label=args.phishing_label,
    )


if __name__ == "__main__":
    main()
