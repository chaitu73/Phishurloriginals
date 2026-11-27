# Poster Content

## Phishing URL and Website Detection Using Machine Learning

**Team:** Kalla Sudeer Kumar (2300032106), Kallam Chaitanya (2300033066),
P Karthikeya (2300030529)  
**Supervisor:** Yellepeddi Krishna Assish, Assistant Professor

### Problem

People may not recognize suspicious links before clicking. URL structure can
provide measurable signals, but no single string pattern proves that a website
is safe or malicious.

### Objective

Train and compare three classifiers on public labeled data, using a consistent
URL-only feature pipeline, and demonstrate predictions through a local
Streamlit application without contacting submitted URLs.

### Dataset and method

- PhiUSIIL Phishing URL (Website) Dataset, UCI Machine Learning Repository
- 235,795 raw records; 235,370 unique URLs after removing 425 repeats
- 14 deterministic lexical features from the URL string
- Logistic Regression, Decision Tree, Random Forest
- Stratified group split by exact hostname: approximately 60/20/20
- Model selection on validation data; final metrics on 47,074 held-out URLs

### Measured held-out results

| Model | Accuracy | Precision | Recall | F1 |
|---|---:|---:|---:|---:|
| Logistic Regression | 99.32% | 99.92% | 98.49% | 99.20% |
| Decision Tree | 99.50% | 99.78% | 99.04% | 99.41% |
| Random Forest | 99.52% | 99.82% | 99.04% | 99.43% |

The selected Random Forest is sigmoid-calibrated. Its held-out ROC-AUC is
0.9974. These metrics describe this dataset and split, not guaranteed field
performance.

### Safety and limitations

The app does not open links, fetch pages, execute JavaScript, or submit
credentials. It uses no DNS or reputation data. Dataset artifacts, lexical
heuristics, evolving campaigns, and untested time periods limit generalization.
A Legitimate prediction is not a safety guarantee.
An out-of-source smoke check falsely flagged the placeholder `example.com`,
illustrating that benchmark scores do not ensure performance on new domains.

### Conclusion

The project demonstrates a reproducible, URL-only ML pipeline with measured
results and a local user interface. Future work should evaluate independent,
time-separated data and track model drift.

**Source:** Prasad, A. and Chandra, S. (2024), *PhiUSIIL Phishing URL (Website)
Dataset*, UCI Machine Learning Repository.
