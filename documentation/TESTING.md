# Testing and Security Verification

## Automated Tests

```bash
cd backend
mvn test

cd ../ml-service
.venv/Scripts/python -m pytest

cd ../frontend
npm run build
```

## Existing Backend Test Areas

- JWT and authentication
- Password reset
- URL validation
- Feature extraction
- Scan ownership and access
- Analytics
- Feedback
- Bulk scanning
- PDF report behavior
- Audit logging
- CORS-independent configuration

## Security Cases

Verify:

- `ftp://` is rejected
- malformed URLs are rejected
- cloud metadata addresses are rejected
- `localhost`, loopback, and private addresses are accepted for URL-only analysis
- submitted private/local URLs are never fetched by Spring
- HTTPS is not treated as proof of legitimacy
- unauthenticated protected endpoints return `401`
- regular users cannot access another user's scan
- passwords are stored only as BCrypt hashes
- password-reset tokens are stored only as hashes
- auth and scan endpoints are rate limited

## ML Tests

- `URL` and `Label` dataset requirements
- source-specific label mappings
- hostname-independent test fixtures
- legacy-model rejection
- raw URL prediction
- feature extraction endpoint
- private URL `UNKNOWN` behavior
- model metrics
