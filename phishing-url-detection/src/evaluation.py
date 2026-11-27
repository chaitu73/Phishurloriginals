"""Reusable classification metrics and plots for the held-out test set."""

from __future__ import annotations

from pathlib import Path
from typing import Any

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import pandas as pd
import seaborn as sns
from sklearn.calibration import calibration_curve
from sklearn.metrics import (
    accuracy_score,
    brier_score_loss,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
    roc_curve,
)


def classification_metrics(
    y_true: pd.Series,
    y_pred: Any,
    phishing_probability: Any,
) -> dict[str, float]:
    return {
        "accuracy": float(accuracy_score(y_true, y_pred)),
        "precision": float(precision_score(y_true, y_pred, zero_division=0)),
        "recall": float(recall_score(y_true, y_pred, zero_division=0)),
        "f1_score": float(f1_score(y_true, y_pred, zero_division=0)),
        "roc_auc": float(roc_auc_score(y_true, phishing_probability)),
        "brier_score": float(brier_score_loss(y_true, phishing_probability)),
    }


def save_evaluation_plots(
    y_true: pd.Series,
    selected_predictions: Any,
    selected_phishing_probability: Any,
    comparison: pd.DataFrame,
    output_dir: Path,
) -> None:
    output_dir.mkdir(parents=True, exist_ok=True)
    sns.set_theme(style="whitegrid")

    figure, axis = plt.subplots(figsize=(6, 5))
    sns.heatmap(
        confusion_matrix(y_true, selected_predictions, labels=[0, 1]),
        annot=True,
        fmt="d",
        cmap="Blues",
        xticklabels=["Legitimate", "Phishing"],
        yticklabels=["Legitimate", "Phishing"],
        ax=axis,
    )
    axis.set(title="Selected model — held-out test confusion matrix", xlabel="Predicted", ylabel="Actual")
    figure.tight_layout()
    figure.savefig(output_dir / "confusion_matrix.png", dpi=160)
    plt.close(figure)

    figure, axis = plt.subplots(figsize=(7, 6))
    false_positive_rate, true_positive_rate, _ = roc_curve(
        y_true, selected_phishing_probability
    )
    area = roc_auc_score(y_true, selected_phishing_probability)
    axis.plot(
        false_positive_rate,
        true_positive_rate,
        label=f"Calibrated selected model (AUC = {area:.3f})",
        color="#2266aa",
    )
    axis.plot([0, 1], [0, 1], linestyle="--", color="gray", label="No-skill baseline")
    axis.set(
        title="ROC curve — held-out test set",
        xlabel="False positive rate",
        ylabel="True positive rate",
        xlim=(0, 1),
        ylim=(0, 1.02),
    )
    axis.legend(loc="lower right")
    figure.tight_layout()
    figure.savefig(output_dir / "roc_curve.png", dpi=160)
    plt.close(figure)

    observed_rate, mean_predicted_probability = calibration_curve(
        y_true, selected_phishing_probability, n_bins=10, strategy="quantile"
    )
    figure, axis = plt.subplots(figsize=(7, 6))
    axis.plot(
        mean_predicted_probability,
        observed_rate,
        marker="o",
        label="Calibrated Random Forest",
        color="#2266aa",
    )
    axis.plot([0, 1], [0, 1], linestyle="--", color="gray", label="Ideal calibration")
    axis.set(
        title="Probability calibration — held-out test set",
        xlabel="Mean predicted phishing probability",
        ylabel="Observed phishing fraction",
        xlim=(0, 1),
        ylim=(0, 1),
    )
    axis.legend()
    figure.tight_layout()
    figure.savefig(output_dir / "calibration_curve.png", dpi=160)
    plt.close(figure)

    comparison_columns = ["accuracy", "precision", "recall", "f1_score"]
    melted = comparison.melt(
        id_vars="model", value_vars=comparison_columns, var_name="metric", value_name="score"
    )
    figure, axis = plt.subplots(figsize=(10, 6))
    sns.barplot(data=melted, x="model", y="score", hue="metric", ax=axis)
    axis.set(title="Classifier comparison — held-out test set", xlabel="", ylabel="Score")
    axis.set_ylim(0, 1)
    axis.tick_params(axis="x", rotation=10)
    figure.tight_layout()
    figure.savefig(output_dir / "model_comparison.png", dpi=160)
    plt.close(figure)
