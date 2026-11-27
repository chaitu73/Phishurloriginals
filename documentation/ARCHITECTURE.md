# System Architecture

```mermaid
flowchart TD
    U[User] --> FE[React 18 Frontend]
    FE -->|JWT REST| API[Spring Boot 3 Backend]
    EXT[Chrome Extension] -->|Active-tab URL + JWT| API
    API --> SEC[URL validation and SSRF protections]
    SEC --> FEAT[Lexical feature extraction]
    FEAT --> ML[FastAPI prediction service]
    ML --> MODEL[Verified Random Forest model]
    API --> DB[(MySQL 8 or H2)]
    API --> REPORT[Risk engine and PDF reports]
    REPORT --> FE
```

## Data Flow

1. The user submits or the extension provides an HTTP(S) URL.
2. Spring validates syntax and schemes.
3. Private/local addresses are marked as local and are never fetched.
4. Cloud metadata and non-routable metadata addresses are rejected.
5. URL-only features are extracted.
6. FastAPI returns a verified model result or a service error.
7. The risk engine combines prediction and URL indicators.
8. The result and reproducible feature values are persisted.

The backend does not fetch arbitrary submitted webpages or verify remote certificates. This is an intentional SSRF boundary.
