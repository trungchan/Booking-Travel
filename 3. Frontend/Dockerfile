# ---------- Build ----------
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
# Trên AWS (CloudFront + ALB chung domain) dùng đường dẫn tương đối /api/v1/
ARG VITE_API_URL=/api/v1/
ENV VITE_API_URL=$VITE_API_URL VITE_USE_MOCK=false
RUN npm run build

# ---------- Run ----------
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
