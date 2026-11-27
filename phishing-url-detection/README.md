# Phishing URL and Website Detection

Capstone Project-I: **Phishing URL and Website Detection Using Machine Learning**.
This standalone Streamlit project preserves the existing PhishGuard full-stack
application in the parent workspace.

## Team

- Kalla Sudeer Kumar — 2300032106
- Kallam Chaitanya — 2300033066
- P Karthikeya — 2300030529
- Shaik Fayaz — 2300030770
- **Supervisor:** Yellepeddi Krishna Assish, Assistant Professor

## Dataset and citation

The project uses the **PhiUSIIL Phishing URL (Website) Dataset** from the UCI
Machine Learning Repository. UCI reports 235,795 records and 54 predictors. The
downloaded CSV has 56 columns: 54 predictors (including the URL), a filename
metadata column, and the target `label`. The source contains 134,850 legitimate
and 100,945 phishing URLs.

**Citation:** Prasad, A. and Chandra, S. (2024). *PhiUSIIL Phishing URL (Website)
Dataset*. UCI Machine Learning Repository.
[Dataset record](https://archive.ics.uci.edu/dataset/967/phiusiil+phishing+url+dataset),
[DOI listed by UCI](https://doi.org/10.1016/j.cose.2023.103545). Check the UCI
record for the current license and attribution terms before redistributing data.

The original URL field and label are used; webpage-derived fields are excluded.
Fourteen URL-only features are extracted with the same code for training and
inference. The source labels are `0 = phishing` and `1 = legitimate`; this
mapping is verified against UCI's published class counts. Repeated URLs are
removed before any split.

## Verified dataset results

The downloaded file was inspected locally (not just estimated from metadata):

| Check | Measured result |
|---|---:|
| Raw records | 235,795 |
| Raw CSV columns | 56 |
| Missing cells | 0 |
| Repeated URL strings removed | 425 |
| Repeated URLs with conflicting labels | 0 |
| Invalid/empty URL or unsupported-label rows removed | 0 |
| Clean unique URL records | 235,370 |
| Clean phishing URLs | 100,520 |
| Clean legitimate URLs | 134,850 |

`data/raw/phiusiil.csv` is downloaded from the official UCI data endpoint.
`data/processed/phiusiil_url_labels.csv` keeps only `URL` and `label`. Both data
files are local and excluded from Git because of their size.

## Setup (Windows PowerShell)

From `phishing-url-detection`:

```powershell
py -3 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
New-Item -ItemType Directory -Force data\raw | Out-Null
Invoke-WebRequest `
  -Uri "https://archive.ics.uci.edu/static/public/967/data.csv" `
  -OutFile "data\raw\phiusiil.csv"
python -m src.data
```

If PowerShell blocks environment activation, replace `python` and `pip` with
`.\.venv\Scripts\python.exe` and `.\.venv\Scripts\python.exe -m pip`.
The data-preparation command will refuse ambiguous labels and repeated URLs with
conflicting labels. It writes a machine-readable report to
`reports/dataset_summary.json`.

The dataset includes potentially harmful addresses. **Never visit, open, scrape,
or execute any URL from it.** This project treats those values only as strings.

## Train, evaluate, and launch

Run these commands from the `phishing-url-detection` folder:

```powershell
python -m src.eda
python -m src.train
python -m unittest discover -s tests -v
python -m streamlit run app.py
```

Open the local Streamlit address printed in the terminal (normally
`http://localhost:8501`). A previously trained Joblib artifact is saved as
`models/phishing_url_model.joblib`; training also regenerates measured results
and plots in `reports/`.

## Feature extraction and scope

The classifier uses these 14 features, all computed from the URL text only:

| Feature | Definition |
|---|---|
| `url_length` | Number of characters in the URL |
| `domain_length` | Number of characters in the parsed hostname |
| `path_length` | Number of characters in the URL path |
| `subdomain_count` | Hostname labels minus two, floored at zero; approximate |
| `has_ip` | Whether the hostname parses as an IP address |
| `has_https` | Whether the URL scheme is HTTPS |
| `dot_count` | Number of periods in the URL |
| `hyphen_count` | Number of hyphens in the URL |
| `digit_count` | Number of digits in the URL |
| `special_character_count` | Number of ASCII punctuation characters |
| `keyword_count` | Occurrences of configured security-related URL keywords |
| `has_at_symbol` | Whether `@` occurs in the URL |
| `has_shortener` | Whether the hostname matches the fixed shortener list |
| `query_parameter_count` | Non-empty ampersand-separated query components |

The extractor is the single source of truth used for both training and
prediction. `subdomain_count` uses a simple hostname-label heuristic rather than
a Public Suffix List; all features are lexical heuristics, not proof of intent.
No webpage, DNS, WHOIS, or reputation features are queried. The detection page
does not navigate to the submitted URL, store it, or submit credentials.

## Model methodology

- Models: Logistic Regression (with training-fold scaling), Decision Tree, and
  Random Forest.
- Split: stratified group folds by exact hostname, approximately 60% train, 20%
  validation, and 20% test. Exact hostnames cannot cross partitions.
- Selection: validation F1-score, with ROC-AUC as a tie-breaker.
- Final selected estimator: Random Forest. Its output probability is sigmoid
  calibrated using three folds of train-plus-validation data.
- The test set is excluded from selection and fitting. All three comparison
  rows use that same held-out test set.
- The UCI source labels are converted to `1 = phishing` for the classifiers.

## Measured test results

These are actual results from the 47,074-row hostname-grouped test split, not
example or target metrics. Rounded for display:

| Model | Accuracy | Precision | Recall | F1 | ROC-AUC |
|---|---:|---:|---:|---:|---:|
| Random Forest | 99.52% | 99.82% | 99.04% | 99.43% | 0.9975 |
| Decision Tree | 99.50% | 99.78% | 99.04% | 99.41% | 0.9963 |
| Logistic Regression | 99.32% | 99.92% | 98.49% | 99.20% | 0.9965 |

The selected calibrated Random Forest's test metrics are accuracy **99.51%**,
precision **99.79%**, recall **99.06%**, F1 **99.43%**, and ROC-AUC **0.9974**.
Its Brier score is **0.00456** (lower is better). The held-out confusion matrix
in `[Legitimate, Phishing]` order is `[[26929, 41], [188, 19916]]`.
Machine-readable full-precision values, the confusion matrix, ROC, and
calibration plots are generated under `reports/`.

These scores characterize this dataset and split only. High benchmark scores do
not imply equivalent real-world performance: the dataset may contain collection
patterns that are easier to distinguish than future phishing campaigns. Grouping
by exact hostname helps prevent host memorization but does not group sibling
subdomains or related campaigns. A time-based and external-dataset evaluation is
future work. A result classified as Legitimate is never a safety guarantee.
During the browser smoke test, the known placeholder `https://example.com/`
was classified as phishing with a 99.9% model score. This out-of-source
sanity check is a concrete false positive and demonstrates that strong
held-out dataset scores do not establish reliable predictions for arbitrary
new domains; the report and UI disclose this limitation.

## Project layout

```text
phishing-url-detection/
├── data/raw/            # Downloaded source CSV (local, ignored)
├── data/processed/      # Clean URL/label CSV (local, ignored)
├── models/              # Trained Joblib artifact
├── notebooks/           # Optional notebook work
├── reports/             # Measured data, plots, report, and presentation
├── screenshots/         # Demonstration captures, if added
├── src/
│   ├── data.py          # Download, validate, and clean UCI data
│   ├── eda.py           # Summary statistics and EDA plots
│   ├── evaluation.py    # Held-out metrics and plots
│   ├── features.py      # Shared URL parser and feature definitions
│   ├── predict.py       # Local model loading and inference
│   └── train.py         # Splits, model comparison, calibration, persistence
├── tests/
├── app.py               # Streamlit pages
└── requirements.txt
```

## Phase status

- [x] 1. Project setup and source selection
- [x] 2. Dataset download, inspection, and cleaning
- [x] 3. EDA statistics and visualizations
- [x] 4. URL-only feature extraction shared across training/inference
- [x] 5. Train the three required classifiers
- [x] 6. Compare held-out metrics; create confusion matrix and ROC plots
- [x] 7. Save the selected calibrated model and feature schema
- [x] 8. Implement Streamlit Home, Detection, Performance, and About pages
- [x] 9. Automated tests and local UI smoke test
- [x] 10. Academic report, diagrams, poster content, diary, viva, and slides

Project report: [reports/project_report.md](reports/project_report.md). Diagrams,
testing, poster, progress diary, and viva materials are in `reports/`.
The phase-by-phase commands and expected outputs are in
[reports/phase_guide.md](reports/phase_guide.md).

Demonstration captures: [Home](screenshots/home.png) and
[Model Performance](screenshots/model-performance.png).
