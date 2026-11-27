# PhishURLOriginals API

All `/api` endpoints below are served by the Spring Boot backend on port `8081`. The browser extension is not given unrestricted browsing access.

## Authentication

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Login and receive a JWT |
| POST | `/api/auth/google` | Google sign-in |

Send `Authorization: Bearer <JWT>` to protected endpoints.

## Scans

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/scans` | Analyze and persist a URL |
| GET | `/api/scans` | Search, filter, and paginate scan history |
| GET | `/api/scans/{id}` | Retrieve a scan report |
| DELETE | `/api/scans/{id}` | Delete an owned scan |
| POST | `/api/scans/compare` | Compare two URLs |

## Feedback

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/scans/{scanId}/feedback` | Submit a corrected classification |

## Python ML Service

The FastAPI service is on port `8000`.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Service and model status |
| GET | `/model-info` | Model identifier and metrics |
| GET | `/metrics` | Training and evaluation metrics |
| POST | `/extract-features` | Extract URL-only features and indicators |
| POST | `/detect-evasion` | Detect private/local, encoding, punycode, port, and shortening indicators |
| POST | `/predict` | Predict from a raw `{"url":"..."}` or compatible extracted feature fields |

The ML service does not claim that a private URL is trustworthy. A private/local address is reported explicitly and must not be inferred as safe.
