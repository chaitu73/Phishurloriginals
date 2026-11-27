# Phishing URL and Website Detection Using Machine Learning

## 1. Abstract

This capstone implements an offline phishing URL classifier and Streamlit
demonstration. The system uses the URL string only and extracts a fixed set of
14 deterministic features. Logistic Regression, Decision Tree, and Random
Forest models were trained and compared using the public PhiUSIIL Phishing URL
(Website) Dataset from the UCI Machine Learning Repository. Repeated URLs were
removed before a stratified, exact-hostname-grouped train/validation/test split.
The best validation model was a Random Forest; it was calibrated using sigmoid
calibration on training folds. On the 47,074-row held-out test partition, the
calibrated model achieved 99.51% accuracy, 99.79% precision, 99.06% recall,
99.43% F1-score, and 0.9974 ROC-AUC. These are dataset-specific experimental
results, not a guarantee of real-world protection. The app does not open user
URLs, fetch web pages, resolve DNS, execute scripts, or retain submitted URLs.

## 2. Introduction

Phishing messages commonly direct recipients to websites that imitate trusted
services or collect sensitive information. A URL may contain structural clues,
but no single lexical indicator proves malicious intent. Machine learning can
combine these clues into an estimate that is useful for education and
demonstration, provided its limitations are clearly stated.

## 3. Problem Statement

Users may encounter suspicious links before they have enough information to
judge them. The project asks whether URL-string features learned from a
publicly labeled dataset can classify an input URL as likely phishing or likely
legitimate without contacting the destination.

## 4. Objectives

1. Select and document a public, attributable phishing URL dataset.
2. Validate its schema, target encoding, class balance, missingness, and
   duplicate URLs using the downloaded data.
3. Extract reproducible URL-only features shared by training and inference.
4. Compare Logistic Regression, Decision Tree, and Random Forest models.
5. Report held-out accuracy, precision, recall, F1-score, confusion matrix, and
   ROC-AUC without inventing results.
6. Provide a Streamlit demonstration that does not visit or scrape submitted
   links.

## 5. Literature Review

Mohammad, Thabtah, and McCluskey describe automated phishing website
classification and feature analysis in their 2012 conference paper. Their work
illustrates the role of engineered signals in phishing classification. The
PhiUSIIL dataset extends the public data available for this problem and
contains both URL and webpage-derived fields; this project intentionally uses
the URL text and excludes page-dependent features.

Scikit-learn provides consistent implementations of the three estimators,
cross-validation, calibration, and standard classification metrics used here.
A benchmark result should not be equated with operational detection: dataset
collection, time, domain overlap, and attacker adaptation can all affect
performance.

## 6. Existing System

The existing phishurloriginals application in the parent workspace contains a React
frontend, Spring Boot backend, and Python ML service. Its initial ML training
script generated a synthetic feature table; those synthetic measurements are
not used or represented as academic results in this capstone. The capstone is a
separate Python/Streamlit project so its real-data pipeline does not break or
replace the existing application.

## 7. Proposed System

The proposed system downloads the UCI source CSV, retains the URL and label,
cleans repeated and invalid records, extracts fixed URL-only features, trains
and evaluates three classifiers, saves the selected calibrated model, and
serves local predictions through Streamlit. The pipeline is deterministic
except for seeded group splitting and model fitting.

## 8. System Requirements

### Hardware

- A modern Windows, Linux, or macOS computer.
- Approximately 1 GB of available disk space is recommended for the Python
  environment, 56.9 MB source CSV, processed data, and model artifact.
- At least 4 GB RAM is recommended for the in-memory CSV and Random Forest
  training. Actual requirements vary with Python and package versions.

### Software

- Python 3.10 or later.
- Packages in `requirements.txt`: Pandas, NumPy, scikit-learn, Matplotlib,
  Seaborn, Streamlit, Joblib, pytest, and python-pptx.
- A web browser for the local Streamlit interface.
- Internet access is needed only to download the dataset or install packages;
  prediction itself does not contact the submitted site.

## 9. System Architecture

See `diagrams.md` for the architecture, data-flow, and UML diagrams. The
application is a local Streamlit process calling the local feature extractor
and persisted classifier. The only external data download is the UCI CSV.

## 10. Data Flow Diagram

The data-flow diagram in `diagrams.md` distinguishes offline source download
and training from online user prediction. The URL input is not written to a
database, transmitted to the destination, or used to trigger a network request.

## 11. UML Diagrams

`diagrams.md` contains a component/class view and an inference sequence diagram.
They describe the implemented modules and their local data flow.

## 12. Dataset Description

The selected source is the **PhiUSIIL Phishing URL (Website) Dataset**,
attributed by UCI to Arvind Prasad and Shalini Chandra. UCI reports 235,795
instances and 54 predictors. The actual downloaded CSV contains 56 columns:
54 predictor columns, the `FILENAME` metadata column, and `label`. The `URL`
predictor is the source string; the remaining predictors include URL- and
website-derived data.

UCI reports 134,850 legitimate and 100,945 phishing instances. In the loaded
source file, the class counts match label `1` and label `0`, respectively.
After removing 425 repeated URL strings (with no conflicting labels), the
working data contains 235,370 unique URLs: 134,850 legitimate and 100,520
phishing. The raw source had zero missing cells and no empty URL/unsupported
label rows. These counts are recorded by `src.data` in `reports/dataset_summary.json`.

The dataset page is the authority for access and licensing. See the project
README for the source link and citation. The raw dataset is not redistributed
by this report.

## 13. Methodology

1. Download the source CSV from UCI.
2. Keep only the URL string and target label; reject conflicting labels for a
   repeated URL.
3. Remove repeated URLs before splitting.
4. Apply the same deterministic URL extractor to all retained rows.
5. Convert the UCI label into estimator targets `0 = legitimate`, `1 = phishing`.
6. Use stratified group folds by exact hostname to form approximately
   60% training, 20% validation, and 20% test partitions. No hostname appears
   in more than one partition.
7. Select an estimator by validation F1-score (ROC-AUC breaks ties).
8. Refit each comparison estimator on train plus validation, then measure test
   metrics once.
9. Calibrate the selected estimator using three-fold sigmoid calibration on
   train plus validation only.
10. Save the selected model, feature schema, metrics, and figures.

Logistic Regression uses `StandardScaler` inside a scikit-learn Pipeline so the
scaler is fitted only on its training partition. Tree estimators do not require
scaling. The test data is excluded from fitting, calibration, and model
selection.

## 14. Feature Extraction

The 14 features and their definitions are documented in the project README.
They include URL/domain/path lengths, approximate subdomain count, IP and HTTPS
indicators, punctuation/digit counts, configured keyword occurrences,
shortener-host match, and query-component count. The exact same function,
`src.features.extract_features`, transforms training and inference URLs.

The URL is treated as text. No address is visited and no HTML, JavaScript,
DNS, WHOIS, or external reputation service is queried. Domain length and
subdomain count are lexical approximations; the latter does not use a public
suffix database.

## 15. Algorithm Descriptions

- **Logistic Regression:** a linear classifier that estimates class probability
  from a weighted combination of standardized features.
- **Decision Tree:** a series of feature-based splits; the implemented tree
  limits depth and minimum leaf size to constrain complexity.
- **Random Forest:** an ensemble of randomized decision trees whose predictions
  are combined; it uses 160 trees and balanced-subset class weights.

The chosen Random Forest is wrapped in sigmoid probability calibration. A
calibrated score remains an estimate for this training distribution and can
become miscalibrated as data changes.

## 16. Implementation

| File | Responsibility |
|---|---|
| `src/data.py` | Download, validate, deduplicate, and summarize the source |
| `src/features.py` | Shared URL validation and 14-feature extraction |
| `src/eda.py` | Dataset statistics and three EDA plots |
| `src/train.py` | Group split, model comparison, calibration, and model save |
| `src/evaluation.py` | Metrics and evaluation plots |
| `src/predict.py` | Schema-checked local model inference |
| `app.py` | Home, URL Detection, Model Performance, and About pages |
| `tests/` | Unit tests for data, features, validation, and prediction |

## 17. Results and Discussion

The held-out test partition contains 47,074 URLs. Positive class for model
metrics is phishing. Results below are measured by the training script:

| Model | Accuracy | Precision | Recall | F1-score | ROC-AUC |
|---|---:|---:|---:|---:|---:|
| Logistic Regression | 99.322% | 99.919% | 98.493% | 99.201% | 0.99646 |
| Decision Tree | 99.499% | 99.785% | 99.040% | 99.411% | 0.99631 |
| Random Forest | 99.518% | 99.825% | 99.045% | 99.433% | 0.99747 |
| Calibrated Random Forest (selected) | 99.514% | 99.795% | 99.065% | 99.428% | 0.99742 |

The selected calibrated model's Brier score is 0.00456 (lower is better).
Its confusion matrix, with rows as actual and columns as predicted in
`[Legitimate, Phishing]` order, is:

| Actual \ Predicted | Legitimate | Phishing |
|---|---:|---:|
| Legitimate | 26,929 | 41 |
| Phishing | 188 | 19,916 |

The selected model was chosen by validation F1 with ROC-AUC as a tie-breaker.
The calibrated Random Forest's confusion matrix, ROC curve, and probability
calibration curve are generated from the held-out test data. Full precision metrics are in
`reports/model_metrics.json`; comparison values are in
`reports/model_comparison.csv`.

![Dataset class distribution](./class_distribution.png)

![Model comparison](./model_comparison.png)

![Selected model ROC curve](./roc_curve.png)

![Selected model calibration curve](./calibration_curve.png)

Although these scores are high, they should be treated cautiously. Exact-host
grouping reduces direct host leakage, but it does not prevent related domains,
campaigns, collection artifacts, or time-correlated patterns from appearing on
both sides. The input feature set is small and lexical; the model cannot inspect
page behavior or verify a live site. A broader, time-based external test is
necessary before any real-world claims.
An additional out-of-source browser smoke check classified the placeholder URL
`https://example.com/` as phishing with a 99.9% model score. This false positive
was not part of the measured test set. It is direct evidence that the benchmark
metrics and internal calibration do not ensure reliable predictions on arbitrary
new URLs.

## 18. Testing

Run:

```powershell
python -m unittest discover -s tests -v
```

The automated tests cover dataset deduplication and conflicting labels, feature
definitions, URL normalization/rejection, inference feature order, and model
artifact schema. The results and manual Streamlit smoke check are in
`testing_report.md`.

## 19. Limitations

- Dataset labels and collection periods may not reflect current threat behavior.
- URL-only features can be imitated or changed by attackers.
- Host grouping uses exact hostnames, not registrable domains or campaign IDs.
- The hostname-label heuristic does not know public suffix boundaries.
- Probability calibration is internal to this dataset and is not guaranteed to
  remain valid over time.
- A known placeholder URL was falsely classified during an out-of-source
  smoke test, despite high held-out scores.
- No live page content, redirects, TLS certificate, DNS, WHOIS, or reputation is
  checked.
- This prototype is not a browser security control or a substitute for expert
  incident response.

## 20. Future Enhancements

Use a time-based and external-dataset test, adopt a documented Public Suffix
List for leakage grouping, evaluate probability calibration on an independent
set, and monitor drift. Additional page-level features should only be added
with a clearly isolated, safe collection pipeline and matching training data.
Model updates should include provenance, versioning, reproducible evaluation,
and security review.

## 21. Conclusion

The capstone now provides a reproducible URL-only training and evaluation path,
a calibrated model artifact, a local Streamlit demonstration, automated tests,
and academic deliverables. The experiment demonstrates that these features
separate records in the chosen UCI dataset under the reported split. It does
not prove that a new or untested website is safe or malicious.

## 22. References

1. Prasad, A. and Chandra, S. (2024). *PhiUSIIL Phishing URL (Website) Dataset*.
   UCI Machine Learning Repository.
   https://archive.ics.uci.edu/dataset/967/phiusiil+phishing+url+dataset
   (DOI listed by UCI: https://doi.org/10.1016/j.cose.2023.103545).
2. Mohammad, R., Thabtah, F., and McCluskey, L. (2012). “An assessment of
   features related to phishing websites using an automated technique.”
   International Conference for Internet Technology and Secured Transactions.
   UCI dataset record: https://archive.ics.uci.edu/dataset/327/phishing+websites
3. Pedregosa, F. et al. (2011). “Scikit-learn: Machine Learning in Python.”
   *Journal of Machine Learning Research*, 12, 2825–2830.
   https://jmlr.org/papers/v12/pedregosa11a.html
4. Scikit-learn documentation. Classification, model selection, calibration,
   and metrics. https://scikit-learn.org/stable/user_guide.html
5. Streamlit documentation. https://docs.streamlit.io/
