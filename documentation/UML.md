# UML Diagrams

## Core Classes

```mermaid
classDiagram
    class User {
        +Long id
        +String name
        +String email
        +String passwordHash
        +String role
    }
    class Scan {
        +Long id
        +Long userId
        +String url
        +String classification
        +Integer riskScore
        +Double confidence
    }
    class URLFeature {
        +Long scanId
        +Integer urlLength
        +Boolean hasIp
        +Boolean hasHttps
    }
    class ScanFeedback {
        +Long scanId
        +Long userId
        +String reportedClassification
        +String status
    }
    class AuditLog {
        +String action
        +String details
        +String userEmail
    }

    User "1" --> "*" Scan
    Scan "1" --> "1" URLFeature
    Scan "1" --> "*" ScanFeedback
    User "1" --> "*" ScanFeedback
    User "1" --> "*" AuditLog
```

## Scan Sequence

```mermaid
sequenceDiagram
    participant F as React or Extension
    participant J as Spring Boot
    participant V as URL Validator
    participant P as FastAPI
    participant D as MySQL/H2

    F->>J: POST /api/scans {url}
    J->>V: Validate and normalize
    V-->>J: URI or rejection
    J->>P: Extracted URL features
    P-->>J: Prediction, confidence, model version
    J->>D: Persist scan and feature values
    J-->>F: Security report
```
