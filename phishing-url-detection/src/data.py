"""Download and validate the public UCI URL dataset without visiting its URLs."""

from __future__ import annotations

import json
import os
import tempfile
import urllib.request
from dataclasses import asdict, dataclass
from pathlib import Path

import pandas as pd

PROJECT_ROOT = Path(__file__).resolve().parents[1]
DATASET_URL = "https://archive.ics.uci.edu/static/public/967/data.csv"
RAW_DATA_PATH = PROJECT_ROOT / "data" / "raw" / "phiusiil.csv"
PROCESSED_DATA_PATH = PROJECT_ROOT / "data" / "processed" / "phiusiil_url_labels.csv"
SUMMARY_PATH = PROJECT_ROOT / "reports" / "dataset_summary.json"
URL_COLUMN = "URL"
TARGET_COLUMN = "label"
LABEL_NAMES = {0: "Phishing", 1: "Legitimate"}


@dataclass(frozen=True)
class DatasetSummary:
    source: str
    raw_rows: int
    clean_rows: int
    invalid_rows_removed: int
    duplicate_urls_removed: int
    conflicting_urls: int
    class_counts: dict[str, int]
    target_mapping: dict[str, str]
    raw_columns: int
    raw_missing_cells: int


def download_dataset(destination: Path = RAW_DATA_PATH) -> Path:
    """Download the CSV atomically from UCI; never follow URLs inside the CSV."""
    destination.parent.mkdir(parents=True, exist_ok=True)
    if destination.exists():
        raise FileExistsError(
            f"Dataset already exists at {destination}; move it or remove it explicitly "
            "before downloading again."
        )

    temporary_path: Path | None = None
    try:
        with tempfile.NamedTemporaryFile(
            prefix="phiusiil-", suffix=".csv", dir=destination.parent, delete=False
        ) as temporary_file:
            temporary_path = Path(temporary_file.name)
            request = urllib.request.Request(
                DATASET_URL, headers={"User-Agent": "PhishingURLCapstone/1.0"}
            )
            with urllib.request.urlopen(request, timeout=60) as response:
                while chunk := response.read(1024 * 1024):
                    temporary_file.write(chunk)
        if temporary_path.stat().st_size == 0:
            raise ValueError("UCI returned an empty dataset file.")
        os.replace(temporary_path, destination)
    except Exception:
        if temporary_path is not None:
            temporary_path.unlink(missing_ok=True)
        raise
    return destination


def load_dataset(path: Path = RAW_DATA_PATH) -> tuple[pd.DataFrame, DatasetSummary]:
    """Load URL and label only, reject ambiguous labels, and remove duplicate URLs."""
    if not path.is_file():
        raise FileNotFoundError(
            f"Dataset not found: {path}. Download it from the UCI link in README.md "
            "or run `python -m src.data`."
        )

    raw = pd.read_csv(path, low_memory=False)
    missing_columns = {URL_COLUMN, TARGET_COLUMN} - set(raw.columns)
    if missing_columns:
        raise ValueError(f"Dataset is missing required columns: {sorted(missing_columns)}")

    raw_row_count = len(raw)
    raw_missing_cells = int(raw.isna().sum().sum())
    frame = raw[[URL_COLUMN, TARGET_COLUMN]].copy()
    frame[URL_COLUMN] = frame[URL_COLUMN].astype("string").str.strip()
    frame[TARGET_COLUMN] = pd.to_numeric(frame[TARGET_COLUMN], errors="coerce")

    valid = (
        frame[URL_COLUMN].notna()
        & frame[URL_COLUMN].ne("")
        & frame[TARGET_COLUMN].isin(LABEL_NAMES)
    )
    invalid_rows_removed = int((~valid).sum())
    frame = frame.loc[valid].copy()
    frame[TARGET_COLUMN] = frame[TARGET_COLUMN].astype("int8")

    conflicting_urls = int(
        (frame.groupby(URL_COLUMN, sort=False)[TARGET_COLUMN].nunique() > 1).sum()
    )
    if conflicting_urls:
        raise ValueError(
            f"Found {conflicting_urls} URL strings with conflicting target labels; "
            "resolve them before training."
        )

    duplicate_urls_removed = int(frame[URL_COLUMN].duplicated().sum())
    frame = frame.drop_duplicates(subset=[URL_COLUMN], keep="first").reset_index(drop=True)
    if frame.empty:
        raise ValueError("No valid URL and label rows remain after data cleaning.")

    class_counts = {
        LABEL_NAMES[int(label)]: int(count)
        for label, count in frame[TARGET_COLUMN].value_counts().sort_index().items()
    }
    summary = DatasetSummary(
        source=DATASET_URL,
        raw_rows=raw_row_count,
        clean_rows=len(frame),
        invalid_rows_removed=invalid_rows_removed,
        duplicate_urls_removed=duplicate_urls_removed,
        conflicting_urls=conflicting_urls,
        class_counts=class_counts,
        target_mapping={str(key): value for key, value in LABEL_NAMES.items()},
        raw_columns=len(raw.columns),
        raw_missing_cells=raw_missing_cells,
    )
    return frame, summary


def prepare_dataset(
    raw_path: Path = RAW_DATA_PATH,
    processed_path: Path = PROCESSED_DATA_PATH,
    summary_path: Path = SUMMARY_PATH,
) -> DatasetSummary:
    """Clean the source into URL/label columns and save an auditable data summary."""
    frame, summary = load_dataset(raw_path)
    processed_path.parent.mkdir(parents=True, exist_ok=True)
    summary_path.parent.mkdir(parents=True, exist_ok=True)
    frame.to_csv(processed_path, index=False)
    summary_path.write_text(
        json.dumps(asdict(summary), indent=2), encoding="utf-8"
    )
    return summary


def main() -> None:
    if not RAW_DATA_PATH.exists():
        print(f"Downloading the UCI dataset to {RAW_DATA_PATH}")
        download_dataset()
    summary: DatasetSummary = prepare_dataset()
    print(json.dumps(asdict(summary), indent=2))
    print(f"Clean URL/label data saved to {PROCESSED_DATA_PATH}")
    print(f"Dataset summary saved to {SUMMARY_PATH}")


if __name__ == "__main__":
    main()
