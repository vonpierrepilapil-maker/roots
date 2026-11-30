# ROOTS — Urban Forestry AI Platform & Site Proposal System

> **Capstone Project**: Intelligent Urban Reforestation, Ecological Viability Modeling & Municipal Approval Flow.

---

## 🌲 Overview

**ROOTS** bridges civic community action and municipal urban forestry. It allows residents and neighborhood associations to identify heat-vulnerable, vacant parcels, run real-time AI ecological viability simulations, and submit official site proposals directly to city foresters for adjudication.

---

## 🌟 Key Features

1. **Interactive Cartographic Map**
   - Interactive SVG map featuring municipal river corridors, primary arterials, and Founders Park ecological sanctuary.
   - Clickable vacant parcels with soil classification and occupancy detection.
   - **Custom Pin Placement Tool**: Propose new sites anywhere on the city grid.
   - **Urban Heat Island (UHI) Thermal Layer**: Real-time overlay highlighting severe heat deficit corridors.
   - **Soil Classification Layer**: Color-coded view of loam, heavy clay, sandy, and rocky soils.

2. **Multi-Factor AI Ecological Viability Engine**
   - **Soil Compatibility (0–100)**: Evaluates texture, drainage, pH range, and compaction risks.
   - **Urban Heat Island Cooling**: Models ambient cooling benefits (-0.8°C to -3.4°C) for adjacent pedestrians.
   - **Stormwater Infiltration & Runoff Reduction**: Models gallons/liters of runoff diverted from municipal sewer systems.
   - **Biodiversity & Habitat Synergy**: Models ecological corridors and native pollinator/bird support.
   - **Carbon Sequestration Trajectory**: Estimates annual mature carbon storage (kg CO₂/yr) and 25-year lifetime metric tons.
   - **Capital Budget & Volunteer Estimator**: Models sapling procurement, soil prep, and community volunteer hours.

3. **Dual Persona & Municipal Approval Flow**
   - **Resident / NGO Submitter**:
     - Browse open parcels or drop custom site pins.
     - Live AI viability score preview dynamically recalculates as users drag the area slider or type site names.
     - Select preferred native species and pledge volunteer hours.
     - Withdraw/delete submitted proposals with full safety confirmation.
   - **City Urban Forester / Reviewer**:
     - Adjudicate pending proposals with one click (**Approve** / **Decline**).
     - Attach official rationale notes and required conditions (e.g., root barriers, soil aeration).
     - Full audit trail recording decision timestamp and reviewer credentials.

4. **Municipal Impact Dashboard**
   - Aggregate KPIs: Total Trees Pledged, 25-Year Carbon Storage, Stormwater Diverted, and Capital Value.
   - **30-Year Carbon Trajectory Bar Chart**: Visualizes forest growth from establishment to peak keystone maturity.
   - Soil Classification distribution and proposal approval funnel.

5. **Native Tree Field Guide**
   - Searchable, filterable botanical database of native urban tree species (Red Maple, Eastern Redbud, Swamp White Oak, River Birch, Bald Cypress, etc.).
   - Filter by soil type compatibility and inspect mature dimensions, drought tolerance, and wildlife mast value.

6. **Persistence, Export & Print**
   - LocalStorage synchronization ensures proposals and custom parcels persist across browser reloads.
   - **Export Proposal Dossier**: Generates downloadable JSON summary for city council meetings.
   - **Printable Dossier**: Built-in `@media print` layout formats proposal reports cleanly for PDF export or paper printing.
   - **Reset Demo Data**: One-click restore to standard capstone demonstration state.

---

## 🚀 Quickstart

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended; tested on Node v24)
- npm (v9+)

### Installation
```bash
npm install
```

### Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### Run Tests
```bash
npm test
```
Runs the full Vitest suite (scoring engine, storage persistence, and full App integration tests).

### Build for Production
```bash
npm run build
```
Creates an optimized production bundle in `/dist`.

---

## 📂 Project Architecture

```
ROOTS/
├── .vscode/
│   └── launch.json            # VSCode debugging config
├── dist/                      # Production build output
├── src/
│   ├── components/
│   │   ├── AboutModal.jsx     # Capstone documentation & methodology modal
│   │   ├── DetailPanel.jsx    # Site intelligence report & review controls
│   │   ├── DraftForm.jsx      # Proposal drafting drawer with live AI scoring
│   │   ├── Header.jsx         # Navigation, role switcher, export & reset
│   │   ├── ImpactDashboard.jsx# Aggregate municipal carbon & canopy analytics
│   │   ├── MapCanvas.jsx      # Interactive SVG map, layers, and custom pins
│   │   ├── ProposalList.jsx   # Search, filters, and proposal cards
│   │   ├── SpeciesCatalog.jsx # Native tree botanical field guide
│   │   ├── StatStrip.jsx      # KPI statistics strip
│   │   └── Toast.jsx          # User feedback toast notifications
│   ├── data/
│   │   ├── defaultProposals.js# Seed proposals and status definitions
│   │   ├── parcels.js         # Parcels, river, roads, and heat island zones
│   │   ├── soilProfiles.js    # Soil agronomic parameters & descriptions
│   │   └── species.js         # Native tree species catalog
│   ├── utils/
│   │   ├── scoringEngine.js   # Multi-factor AI ecological scoring algorithms
│   │   └── storage.js         # LocalStorage persistence & JSON export
│   ├── App.jsx                # Main application controller
│   ├── index.css              # Typography, animations, and print styling
│   ├── main.jsx               # React DOM entry
│   └── setupTests.js          # Vitest testing setup
├── tests/
│   ├── App.test.jsx           # Integration tests for UI, tabs, and workflows
│   ├── scoringEngine.test.js  # Unit tests for scoring logic & boundary cases
│   └── storage.test.js        # LocalStorage and error fallback tests
├── index.html                 # HTML shell with Google Fonts & metadata
├── package.json               # Dependencies and scripts
└── vite.config.js             # Vite & Vitest configuration
```

---

## 🧪 Test Coverage & Verification

| Test Suite | Tests | Result |
| :--- | :---: | :---: |
| `tests/scoringEngine.test.js` | 11 | ✅ Passed |
| `tests/storage.test.js` | 6 | ✅ Passed |
| `tests/App.test.jsx` | 15 | ✅ Passed |
| **Total** | **32** | **100% Passing** |
