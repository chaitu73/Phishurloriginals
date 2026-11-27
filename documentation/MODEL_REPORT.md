# Machine Learning Model Report

## Dataset

- Source: PhiUSIIL Phishing URL (Website) Dataset, UCI 967
- Size recorded by the trained artifact: 235370 unique URL/label records
- URL label mapping:
  - `1` = Legitimate
  - `0` = Phishing
- Dataset license and redistribution terms must be reviewed before redistribution.
- Training data is extracted from URL text only.

## Feature Set

The deployed model uses:

- URL length
- Domain length
- Path length
- Subdomain count
- Special-character count
- IP-address indicator
- HTTPS indicator
- Dot count
- Hyphen count
- Digit count
- Suspicious-keyword count

Additional URL-extraction signals exposed by the service include query parameter count, long paths, encoding, punycode/unicode, known shortening services, unusual ports, and suspicious TLD patterns.

## Validation

- Independent test and validation split
- Stratified hostname-grouped 60/20/20 strategy
- Validation data used for probability calibration
- Random Forest, Decision Tree, Logistic Regression, and XGBoost training support is included in the training script; the saved deployed artifact is Random Forest

## Measured Holdout Results

The values below are from `ml-service/models/model_metrics.json`.

| Metric | Value |
|---|---:|
| Accuracy | 99.52% |
| Precision | 99.82% |
| Recall | 99.06% |
| F1-score | 99.44% |
| ROC-AUC | 99.74% |

Confusion matrix:

|  | Predicted Legitimate | Predicted Phishing |
|---|---:|---:|
| Actual Legitimate | 26934 | 36 |
| Actual Phishing | 189 | 19915 |

Algorithm comparison on the independent holdout:

| Algorithm | Accuracy | Precision | Recall | F1-score | ROC-AUC |
|---|---:|---:|---:|---:|---:|
| Random Forest | 99.52% | 99.82% | 99.06% | 99.44% | 99.74% |
| Decision Tree | 99.51% | 99.81% | 99.03% | 99.42% | 99.66% |
| Logistic Regression | 99.33% | 99.91% | 98.52% | 99.21% | 99.62% |
| Support Vector Machine | 99.31% | 99.94% | 98.45% | 99.19% | 99.62% |
| XGBoost | 99.52% | 99.84% | 99.03% | 99.43% | 99.77% |

Additional confusion-matrix metrics:

- True negatives: 26934
- False positives: 36
- False negatives: 189
- True positives: 19915
- Specificity: 99.87%
- Balanced accuracy: 99.46%
- False-positive rate: 0.13%
- False-negative rate: 0.94%
- Negative predictive value: 99.30%
- Error rate: 0.48%
- Matthews correlation coefficient: 0.9902

These metrics describe URL-lexical classification only. They do not prove website ownership or actual malicious behavior. Private and localhost URLs are returned as `UNKNOWN` rather than safe.
