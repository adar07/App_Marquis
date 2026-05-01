# 🏪 Marquis Gestion - Système de Caisse Complet

[![Docker](https://img.shields.io/badge/docker-ready-blue.svg)](https://www.docker.com/)
[![NestJS](https://img.shields.io/badge/backend-nestjs-red.svg)](https://nestjs.com/)
[![React](https://img.shields.io/badge/frontend-react-blue.svg)](https://reactjs.org/)
[![PostgreSQL](https://img.shields.io/badge/database-postgresql-blue.svg)](https://www.postgresql.org/)

Application complète de gestion de caisse (POS) pour commerces de détail, conçue avec une architecture moderne et scalable.

---

## ✨ Fonctionnalités

### 🏧 Module Caisse
- Ouverture/Clôture de session avec fond de caisse détaillé
- Ventes multi-paiements (espèces, carte, mobile money, chèque)
- Remboursements avec traçabilité complète
- Tickets Z et X (rapports journaliers et périodiques)
- Gestion des écarts de caisse avec alertes

### 📦 Module Stock
- Gestion des produits et catégories
- Mouvements de stock traçables (entrées, sorties, ajustements)
- Alertes automatiques (seuil bas, rupture, surstock)
- Inventaire physique avec calcul d'écarts
- Support code-barres et QR codes

### 📊 Tableau de Bord
- KPIs en temps réel (CA, marge, panier moyen)
- Graphiques interactifs (tendances, comparaisons)
- Rapports exportables (PDF, Excel)
- Filtres par période (jour, semaine, mois, année)

### 🔐 Authentification & Sécurité
- Gestion multi-utilisateurs avec rôles (Admin, Manager, Caissier)
- JWT avec refresh tokens
- Permissions granulaires par fonctionnalité
- Journalisation complète des actions

---

## 🚀 Démarrage Rapide

### 1. Prérequis

```bash
docker --version
docker compose version
```

### 2. Installation avec Docker (Recommandé)

```bash
cd /workspace

# Configurer les variables d'environnement
cp .env.example .env

# Démarrer tous les services
docker compose up -d

# Voir les logs
docker compose logs -f
```

**Accès à l'application :**
- Frontend : http://localhost:5173
- API : http://localhost:3001/api
- PostgreSQL : localhost:5432

**Identifiants par défaut :**
- Email : admin@marquis.sn
- Mot de passe : admin123

---

## 📖 Documentation Complète

| Document | Description |
|----------|-------------|
| [docker/README.md](docker/README.md) | Configuration Docker détaillée |
| [marquis-backend/README.md](marquis-backend/README.md) | API Backend NestJS |
| [docker/init-db.sql](docker/init-db.sql) | Schéma de base de données |

---

## 🛠️ Technologies

- **Frontend** : React 18 + TypeScript + Tailwind CSS + Vite
- **Backend** : NestJS + TypeORM + PostgreSQL
- **Cache** : Redis
- **Container** : Docker + Docker Compose
- **Proxy** : Nginx (production)

---

## 📁 Structure du Projet

```
/workspace
├── docker/              # Configuration Docker
│   ├── init-db.sql      # Script DB
│   ├── nginx.conf       # Config Nginx
│   └── README.md        # Docs Docker
├── marquis-backend/     # API NestJS
├── marquis-frontend/    # Frontend React
├── docker-compose.yml   # Orchestration
├── .env.example         # Variables d'env
└── README.md            # Ce fichier
```

---

## 🔒 Sécurité

⚠️ **En production, n'oubliez pas de :**
- Changer tous les mots de passe par défaut
- Générer un JWT_SECRET unique
- Activer HTTPS

---

## 🧪 Commandes Utiles

```bash
# Démarrer
docker compose up -d

# Arrêter
docker compose down

# Logs
docker compose logs -f

# Reset (perte de données !)
docker compose down -v
```

---

**🎉 Prêt à être déployé !**
