FROM node:24-bookworm-slim AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

ARG VITE_AUTH_URL=http://localhost:5001/api/auth
ARG VITE_STUDENT_URL=http://localhost:5002/api/student
ARG VITE_ORGANISATION_URL=http://localhost:5003/api/organisation
ENV VITE_AUTH_URL=$VITE_AUTH_URL \
    VITE_STUDENT_URL=$VITE_STUDENT_URL \
    VITE_ORGANISATION_URL=$VITE_ORGANISATION_URL

RUN npm run build

FROM nginxinc/nginx-unprivileged:1.29-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD ["wget", "-q", "--spider", "http://127.0.0.1:8080/health"]
