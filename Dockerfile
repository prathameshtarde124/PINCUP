FROM node:22-bookworm-slim
ENV COREPACK_HOME=/opt/corepack
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates openssl \
    && rm -rf /var/lib/apt/lists/* && corepack enable
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps ./apps
COPY backend ./backend
COPY packages ./packages
RUN --mount=type=cache,target=/pnpm/store pnpm install --frozen-lockfile --store-dir /pnpm/store --child-concurrency 2 \
    && pnpm --filter @pincup/backend exec prisma generate --schema postgres/schema.prisma \
    && pnpm build \
    && chown -R node:node apps/web/.next /opt/corepack
ENV NODE_ENV=production
USER node
