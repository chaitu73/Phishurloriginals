# Viva Questions and Answers

1. **What is phishing?**  
   A deceptive attempt to get people to trust a message or website and disclose
   information or take an unsafe action.

2. **What is the project objective?**  
   Estimate whether a URL is likely phishing or legitimate using URL-string
   features and demonstrate the result locally.

3. **Which dataset did you use?**  
   PhiUSIIL Phishing URL (Website) Dataset from the UCI Machine Learning
   Repository.

4. **How many rows were used?**  
   UCI supplied 235,795 records. After removing 425 repeated URL strings, the
   working data has 235,370 unique URLs.

5. **How are labels encoded?**  
   In the source CSV, label 0 corresponds to phishing and label 1 to legitimate;
   this matches UCI's published class counts. The training code maps phishing
   to estimator class 1.

6. **Why remove duplicate URLs before splitting?**  
   Otherwise the same URL could appear in training and testing and make
   performance look better than it is.

7. **What is data leakage?**  
   Information from validation or test data improperly influencing training or
   model selection. This project also groups by exact hostname so a hostname
   cannot occur in more than one partition.

8. **Which features does the app use?**  
   Fourteen URL-only features, such as lengths, IP/HTTPS indicators, punctuation,
   digits, keywords, shortener match, and query count.

9. **Why exclude the dataset's webpage-derived features?**  
   The app has only a URL string and does not safely fetch or execute the remote
   page. Training on page-only attributes would create a feature mismatch.

10. **How do training and inference features stay consistent?**  
    Both call `extract_features` in `src/features.py`; the saved model artifact
    also stores and validates the feature order.

11. **Which classifiers were compared?**  
    Logistic Regression, Decision Tree, and Random Forest.

12. **Why use scaling for Logistic Regression?**  
    It is sensitive to different numeric feature scales. Scaling is inside its
    pipeline so it is fitted only on training partitions.

13. **How was the best model selected?**  
    By validation F1-score, with ROC-AUC as a tie-breaker. The test set was not
    used for that choice.

14. **What does precision mean here?**  
    Among URLs predicted phishing, the fraction labeled phishing in the test
    data.

15. **What does recall mean?**  
    Among phishing URLs in the test data, the fraction detected as phishing.

16. **What does ROC-AUC measure?**  
    How well scores rank positive phishing examples above legitimate examples
    across possible thresholds.

17. **Why calibrate the selected model?**  
    Calibration adjusts predicted probabilities to better match observed
    frequencies on internal training folds. It does not guarantee calibration
    on new datasets or future URLs.

18. **What were the selected model's measured results?**  
    On 47,074 held-out hostname-grouped URLs, calibrated Random Forest accuracy
    was 99.51%, precision 99.79%, recall 99.06%, F1 99.43%, and ROC-AUC 0.9974.

19. **Can these results guarantee a website is safe?**  
    No. They are dataset-specific predictions from URL text, not a live safety
    check or guarantee.

20. **Does the app visit a submitted URL?**  
    No. It validates and parses the string locally only.

21. **What is a limitation of subdomain counting?**  
    It subtracts two hostname labels and does not know public suffix boundaries
    such as multi-label country-code suffixes.

22. **What is a limitation of exact-host grouping?**  
    It does not keep sibling subdomains or related phishing campaigns together.
    A public-suffix-aware or campaign-level split would be stronger.

23. **What could cause real-world performance to be lower?**  
    New attack patterns, changes in URL conventions, dataset collection bias,
    drift, and missing page-level context.

24. **What would you do next?**  
    Evaluate on a time-separated external dataset, monitor calibration and drift,
    and only add page features through a safe, separately validated pipeline.

25. **What is the main academic contribution?**  
    A reproducible end-to-end URL-only pipeline, with verified dataset
    preprocessing, leakage-aware evaluation, a local demonstration, and clear
    limitations.
