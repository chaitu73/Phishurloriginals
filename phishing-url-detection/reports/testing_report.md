# Testing Report

## Environment and commands

- Python: 3.14 virtual environment (`.venv`)
- Dataset: downloaded UCI PhiUSIIL CSV, cleaned to 235,370 unique URL rows
- Training: `python -m src.train`
- Tests: `python -m unittest discover -s tests -v`
- EDA: `python -m src.eda`

## Automated coverage

| Area | Verification |
|---|---|
| Data | URL-only schema, duplicate removal, conflicting-label rejection |
| Features | Fixed feature order, HTTPS, keyword, query, IP, and shortener signals |
| Validation | Scheme normalization and malformed/credential URL rejection |
| Inference | Feature schema/order and probability in `[0, 1]` |
| Model loading | Invalid model artifact schema is rejected |

Latest automated run: **8 tests passed**.

## Training/evaluation verification

All three classifiers trained on actual UCI records. The selected Random Forest
was calibrated with sigmoid calibration using three folds of training-plus-
validation data. A stratified exact-hostname grouped split prevented the same
hostname from crossing train, validation, and test. The test contained 47,074
rows. Full metrics and the confusion matrix are saved in
`model_metrics.json`; plots are generated from held-out predictions.
The selected calibrated model's held-out Brier score was 0.00456; a calibration
curve is available in `calibration_curve.png`.

## Security checks

- Feature extraction and prediction use only local parsing and calculations.
- No user URL is requested, opened, scraped, or resolved.
- Scheme, hostname, control characters, embedded credentials, and URL length
  are checked before prediction.
- No webpage JavaScript is executed and no credentials are requested.
- The UI labels model output as an estimate and warns that Legitimate is not a
  safety guarantee.

## UI smoke test

The app started at `http://127.0.0.1:8501`; its health endpoint returned HTTP
200. Home, URL Detection, Model Performance, and About rendered in the browser.
The malformed input `http://` produced the expected validation error without
navigation. Submitting `https://example.com/` produced a Phishing result with a
99.9% score. This is a known out-of-source false positive and is recorded as a
limitation, not counted as a held-out test result. The app health check and
screenshots are in `screenshots/`. The application does not verify destination
reputation.
