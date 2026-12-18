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
3. Set the backend environment through the host. For PINCUP Cloud, set `BETA_EMAILS` to the comma-separated addresses invited to register and set `PINCUP_INVITE_CODE` to a randomly generated code. Share the code privately with invited users. For a Local deployment, `PINCUP_EDITION=local` lets the operator register with the setup code. Run these commands from the monorepo root.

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

## 4. PINCUP Local maintenance

Run these commands from the installation directory in PowerShell.

```powershell
New-Item -ItemType Directory -Force backups
docker compose --env-file .env.local exec -T db pg_dump -U pincup -Fc -f /tmp/pincup.dump pincup
docker compose --env-file .env.local cp db:/tmp/pincup.dump ./backups/pincup.dump
docker compose --env-file .env.local exec -T db rm /tmp/pincup.dump
```

Store the database dump and a separate secure copy of `.env.local` with your
backups. The signing secret also protects stored AI keys. To update, back up
first, extract the next release, keep the existing `.env.local` and run
`./start-local.ps1` again. Keep the existing Compose database volume.

Use `docker compose --env-file .env.local stop` to stop services and
`docker compose --env-file .env.local logs api web db` to diagnose startup.
If a port is occupied, stop the application using port 3000 or 4000 and retry.
For an internet-facing installation, set the web build's HTTPS API URL and
configure TLS and secure WebSockets on your reverse proxy.
