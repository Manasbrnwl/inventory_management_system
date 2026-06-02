# Stage 1: Build React Application
FROM node:20-slim AS build-stage

WORKDIR /app

COPY package*.json /app/

# Install dependencies (will include axios, lucide-react, react-router-dom once package.json is updated)
RUN npm ci --legacy-peer-deps

COPY . /app/

# Build argument for API URL, defaulting to local
ARG VITE_API_URL=http://localhost:8000
ENV VITE_API_URL=$VITE_API_URL

RUN npm run build

# Stage 2: Serve using Nginx
FROM nginx:alpine

COPY --from=build-stage /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
