# ============================================
# Dockerfile Frontend - React + Vite
# ============================================
FROM node:20-alpine AS builder

WORKDIR /app

# Arguments de build
ARG VITE_API_URL=http://localhost:3001/api
ENV VITE_API_URL=${VITE_API_URL}

# Installation des dépendances
COPY package*.json ./
RUN npm ci && npm cache clean --force

# Copie du code source
COPY . .

# Build de l'application
RUN npm run build

# ============================================
# Image de production avec Nginx
# ============================================
FROM nginx:alpine AS production

# Copie de la configuration nginx personnalisée
COPY --from=builder /app/nginx.conf /etc/nginx/conf.d/default.conf

# Copie des fichiers buildés
COPY --from=builder /app/dist /usr/share/nginx/html

# Exposition du port
EXPOSE 80

# Health check
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost/health || exit 1

# Démarrage de nginx
CMD ["nginx", "-g", "daemon off;"]

# ============================================
# Image de développement
# ============================================
FROM node:20-alpine AS development

WORKDIR /app

# Installation des outils de développement
RUN apk add --no-cache git

COPY package*.json ./
RUN npm install

COPY . .

# Exposition du port Vite
EXPOSE 5173

# Démarrage en mode développement
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
