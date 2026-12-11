FROM node:24.15.0-bookworm-slim@sha256:4e6b70dd6cbfc88c8157ba19aa3d9f9cce6ba4703576d55459e45efcbc9c5f5d AS manifests
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/backend/package.json apps/backend/

FROM manifests AS backend-dependencies
RUN apt-get update \
    && apt-get install -y --no-install-recommends openssl \
    && rm -rf /var/lib/apt/lists/*
RUN npm ci --no-audit --no-fund

FROM backend-dependencies AS migration-files
COPY apps/backend/prisma.config.ts apps/backend/
COPY apps/backend/prisma/ apps/backend/prisma/

FROM migration-files AS build
COPY apps/backend/nest-cli.json apps/backend/tsconfig*.json apps/backend/
COPY apps/backend/src/ apps/backend/src/
RUN npm run db:generate && npm run build --workspace=backend

FROM migration-files AS migrate
USER node
CMD ["npm", "run", "db:deploy"]

FROM manifests AS runtime-dependencies
RUN npm ci --omit=dev --no-audit --no-fund

FROM node:24.15.0-bookworm-slim@sha256:4e6b70dd6cbfc88c8157ba19aa3d9f9cce6ba4703576d55459e45efcbc9c5f5d AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=runtime-dependencies /app/ ./
COPY --from=build /app/apps/backend/dist/ apps/backend/dist/
USER node
EXPOSE 3000
CMD ["node", "apps/backend/dist/main.js"]
