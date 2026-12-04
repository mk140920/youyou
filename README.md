# YOUGOU — Marketplace mode seconde main (Côte d'Ivoire)

**Fouille. Trouve. Brille.**

Prototype MVP : marketplace web responsive (mobile-first) pour la vente de vêtements d'occasion en Côte d'Ivoire.

## Stack

| Couche | Technologie |
|--------|-------------|
| Frontend | Next.js 16 + TypeScript + Tailwind CSS v4 |
| Backend | Django 6 + Django REST Framework |
| Auth | JWT (`djangorestframework-simplejwt`) |
| Base de données | PostgreSQL (SQLite en fallback dev) |
| Admin | Django Admin |

## Structure du repo

```
yougou/
├── backend/          # API Django REST (/api/v1/...)
├── frontend/         # App Next.js
├── docker-compose.yml # PostgreSQL local
└── README.md
```

## Prérequis

- Node.js 20+
- Python 3.11+
- Docker (optionnel, pour PostgreSQL)

## Démarrage rapide (SQLite, sans Docker)

### 1. Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
# Dans .env : USE_SQLITE=True
python manage.py migrate
python manage.py seed_demo
python manage.py runserver
```

API disponible sur **http://localhost:8000**  
Admin Django : **http://localhost:8000/admin** (créer un superuser avec `python manage.py createsuperuser`)

### 2. Frontend

```bash
cd frontend
npm install
cp .env.local.example .env.local   # ou créer .env.local
npm run dev
```

App disponible sur **http://localhost:3000**

## Démarrage avec PostgreSQL

```bash
# À la racine du projet
docker compose up -d

cd backend
cp .env.example .env
# USE_SQLITE=False (défaut)
python manage.py migrate
python manage.py seed_demo
python manage.py runserver
```

## Variables d'environnement

### Backend (`backend/.env`)

| Variable | Description | Défaut |
|----------|-------------|--------|
| `SECRET_KEY` | Clé Django | — |
| `DEBUG` | Mode debug | `True` |
| `USE_SQLITE` | Utiliser SQLite au lieu de Postgres | `False` |
| `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT` | Config PostgreSQL | voir `.env.example` |
| `CORS_ALLOWED_ORIGINS` | Origines autorisées | `http://localhost:3000` |
| `SERVE_MEDIA` | Servir `/media/` via Django (prod sans nginx) | `False` |
| `FRONTEND_URL` | URL frontend (emails reset mot de passe) | `http://localhost:3000` |
| `YOUGOU_PROMOTION_PRICE_FCFA` | Prix mise en avant (simulation) | `2000` |
| `YOUGOU_PROMOTION_DAYS` | Durée mise en avant (jours) | `7` |
| `THROTTLE_REGISTER` | Limite inscriptions / IP | `10/hour` |
| `THROTTLE_PASSWORD_RESET` | Limite demandes reset MDP | `5/hour` |
| `THROTTLE_ANON` / `THROTTLE_USER` | Throttling API global (prod) | `120/hour` / `600/hour` |

### Frontend (`frontend/.env.local`)

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_URL` | URL de l'API (`http://localhost:8000/api/v1`) |
| `NEXT_PUBLIC_MEDIA_URL` | URL des médias (`http://localhost:8000`) |
| `NEXT_PUBLIC_SITE_URL` | URL publique du site (`http://localhost:3000`) — SEO, sitemap, Open Graph |

## Comptes démo

Après `python manage.py seed_demo` :

| Rôle | Username | Mot de passe |
|------|----------|--------------|
| Vendeur pro | `friperie_abidjan` | `demo1234` |
| Vendeur pro (Cocody) | `friperie_cocody` | `demo1234` |
| Acheteur | `acheteur_demo` | `demo1234` |

6 annonces de démo + 3 annonces Cocody, favoris, boosts et vente en attente pré-configurés.

## Fonctionnalités récentes

- **Auth & onboarding** — inscription, connexion JWT, reset mot de passe, page `/bienvenue`, redirection post-login
- **Profil & vendeurs** — édition profil, avatar, stats vendeur, pagination annonces, profil public `/vendeur/[username]`
- **Annonces** — CRUD, multi-photos compressées, favoris paginés, signalement, partage, filtres (dont paiement/remise), **mise en avant « Coup de cœur »**
- **Messagerie** — inbox paginée, chat temps réel (poll + SSE), compteur non-lus
- **Paiements** — Mobile Money / Wave / remise main propre (simulé), commission 5%, confirmation vendeur
- **Avis post-achat** — notation 1–5 + deep link `/transactions?review=id`
- **Notifications** — agrégées côté serveur (`/notifications`), messages, ventes, avis, **boosts et expirations**
- **PWA** — manifest + service worker + bannière hors ligne
- **SEO** — métadonnées OG dynamiques (annonces, vendeurs)
- **Admin** — modération signalements, vérification vendeurs, archivage annonces, modération transactions
- **Prod** — health check `/health/`, throttling API, headers SECURE_*, `SERVE_MEDIA`
- **Mise en avant** — admin Django (7 jours), section « Pépites du moment » sur le feed, badge ⭐, **boost payant simulé** (2000 FCFA / 7 jours via MTN, Orange ou Wave)
- **Historique boosts** — `GET /listings/promotions/` + section « Mes boosts » sur `/profil`
- **Navigation mobile** — BottomNav acheteur/vendeur (Ventes + badge pending côté vendeur)
- **Header desktop** — badges pending achats/ventes sur Transactions
- **Onboarding global** — redirection `/bienvenue` sur routes protégées
- **AuthGate** — favoris, messages, transactions, profil, notifications, publier, acheter, modifier
- **Connexion** — param `next` conserve la query string (`/transactions?tab=seller`)
- **Onboarding** — `/bienvenue?next=` reprend la deep link après inscription ; AuthGate sur bienvenue
- **Vendeur pro** — « Vendre » header réservé aux vendeurs ; garde sur `/publier`
- **Upgrade vendeur** — particuliers peuvent activer un compte vendeur pro depuis `/profil` ou `/publier`
- **Profil acheteur** — panel achats en attente (remise main propre)
- **Annonces archivées / vendues** — 404 API, `not-found` dédiée, SEO `noindex`, édition bloquée si vendue
- **Checkout SEO** — layout `/acheter/[id]` en `noindex` + titre OG dynamique (nom annonce + prix)
- **Annonce vendue** — bannière avec liens feed filtré et boutique vendeur
- **Découverte annonce** — similar listings dédupliqués + lien feed filtré
- **Badges pending** — refresh acheteur après confirmation vendeur (profil + transactions)
- **69 tests backend**
- **Tests frontend** — `auth-redirect`, `safe-router`, `replace-url-if-changed` (22 tests vitest)

## Tests

```bash
cd backend && source venv/bin/activate
python manage.py test

cd ../frontend && npm test && npm run build
```

## Modules MVP

1. **Inscription / Profil** — particulier ou vendeur pro, ville, profil public, onboarding
2. **Publier une annonce** — multi-photos compressées, prix FCFA, filtres
3. **Feed & recherche** — grille responsive, filtres catégorie/ville/prix/taille, favoris, filtre vendeur
4. **Fiche article** — détail, vendeur avec badges, contact/négociation, signalement
5. **Messagerie** — chat acheteur ↔ vendeur (poll + SSE)
6. **Paiement / remise** — Mobile Money / Wave / remise en main propre (simulé)

## API REST (v1)

```
GET    /health/

POST   /api/v1/auth/login/
POST   /api/v1/auth/refresh/
POST   /api/v1/users/register/
GET    /api/v1/users/me/
PATCH  /api/v1/users/me/
GET    /api/v1/users/search/?q=              # Recherche vendeurs (min 2 car.)
GET    /api/v1/users/search/?featured=1      # &city=, &ordering=, &verified=1, &fast_responder=1
GET    /api/v1/users/search/?sitemap=1      # Tous les profils vendeurs publics (SEO sitemap)
GET    /api/v1/users/profiles/:username/
GET    /api/v1/users/profiles/:username/stats/   # + category_breakdown, size_breakdown, avg_response_minutes, is_fast_responder
POST   /api/v1/users/password-reset/
POST   /api/v1/users/password-reset/confirm/

GET    /api/v1/notifications/

GET    /api/v1/listings/
POST   /api/v1/listings/
GET    /api/v1/listings/:id/
POST   /api/v1/listings/:id/favorite/
PATCH  /api/v1/listings/:id/update/
POST   /api/v1/listings/:id/archive/
POST   /api/v1/listings/:id/report/
POST   /api/v1/listings/:id/promote/     # Mise en avant payante simulée (MTN/Orange/Wave)
GET    /api/v1/listings/:id/similar/        # Annonces similaires (catégorie/ville)
POST   /api/v1/listings/:id/images/
DELETE /api/v1/listings/:id/images/:imageId/

GET    /api/v1/listings/favorites/
GET    /api/v1/listings/seller/:username/?status=...&ordering=...&category=&size=&min_price=&max_price=

GET    /api/v1/messages/                    (paginé)
GET    /api/v1/listings/promotions/      # Historique boosts du vendeur connecté

GET    /api/v1/messages/for-listing/?listing_id=  # Conversation existante (acheteur)
POST   /api/v1/messages/start/
GET    /api/v1/messages/unread/
GET    /api/v1/messages/:id/
GET    /api/v1/messages/:id/updates/?since=
GET    /api/v1/messages/:id/stream/?token=
POST   /api/v1/messages/:id/messages/
POST   /api/v1/messages/:id/read/

GET    /api/v1/payments/?role=buyer|seller
GET    /api/v1/payments/pending-sales/       # Ventes main propre en attente (vendeur)
GET    /api/v1/payments/pending-purchases/   # Achats main propre en attente (acheteur)
POST   /api/v1/payments/create/
POST   /api/v1/payments/:id/confirm/         # Body: { "action": "confirm" | "cancel" }
POST   /api/v1/payments/:id/simulate/

POST   /api/v1/reviews/
GET    /api/v1/reviews/seller/:username/
GET    /api/v1/reviews/transaction/:id/
```

## Pages frontend

| Route | Description |
|-------|-------------|
| `/` | Feed + filtres + pagination |
| `/connexion`, `/inscription` | Auth |
| `/mot-de-passe-oublie`, `/reinitialiser-mot-de-passe` | Reset mot de passe |
| `/bienvenue` | Onboarding post-inscription |
| `/profil` | Profil + annonces + ventes en attente |
| `/publier` | Nouvelle annonce |
| `/annonces/[id]` | Détail annonce |
| `/annonces/[id]/modifier` | Édition / archivage / photos |
| `/acheter/[id]` | Checkout |
| `/favoris` | Annonces likées (paginé) |
| `/messages`, `/messages/[id]` | Inbox + chat |
| `/transactions` | Historique + avis post-achat (`?tab=buyer|seller`, `?txn=`, `?review=`) |
| `/notifications` | Activité agrégée (deep links transactions) |
| `/vendeurs` | Annuaire vendeurs (à la une + recherche + filtre ville) |
| `/vendeur/[username]` | Profil public + stats + avis |

## Identité visuelle

| Couleur | Hex | Usage |
|---------|-----|-------|
| Terracotta | `#C1440E` | Actions principales |
| Vert wax | `#1B6B4A` | Accents, confirmations |
| Or wax | `#E8A93B` | Prix, badges |
| Ivoire chaud | `#FBF3E7` | Fond |
| Encre | `#241C15` | Texte |

Typographies : **Fraunces** (titres), **Manrope** (UI), **JetBrains Mono** (prix FCFA).

## Parcours test recommandé

1. Ouvrir le feed → filtrer par catégorie/ville
2. Se connecter en `acheteur_demo` → liker une annonce → voir favoris
3. Ouvrir une fiche → envoyer un message au vendeur
4. Acheter via Mobile Money (simulation) ou remise en main propre
5. Se connecter en `friperie_abidjan` → publier une nouvelle annonce → **booster** une annonce depuis `/profil` ou `/annonces/[id]/modifier`

### Mise en avant payante (simulation)

```http
POST /api/v1/listings/:id/promote/
Authorization: Bearer <token>
Content-Type: application/json

{
  "payment_method": "mtn",
  "phone_number": "0700000000"
}
```

Réponse : annonce `is_featured=true`, `featured_until` prolongé de 7 jours, enregistrement `ListingPromotion`. Prix configurable via `YOUGOU_PROMOTION_PRICE_FCFA` (défaut 2000 FCFA).

## Hors scope (V2)

Livraison coursier, paiement Mobile Money **réel** (API opérateurs), friperies partenaires en lot, tests E2E frontend.
# youyou
