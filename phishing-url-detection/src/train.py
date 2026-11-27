"""Train, compare, calibrate, and persist the capstone URL classifiers."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any
from urllib.parse import urlsplit

import joblib
import pandas as pd
from sklearn.calibration import CalibratedClassifierCV
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import confusion_matrix, f1_score, roc_auc_score
from sklearn.model_selection import StratifiedGroupKFold
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeClassifier

from src.data import PROJECT_ROOT, PROCESSED_DATA_PATH, prepare_dataset
from src.evaluation import classification_metrics, save_evaluation_plots
from src.features import FEATURE_NAMES, extract_feature_frame

RANDOM_STATE = 42
TEST_SIZE = 0.2
CALIBRATION_FOLDS = 3
MODEL_PATH = PROJECT_ROOT / "models" / "phishing_url_model.joblib"
REPORTS_DIR = PROJECT_ROOT / "reports"


def build_models() -> dict[str, Any]:
    return {
        "Logistic Regression": Pipeline(
            [
                ("scale", StandardScaler()),
                ("classifier", LogisticRegression(max_iter=1000, random_state=RANDOM_STATE)),
            ]
        ),
        "Decision Tree": DecisionTreeClassifier(
            max_depth=24,
            min_samples_leaf=2,
            class_weight="balanced",
            random_state=RANDOM_STATE,
        ),
        "Random Forest": RandomForestClassifier(
            n_estimators=160,
            min_samples_leaf=2,
            class_weight="balanced_subsample",
            n_jobs=-1,
            random_state=RANDOM_STATE,
        ),
    }


def _phishing_probabilities(model: Any, features: pd.DataFrame) -> Any:
    class_index = list(model.classes_).index(1)
    return model.predict_proba(features)[:, class_index]


def _hostname_group(url: str) -> str:
    candidate = url.strip()
    parsed = urlsplit(candidate if "://" in candidate else f"//{candidate}")
    return (parsed.hostname or candidate).lower().rstrip(".")


def train_and_evaluate(
    dataset_path: Path = PROCESSED_DATA_PATH,
    model_path: Path = MODEL_PATH,
    reports_dir: Path = REPORTS_DIR,
) -> dict[str, Any]:
    if not dataset_path.is_file():
        prepare_dataset(processed_path=dataset_path)
    data = pd.read_csv(dataset_path, usecols=["URL", "label"], low_memory=False)
    features = extract_feature_frame(data["URL"])
    labels = data["label"].eq(0).astype("int8")
    groups = data["URL"].map(_hostname_group)

    outer_splitter = StratifiedGroupKFold(
        n_splits=5, shuffle=True, random_state=RANDOM_STATE
    )
    train_validation_indices, test_indices = next(
        outer_splitter.split(features, labels, groups)
    )
    x_train_validation = features.iloc[train_validation_indices]
    y_train_validation = labels.iloc[train_validation_indices]
    groups_train_validation = groups.iloc[train_validation_indices]

    inner_splitter = StratifiedGroupKFold(
        n_splits=4, shuffle=True, random_state=RANDOM_STATE + 1
    )
    train_indices, validation_indices = next(
        inner_splitter.split(
            x_train_validation, y_train_validation, groups_train_validation
        )
    )
    x_train = x_train_validation.iloc[train_indices]
    x_validation = x_train_validation.iloc[validation_indices]
    y_train = y_train_validation.iloc[train_indices]
    y_validation = y_train_validation.iloc[validation_indices]
    train_groups = set(groups_train_validation.iloc[train_indices])
    validation_groups = set(groups_train_validation.iloc[validation_indices])
    test_groups = set(groups.iloc[test_indices])
    if train_groups & validation_groups or train_groups & test_groups or validation_groups & test_groups:
        raise RuntimeError("Host groups overlap across train, validation, and test splits.")
    x_test = features.iloc[test_indices]
    y_test = labels.iloc[test_indices]

    prototypes = build_models()
    validation_scores: dict[str, tuple[float, float]] = {}
    for name, prototype in prototypes.items():
        prototype.fit(x_train, y_train)
        validation_probability = _phishing_probabilities(prototype, x_validation)
        validation_f1 = float(
            f1_score(y_validation, validation_probability >= 0.5, zero_division=0)
        )
        validation_auc = float(roc_auc_score(y_validation, validation_probability))
        validation_scores[name] = (validation_f1, validation_auc)

    selected_name = max(
        validation_scores, key=lambda name: (validation_scores[name][0], validation_scores[name][1])
    )
    selected_prototype = prototypes[selected_name]
    comparison_rows: list[dict[str, float | str]] = []
    for name, prototype in prototypes.items():
        prototype.fit(x_train_validation, y_train_validation)
        probability = _phishing_probabilities(prototype, x_test)
        predictions = (probability >= 0.5).astype("int8")
        comparison_rows.append(
            {"model": name, **classification_metrics(y_test, predictions, probability)}
        )

    calibrated_model = CalibratedClassifierCV(
        estimator=selected_prototype,
        method="sigmoid",
        cv=CALIBRATION_FOLDS,
        n_jobs=1,
    )
    calibrated_model.fit(x_train_validation, y_train_validation)
    selected_probability = _phishing_probabilities(calibrated_model, x_test)
    selected_predictions = (selected_probability >= 0.5).astype("int8")
    selected_metrics = classification_metrics(
        y_test, selected_predictions, selected_probability
    )

    comparison = pd.DataFrame(comparison_rows).sort_values("f1_score", ascending=False)
    reports_dir.mkdir(parents=True, exist_ok=True)
    model_path.parent.mkdir(parents=True, exist_ok=True)
    comparison.to_csv(reports_dir / "model_comparison.csv", index=False)
    save_evaluation_plots(
        y_test,
        selected_predictions,
        selected_probability,
        comparison,
        reports_dir,
    )

    report: dict[str, Any] = {
        "dataset": "PhiUSIIL Phishing URL (Website) Dataset",
        "dataset_records_after_deduplication": int(len(data)),
        "feature_names": FEATURE_NAMES,
        "target_mapping": {"0": "Legitimate", "1": "Phishing"},
        "split": {
            "train_fraction": len(x_train) / len(features),
            "validation_fraction": len(x_validation) / len(features),
            "test_fraction": len(x_test) / len(features),
            "random_state": RANDOM_STATE,
            "strategy": "stratified group split by exact hostname",
        },
        "selection_metric": "validation F1-score, with ROC-AUC as tie-breaker",
        "validation_scores": {
            name: {"f1_score": values[0], "roc_auc": values[1]}
            for name, values in validation_scores.items()
        },
        "test_comparison": comparison.to_dict(orient="records"),
        "selected_model": selected_name,
        "selected_model_calibration": {
            "method": "sigmoid",
            "cross_validation_folds": CALIBRATION_FOLDS,
        },
        "selected_model_test_metrics": selected_metrics,
        "test_confusion_matrix_labels": ["Legitimate", "Phishing"],
        "test_confusion_matrix": confusion_matrix(
            y_test, selected_predictions, labels=[0, 1]
        ).tolist(),
        "test_size": int(len(y_test)),
    }
    (reports_dir / "model_metrics.json").write_text(
        json.dumps(report, indent=2), encoding="utf-8"
    )
    joblib.dump(
        {
            "model": calibrated_model,
            "feature_names": FEATURE_NAMES,
            "selected_model": selected_name,
            "phishing_class": 1,
            "threshold": 0.5,
            "calibration": "sigmoid",
            "dataset": "PhiUSIIL Phishing URL (Website) Dataset",
            "test_metrics": selected_metrics,
        },
        model_path,
    )
    print(json.dumps(report, indent=2))
    print(f"Saved calibrated model to {model_path}")
    return report


if __name__ == "__main__":
    train_and_evaluate()
