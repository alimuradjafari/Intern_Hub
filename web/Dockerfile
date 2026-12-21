FROM node:24-bookworm-slim AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

ARG VITE_AUTH_URL=/api/auth
ARG VITE_STUDENT_URL=/api/student
ARG VITE_ORGANISATION_URL=/api/organisation
ARG VITE_MANAGEMENT_URL=/api/management
ENV VITE_AUTH_URL=$VITE_AUTH_URL \
    VITE_STUDENT_URL=$VITE_STUDENT_URL \
    VITE_ORGANISATION_URL=$VITE_ORGANISATION_URL \
    VITE_MANAGEMENT_URL=$VITE_MANAGEMENT_URL

RUN npm run build

FROM nginxinc/nginx-unprivileged:1.29-alpine

ENV PORT=8080 \
    AUTH_UPSTREAM=http://auth:5001 \
    STUDENT_UPSTREAM=http://student:5002 \
    ORGANISATION_UPSTREAM=http://organisation:5003 \
    MANAGEMENT_UPSTREAM=http://management:5004 \
    NGINX_ENVSUBST_FILTER="^(PORT|AUTH_UPSTREAM|STUDENT_UPSTREAM|ORGANISATION_UPSTREAM|MANAGEMENT_UPSTREAM)$"

COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD ["sh", "-c", "wget -q --spider http://127.0.0.1:${PORT}/health"]
