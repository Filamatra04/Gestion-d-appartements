# 🏠 ImmoGest – Application de Gestion des Appartements

Application SPA complète React 18 + Vite (frontend) et PHP 8 + MySQL (backend).

---

## 📁 Structure du projet

```
appartements-app/
├── database.sql                     # Script SQL complet
├── README.md
├── backend/                         # API PHP
│   ├── .htaccess
│   ├── config/
│   │   └── database.php             # Connexion PDO
│   ├── middleware/
│   │   ├── cors.php                 # CORS + helpers
│   │   └── auth.php                 # JWT-like token
│   └── api/
│       ├── login.php                # POST /api/login.php
│       └── appartements.php         # GET/POST/PUT/DELETE /api/appartements.php
└── frontend/                        # React + Vite
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx                  # Routing + Providers
        ├── index.css                # Styles globaux + thèmes
        ├── utils/api.js             # Axios configuré
        ├── context/
        │   ├── AuthContext.jsx
        │   ├── ThemeContext.jsx
        │   └── ToastContext.jsx
        ├── hooks/
        │   └── useAppartements.js
        ├── components/
        │   ├── common/
        │   │   ├── Loader.jsx
        │   │   ├── ServerMessage.jsx
        │   │   ├── ConfirmModal.jsx
        │   │   └── StatCard.jsx
        │   └── layout/
        │       ├── Sidebar.jsx
        │       └── AppLayout.jsx
        └── pages/
            ├── LoginPage.jsx
            ├── DashboardPage.jsx
            ├── AjoutPage.jsx
            ├── ListePage.jsx
            └── BilanPage.jsx
```

---

## ⚙️ Installation

### 1. Base de données

```sql
-- Dans phpMyAdmin ou MySQL CLI :
source database.sql;
```

Cela crée :
- La base `gestion_appartements`
- La table `utilisateurs` avec 2 comptes démo
- La table `appartements` avec 12 entrées démo

**Identifiants démo :**
| Username | Mot de passe |
|----------|-------------|
| `admin` | `password` |
| `gestionnaire` | `password` |

> Pour utiliser un autre mot de passe, générez un hash PHP :
> `echo password_hash('votre_mdp', PASSWORD_DEFAULT);`
> et mettez-le à jour dans la table `utilisateurs`.

---

### 2. Backend PHP

1. Copiez le dossier `appartements-app/` dans votre répertoire web :
   - XAMPP : `C:/xampp/htdocs/`
   - WAMP  : `C:/wamp64/www/`
   - Linux : `/var/www/html/`

2. Modifiez `backend/config/database.php` si nécessaire :
   ```php
   define('DB_HOST', 'localhost');
   define('DB_NAME', 'gestion_appartements');
   define('DB_USER', 'root');
   define('DB_PASS', '');     // votre mot de passe MySQL
   ```

3. Assurez-vous que le module `mod_rewrite` est activé (Apache).

**Test API :**
```
GET http://localhost/appartements-app/backend/api/appartements.php
```

---

### 3. Frontend React

```bash
cd frontend
npm install
npm run dev
```

L'application démarre sur **http://localhost:5173**

Le proxy Vite redirige `/api/*` → `http://localhost/appartements-app/backend/api/*`

**Build production :**
```bash
npm run build
# Les fichiers sont dans frontend/dist/
# Copiez dist/ dans votre répertoire web
```

---

## 🌟 Fonctionnalités

| Fonctionnalité | Détail |
|---|---|
| 🔐 Authentification | Login sécurisé, token 24h, routes protégées |
| 🏠 Dashboard | Statistiques, aperçu, actions rapides |
| ➕ Ajout | Formulaire validé côté front et back |
| 📋 Liste | Tableau avec édition inline, recherche |
| 🗑️ Suppression | Confirmation modal avant suppression |
| 📊 Bilan | Stats + histogramme + camembert (Chart.js) |
| 🌙 Thème | Mode clair/sombre persistant (localStorage) |
| 🔔 Toasts | Notifications élégantes réutilisables |
| 📱 Responsive | Mobile, tablette et desktop |

---

## 🔌 Endpoints API

| Méthode | URL | Description |
|---------|-----|-------------|
| `POST` | `/api/login.php` | Authentification |
| `GET` | `/api/appartements.php` | Liste tous les appartements |
| `GET` | `/api/appartements.php?id=1` | Détail d'un appartement |
| `POST` | `/api/appartements.php` | Créer un appartement |
| `PUT` | `/api/appartements.php?id=1` | Modifier un appartement |
| `DELETE` | `/api/appartements.php?id=1` | Supprimer un appartement |

Toutes les routes sauf `/api/login.php` requièrent le header :
```
Authorization: Bearer <token>
```

---

## 🎨 Thème

Le thème est basé sur des variables CSS. Deux modes disponibles :

- **Mode Clair** : fond crème `#F7F5F1`, sidebar sombre `#1A1A2E`
- **Mode Sombre** : fond nuit `#0F0F1A`, cartes `#1C1C30`

Le choix est sauvegardé dans `localStorage` sous la clé `immogest_theme`.

---

## 🛡️ Sécurité

- Tokens base64 côté serveur avec expiration 24h
- Validation des données côté front ET backend
- Requêtes préparées PDO (protection injection SQL)
- Routes React protégées par `<ProtectedRoute>`
- Redirection automatique vers `/login` si 401
