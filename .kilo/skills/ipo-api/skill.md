---
name: ipo-api
description: This skill should be used when implementing, extending, or debugging IPO (Initial Public Offering) backend endpoints, TypeScript types, frontend services, React Query hooks, and UI components in IndiMarkets.
---

# IPO API & Feature Development Guide

## Overview

The IndiMarkets IPO feature provides comprehensive tracking of Indian Initial Public Offerings (IPOs) including live status, price bands, GMP (Grey Market Premium), subscription multipliers, lot sizes, issue sizes, and timelines (open, close, allotment, listing dates).

## Architecture & Data Flow

1. **Backend Endpoint (`server/server.js`)**:
   - Route: `GET /api/ipo`
   - Caching: 10-minute in-memory cache (`ipo:calendar`).
   - Data Source: Curated mock/live dataset of Indian IPOs (Tata Technologies, Swiggy, Hyundai Motor India, NTPC Green Energy, Ather Energy, etc.).

2. **TypeScript Types (`src/types/stock.ts`)**:
   - Interface: `IPOItem` (or `IPO`).
   - Fields: `id`, `name`, `symbol`, `exchange`, `priceBandLow`, `priceBandHigh`, `lotSize`, `issueSize`, `issueSizeUnit`, `openDate`, `closeDate`, `allotmentDate`, `listingDate`, `status` (`'upcoming' | 'open' | 'closed' | 'listed' | 'cancelled'`), `gmp`, `subscription`, `sector`, `companyDescription`, `minInvestment`, `maxInvestment`.

3. **Frontend Services (`src/services/stockService.ts`)**:
   - Function: `getIpoCalendar(): Promise<IPOItem[]>`
   - Calls `api.get('/ipo')`.

4. **React Query Hooks (`src/services/hooks.ts`)**:
   - Hook: `useIpoCalendar(enabled = true)`
   - Query key: `['ipoCalendar']`.

5. **UI Pages (`src/pages/IpoPage.tsx`)**:
   - Renders IPO calendar list with status badges, price bands, issue details, and timeline dates.

---

## Workflows

### 1. Adding or Modifying IPO Data Fields

To add a new field to IPO items (e.g., `registrar` or `brokerageRating`):

1. **Update Backend Response (`server/server.js`)**:
   - Add the new field to each IPO object in the `GET /api/ipo` handler.

2. **Update TypeScript Definitions (`src/types/stock.ts`)**:
   - Add the property to `IPOItem` and `IPO` interfaces.

3. **Update Frontend UI (`src/pages/IpoPage.tsx`)**:
   - Display the new field in the IPO card grid.

### 2. Testing the IPO API

1. Start the backend server:
   ```bash
   npm run server
   ```
2. Verify the endpoint response:
   ```bash
   curl http://localhost:3001/api/ipo
   ```
3. Start the frontend dev server:
   ```bash
   npm run dev
   ```
