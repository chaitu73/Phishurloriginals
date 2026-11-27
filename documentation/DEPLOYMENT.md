# Deployment Guide

## Docker Compose

```powershell
docker compose up --build -d
```

Endpoints:

- Frontend: `http://localhost`
- Backend: `http://localhost:8081`
- ML service: `http://localhost:8000`
- MySQL: `localhost:3306`

Create `.env` before deployment and replace all example passwords and JWT secrets.

## Production Checklist

- Use Java 21 containers.
- Use MySQL instead of H2.
- Use a strong JWT secret of at least 256 bits.
- Restrict CORS origins to deployed frontend origins.
- Configure HTTPS and a reverse proxy.
- Store SMTP and Google OAuth secrets outside source control.
- Back up MySQL and retain model source/license metadata.
- Monitor ML service health and backend logs.
- Run migrations before starting a renamed or upgraded backend.
- Do not expose H2 or debug endpoints publicly.
- Keep the backend URL-only: no arbitrary outbound webpage fetches.
