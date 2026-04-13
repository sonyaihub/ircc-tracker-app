# IRCC Processing Times Tracker — Scaffold

## Overview

A publicly accessible dashboard that tracks and visualizes IRCC (Immigration, Refugees and Citizenship Canada) application processing times over time. Data is sourced from the official IRCC JSON endpoint and stored in Convex for historical comparison.

## Data Source

**URL:** `https://www.canada.ca/content/dam/ircc/documents/json/flpt-en.json`

**Structure:**
- `default-update` — last updated date + update interval (monthly)
- `total-people` — 28 categories, each with "About X people waiting" string
- `current-flpt` — 28 categories, each with current processing time string (e.g. "About 7 months")
- `people-ahead` — ~3500 entries keyed as `{category}-{YYYY/MM}`, people ahead per submission month
- `wait-times` — ~3500 entries keyed as `{category}-{YYYY/MM}`, estimated wait per submission month

## 28 Immigration Categories

| Key | Label |
|-----|-------|
| aip | Atlantic Immigration Program |
| caregiver | Caregiver |
| cec | Canadian Experience Class |
| fsw | Federal Skilled Worker |
| government-refugees-quebec | Government Refugees (Quebec) |
| government-refugees-roc | Government Refugees (Rest of Canada) |
| humanitarian-quebec | Humanitarian & Compassionate (Quebec) |
| humanitarian-roc | Humanitarian & Compassionate (Rest of Canada) |
| pgp-quebec | Parents & Grandparents (Quebec) |
| pgp-roc | Parents & Grandparents (Rest of Canada) |
| pnp-base | Provincial Nominee (Base) |
| pnp-ee | Provincial Nominee (Express Entry) |
| private-refugees-quebec | Private Refugees (Quebec) |
| private-refugees-roc | Private Refugees (Rest of Canada) |
| qsw | Quebec Skilled Worker |
| quebec-business | Quebec Business |
| self-employed | Self-Employed |
| startup-visa | Start-up Visa |
| spousal-canada-quebec | Spousal (In Canada, Quebec) |
| spousal-canada-roc | Spousal (In Canada, Rest of Canada) |
| spousal-abroad-quebec | Spousal (Abroad, Quebec) |
| spousal-abroad-roc | Spousal (Abroad, Rest of Canada) |
| protected-persons-in-canada-roc | Protected Persons (Rest of Canada) |
| protected-persons-in-canada-quebec | Protected Persons (Quebec) |
| dependants-abroad-roc | Dependants Abroad (Rest of Canada) |
| dependants-abroad-quebec | Dependants Abroad (Quebec) |
| citizen-grants | Citizenship Grants |
| citizen-proofs | Citizenship Proofs |

## Architecture

### Backend (Convex)

1. **Schema** (`convex/schema.ts`)
   - `snapshots` table — one row per data pull (date, raw metadata)
   - `processingTimes` table — one row per category per snapshot (category, processingTime, totalPeople, snapshotId)

2. **Action** (`convex/ircc.ts`)
   - `fetchAndStore` — fetches JSON, parses, creates snapshot + individual category records

3. **Cron** (`convex/crons.ts`)
   - Daily fetch to capture any updates (IRCC updates monthly but we check daily)

4. **Queries** (`convex/queries.ts`)
   - `getLatestSnapshot` — current processing times for all categories
   - `getHistory` — historical data for a given category across snapshots
   - `getAllSnapshots` — list of all snapshot dates for comparison

### Frontend (Next.js)

1. **Single page** (`src/app/page.tsx`)
   - Dashboard with all 28 categories showing current processing time + people waiting
   - Trend indicators (up/down vs previous snapshot)
   - Category groupings (Economic, Family, Refugee, Citizenship)
   - Last updated timestamp from IRCC source

### Category Groupings for Display

- **Economic Immigration:** fsw, cec, pnp-base, pnp-ee, qsw, quebec-business, self-employed, startup-visa, aip
- **Family Sponsorship:** spousal-canada-roc, spousal-canada-quebec, spousal-abroad-roc, spousal-abroad-quebec, pgp-roc, pgp-quebec, dependants-abroad-roc, dependants-abroad-quebec, caregiver
- **Refugees & Protected Persons:** government-refugees-roc, government-refugees-quebec, private-refugees-roc, private-refugees-quebec, humanitarian-roc, humanitarian-quebec, protected-persons-in-canada-roc, protected-persons-in-canada-quebec
- **Citizenship:** citizen-grants, citizen-proofs
