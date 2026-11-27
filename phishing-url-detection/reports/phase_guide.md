# Phase-by-Phase Implementation Guide

Run commands from the `phishing-url-detection` folder. Complete Phase 1 setup
once; keep the project virtual environment active for the remaining commands.
The source data is treated as text and its URLs must never be opened.

## Phase 1 — Setup and dataset selection

**Implemented:** A separate Streamlit project and isolated dependencies; the UCI
PhiUSIIL dataset was selected using the official UCI catalog. The original
full-stack phishurloriginals app is not replaced.

**Files:** `README.md`, `requirements.txt`, `.vscode/settings.json`,
`.vscode/tasks.json`.

**Commands:**

```powershell
py -3 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
```

**Expected output:** Packages install into `.venv`; UCI dataset information and
citation are in `README.md`.

**Simple explanation:** The virtual environment keeps this capstone's packages
separate from the other application.

## Phase 2 — Dataset loading and preprocessing

**Implemented:** Download/validation, target mapping, conflict detection, and
URL deduplication.

**Files:** `src/data.py`, `tests/test_data.py`, `data/raw/`,
`data/processed/`, `reports/dataset_summary.json`.

**Commands:**

```powershell
New-Item -ItemType Directory -Force data\raw | Out-Null
Invoke-WebRequest -Uri "https://archive.ics.uci.edu/static/public/967/data.csv" `
  -OutFile "data\raw\phiusiil.csv"
python -m src.data
```

**Expected measured output:** 235,795 raw rows; 425 duplicate URL strings
removed; 235,370 clean rows; no missing cells or conflicting URL labels.
Phishing label 0 has 100,520 clean rows; legitimate label 1 has 134,850.

**Simple explanation:** Remove repeated addresses before splitting so the same
address cannot make both training and test results look better.

**Troubleshooting:** If the source file is already present, the module will not
silently overwrite it. Move or explicitly remove that file before downloading
again. If download fails, verify internet access and retry the official UCI link.

## Phase 3 — Exploratory data analysis

**Implemented:** Class counts, URL length summary, URL-feature correlations,
and plots.

**Files:** `src/eda.py`, `reports/eda_summary.json`, and
`reports/class_distribution.png`, `reports/url_length_by_class.png`,
`reports/feature_correlation.png`.

**Command:** `python -m src.eda`

**Expected output:** Three PNG figures and a JSON summary with counts, URL
length statistics, and the feature names actually extracted.

**Simple explanation:** EDA shows what the data looks like before we train,
including whether classes or URL lengths differ.

## Phase 4 — URL feature extraction

**Implemented:** Fourteen deterministic features from URL text, with input
normalization and validation. No DNS or webpage access is used.

**Files:** `src/features.py`, `tests/test_features.py`.

**Command:** `python -m unittest discover -s tests -p test_features.py -v`

**Expected output:** Feature tests pass; both the training pipeline and Streamlit
inference use `extract_features`.

**Simple explanation:** A URL is turned into the same ordered set of numbers
both when the model learns and when a user submits a new URL.

**Troubleshooting:** Inputs must be HTTP(S), include a host, and must not contain
embedded credentials or control characters. A missing scheme is normalized to
HTTPS; this does not contact the host.

## Phase 5 — Model training

**Implemented:** Logistic Regression, Decision Tree, and Random Forest. Scaling
is fitted inside the Logistic Regression training pipeline only.

**Files:** `src/train.py`, `src/features.py`.

**Command:** `python -m src.train`

**Expected output:** Validation scores for all three models; an estimator chosen
by validation F1 (ROC-AUC tie-breaker); the held-out comparison is saved under
`reports/`.

**Simple explanation:** Three different learning methods are trained and
compared on examples they were allowed to learn from.

## Phase 6 — Evaluation

**Implemented:** Accuracy, precision, recall, F1-score, ROC-AUC, Brier score,
confusion matrix, ROC curve, calibration curve, and comparison chart.

**Files:** `src/evaluation.py`, `reports/model_metrics.json`,
`reports/model_comparison.csv`, `reports/confusion_matrix.png`,
`reports/roc_curve.png`, `reports/calibration_curve.png`,
`reports/model_comparison.png`.

**Command:** `python -m src.train` (evaluation runs after model selection).

**Expected output:** Metrics are based on the 47,074-row hostname-grouped test
set; no test rows are used to choose the model.

**Simple explanation:** The test partition measures how the chosen method works
on addresses from hostnames withheld from training.

## Phase 7 — Save the selected model

**Implemented:** Sigmoid-calibrated selected Random Forest with its feature
order, threshold, and provenance metadata.

**Files:** `src/train.py`, `models/phishing_url_model.joblib`.

**Command:** `python -m src.train`

**Expected output:** A Joblib model artifact; `src.predict` rejects an artifact
whose feature order does not match the current extractor.

**Simple explanation:** Save the learned rules so the Streamlit app can reuse
them without retraining for every user.

## Phase 8 — Streamlit frontend

**Implemented:** Home, URL Detection, Model Performance, and About pages.

**Files:** `app.py`, `src/predict.py`.

**Command:** `python -m streamlit run app.py`

**Expected output:** Streamlit prints a local address, normally
`http://localhost:8501`. On Windows, VS Code task **Phishing URL Capstone** can
start the same app.

**Simple explanation:** The app displays the saved model's estimate and the
URL-only signals it extracted; it never opens the destination.

## Phase 9 — Integration and testing

**Implemented:** Automated unit tests and a local browser smoke test.

**Files:** `tests/`, `reports/testing_report.md`.

**Commands:**

```powershell
python -m unittest discover -s tests -v
Invoke-WebRequest http://127.0.0.1:8501/_stcore/health
```

**Expected output:** Eight unit tests pass; the running Streamlit health
endpoint returns `200` and `ok`. The browser smoke test verified the pages,
malformed-URL validation, and local result rendering. It also exposed an
out-of-source false positive documented in the report.

**Troubleshooting:** If port 8501 is already occupied, stop the app using its
own terminal or configure another Streamlit port. If the model is missing, run
`python -m src.train` first.

## Phase 10 — Documentation and presentation

**Implemented:** Academic report, diagrams, testing report, poster content,
progress diary, viva answers, and PowerPoint generation.

**Files:** `reports/project_report.md`, `reports/diagrams.md`,
`reports/testing_report.md`, `reports/poster_content.md`,
`reports/progress_diary.md`, `reports/viva_questions.md`,
`src/create_presentation.py`, `reports/capstone_presentation.pptx`.

**Command:** `python -m src.create_presentation`

**Expected output:** A nine-slide PowerPoint built from the current measured
JSON results and generated figures.

**Simple explanation:** The documentation and slides use actual output files,
so future model runs can refresh results instead of relying on made-up values.
