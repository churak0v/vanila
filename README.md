# Vanila

Static storefront plus a small Express admin/API backend.

## Local run

```bash
npm install
npm start
```

The site is available at `http://localhost:3001`, admin panel at `http://localhost:3001/admin.html`.

For local development, the fallback admin password is `vanila2026`.

## Production env

- `PORT` optional, defaults to `3001`
- `ADMIN_PASSWORD` required for production
- `NODE_ENV=production` recommended

Health check: `GET /api/health`
