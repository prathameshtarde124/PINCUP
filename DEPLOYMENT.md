# PINCUP Deployment Guide (`DEPLOYMENT.md`)

## 1. Local Zero-Config Development (SQLite)
```powershell
pnpm install
Copy-Item .env.example backend\.env
pnpm --filter "@pincup/backend" exec prisma db push
pnpm --filter "@pincup/backend" seed
pnpm build
pnpm dev
```

## 2. Self-Hosted Production (Docker Compose + PostgreSQL 16)
1. Start PostgreSQL 16 (`infrastructure/docker-compose.yml`):
   ```bash
   POSTGRES_PASSWORD=<strong-password> docker compose -f infrastructure/docker-compose.yml up -d
   ```
2. Configure `backend/.env` with `NODE_ENV=production`, `DATABASE_URL=postgresql://pincup:<password>@localhost:5432/pincup`, a 32+ char `JWT_SECRET`, and `CORS_ORIGINS=https://support.yourdomain.com`.
3. Set the backend environment through the host. Set `BETA_EMAILS` to the comma-separated addresses invited to register. Run these commands from the monorepo root.

   ```bash
   pnpm install --frozen-lockfile
   pnpm --filter @pincup/backend exec prisma generate --schema postgres/schema.prisma
   pnpm --filter @pincup/backend exec prisma migrate deploy --schema postgres/schema.prisma
   pnpm --filter @pincup/types build
   pnpm --filter @pincup/widget build
   pnpm --filter @pincup/backend build
   pnpm --filter @pincup/backend start
   ```

4. Set the Vercel root directory to `apps/web` and enable access to source outside that directory so the workspace packages can build. Set `NEXT_PUBLIC_API_URL` to the HTTPS backend URL before enabling workspaces. WebSockets default to the same host over WSS. If they use a separate host, set `NEXT_PUBLIC_WS_URL` to its WSS URL. Redeploy after changing these build-time settings. While the backend is being provisioned, Vercel can serve the public site with workspace access and the live demo disabled.

## 3. Backup & Restore Verification
- Export full workspace state anytime via `GET /api/v1/move/export?format=json` (`pincup.portability.v1`).
- Verify restore into a fresh instance via `POST /api/v1/move/preview` followed by `POST /api/v1/move/import`.
