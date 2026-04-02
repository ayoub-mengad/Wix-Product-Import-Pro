# Wix CSV Importer

Web app to bulk-import products from a CSV file into a **Wix Stores** shop using the official Wix APIs.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss)
![License](https://img.shields.io/badge/License-GPL--3.0-blue)

## Features

- **CSV import** — Drag-and-drop or pick a CSV with your product catalog
- **Data preview** — Inspect products, variants, and media before importing
- **Column mapping** — Map CSV columns to Wix fields (name, price, SKU, stock, images, categories, etc.)
- **Variants** — Automatic handling of `PRODUCT` / `VARIANT` / `MEDIA` rows via a `FieldType` column
- **Catalog V1 and V3** — Automatic detection of the Wix catalog version
- **Smart variant chunking** — Works around the ~195 choices-per-option API limit
- **Cleanup** — Removes orphaned customizations from failed past imports
- **Progress** — Live import progress, detailed log, and final summary
- **Configurable delay** — Throttle time between API calls
- **Connection test** — Validate Wix credentials before running an import
- **French UI** — Interface strings are in French

## Prerequisites

- [Node.js](https://nodejs.org/) 18 or newer
- A [Wix](https://www.wix.com/) account with **Wix Stores** enabled
- A **Wix API key** with Stores permissions

## Installation

```bash
git clone https://github.com/ayoub-mengad/wix-csv-importer.git
cd wix-csv-importer
npm install
```

## Usage

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production

```bash
npm run build
npm run start
```

The project supports Next.js `standalone` output for optimized deployment (Docker, PM2, etc.).

## Configuration

No environment variables are required. Everything is configured in the UI:

1. Open **Settings** (`/settings`)
2. Enter your credentials:
   - **API Key** — From your Wix dashboard
   - **Account ID** — Your Wix account ID (UUID)
   - **Site ID** — Your Wix site ID (UUID)
   - **Delay between requests** — Milliseconds (default: 300ms)
3. Use **Test connection** to verify credentials
4. Save

Credentials are stored in the browser `localStorage` and are only sent to the server during import requests.

### Getting Wix credentials

1. Sign in to Wix
2. Go to **Settings → Advanced → API Keys**
3. Create an API key with **Wix Stores** permissions
4. Copy the API key and your Account ID
5. Site ID appears in your Wix dashboard URL

## CSV format

### Simple CSV (one product per row)

| name | price | description | sku | stock | imageUrl |
|------|-------|-------------|-----|-------|----------|
| Product A | 19.99 | Description... | SKU-001 | 50 | https://... |

### CSV with variants (`FieldType` column)

If the CSV includes a `FieldType` column, rows are grouped by `handle`:

| FieldType | handle | name | price | Option1 Name | Option1 Value |
|-----------|--------|------|-------|--------------|---------------|
| PRODUCT | prod-1 | T-Shirt | 29.99 | Size | S |
| VARIANT | prod-1 | | 29.99 | Size | M |
| VARIANT | prod-1 | | 34.99 | Size | L |
| MEDIA | prod-1 | | | | |

## Project structure

```
├── app/
│   ├── layout.tsx              # Shell and navigation
│   ├── page.tsx                # Import flow (4 steps)
│   ├── globals.css             # Tailwind CSS v4
│   ├── settings/page.tsx       # Wix settings
│   └── api/
│       ├── import/route.ts     # Create products via Wix API
│       ├── test-connection/route.ts
│       └── cleanup/route.ts    # Orphan customization cleanup
├── components/
│   ├── CsvUploader.tsx
│   ├── CsvPreview.tsx
│   ├── ColumnMapper.tsx
│   ├── ImportProgress.tsx
│   ├── ImportLog.tsx
│   └── ImportSummary.tsx
├── hooks/
│   └── useImport.ts
├── lib/
│   ├── types.ts
│   ├── wix-api.ts
│   └── csv-grouper.ts
├── package.json
├── next.config.ts
├── tsconfig.json
└── postcss.config.mjs
```

## Tech stack

| Technology | Version | Role |
|------------|---------|------|
| [Next.js](https://nextjs.org/) | 16 | Full-stack React framework |
| [React](https://react.dev/) | 19 | UI library |
| [TypeScript](https://www.typescriptlang.org/) | 5 | Static typing |
| [Tailwind CSS](https://tailwindcss.com/) | 4 | Utility CSS |
| [PapaParse](https://www.papaparse.com/) | 5 | Client-side CSV parsing |

## License

This project is licensed under the **GNU General Public License v3.0**. See [LICENSE](LICENSE).

## Author / contact

**Ayoub Mengad** — [ayoubmengad@gmail.com](mailto:ayoubmengad@gmail.com)  
GitHub: [@ayoub-mengad](https://github.com/ayoub-mengad)
