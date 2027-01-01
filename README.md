<div align="center">
  <img src="docs/banner.svg" alt="AMC Smart Campus Navigator" width="100%" />
  <br/><br/>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-34D399?style=flat-square&labelColor=0F172A" alt="MIT License"/></a> <img src="https://img.shields.io/badge/TypeScript-React%2019-38BDF8?style=flat-square&labelColor=0F172A" alt="TypeScript & React"/> <img src="https://img.shields.io/badge/Maps-OpenStreetMap%20%2B%20Leaflet-10B981?style=flat-square&labelColor=0F172A" alt="OpenStreetMap & Leaflet"/>
</div>


Smart Campus Navigation System for **AMC Engineering College (AMCEC)**, Bengaluru — an interactive web app featuring an OpenStreetMap studio, accessible turn-by-turn walking routes, a floor-wise room finder, a 360° campus panorama viewer, directories, and a local admin dashboard.

> **Campus:** 18th K.M., Kalkere, Bannerghatta Main Road, Bengaluru, Karnataka 560083, India  
> *Affiliated to VTU, Belagavi · Approved by AICTE*

## Visual Showcase

<table>
  <tr>
    <td align="center" width="33%"><img src="src/assets/images/hero_amc_campus_1796644156126.jpg" alt="AMC Campus" width="100%"/><br/><sub><strong>AMC Campus View</strong></sub></td>
    <td align="center" width="33%"><img src="src/assets/images/amc_central_library_1796644155636.jpg" alt="AMC Central Library" width="100%"/><br/><sub><strong>Central Library</strong></sub></td>
    <td align="center" width="33%"><img src="src/assets/images/amc_engineering_lab_1796644157039.jpg" alt="AMC Engineering Lab" width="100%"/><br/><sub><strong>Engineering Lab</strong></sub></td>
  </tr>
</table>
---

## Features

- **Interactive Map Studio (`Leaflet` + OpenStreetMap)** — Browse campus buildings, gates, hostels, labs, parking, sports grounds, and utility points with custom color-coded markers and in-map location editing.
- **Accessible Turn-by-Turn Routing** — Computes walking directions with a step-free/accessible mode option via **Valhalla** (`valhalla1.openstreetmap.de/route`) with automatic failover to **OSRM Foot** (`routing.openstreetmap.de/routed-foot/route/v1/foot`), in-memory route caching, and haversine nearest-node snapping.
- **Floor-Wise Room Explorer** — Inspect individual buildings floor by floor and jump straight to rooms, departments, and labs.
- **360° Campus View** — Interactive PhotoSphere panorama of AMC Engineering College powered by the Google Maps JavaScript API (`@vis.gl/react-google-maps`) with Embed API and link fallback.
- **Departments & Facilities Directories** — Searchable views covering academic departments, campus facilities, hours, and accessibility details.
- **About, Contact & Emergency Info** — Campus overview plus quick access to helpdesk, security, medical, and emergency phone numbers.
- **Admin Dashboard** — Add, edit, and manage campus locations, coordinates (interactive picker map), images, departments, facilities, path nodes/edges, and submitted feedback.
- **Synced Persistence** — Changes sync across tabs (`BroadcastChannel`), persist locally in **IndexedDB**, and save to the Express backend (`data/campus-state.json`) via atomic writes.

> **Note:** Default campus pins, room numbers, and pathways are pre-populated with realistic sample data anchored on AMC Engineering College and can be customized anytime in the Admin Dashboard.

## Visual Showcase

<table>
  <tr>
    <td align="center" width="33%"><img src="src/assets/images/hero_amc_campus_1796644156126.jpg" alt="AMC Campus" width="100%"/><br/><sub><strong>AMC Campus View</strong></sub></td>
    <td align="center" width="33%"><img src="src/assets/images/amc_central_library_1796644155636.jpg" alt="AMC Central Library" width="100%"/><br/><sub><strong>Central Library</strong></sub></td>
    <td align="center" width="33%"><img src="src/assets/images/amc_engineering_lab_1796644157039.jpg" alt="AMC Engineering Lab" width="100%"/><br/><sub><strong>Engineering Lab</strong></sub></td>
  </tr>
</table>
---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide React, Motion |
| Mapping & Routing | Leaflet, OpenStreetMap, Valhalla, OSRM Foot |
| 360° View | Google Maps JavaScript API / Embed API (`@vis.gl/react-google-maps`) |
| Backend | Express 4 (`server.ts`) with atomic JSON file storage |
| Client Storage | IndexedDB + `BroadcastChannel` cross-tab sync |

## Visual Showcase

<table>
  <tr>
    <td align="center" width="33%"><img src="src/assets/images/hero_amc_campus_1796644156126.jpg" alt="AMC Campus" width="100%"/><br/><sub><strong>AMC Campus View</strong></sub></td>
    <td align="center" width="33%"><img src="src/assets/images/amc_central_library_1796644155636.jpg" alt="AMC Central Library" width="100%"/><br/><sub><strong>Central Library</strong></sub></td>
    <td align="center" width="33%"><img src="src/assets/images/amc_engineering_lab_1796644157039.jpg" alt="AMC Engineering Lab" width="100%"/><br/><sub><strong>Engineering Lab</strong></sub></td>
  </tr>
</table>
---

## Getting Started

### Prerequisites

- **Node.js** (v22+ recommended)
- **npm** (or **Bun** — a `bun.lock` is included)

### Installation

```bash
git clone https://github.com/Vishal-h06/-Smart-Campus-Navigator.git
cd -Smart-Campus-Navigator
npm install
```

### Environment Variables

Copy `.env.example` to `.env` and fill in the values you need:

```bash
cp .env.example .env
```

| Variable | Description |
| --- | --- |
| `VITE_GOOGLE_MAPS_API_KEY` | Optional/required for the interactive 360° Google Street View Campus Viewer (enable **Maps JavaScript API** and **Maps Embed API**). |
| `GEMINI_API_KEY` | Gemini API key (used by AI Studio runtime secrets if applicable). |
| `APP_URL` | Hosted application URL (used for self-referential links/callbacks). |
| `PORT` | Optional server port override (defaults to `3000`). |

### Development

```bash
npm run dev
```

Starts the Express backend and Vite dev middleware on `http://localhost:3000`.

### Production Build

```bash
npm run build
NODE_ENV=production npm start
```

> On Windows PowerShell: `$env:NODE_ENV="production"; npm start`

## Visual Showcase

<table>
  <tr>
    <td align="center" width="33%"><img src="src/assets/images/hero_amc_campus_1796644156126.jpg" alt="AMC Campus" width="100%"/><br/><sub><strong>AMC Campus View</strong></sub></td>
    <td align="center" width="33%"><img src="src/assets/images/amc_central_library_1796644155636.jpg" alt="AMC Central Library" width="100%"/><br/><sub><strong>Central Library</strong></sub></td>
    <td align="center" width="33%"><img src="src/assets/images/amc_engineering_lab_1796644157039.jpg" alt="AMC Engineering Lab" width="100%"/><br/><sub><strong>Engineering Lab</strong></sub></td>
  </tr>
</table>
---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Run `tsx server.ts` (Express API + Vite middleware) |
| `npm run build` | Build frontend assets to `dist/` (copies unbundled `src/assets`) |
| `npm start` | Run `node server.ts` serving `dist/` and `/api/campus-state` |
| `npm run preview` | Preview the built frontend with Vite |
| `npm run lint` | Type-check with `tsc --noEmit` |
| `npm run clean` | Remove `dist` and `server.js` |

## Visual Showcase

<table>
  <tr>
    <td align="center" width="33%"><img src="src/assets/images/hero_amc_campus_1796644156126.jpg" alt="AMC Campus" width="100%"/><br/><sub><strong>AMC Campus View</strong></sub></td>
    <td align="center" width="33%"><img src="src/assets/images/amc_central_library_1796644155636.jpg" alt="AMC Central Library" width="100%"/><br/><sub><strong>Central Library</strong></sub></td>
    <td align="center" width="33%"><img src="src/assets/images/amc_engineering_lab_1796644157039.jpg" alt="AMC Engineering Lab" width="100%"/><br/><sub><strong>Engineering Lab</strong></sub></td>
  </tr>
</table>
---

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/campus-state` | Returns the persisted campus state envelope (`exists`, `updatedAt`, `state`). |
| `PUT` | `/api/campus-state` | Validates, sanitizes, and atomically writes campus state to `data/campus-state.json`. Requires same-origin request and header `X-Requested-With: campus-nav`. |

## Visual Showcase

<table>
  <tr>
    <td align="center" width="33%"><img src="src/assets/images/hero_amc_campus_1796644156126.jpg" alt="AMC Campus" width="100%"/><br/><sub><strong>AMC Campus View</strong></sub></td>
    <td align="center" width="33%"><img src="src/assets/images/amc_central_library_1796644155636.jpg" alt="AMC Central Library" width="100%"/><br/><sub><strong>Central Library</strong></sub></td>
    <td align="center" width="33%"><img src="src/assets/images/amc_engineering_lab_1796644157039.jpg" alt="AMC Engineering Lab" width="100%"/><br/><sub><strong>Engineering Lab</strong></sub></td>
  </tr>
</table>
---

## Project Structure

```text
├── server.ts                          # Express server, static hosting & /api/campus-state
├── index.html                         # Entry HTML (dark theme enabled by default)
├── vite.config.ts                     # Vite + Tailwind v4 + src/assets copy plugin
├── public/assets/aistudio/            # Campus hero, entrance & logo assets
├── src/
│   ├── App.tsx                        # Main app shell & view switching
│   ├── context/CampusContext.tsx      # Global campus state & sync logic
│   ├── data/sampleCampusData.ts       # Seeded AMC campus data
│   ├── types/campus.ts                # TypeScript domain models
│   ├── utils/
│   │   ├── routing.ts                 # Valhalla / OSRM Foot walking route engine
│   │   ├── campusPersistence.ts       # IndexedDB + server API sync helpers
│   │   ├── categoryMeta.ts            # Category labels & marker styling
│   │   └── imageUpload.ts             # Client-side image upload helper
│   └── components/
│       ├── admin/                     # AdminDashboard & CoordinatePickerMap
│       ├── common/                    # Avatar, detail modal & image uploader
│       ├── directories/               # DepartmentsView & FacilitiesView
│       ├── home/                      # HomeView
│       ├── info/                      # AboutView & ContactView
│       ├── layout/                    # Navbar & Footer
│       ├── map/                       # MapStudio, CampusLeafletMap, FloorExplorer, editor modal
│       └── view3d/                    # Campus3DView (360° Google Street View panorama)
└── .env.example                       # Environment variable template
```

## Visual Showcase

<table>
  <tr>
    <td align="center" width="33%"><img src="src/assets/images/hero_amc_campus_1796644156126.jpg" alt="AMC Campus" width="100%"/><br/><sub><strong>AMC Campus View</strong></sub></td>
    <td align="center" width="33%"><img src="src/assets/images/amc_central_library_1796644155636.jpg" alt="AMC Central Library" width="100%"/><br/><sub><strong>Central Library</strong></sub></td>
    <td align="center" width="33%"><img src="src/assets/images/amc_engineering_lab_1796644157039.jpg" alt="AMC Engineering Lab" width="100%"/><br/><sub><strong>Engineering Lab</strong></sub></td>
  </tr>
</table>
---

## License

This project is licensed under the [MIT License](LICENSE).
