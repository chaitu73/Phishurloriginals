# System Diagrams

## Architecture

```mermaid
flowchart LR
    U[User] -->|URL text, local form| S[Streamlit UI]
    S --> V[URL validation]
    V --> F[Shared URL feature extractor]
    F --> M[Calibrated Joblib model]
    M --> S
    S -->|Class, score, signals| U
    D[UCI CSV] -->|Offline download| P[Data validation and deduplication]
    P --> E[EDA and URL feature extraction]
    E --> T[Train / validation / hostname-grouped test]
    T --> A[Compare three classifiers]
    A --> C[Sigmoid calibration on train + validation]
    C --> M
    T --> R[Metrics and plots]
    R --> S
```

## Data Flow Diagram

```mermaid
flowchart TD
    subgraph Offline["Offline preparation and training"]
      UCI[(UCI PhiUSIIL CSV)] --> Load[Load URL and label columns]
      Load --> Clean[Validate labels, reject conflicts, deduplicate URLs]
      Clean --> Features[Extract 14 URL-only features]
      Features --> Split[Stratified hostname-group split]
      Split --> Train[Train and select classifier]
      Train --> Calibrate[Calibrate selected model]
      Calibrate --> Artifact[(Local Joblib artifact)]
      Split --> Evaluate[Held-out metrics and figures]
      Evaluate --> Reports[(Local evaluation reports)]
    end
    subgraph Inference["Local inference"]
      Person[User] --> Input[URL text input]
      Input --> Validate[HTTP(S) validation; no network request]
      Validate --> Extract[Same 14-feature extractor]
      Extract --> Predictor[Load local model]
      Artifact --> Predictor
      Predictor --> Result[Class, calibrated estimate, URL signals]
      Result --> Person
    end
```

## UML component / class view

```mermaid
classDiagram
    class DataModule {
      +download_dataset(destination)
      +load_dataset(path)
      +prepare_dataset(...)
    }
    class FeatureModule {
      +extract_features(url)
      +extract_feature_frame(urls)
      +normalize_input_url(value)
    }
    class TrainingModule {
      +build_models()
      +train_and_evaluate(...)
    }
    class PredictorModule {
      +load_model_artifact(path)
      +predict_url(value, artifact)
    }
    class StreamlitApp {
      +Home
      +URLDetection
      +ModelPerformance
      +About
    }
    DataModule --> TrainingModule
    FeatureModule --> TrainingModule
    FeatureModule --> PredictorModule
    TrainingModule --> PredictorModule : persists artifact
    PredictorModule --> StreamlitApp
```

## Inference sequence

```mermaid
sequenceDiagram
    actor User
    participant UI as Streamlit UI
    participant Validator as URL validator
    participant Extractor as URL feature extractor
    participant Model as Local calibrated model
    User->>UI: Submit URL text
    UI->>Validator: Validate and normalize
    Note over Validator: Does not resolve or open the URL
    Validator-->>UI: Normalized HTTP(S) URL
    UI->>Extractor: Extract fixed feature schema
    Extractor-->>UI: 14 numeric URL features
    UI->>Model: Predict class probability
    Model-->>UI: Phishing probability and class
    UI-->>User: Result, feature signals, safety warning
```
