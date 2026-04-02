# Wix CSV Importer

Application web pour importer en masse des produits depuis un fichier CSV vers une boutique **Wix Stores**, via les API officielles Wix.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss)
![License](https://img.shields.io/badge/License-GPL--3.0-blue)

## Fonctionnalités

- **Import CSV** — Glissez-déposez ou sélectionnez un fichier CSV contenant votre catalogue produits
- **Aperçu des données** — Visualisez vos produits, variantes et médias avant l'import
- **Mapping des colonnes** — Associez les colonnes de votre CSV aux champs Wix (nom, prix, SKU, stock, images, catégories…)
- **Produits avec variantes** — Gestion automatique des lignes `PRODUCT` / `VARIANT` / `MEDIA` via le champ `FieldType`
- **Support Catalogue V1 et V3** — Détection automatique de la version du catalogue Wix
- **Découpage intelligent des variantes** — Contourne la limite de ~195 choix par option de l'API Wix
- **Nettoyage automatique** — Suppression des customizations orphelines d'imports précédents échoués
- **Barre de progression** — Suivi en temps réel de l'import avec journal détaillé et résumé final
- **Délai configurable** — Contrôle du rate limiting entre chaque requête API
- **Test de connexion** — Vérification des identifiants Wix avant de lancer l'import
- **Interface en français** — UI entièrement francophone

## Prérequis

- [Node.js](https://nodejs.org/) 18 ou supérieur
- Un compte [Wix](https://www.wix.com/) avec **Wix Stores** activé
- Une **clé API Wix** avec les permissions Stores

## Installation

```bash
git clone https://github.com/VOTRE_UTILISATEUR/wix-csv-importer.git
cd wix-csv-importer
npm install
```

## Utilisation

### Développement

```bash
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000) dans votre navigateur.

### Production

```bash
npm run build
npm run start
```

Le projet supporte le mode `standalone` de Next.js pour un déploiement optimisé (Docker, PM2, etc.).

## Configuration

Aucune variable d'environnement n'est nécessaire. La configuration se fait entièrement via l'interface :

1. Accédez à la page **Paramètres** (`/settings`)
2. Renseignez vos identifiants :
   - **API Key** — Clé API générée dans votre espace Wix
   - **Account ID** — Identifiant de votre compte Wix (UUID)
   - **Site ID** — Identifiant de votre site Wix (UUID)
   - **Délai entre requêtes** — En millisecondes (défaut : 300ms)
3. Cliquez sur **Tester la connexion** pour vérifier vos identifiants
4. Sauvegardez

Les identifiants sont stockés dans le `localStorage` de votre navigateur et transmis au serveur uniquement lors des requêtes d'import.

### Obtenir vos identifiants Wix

1. Connectez-vous à votre espace Wix
2. Accédez à **Paramètres → Avancé → API Keys**
3. Créez une nouvelle clé API avec les permissions **Wix Stores**
4. Copiez la clé API et votre Account ID
5. Le Site ID se trouve dans l'URL de votre tableau de bord Wix

## Format CSV

### CSV simple (un produit par ligne)

| name | price | description | sku | stock | imageUrl |
|------|-------|-------------|-----|-------|----------|
| Produit A | 19.99 | Description... | SKU-001 | 50 | https://... |

### CSV avec variantes (champ `FieldType`)

Si votre CSV contient une colonne `FieldType`, l'outil regroupe automatiquement les lignes par `handle` :

| FieldType | handle | name | price | Option1 Name | Option1 Value |
|-----------|--------|------|-------|--------------|---------------|
| PRODUCT | prod-1 | T-Shirt | 29.99 | Taille | S |
| VARIANT | prod-1 | | 29.99 | Taille | M |
| VARIANT | prod-1 | | 34.99 | Taille | L |
| MEDIA | prod-1 | | | | |

## Structure du projet

```
├── app/
│   ├── layout.tsx              # Layout principal avec navigation
│   ├── page.tsx                # Page d'import (flux en 4 étapes)
│   ├── globals.css             # Styles Tailwind CSS v4
│   ├── settings/page.tsx       # Page de configuration Wix
│   └── api/
│       ├── import/route.ts     # Création de produits via API Wix
│       ├── test-connection/route.ts  # Test des identifiants
│       └── cleanup/route.ts    # Nettoyage des customizations orphelines
├── components/
│   ├── CsvUploader.tsx         # Upload et parsing CSV
│   ├── CsvPreview.tsx          # Aperçu des données parsées
│   ├── ColumnMapper.tsx        # Mapping colonnes CSV → champs Wix
│   ├── ImportProgress.tsx      # Barre de progression
│   ├── ImportLog.tsx           # Journal d'import détaillé
│   └── ImportSummary.tsx       # Résumé final
├── hooks/
│   └── useImport.ts            # Logique d'import séquentielle
├── lib/
│   ├── types.ts                # Types TypeScript
│   ├── wix-api.ts              # Client API Wix (V1/V3, médias, catégories)
│   └── csv-grouper.ts          # Groupement PRODUCT/VARIANT/MEDIA
├── package.json
├── next.config.ts
├── tsconfig.json
└── postcss.config.mjs
```

## Stack technique

| Technologie | Version | Rôle |
|-------------|---------|------|
| [Next.js](https://nextjs.org/) | 16 | Framework React fullstack |
| [React](https://react.dev/) | 19 | Bibliothèque UI |
| [TypeScript](https://www.typescriptlang.org/) | 5 | Typage statique |
| [Tailwind CSS](https://tailwindcss.com/) | 4 | Styles utilitaires |
| [PapaParse](https://www.papaparse.com/) | 5 | Parsing CSV côté client |

## Licence

Ce projet est distribué sous la licence **GNU General Public License v3.0**.
Voir le fichier [LICENSE](LICENSE) pour plus de détails.
