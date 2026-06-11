# ==========================================
# STAGE 1: MÔI TRƯỜNG BUILD (Node.js)
# ==========================================
FROM node:20-alpine AS build
WORKDIR /app

# Copy các file quản lý thư viện vào trước để tận dụng Docker Cache
COPY package.json package-lock.json* ./
RUN npm install

# Copy toàn bộ source code vào và tiến hành Build ra thư mục /dist
COPY . .
RUN npm run build

# ==========================================
# STAGE 2: MÔI TRƯỜNG CHẠY (Nginx Web Server)
# ==========================================
FROM nginx:alpine

# Copy toàn bộ file đã build từ STAGE 1 sang Nginx
COPY --from=build /app/dist /usr/share/nginx/html

# Ghi đè cấu hình Nginx để fix lỗi React Router (F5 bị lỗi 404)
RUN echo "server { \
    listen 80; \
    location / { \
        root /usr/share/nginx/html; \
        index index.html index.htm; \
        try_files \$uri \$uri/ /index.html; \
    } \
}" > /etc/nginx/conf.d/default.conf

# Mở cổng 80 cho Nginx
EXPOSE 80

# Chạy Nginx
CMD ["nginx", "-g", "daemon off;"]