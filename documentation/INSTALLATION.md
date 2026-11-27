# Installation Guide

## Requirements

- Java 21
- Maven 3.9+
- Python 3.11+
- Node.js 20+
- MySQL 8 or Docker
- Google Chrome for the extension

## Frontend

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## Python ML Service

```powershell
cd ml-service
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```

The verified model artifacts must exist in `ml-service/models`. Train only from an actual URL/Label CSV:

```powershell
python -m training.train --dataset ../phishing-url-detection/data/processed/phiusiil_url_labels.csv --source "PhiUSIIL Phishing URL Dataset, UCI 967" --legitimate-label 1 --phishing-label 0
```

## Spring Boot

```powershell
cd backend
mvn spring-boot:run
```

Copy `.env.example` to `.env` and configure the database, JWT, CORS, ML URL, optional SMTP, and optional Google sign-in values.

## MySQL

Create the database and application user, then execute:

```powershell
mysql -u root -p < database\schema.sql
```

For an existing `phishguard_db`, back it up and review/run `database/migrate_to_phishurloriginals.sql`.
