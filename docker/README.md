# 🐳 Configuration Docker - Marquis Gestion

## 📋 Vue d'ensemble

Cette configuration Docker permet de déployer l'application complète **Marquis Gestion** avec tous ses services :

- **PostgreSQL 15** : Base de données principale
- **Redis 7** : Cache et sessions (optionnel)
- **Backend NestJS** : API REST (port 3001)
- **Frontend React** : Interface utilisateur (port 5173)
- **Nginx** : Reverse proxy (production uniquement)

---

## 🚀 Démarrage Rapide

### 1. Prérequis

```bash
# Vérifier que Docker et Docker Compose sont installés
docker --version
docker compose version

# Cloner le projet (si ce n'est pas déjà fait)
cd /workspace
```

### 2. Configuration des variables d'environnement

```bash
# Copier le fichier d'exemple
cp .env.example .env

# Modifier les valeurs sensibles (recommandé)
nano .env
```

**Variables importantes à modifier :**
- `DB_PASSWORD` : Mot de passe PostgreSQL
- `JWT_SECRET` : Secret pour les tokens JWT (générer avec `openssl rand -base64 32`)

### 3. Lancement en mode développement

```bash
# Démarrer tous les services
docker compose up -d

# Voir les logs en temps réel
docker compose logs -f

# Arrêter tous les services
docker compose down
```

### 4. Accéder à l'application

| Service | URL | Identifiants par défaut |
|---------|-----|------------------------|
| Frontend | http://localhost:5173 | admin@marquis.sn / admin123 |
| Backend API | http://localhost:3001/api | - |
| PostgreSQL | localhost:5432 | marquis_admin / [DB_PASSWORD] |
| Redis | localhost:6379 | - |

---

## 🔧 Commandes Utiles

### Gestion des conteneurs

```bash
# Voir l'état des services
docker compose ps

# Redémarrer un service spécifique
docker compose restart backend
docker compose restart frontend

# Arrêter et supprimer les conteneurs
docker compose down

# Supprimer aussi les volumes (attention : perte de données !)
docker compose down -v
```

### Logs et débogage

```bash
# Logs de tous les services
docker compose logs

# Logs d'un service spécifique
docker compose logs backend
docker compose logs postgres

# Suivre les logs en temps réel
docker compose logs -f backend

# Exécuter une commande dans un conteneur
docker compose exec backend sh
docker compose exec postgres psql -U marquis_admin -d marquis_db
```

### Build et mise à jour

```bash
# Reconstruire les images
docker compose build

# Reconstruire et redémarrer
docker compose up -d --build

# Forcer la reconstruction sans cache
docker compose build --no-cache
```

---

## 📊 Architecture Docker

```
┌─────────────────────────────────────────────────────────┐
│                    Docker Network                        │
│                   marquis-network                        │
├──────────────┬──────────────┬──────────────┬────────────┤
│   PostgreSQL │    Redis     │   Backend    │  Frontend  │
│   :5432      │    :6379     │   :3001      │  :5173     │
│              │              │  (NestJS)    │  (React)   │
└──────────────┴──────────────┴──────────────┴────────────┘
                            │
                            ▼
                    ┌──────────────┐
                    │    Nginx     │  (production only)
                    │    :80/:443  │
                    └──────────────┘
                            │
                            ▼
                    ┌──────────────┐
                    │  Utilisateur │
                    │  Navigator   │
                    └──────────────┘
```

---

## 🗄️ Base de Données

### Initialisation automatique

Au premier démarrage, le script `docker/init-db.sql` est exécuté automatiquement pour :
- Créer toutes les tables
- Indexer les colonnes fréquentes
- Insérer des données de démonstration
- Configurer les triggers et vues matérialisées

### Se connecter à PostgreSQL

```bash
# Via Docker
docker compose exec postgres psql -U marquis_admin -d marquis_db

# Commands SQL utiles
\dt                 # Liste des tables
\d utilisateurs     # Description d'une table
SELECT * FROM utilisateurs LIMIT 5;
```

### Sauvegarde et restauration

```bash
# Sauvegarder la base
docker compose exec postgres pg_dump -U marquis_admin marquis_db > backup.sql

# Restaurer la base
docker compose exec -T postgres psql -U marquis_admin -d marquis_db < backup.sql
```

---

## 🔒 Sécurité

### Bonnes pratiques

1. **Modifier les mots de passe par défaut** dans `.env`
2. **Générer un JWT_SECRET unique** :
   ```bash
   openssl rand -base64 32
   ```
3. **Ne pas commiter le fichier `.env`** (déjà dans `.gitignore`)
4. **Utiliser HTTPS en production** (voir section Production)

### Utilisateurs par défaut (développement uniquement)

| Email | Rôle | Mot de passe |
|-------|------|--------------|
| admin@marquis.sn | Admin | admin123 |
| caissier@marquis.sn | Caissier | admin123 |
| manager@marquis.sn | Manager | admin123 |

⚠️ **Changez ces mots de passe en production !**

---

## 🏭 Mode Production

### 1. Activer Nginx et HTTPS

```bash
# Démarrer avec le profil production (inclut Nginx)
docker compose --profile production up -d
```

### 2. Configuration SSL

```bash
# Générer un certificat auto-signé (développement)
mkdir -p docker/ssl
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout docker/ssl/key.pem \
  -out docker/ssl/cert.pem \
  -subj "/C=SN/ST=Dakar/L=Dakar/O=Marquis/CN=localhost"

# En production, utilisez Let's Encrypt ou un certificat valide
```

### 3. Optimisations production

- Décommenter la redirection HTTPS dans `docker/nginx.conf`
- Configurer les headers de sécurité (HSTS, CSP)
- Activer le caching avancé
- Configurer la rotation des logs

---

## 🛠️ Dépannage

### Le backend ne démarre pas

```bash
# Vérifier les logs
docker compose logs backend

# Problème courant : base de données pas prête
# Attendre que PostgreSQL soit healthy
docker compose ps
```

### Erreur de connexion à la base de données

```bash
# Vérifier que PostgreSQL est démarré
docker compose ps postgres

# Tester la connexion
docker compose exec postgres pg_isready -U marquis_admin -d marquis_db

# Redémarrer PostgreSQL
docker compose restart postgres
```

### Frontend inaccessible

```bash
# Vérifier que le port 5173 n'est pas utilisé
lsof -i :5173

# Redémarrer le frontend
docker compose restart frontend

# Vérifier les logs
docker compose logs frontend
```

### Reset complet

```bash
# Arrêter et tout supprimer (y compris les données)
docker compose down -v

# Supprimer les images
docker compose images -q | xargs docker rmi

# Repartir de zéro
docker compose up -d
```

---

## 📈 Monitoring

### Santé des services

```bash
# État général
docker compose ps

# Utilisation ressources
docker stats

# Health check manuel
curl http://localhost:3001/health
curl http://localhost:5173/health
```

### Logs avancés

```bash
# Logs des dernières 2 heures
docker compose logs --since 2h

# Logs avec nombre de lignes limité
docker compose logs --tail 100 backend
```

---

## 🔄 Mise à jour

### Mettre à jour l'application

```bash
# Récupérer les dernières modifications
git pull

# Reconstruire et redémarrer
docker compose up -d --build

# Vérifier les logs
docker compose logs -f
```

### Migration de base de données

```bash
# Exécuter les migrations TypeORM
docker compose exec backend npm run typeorm:migration:run

# Voir l'état des migrations
docker compose exec backend npm run typeorm:migration:show
```

---

## 📝 Fichiers de Configuration

| Fichier | Description |
|---------|-------------|
| `docker-compose.yml` | Configuration principale des services |
| `.env.example` | Variables d'environnement (à copier) |
| `docker/init-db.sql` | Script d'initialisation PostgreSQL |
| `docker/nginx.conf` | Configuration Nginx (production) |
| `marquis-backend/Dockerfile` | Dockerfile du backend |
| `marquis-frontend/Dockerfile` | Dockerfile du frontend |

---

## 🆘 Support

En cas de problème :

1. Consulter les logs : `docker compose logs -f`
2. Vérifier l'état des services : `docker compose ps`
3. Tester les health checks : `curl http://localhost:3001/health`
4. Consulter la documentation complète

---

**🎉 Votre application Marquis Gestion est prête à être utilisée !**
