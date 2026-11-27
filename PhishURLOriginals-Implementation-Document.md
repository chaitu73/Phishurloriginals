PhishURLOriginals
Complete Project Implementation Document
"Don't Trust the Link. Verify It."
Version 1.0.0
Full-Stack Phishing URL Detection Platform
Generated: 24 November 2026

## Document Purpose

This document describes the complete implementation of PhishURLOriginals, an enterprise-style full-stack platform for phishing URL analysis. It includes the system architecture, technology stack, implementation structure, database design, APIs, security controls, machine-learning workflow, installation, testing, deployment, and source inventory.

## Source Deliverables

- D:\PhishingURL\phishurloriginals-source.zip - complete source archive.
- D:\PhishingURL\PhishURLOriginals-Implementation-Document.docx - this implementation document.

## Table of Contents


## 1. Project Overview

PhishURLOriginals combines lexical URL analysis, hostname-separated machine-learning prediction, a Spring Boot security and persistence layer, and a React user interface. The system also provides bulk scanning, side-by-side URL comparison, PDF reports, feedback review, dashboard analytics, an admin console, password reset, Google sign-in, and a browser extension.

| Component | Implementation | Default endpoint |
| --- | --- | --- |
| React frontend | React 18, TypeScript, Vite, Tailwind CSS | http://localhost:5173 |
| Spring Boot backend | Java 21, Spring Boot 3.2.3, Spring Security, JPA | http://localhost:8081 |
| ML microservice | Python, FastAPI, scikit-learn | http://localhost:8000 |
| Database | MySQL 8 in production; H2 for local fallback | localhost:3306 |
| Browser extension | Manifest V3 Chrome extension | Active browser tab |


## 2. System Architecture

The implementation follows a layered request flow:
User / Browser / Extension
            |
            v
React Frontend or Chrome Extension
            |
            v
Spring Boot REST API + JWT security
            |
            +--> URL validation and SSRF boundary
            +--> URL feature extraction
            +--> FastAPI prediction service
            +--> Risk engine and persistence
            |
            v
MySQL or H2

### Request Data Flow

- The frontend or extension submits an HTTP(S) URL.
- Spring validates syntax and rejects unsafe schemes.
- Private, loopback, and local URLs receive URL-only handling.
- Cloud metadata and non-routable metadata addresses are rejected.
- Lexical features are extracted and optionally sent to FastAPI.
- The ML service returns a calibrated result or a service error.
- The risk engine combines prediction, URL indicators, and security observations.
- The resulting report and reproducible feature values are persisted.

## 3. Frontend Implementation

The frontend is a Vite-based React application. Routing and protected views are implemented in App.tsx and ProtectedRoute.tsx. Authentication state is retained through AuthContext.tsx and API calls use the Axios client.

| Area | Files | Responsibility |
| --- | --- | --- |
| Application shell | App.tsx, main.tsx | Routes and application bootstrap |
| Authentication | contexts/AuthContext.tsx | JWT state, login, registration, Google sign-in |
| API integration | lib/api.ts, services/api.ts | Backend REST calls |
| Reusable UI | components/ui/index.tsx | Shared interface components |
| Navigation | components/Navbar.tsx, components/LandingChrome.tsx | Application navigation |
| Protected pages | pages/*.tsx | Scan, history, dashboard, education, comparison, and settings |
| Administration | pages/admin/*.tsx | Users, scans, threats, feedback, logs, and model analytics |


### Major Frontend Pages

- Landing, login, registration, forgot password, and password reset.
- Scan submission and detailed scan results.
- Dashboard, history, profile, settings, and scan comparison.
- Bulk CSV triage and interactive security education.
- Admin dashboard, user management, scan history, threats, feedback, logs, and ML model metrics.

## 4. Backend Implementation

The Spring Boot backend exposes REST APIs, enforces JWT security, persists domain data with JPA, calls the ML microservice, generates PDF reports, sends mail, and runs the risk engine.

| Backend package | Contents |
| --- | --- |
| config | CORS, JWT filter and utilities, security, mail, rate limiting |
| controller | Authentication, scans, bulk scans, dashboard, reports, feedback, assistant, admin |
| dto | Request and response data-transfer classes |
| entity | JPA entities for users, scans, features, threats, reports, feedback, and logs |
| repository | Spring Data JPA repositories |
| service | Authentication, scanning, reporting, admin, feedback, analytics, and audit operations |
| scanner | URL validation, lexical feature extraction, domain and SSL analysis |
| threat | Explainable risk scoring engine |
| ml | REST client for the FastAPI prediction service |
| security | Spring Security user details and authorization support |
| exception | Domain exceptions and global error handling |


### Backend Entry Point

Package: com.phishurloriginals
Main class: PhishUrlOriginalsApplication
Server port: 8081
Database: H2 by default; MySQL through environment variables

### Scan Processing

- Validate the URL scheme and syntax.
- Reject credentials, malformed hosts, private metadata targets, and unsafe schemes.
- Extract URL-only lexical features.
- Use the ML service for phishing probability.
- Apply the risk engine to produce SAFE, SUSPICIOUS, PHISHING, or UNKNOWN.
- Persist the scan, feature record, and threat indicators where applicable.

## 5. Database Implementation

The MySQL schema is provided in database/schema.sql. The application also supports H2 and Hibernate DDL update for development.

| Table | Purpose |
| --- | --- |
| users | Accounts, password hashes, roles, and account state |
| password_reset_tokens | Hashed one-time password reset tokens |
| scans | Persisted URL analysis results |
| url_features | URL-only extracted feature values |
| threat_indicators | Detected indicators for each scan |
| scan_feedback | User-reported corrected classifications |
| threat_database | Administrative threat records |
| reports | PDF report metadata |
| audit_logs | Administrative and security audit events |
| contact_messages | Website contact submissions |
| security_notifications | User-facing security notifications |
| model_information | Stored model version and evaluation metrics |


### Schema Rules

- Email addresses are unique.
- Passwords and reset tokens are stored as hashes.
- Deleting a user retains or removes related records according to foreign-key rules.
- Risk scores are constrained to the 0–100 range.
- Classification values are restricted to SAFE, SUSPICIOUS, PHISHING, and UNKNOWN.

## 6. REST API


### Authentication APIs


| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | /api/auth/register | Register a user |
| POST | /api/auth/login | Authenticate and receive a JWT |
| POST | /api/auth/google | Google sign-in |


### Scan APIs


| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | /api/scans | Analyze and persist a URL |
| GET | /api/scans | Search and paginate scan history |
| GET | /api/scans/{id} | Retrieve an owned or authorized scan |
| DELETE | /api/scans/{id} | Delete an authorized scan |
| POST | /api/scans/compare | Compare two URLs |
| POST | /api/scans/{scanId}/feedback | Submit a corrected classification |


### ML Service APIs


| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | /health | Service and model status |
| GET | /model-info | Model version and metrics |
| GET | /metrics | Measured evaluation metrics |
| POST | /extract-features | Extract URL-only features |
| POST | /detect-evasion | Detect URL evasion indicators |
| POST | /predict | Phishing probability prediction |


### Authentication

Protected endpoints require an Authorization header in the form "Bearer <JWT>". Regular users cannot access another user's scan. Administrative endpoints require an administrator role.

## 7. Machine-Learning Implementation

The ML service uses URL-only lexical features and a verified Random Forest model. Training uses actual labeled URL data, with hostname-separated train, validation, and test partitions. Random Forest, Decision Tree, and XGBoost comparison metrics are generated on the same holdout set.

| Feature family | Examples |
| --- | --- |
| Length | Full URL, domain, path, query |
| Host structure | Subdomains, dots, hyphens |
| Character structure | Digits and special characters |
| Protocol | HTTPS presence |
| Address structure | IP-host usage |
| Lexical keywords | Login, verify, secure, bank, account, password |


## ML Artifact Rules

- A model must be trained before predictions are available.
- Legacy artifacts without labeled-data provenance are rejected.
- A probability calibrator is required for calibrated prediction.
- The API reports model-unavailable status with HTTP 503 where appropriate.
- Private or local URLs must not be inferred as safe.

### Training Command

python -m training.train --dataset ../phishing-url-detection/data/processed/phiusiil_url_labels.csv --source "PhiUSIIL Phishing URL Dataset, UCI 967" --legitimate-label 1 --phishing-label 0

### ML Launch

cd ml-service
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000

## 8. Security Implementation

- JWT authentication and role-based authorization.
- BCrypt password storage.
- Hashed, single-use, 15-minute password-reset tokens.
- CORS restriction through configurable allowed origins.
- Rate limiting for authentication and scan endpoints.
- Scheme validation for HTTP(S) only.
- SSRF protections against loopback, private, reserved, link-local, and cloud metadata addresses.
- Private and local URLs are analyzed only from URL features and are never fetched.
- Scan owner access checks for regular users.
- Admin authorization for administrative operations.

### Security Boundary

The backend is deliberately URL-only: it does not fetch arbitrary submitted webpages or perform remote content inspection. The design avoids outbound SSRF exposure while still supporting lexical, domain, TLS, and URL evasion indicators.

## 9. Browser Extension

The browser-extension directory implements a Manifest V3 Chrome extension with popup HTML, CSS, JavaScript, and manifest metadata. It sends the active-tab URL to an authorized backend API and displays the scan outcome.

## 10. Administration and Reporting

- User management and account state.
- Global scan-history administration.
- Threat database CRUD operations.
- Scan feedback review.
- Security and application audit logs.
- Measured model metrics and algorithm comparisons.
- OpenPDF-based downloadable security reports.

## 11. Installation and Local Execution


### Requirements

- Java 21
- Maven 3.9 or newer
- Python 3.11 or newer
- Node.js 20 or newer
- MySQL 8 or Docker
- Google Chrome for the extension

### Frontend

cd frontend
npm install
npm run dev

### Backend

cd backend
mvn spring-boot:run

### ML Service

cd ml-service
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000

### MySQL Initialization

mysql -u root -p < database\schema.sql

### Docker Deployment

docker compose up --build -d

## 12. Configuration

Copy .env.example to .env and configure only the required environment variables.

| Setting | Purpose |
| --- | --- |
| DATABASE_URL / DATABASE_DRIVER / DATABASE_USERNAME / DATABASE_PASSWORD | MySQL or H2 connection |
| JPA_DIALECT / HIBERNATE_DDL_AUTO | Hibernate database behavior |
| JWT_SECRET | Strong JWT signing secret |
| CORS_ORIGINS | Allowed frontend origins |
| ML_SERVICE_URL | FastAPI service URL |
| GOOGLE_CLIENT_ID | Google sign-in client configuration |
| OPENAI_API_KEY / OPENAI_MODEL | Project-scoped assistant configuration |
| MAIL_HOST / MAIL_PORT / MAIL_USERNAME / MAIL_PASSWORD | SMTP password-reset mail |
| FRONTEND_BASE_URL | Password-reset and application links |


### Production Secrets

Never commit real database passwords, SMTP credentials, Google client secrets, OpenAI keys, or JWT secrets. Replace all example values before deployment.

## 13. Testing

cd backend
mvn test

cd ../ml-service
.venv\Scripts\python -m pytest

cd ../frontend
npm run build

### Backend Test Areas

- JWT and authentication
- Password reset
- URL validation
- Feature extraction
- Scan ownership
- Analytics
- Feedback
- Bulk scanning
- PDF reports
- Audit logging

### ML Test Areas

- URL and Label dataset requirements
- Source-specific label mappings
- Hostname-independent fixtures
- Legacy-model rejection
- Raw URL prediction
- Feature extraction
- Private URL behavior
- Model metrics

## 14. Deployment Checklist

- Use Java 21 containers.
- Use MySQL instead of H2.
- Use a strong JWT secret of at least 256 bits.
- Restrict CORS origins to deployed frontend origins.
- Configure HTTPS and a reverse proxy.
- Store SMTP and Google OAuth secrets outside source control.
- Back up MySQL and preserve model provenance metadata.
- Monitor ML service health and backend logs.
- Run database migrations before an upgraded or renamed deployment.
- Do not expose H2 or debug endpoints publicly.

## 15. Source Repository Structure

PhishingURL/
|-- backend/                 Spring Boot application
|   |-- src/main/java/com/phishurloriginals/
|   |-- src/main/resources/
|   `-- src/test/java/
|-- frontend/                React and TypeScript application
|   `-- src/
|-- ml-service/              FastAPI prediction service
|   |-- app/
|   |-- training/
|   `-- tests/
|-- browser-extension/       Chrome extension
|-- database/                SQL schema and migration
|-- documentation/           Architecture and operational documents
|-- phishing-url-detection/  Training, analysis, and report application
|-- README.md
`-- phishurloriginals-source.zip

## 16. Source File Inventory

- .vscode/tasks.json
- backend/pom.xml
- backend/src/main/java/com/phishurloriginals/config/CorsConfig.java
- backend/src/main/java/com/phishurloriginals/config/JwtAuthenticationFilter.java
- backend/src/main/java/com/phishurloriginals/config/JwtUtils.java
- backend/src/main/java/com/phishurloriginals/config/MailConfiguration.java
- backend/src/main/java/com/phishurloriginals/config/RateLimitFilter.java
- backend/src/main/java/com/phishurloriginals/config/SecurityConfig.java
- backend/src/main/java/com/phishurloriginals/controller/AdminController.java
- backend/src/main/java/com/phishurloriginals/controller/AssistantController.java
- backend/src/main/java/com/phishurloriginals/controller/AuthController.java
- backend/src/main/java/com/phishurloriginals/controller/BulkScanController.java
- backend/src/main/java/com/phishurloriginals/controller/ContactController.java
- backend/src/main/java/com/phishurloriginals/controller/DashboardController.java
- backend/src/main/java/com/phishurloriginals/controller/FeedbackController.java
- backend/src/main/java/com/phishurloriginals/controller/HealthController.java
- backend/src/main/java/com/phishurloriginals/controller/ReportController.java
- backend/src/main/java/com/phishurloriginals/controller/ScanController.java
- backend/src/main/java/com/phishurloriginals/controller/ThreatDatabaseController.java
- backend/src/main/java/com/phishurloriginals/dto/AdminDtos.java
- backend/src/main/java/com/phishurloriginals/dto/AssistantDtos.java
- backend/src/main/java/com/phishurloriginals/dto/AuthDtos.java
- backend/src/main/java/com/phishurloriginals/dto/BulkScanDtos.java
- backend/src/main/java/com/phishurloriginals/dto/ContactRequest.java
- backend/src/main/java/com/phishurloriginals/dto/FeedbackDtos.java
- backend/src/main/java/com/phishurloriginals/dto/MlDtos.java
- backend/src/main/java/com/phishurloriginals/dto/ReportContactRequest.java
- backend/src/main/java/com/phishurloriginals/dto/ScanDtos.java
- backend/src/main/java/com/phishurloriginals/dto/ThreatDtos.java
- backend/src/main/java/com/phishurloriginals/entity/AuditLog.java
- backend/src/main/java/com/phishurloriginals/entity/PasswordResetToken.java
- backend/src/main/java/com/phishurloriginals/entity/Report.java
- backend/src/main/java/com/phishurloriginals/entity/Scan.java
- backend/src/main/java/com/phishurloriginals/entity/ScanFeedback.java
- backend/src/main/java/com/phishurloriginals/entity/ThreatDatabase.java
- backend/src/main/java/com/phishurloriginals/entity/ThreatIndicator.java
- backend/src/main/java/com/phishurloriginals/entity/URLFeature.java
- backend/src/main/java/com/phishurloriginals/entity/User.java
- backend/src/main/java/com/phishurloriginals/exception/GlobalExceptionHandler.java
- backend/src/main/java/com/phishurloriginals/exception/InvalidUrlException.java
- backend/src/main/java/com/phishurloriginals/exception/ResourceNotFoundException.java
- backend/src/main/java/com/phishurloriginals/exception/ScanException.java
- backend/src/main/java/com/phishurloriginals/exception/SsrfAttemptException.java
- backend/src/main/java/com/phishurloriginals/ml/MlPredictionService.java
- backend/src/main/java/com/phishurloriginals/PhishUrlOriginalsApplication.java
- backend/src/main/java/com/phishurloriginals/repository/AuditLogRepository.java
- backend/src/main/java/com/phishurloriginals/repository/PasswordResetTokenRepository.java
- backend/src/main/java/com/phishurloriginals/repository/ReportRepository.java
- backend/src/main/java/com/phishurloriginals/repository/ScanFeedbackRepository.java
- backend/src/main/java/com/phishurloriginals/repository/ScanRepository.java
- backend/src/main/java/com/phishurloriginals/repository/ThreatDatabaseRepository.java
- backend/src/main/java/com/phishurloriginals/repository/ThreatIndicatorRepository.java
- backend/src/main/java/com/phishurloriginals/repository/URLFeatureRepository.java
- backend/src/main/java/com/phishurloriginals/repository/UserRepository.java
- backend/src/main/java/com/phishurloriginals/scanner/DomainAnalyzer.java
- backend/src/main/java/com/phishurloriginals/scanner/SafeWebpageAnalyzer.java
- backend/src/main/java/com/phishurloriginals/scanner/SslCertificateInspector.java
- backend/src/main/java/com/phishurloriginals/scanner/UrlFeatureExtractor.java
- backend/src/main/java/com/phishurloriginals/scanner/UrlSecurityValidator.java
- backend/src/main/java/com/phishurloriginals/security/UserDetailsImpl.java
- backend/src/main/java/com/phishurloriginals/security/UserDetailsServiceImpl.java
- backend/src/main/java/com/phishurloriginals/service/AdminService.java
- backend/src/main/java/com/phishurloriginals/service/AssistantService.java
- backend/src/main/java/com/phishurloriginals/service/AuditLogService.java
- backend/src/main/java/com/phishurloriginals/service/AuthService.java
- backend/src/main/java/com/phishurloriginals/service/BulkScanService.java
- backend/src/main/java/com/phishurloriginals/service/ContactService.java
- backend/src/main/java/com/phishurloriginals/service/FeedbackService.java
- backend/src/main/java/com/phishurloriginals/service/PasswordResetService.java
- backend/src/main/java/com/phishurloriginals/service/ReportService.java
- backend/src/main/java/com/phishurloriginals/service/ScanAnalyticsService.java
- backend/src/main/java/com/phishurloriginals/service/ScanService.java
- backend/src/main/java/com/phishurloriginals/service/ThreatDatabaseService.java
- backend/src/main/java/com/phishurloriginals/threat/RiskEngineService.java
- backend/src/main/resources/application.properties
- backend/src/test/java/com/phishurloriginals/config/MailConfigurationTest.java
- backend/src/test/java/com/phishurloriginals/exception/GlobalExceptionHandlerTest.java
- backend/src/test/java/com/phishurloriginals/PasswordResetServiceTest.java
- backend/src/test/java/com/phishurloriginals/PhishUrlOriginalsApplicationTests.java
- backend/src/test/java/com/phishurloriginals/RiskEngineServiceTest.java
- backend/src/test/java/com/phishurloriginals/security/UserDetailsServiceImplTest.java
- backend/src/test/java/com/phishurloriginals/service/AssistantServiceTest.java
- backend/src/test/java/com/phishurloriginals/service/AuthServiceTest.java
- backend/src/test/java/com/phishurloriginals/service/BulkScanServiceTest.java
- backend/src/test/java/com/phishurloriginals/service/FeedbackServiceTest.java
- backend/src/test/java/com/phishurloriginals/service/ReportServiceTest.java
- backend/src/test/java/com/phishurloriginals/service/ScanAnalyticsServiceTest.java
- backend/src/test/java/com/phishurloriginals/service/ScanServiceAccessTest.java
- backend/src/test/java/com/phishurloriginals/UrlFeatureExtractorTest.java
- backend/src/test/java/com/phishurloriginals/UrlValidatorTest.java
- browser-extension/manifest.json
- browser-extension/popup.css
- browser-extension/popup.html
- browser-extension/popup.js
- browser-extension/README.md
- create_project_doc.py
- database/migrate_to_phishurloriginals.sql
- database/schema.sql
- documentation/API.md
- documentation/ARCHITECTURE.md
- documentation/DEPLOYMENT.md
- documentation/INSTALLATION.md
- documentation/MODEL_REPORT.md
- documentation/TESTING.md
- documentation/UML.md
- frontend/index.html
- frontend/package.json
- frontend/postcss.config.js
- frontend/src/App.tsx
- frontend/src/components/ContactSection.tsx
- frontend/src/components/CybersecurityAssistant.tsx
- frontend/src/components/Footer.tsx
- frontend/src/components/GoogleSignInButton.tsx
- frontend/src/components/LandingChrome.tsx
- frontend/src/components/Navbar.tsx
- frontend/src/components/ProtectedRoute.tsx
- frontend/src/components/ReportDownloadButton.tsx
- frontend/src/components/ui/index.tsx
- frontend/src/contexts/AuthContext.tsx
- frontend/src/index.css
- frontend/src/lib/api.ts
- frontend/src/lib/utils.ts
- frontend/src/main.tsx
- frontend/src/pages/admin/AdminDashboard.tsx
- frontend/src/pages/admin/AdminFeedback.tsx
- frontend/src/pages/admin/AdminLogs.tsx
- frontend/src/pages/admin/AdminModel.tsx
- frontend/src/pages/admin/AdminScans.tsx
- frontend/src/pages/admin/AdminThreats.tsx
- frontend/src/pages/admin/AdminUsers.tsx
- frontend/src/pages/BulkScanPage.tsx
- frontend/src/pages/ComparePage.tsx
- frontend/src/pages/ContactPage.tsx
- frontend/src/pages/DashboardPage.tsx
- frontend/src/pages/EducationPage.tsx
- frontend/src/pages/FeaturePages.tsx
- frontend/src/pages/ForgotPasswordPage.tsx
- frontend/src/pages/HistoryPage.tsx
- frontend/src/pages/LandingPage.tsx
- frontend/src/pages/LoginPage.tsx
- frontend/src/pages/NotFound.tsx
- frontend/src/pages/ProfilePage.tsx
- frontend/src/pages/RegisterPage.tsx
- frontend/src/pages/ResetPasswordPage.tsx
- frontend/src/pages/ResultPage.tsx
- frontend/src/pages/ScanPage.tsx
- frontend/src/pages/SettingsPage.tsx
- frontend/src/services/api.ts
- frontend/src/types/index.ts
- frontend/src/vite-env.d.ts
- frontend/tailwind.config.js
- frontend/tsconfig.json
- frontend/vite.config.ts
- maven/apache-maven-3.9.6/conf/logging/simplelogger.properties
- maven/apache-maven-3.9.6/conf/settings.xml
- maven/apache-maven-3.9.6/conf/toolchains.xml
- ml-service/app/main.py
- ml-service/app/predictor.py
- ml-service/app/preprocessing.py
- ml-service/app/schemas.py
- ml-service/models/model_metrics.json
- ml-service/tests/test_ml_service.py
- ml-service/training/train.py
- phishing-url-detection/.vscode/settings.json
- phishing-url-detection/.vscode/tasks.json
- phishing-url-detection/app.py
- phishing-url-detection/README.md
- phishing-url-detection/reports/dataset_summary.json
- phishing-url-detection/reports/diagrams.md
- phishing-url-detection/reports/eda_summary.json
- phishing-url-detection/reports/model_metrics.json
- phishing-url-detection/reports/phase_guide.md
- phishing-url-detection/reports/poster_content.md
- phishing-url-detection/reports/progress_diary.md
- phishing-url-detection/reports/project_report.md
- phishing-url-detection/reports/testing_report.md
- phishing-url-detection/reports/viva_questions.md
- phishing-url-detection/src/__init__.py
- phishing-url-detection/src/create_presentation.py
- phishing-url-detection/src/data.py
- phishing-url-detection/src/eda.py
- phishing-url-detection/src/evaluation.py
- phishing-url-detection/src/features.py
- phishing-url-detection/src/predict.py
- phishing-url-detection/src/train.py
- phishing-url-detection/tests/__init__.py
- phishing-url-detection/tests/test_data.py
- phishing-url-detection/tests/test_features.py
- phishing-url-detection/tests/test_predict.py
- README.md

## 17. Implementation Notes

The project separates concerns across presentation, application services, persistence, ML inference, and training. This structure allows the frontend and ML service to evolve without weakening backend authorization and ownership boundaries.
- The backend remains the security authority for access and persistence.
- The ML service is a model-inference component, not a public trust authority.
- Measured model metrics are used instead of fabricated dashboard values.
- Bulk CSV triage is URL-only and does not save submitted results to history.
- The browser extension uses the backend, rather than direct unrestricted browser access.

## 18. Reference Documents

- README.md - project overview and quick start.
- documentation/ARCHITECTURE.md - architecture and data flow.
- documentation/API.md - backend and ML API summary.
- documentation/INSTALLATION.md - local installation.
- documentation/DEPLOYMENT.md - Docker and production checklist.
- documentation/TESTING.md - automated test and security verification.
- documentation/MODEL_REPORT.md - model evaluation report.
- documentation/UML.md - UML and sequence diagrams.
- database/schema.sql - complete MySQL schema.