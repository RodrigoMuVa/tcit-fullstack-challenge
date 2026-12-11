FROM node:24.15.0-bookworm-slim@sha256:4e6b70dd6cbfc88c8157ba19aa3d9f9cce6ba4703576d55459e45efcbc9c5f5d AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/backend/package.json apps/backend/
COPY apps/frontend/package.json apps/frontend/
RUN npm ci --workspace=frontend --no-audit --no-fund
COPY apps/frontend/index.html apps/frontend/tsconfig*.json apps/frontend/vite.config.ts apps/frontend/
COPY apps/frontend/public/ apps/frontend/public/
COPY apps/frontend/src/ apps/frontend/src/
ENV VITE_API_URL=/api
RUN npm run build --workspace=frontend

FROM nginxinc/nginx-unprivileged:1.30.2-alpine@sha256:de3e40ec8b7debd7194fc798d4bbfb102c7f8b012b2c73032816b5f72393acdd
COPY apps/frontend/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/apps/frontend/dist/ /usr/share/nginx/html/
