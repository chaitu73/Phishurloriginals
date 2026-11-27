# Weekly Project Progress Diary

This diary records work evidenced in the current project workspace. It does not
invent earlier meeting dates or supervisor feedback.

| Date | Phase / work completed | Evidence | Issues / next action |
|---|---|---|---|
| 2026-11-05 | Selected the UCI PhiUSIIL dataset; created the standalone project scaffold and dependency environment. | `README.md`, `requirements.txt` | Keep the capstone separate from the existing full-stack app. |
| 2026-11-05 | Downloaded and inspected the UCI CSV; validated labels, missingness, and duplicate URL labels; created the cleaning/report pipeline. | `data/raw/`, `src/data.py`, `reports/dataset_summary.json` | Review the dataset license before redistribution. |
| 2026-11-05 | Implemented and tested URL-only feature extraction; produced class, URL-length, and correlation plots. | `src/features.py`, `src/eda.py`, `reports/*.png` | Validate on time-separated data in future work. |
| 2026-11-05 | Trained and compared three classifiers with hostname-grouped train/validation/test splits; calibrated and persisted the selected model. | `src/train.py`, `models/phishing_url_model.joblib`, `reports/model_metrics.json` | Test with an independent, newer dataset before deployment claims. |
| 2026-11-05 | Implemented Streamlit pages and prepared report, diagrams, poster, slides, and viva notes. | `app.py`, `reports/` | Capture final demonstration screenshots during the project presentation. |

## Weekly update template

For future project weeks, append a dated entry with: work performed, actual
evidence (file, test, or meeting note), blockers, supervisor feedback if
received, and the next week's planned tasks. Do not backdate unrecorded work.
