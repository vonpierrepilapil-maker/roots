import { SOIL_PROFILES } from "../data/soilProfiles.js";
import { SPECIES_CATALOG } from "../data/species.js";

/**
 * Deterministic pseudo-random variance based on string hashing.
 * Guarantees identical outputs for identical site parameters.
 */
export function hashString(str) {
  if (!str || typeof str !== "string") return 0;
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0;
  }
  return h % 9;
}

/**
 * Validates and sanitizes parcel area input.
 */
export function sanitizeArea(sizeM2) {
  const num = Number(sizeM2);
  if (isNaN(num) || num <= 0) return 50; // minimum sensible parcel size
  return Math.min(Math.max(Math.round(num), 20), 50000);
}

/**
 * Core AI Ecological Scoring Engine for ROOTS (Ormoc City, Leyte).
 * Evaluates viability, environmental yield, tool dispatch, and ecosystem service benefits.
 */
export function scoreParcel(
  parcel,
  sizeM2,
  name = "Ormoc Urban Planting Site",
  selectedSpecies = []
) {
  const safeArea = sanitizeArea(sizeM2);
  const soilKey = parcel?.soil && SOIL_PROFILES[parcel.soil] ? parcel.soil : "loam";
  const profile = SOIL_PROFILES[soilKey];

  // 1. Base agronomic viability score
  const baseScore = profile.base;

  // 2. Size factor: larger continuous patches provide superior microclimate buffering
  const sizeFactor = Math.min(10, Math.round(safeArea / 120));

  // 3. Urban Heat Island (UHI) priority bonus
  const heatIndex = parcel?.heatIslandIndex || 60;
  const heatBonus = Math.round((heatIndex - 50) * 0.12);

  // 4. Deterministic variance for site-specific nuances
  const parcelId = parcel?.id || "custom";
  const variance = hashString(`${name}_${parcelId}_${soilKey}`) - 4;

  // Composite AI Viability Score (bounded between 20 and 98)
  const compositeScore = Math.max(20, Math.min(98, baseScore + sizeFactor + heatBonus + variance));

  // Quantitative Ecological Yields
  // Planting density standard: ~30-38 m² per tree canopy at maturity
  const treeCount = Math.max(2, Math.round(safeArea / 35));

  // Resolve selected species botanical rates when supplied, falling back to regional native average
  const normalizedSelected = Array.isArray(selectedSpecies)
    ? selectedSpecies
        .map((spName) =>
          SPECIES_CATALOG.find(
            (item) => item.name.toLowerCase() === String(spName || "").trim().toLowerCase()
          )
        )
        .filter(Boolean)
    : [];

  const avgCarbonPerTree =
    normalizedSelected.length > 0
      ? normalizedSelected.reduce((sum, item) => sum + item.carbonPerYear, 0) /
        normalizedSelected.length
      : 24.2;

  const avgStormwaterGalPerTree =
    normalizedSelected.length > 0
      ? normalizedSelected.reduce((sum, item) => sum + item.stormwaterGalPerYear, 0) /
        normalizedSelected.length
      : 1800;

  // Carbon metrics: species-weighted or ~24.2 kg CO2 / native Philippine hardwood / year at maturity
  const carbonAnnualKg = Math.round(treeCount * avgCarbonPerTree);
  const carbon25YrTons = Number(((carbonAnnualKg * 25) / 1000).toFixed(1));

  // Stormwater interception: species-weighted or ~1,800 gallons per tropical canopy tree per year
  const stormwaterGallons = Math.round(treeCount * avgStormwaterGalPerTree);
  const stormwaterLiters = Math.round(stormwaterGallons * 3.78541);

  // Temperature cooling impact: ~0.8°C to 3.4°C ambient microclimate drop
  const coolingCelsius = Math.min(3.4, +(0.6 + (safeArea / 500) * 0.8).toFixed(1));
  const coolingFahrenheit = +(coolingCelsius * 1.8).toFixed(1);

  // Particulate matter (PM2.5 / PM10) filtered: ~2.8 kg / tree / year
  const particulateFilteredKg = Math.round(treeCount * 2.8);

  // Ormoc City / CENRO Philippine Peso (PHP) budget & field tool estimation
  const saplingCost = treeCount * 120; // ₱120 per nursery-grown native sapling
  const soilPrepCost = Math.round(safeArea * 45); // ₱45 per m² organic compost & aeration
  const maintenanceReserve = Math.round(treeCount * 95); // ₱95 per sapling 2-yr maintenance
  const totalEstimatedCost = saplingCost + soilPrepCost + maintenanceReserve;
  const volunteerHoursNeeded = Math.max(10, Math.round(treeCount * 2.5));

  const recommendedVolunteers = Math.max(6, Math.ceil(treeCount * 1.6));
  const toolAllocation = {
    volunteersNeeded: recommendedVolunteers,
    shovelsAndAugers: Math.max(4, Math.ceil(recommendedVolunteers * 0.5)),
    wateringCans: Math.max(3, Math.ceil(recommendedVolunteers * 0.35)),
    mulchSacks: Math.max(4, Math.ceil(treeCount * 0.5)),
    seedlingTrays: Math.max(1, Math.ceil(treeCount / 12)),
  };

  // Component Sub-scores (0-100)
  const soilCompatibilityScore = Math.min(100, Math.round(profile.base + (variance > 0 ? 5 : -3)));
  const heatMitigationScore = Math.min(100, Math.max(30, Math.round(heatIndex * 0.95 + sizeFactor)));
  const stormwaterRetentionScore = Math.min(
    100,
    Math.round((soilKey === "clay" ? 88 : soilKey === "loam" ? 82 : soilKey === "sandy" ? 70 : 54) + sizeFactor)
  );
  const biodiversityIndex = Math.min(100, Math.round(74 + treeCount * 1.2 + variance));

  // Match native Philippine species catalog
  const matchedSpecies = SPECIES_CATALOG.filter((sp) => sp.soils.includes(soilKey));
  const recommendedSpecies = matchedSpecies.length > 0 ? matchedSpecies : SPECIES_CATALOG.slice(0, 3);

  return {
    score: compositeScore,
    profile,
    treeCount,
    carbon: carbonAnnualKg,
    carbon25YrTons,
    stormwaterGallons,
    stormwaterLiters,
    coolingCelsius,
    coolingFahrenheit,
    particulateFilteredKg,
    totalEstimatedCost,
    volunteerHoursNeeded,
    toolAllocation,
    subscores: {
      soilCompatibility: soilCompatibilityScore,
      heatMitigation: heatMitigationScore,
      stormwaterRetention: stormwaterRetentionScore,
      biodiversity: biodiversityIndex,
    },
    recommendedSpecies,
    safeArea,
  };
}

/**
 * Builds enriched proposal data containing all ecological intelligence & Ormoc coordinates.
 */
export function buildProposal(p, allParcels = []) {
  if (!p) return null;
  const parcel =
    allParcels.find((pc) => pc.id === p.parcelId) ||
    p.customParcel || {
      id: p.parcelId || "custom",
      x: 410,
      y: 320,
      w: 110,
      h: 80,
      lat: p.lat || 11.0068,
      lng: p.lng || 124.6069,
      soil: "loam",
      label: p.name || "Ormoc Custom Planting Site",
      barangay: p.barangay || "Ormoc City",
      zone: "Resident Proposed",
      heatIslandIndex: 72,
    };

  const scored = scoreParcel(parcel, p.size, p.name, p.selectedSpecies);

  return {
    ...p,
    barangay: p.barangay || parcel.barangay || "Ormoc City",
    lat: p.lat ?? parcel.lat ?? 11.0068,
    lng: p.lng ?? parcel.lng ?? 124.6069,
    parcel,
    score: scored.score,
    profile: scored.profile,
    treeCount: scored.treeCount,
    carbon: scored.carbon,
    carbon25YrTons: scored.carbon25YrTons,
    stormwaterGallons: scored.stormwaterGallons,
    stormwaterLiters: scored.stormwaterLiters,
    coolingCelsius: scored.coolingCelsius,
    coolingFahrenheit: scored.coolingFahrenheit,
    particulateFilteredKg: scored.particulateFilteredKg,
    totalEstimatedCost: scored.totalEstimatedCost,
    volunteerHoursNeeded: scored.volunteerHoursNeeded,
    toolAllocation: scored.toolAllocation,
    subscores: scored.subscores,
    recommendedSpecies: scored.recommendedSpecies,
  };
}
