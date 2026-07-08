FROM node:20-alpine AS frontend-builder
WORKDIR /build/frontend
COPY frontend/package*.json ./
RUN npm install --legacy-peer-deps
COPY frontend/ .
ARG VITE_API_URL=/api
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

FROM php:8.3-cli-alpine
RUN apk add --no-cache sqlite-libs sqlite-dev libzip-dev && docker-php-ext-install pdo_sqlite zip
RUN echo "upload_max_filesize = 10M" > /usr/local/etc/php/conf.d/uploads.ini \
  && echo "post_max_size = 12M" >> /usr/local/etc/php/conf.d/uploads.ini

WORKDIR /app

COPY backend/ ./backend/
COPY --from=frontend-builder /build/frontend/dist ./frontend/dist
COPY router.php ./router.php
COPY docker-entrypoint.sh /docker-entrypoint.sh
RUN chmod +x /docker-entrypoint.sh

EXPOSE 21000

ENTRYPOINT ["/docker-entrypoint.sh"]
