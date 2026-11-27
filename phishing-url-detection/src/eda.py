"""Generate exploratory plots and descriptive statistics from the cleaned dataset."""

from __future__ import annotations

import json
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import pandas as pd
import seaborn as sns

from src.data import LABEL_NAMES, PROJECT_ROOT, PROCESSED_DATA_PATH, prepare_dataset
from src.features import FEATURE_NAMES, extract_feature_frame

REPORTS_DIR = PROJECT_ROOT / "reports"


def run_eda(
    data_path: Path = PROCESSED_DATA_PATH,
    reports_dir: Path = REPORTS_DIR,
) -> dict[str, object]:
    if not data_path.is_file():
        prepare_dataset()
    data = pd.read_csv(data_path, usecols=["URL", "label"], low_memory=False)
    data["label_name"] = data["label"].map(LABEL_NAMES)
    if data["label_name"].isna().any():
        raise ValueError("Clean dataset contains an unknown target label.")

    features = extract_feature_frame(data["URL"])
    reports_dir.mkdir(parents=True, exist_ok=True)
    sns.set_theme(style="whitegrid")

    class_counts = data["label_name"].value_counts().reindex(
        ["Legitimate", "Phishing"], fill_value=0
    )
    figure, axis = plt.subplots(figsize=(7, 5))
    sns.barplot(x=class_counts.index, y=class_counts.values, hue=class_counts.index, legend=False, ax=axis)
    axis.set(title="Dataset class distribution", xlabel="Class", ylabel="Unique URLs")
    figure.tight_layout()
    figure.savefig(reports_dir / "class_distribution.png", dpi=160)
    plt.close(figure)

    figure, axis = plt.subplots(figsize=(8, 5))
    for label, color in (("Legitimate", "#168f72"), ("Phishing", "#d34b4b")):
        lengths = features.loc[data["label_name"].eq(label), "url_length"]
        axis.hist(lengths, bins=60, alpha=0.55, density=True, label=label, color=color)
    axis.set(
        title="URL length by class",
        xlabel="URL length (characters)",
        ylabel="Density",
        xlim=(0, float(features["url_length"].quantile(0.99))),
    )
    axis.legend()
    figure.tight_layout()
    figure.savefig(reports_dir / "url_length_by_class.png", dpi=160)
    plt.close(figure)

    features["label"] = data["label"].to_numpy()
    figure, axis = plt.subplots(figsize=(12, 9))
    sns.heatmap(
        features.corr(numeric_only=True),
        cmap="vlag",
        center=0,
        linewidths=0.25,
        ax=axis,
    )
    axis.set_title("URL feature and target correlations")
    figure.tight_layout()
    figure.savefig(reports_dir / "feature_correlation.png", dpi=160)
    plt.close(figure)

    statistics: dict[str, object] = {
        "records": int(len(data)),
        "class_counts": {name: int(count) for name, count in class_counts.items()},
        "url_length_summary": {
            key: float(value)
            for key, value in features["url_length"]
            .describe(percentiles=[0.25, 0.5, 0.75, 0.95])
            .items()
        },
        "feature_names": FEATURE_NAMES,
        "plots": [
            "class_distribution.png",
            "url_length_by_class.png",
            "feature_correlation.png",
        ],
    }
    (reports_dir / "eda_summary.json").write_text(
        json.dumps(statistics, indent=2), encoding="utf-8"
    )
    return statistics


if __name__ == "__main__":
    print(json.dumps(run_eda(), indent=2))
