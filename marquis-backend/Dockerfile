# ============================================
# Dockerfile Backend - NestJS API
# ============================================
FROM node:20-alpine AS builder

WORKDIR /app

# Installation des dépendances
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

# Copie du code source
COPY . .

# Build de l'application
RUN npm run build

# ============================================
# Image de production
# ============================================
FROM node:20-alpine AS production

# Installation de tini pour une meilleure gestion des signaux
RUN apk add --no-cache tini

WORKDIR /app

# Création d'un utilisateur non-root pour la sécurité
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nestjs -u 1001

# Copie des fichiers depuis le builder
COPY --from=builder --chown=nestjs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nestjs:nodejs /app/dist ./dist
COPY --from=builder --chown=nestjs:nodejs /app/package.json ./

# Passage à l'utilisateur non-root
USER nestjs

# Exposition du port
EXPOSE 3001

# Health check
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:3001/health || exit 1

# Démarrage avec tini
ENTRYPOINT ["/sbin/tini", "--"]
CMD ["node", "dist/main.js"]

# ============================================
# Image de développement (optionnel)
# ============================================
FROM node:20-alpine AS development

WORKDIR /app

# Installation de tous les outils de développement
RUN apk add --no-cache git

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 3001

CMD ["npm", "run", "start:dev"]
