# syntax=docker/dockerfile:1
# REIFGO marketing site (Vite + React), served as static files by nginx.
#   docker build -t reifgo-landing .
#   docker run -p 8080:80 reifgo-landing

FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
# VITE_* values are baked into the browser code at build time, so they are build args.
ARG VITE_API_URL=""
ARG VITE_DEMO=""
ARG VITE_GA_ID=""
ENV VITE_API_URL=$VITE_API_URL \
    VITE_DEMO=$VITE_DEMO \
    VITE_GA_ID=$VITE_GA_ID
RUN npm run build

FROM nginx:1.29-alpine AS runtime
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY docker/security-headers.inc /etc/nginx/conf.d/security-headers.inc
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1
