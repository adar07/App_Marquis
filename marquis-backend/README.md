# Backend Marquis Gestion

API REST pour l'application de gestion de caisse Marquis.

## 🚀 Démarrage rapide

### Prérequis
- Node.js 18+
- PostgreSQL 14+
- npm ou yarn

### Installation

```bash
# Installer les dépendances
npm install

# Copier le fichier d'environnement
cp .env.example .env

# Modifier .env avec vos paramètres de base de données

# Lancer en mode développement
npm run start:dev
```

L'API sera disponible sur `http://localhost:3001`

## 📁 Structure du projet

```
src/
├── auth/                    # Module d'authentification
│   ├── dto/                 # Data Transfer Objects
│   ├── guards/              # Guards JWT
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   └── auth.module.ts
├── caisse/                  # Module de gestion de caisse
│   ├── entities/            # Entités TypeORM
│   └── ...
├── stock/                   # Module de gestion de stock
│   ├── entities/
│   └── ...
├── dashboard/               # Module tableau de bord
├── common/                  # Modules communs
│   └── entities/
├── app.module.ts            # Module principal
└── main.ts                  # Point d'entrée
```

## 🔧 Endpoints API

### Authentification
- `POST /api/auth/login` - Connexion
- `POST /api/auth/register` - Inscription
- `GET /api/auth/me` - Profil utilisateur

### Caisse
- `POST /api/sessions` - Ouvrir une session caisse
- `PUT /api/sessions/:id/cloture` - Clôturer une session
- `GET /api/sessions/actives` - Sessions en cours
- `POST /api/transactions` - Créer une transaction
- `GET /api/transactions` - Liste des transactions

### Stock
- `GET /api/produits` - Liste des produits
- `POST /api/produits` - Créer un produit
- `PUT /api/produits/:id` - Modifier un produit
- `POST /api/mouvements-stock` - Enregistrer un mouvement

### Dashboard
- `GET /api/dashboard/synthese` - KPIs du jour
- `GET /api/dashboard/ventes` - Évolution des ventes
- `GET /api/dashboard/stock` - État des stocks

## 🗄️ Base de données

Le projet utilise PostgreSQL avec TypeORM. Les entités sont synchronisées automatiquement en développement.

### Tables principales
- `utilisateurs` - Utilisateurs du système
- `caisses` - Caisses physiques
- `sessions_caisse` - Sessions d'ouverture/fermeture
- `transactions` - Transactions commerciales
- `lignes_transaction` - Détails des transactions
- `produits` - Catalogue produits
- `categories` - Catégories de produits
- `mouvements_stock` - Historique des mouvements de stock

## 🔐 Sécurité

- Authentification par JWT
- Hachage des mots de passe avec bcrypt
- Rôles: admin, manager, caissier
- CORS configuré pour le frontend

## 📝 Variables d'environnement

| Variable | Description | Défaut |
|----------|-------------|--------|
| PORT | Port de l'API | 3001 |
| DB_HOST | Hôte PostgreSQL | localhost |
| DB_PORT | Port PostgreSQL | 5432 |
| DB_USER | Utilisateur BDD | postgres |
| DB_PASSWORD | Mot de passe BDD | postgres |
| DB_NAME | Nom de la BDD | marquis_db |
| JWT_SECRET | Clé secrète JWT | (à changer) |

## 🛠️ Scripts npm

- `npm run start` - Lancer en production
- `npm run start:dev` - Lancer en développement avec watch
- `npm run build` - Compiler TypeScript

## 📦 Prochaines étapes

- [ ] Implémenter les services CRUD complets
- [ ] Ajouter les guards d'authentification
- [ ] Créer les DTO de validation
- [ ] Implémenter les tests unitaires
- [ ] Ajouter la documentation Swagger
- [ ] Configurer Docker pour le déploiement
