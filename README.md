# Parbatte

Parbatte is a React and MapLibre application for exploring French navigable waterways, locks, ports, bridges, milestones, and boating facilities.

## Requirements

- Node.js 22 or newer
- npm

## Setup

```bash
npm install
npm run dev
```

Optional environment variables:

```bash
VITE_GEOPF_API_KEY=
VITE_MAP_STYLE_URL=
```

The bundled vector style and IGN satellite endpoint work without custom values.

## Quality commands

```bash
npm run lint
npm run typecheck
npm test
npm run test:e2e
npm run knip
npm run build
npm run check
```

Install the Playwright browser once before running E2E tests:

```bash
npx playwright install chromium
```

## Data pipeline

Runtime files live in `public/data` (tiles and search indexes only). Large source collections live in `scripts/data/generated` and scraped caches live in `scripts/data/` (gitignored).

```
scripts/data/
  generated/          national GeoJSON sources (locks, facilities, waterways, milestones)
  vnf-ecdis/
    archives/         downloaded IENC zips
    raw/extracted/    unpacked S-57 source cells
    fr-milestones.geojson
  vnf-lock-contacts.json
  vnf-facilities.json

public/data/
  *-tiles/            map viewport payloads
  *-search.geojson    lazy-loaded search indexes
```

Rebuild runtime tiles from the existing generated sources:

```bash
npm run build:data
```

Refresh OSM, EuRIS, and facility sources before rebuilding:

```bash
npm run build:data -- --refresh
```

Bridge deduplication and navigable-waterway filtering run inside `build:facilities`.

Refresh VNF PDF caches as part of a full rebuild:

```bash
npm run build:data -- --refresh --refresh-vnf
```

Individual builders remain available through the `build:*` npm scripts. JSON outputs are validated and atomically replaced.

## Runtime architecture

- MapLibre renders the local vector style and optional IGN satellite imagery.
- Waterways and facilities load only the tiles intersecting the visible map.
- National facility search data loads only when search opens.
- Lock data remains a compact national collection and is indexed once in memory.
- Vitest covers data geometry, search, photo compression, status classification, and atomic writes.
- Playwright verifies initial map rendering, layer controls, search, and data loading on desktop and mobile.
