export const ORMOC_CENTER = [11.0135, 124.6055];

export const ORMOC_BOUNDS = {
  minLat: 10.975,
  maxLat: 11.168,
  minLng: 124.528,
  maxLng: 124.718,
};

// Leaflet maxBounds padding around Ormoc City
export const ORMOC_LEAFLET_BOUNDS = [
  [10.955, 124.505],
  [11.185, 124.735],
];

// Municipal land & watershed geofence polygon for Ormoc City, Leyte
export const ORMOC_BOUNDARY_POLYGON = [
  [10.978, 124.636], // Southeast coast (Bantigue / Ipil)
  [10.990, 124.624], // Camp Downes shoreline
  [11.000, 124.607], // Ormoc City Proper / Port bayfront
  [11.009, 124.594], // Brgy. Alegria / Linao coastline
  [11.018, 124.581], // Brgy. Tambulilid coast
  [11.036, 124.552], // Punta / Naungan coast
  [11.058, 124.528], // Northwest coastal border
  [11.125, 124.535], // Northwest upland border
  [11.168, 124.575], // North Valencia / Kananga border
  [11.162, 124.645], // North Tongonan border
  [11.125, 124.708], // Northeast Tongonan / Cabintan ridge
  [11.068, 124.718], // Lake Danao Natural Park eastern ridge
  [11.022, 124.675], // East watershed slope
  [10.985, 124.652], // Southeast foothills
];

// Real Anilao & Bao River corridors in Ormoc City (for GIS & schematic layers)
export const ORMOC_RIVER_LINES = [
  {
    id: "anilao-river",
    name: "Anilao River Corridor",
    coords: [
      [11.052, 124.632],
      [11.032, 124.622],
      [11.018, 124.616],
      [11.011, 124.614],
      [11.001, 124.611],
    ],
  },
  {
    id: "bao-river",
    name: "Bao River Watershed",
    coords: [
      [11.132, 124.622],
      [11.118, 124.596],
      [11.106, 124.574],
      [11.088, 124.552],
    ],
  },
];

// SVG schematic projection bounds matching Ormoc City operational window
const SVG_PROJ = {
  minLat: 10.975,
  maxLat: 11.145,
  minLng: 124.535,
  maxLng: 124.705,
};

/**
 * Checks whether a GPS coordinate falls strictly inside Ormoc City's
 * municipal reforestation jurisdiction using ray-casting point-in-polygon.
 */
export function isWithinOrmoc(lat, lng) {
  if (typeof lat !== "number" || typeof lng !== "number" || !Number.isFinite(lat) || !Number.isFinite(lng)) {
    return false;
  }
  if (
    lat < ORMOC_BOUNDS.minLat ||
    lat > ORMOC_BOUNDS.maxLat ||
    lng < ORMOC_BOUNDS.minLng ||
    lng > ORMOC_BOUNDS.maxLng
  ) {
    return false;
  }

  let inside = false;
  const poly = ORMOC_BOUNDARY_POLYGON;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];

    const intersect =
      yi > lng !== yj > lng &&
      lat < ((xj - xi) * (lng - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function svgToLatLng(x, y) {
  const numX = Number(x);
  const numY = Number(y);
  const safeX = Number.isFinite(numX) ? Math.max(0, Math.min(900, numX)) : 450;
  const safeY = Number.isFinite(numY) ? Math.max(0, Math.min(600, numY)) : 300;
  const lng = SVG_PROJ.minLng + (safeX / 900) * (SVG_PROJ.maxLng - SVG_PROJ.minLng);
  const lat = SVG_PROJ.maxLat - (safeY / 600) * (SVG_PROJ.maxLat - SVG_PROJ.minLat);
  return {
    lat: Number(lat.toFixed(5)),
    lng: Number(lng.toFixed(5)),
  };
}

export function latLngToSvg(lat, lng) {
  const x = ((lng - SVG_PROJ.minLng) / (SVG_PROJ.maxLng - SVG_PROJ.minLng)) * 900;
  const y = ((SVG_PROJ.maxLat - lat) / (SVG_PROJ.maxLat - SVG_PROJ.minLat)) * 600;
  return {
    x: Math.round(Math.max(20, Math.min(860, x))),
    y: Math.round(Math.max(20, Math.min(560, y))),
  };
}

const SVG_ORMOC_BAY_POLY = [
  [0, 390],
  [220, 445],
  [480, 490],
  [740, 515],
  [900, 535],
  [900, 600],
  [0, 600],
];

/**
 * Checks whether a point (x, y) in the 900x600 Vector SVG falls inside the Ormoc Bay water polygon.
 */
export function isSvgPointInOrmocBay(x, y) {
  const numX = Number(x);
  const numY = Number(y);
  if (!Number.isFinite(numX) || !Number.isFinite(numY)) return false;

  let inside = false;
  for (let i = 0, j = SVG_ORMOC_BAY_POLY.length - 1; i < SVG_ORMOC_BAY_POLY.length; j = i++) {
    const xi = SVG_ORMOC_BAY_POLY[i][0];
    const yi = SVG_ORMOC_BAY_POLY[i][1];
    const xj = SVG_ORMOC_BAY_POLY[j][0];
    const yj = SVG_ORMOC_BAY_POLY[j][1];

    const intersect =
      yi > numY !== yj > numY &&
      numX < ((xj - xi) * (numY - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

const ORMOC_SECTORS = [
  {
    barangay: "Brgy. District 12 / WLC Poblacion",
    lat: 11.0068,
    lng: 124.6069,
    soil: "loam",
    zone: "Institutional / City Proper",
    heatIslandIndex: 86,
    stormwaterPriority: "High (Campus & Plaza Cooling)",
  },
  {
    barangay: "Brgy. Cogon",
    lat: 11.0176,
    lng: 124.6031,
    soil: "sandy",
    zone: "Commercial & Arterial Heat Sink",
    heatIslandIndex: 89,
    stormwaterPriority: "High (Runoff & Dust)",
  },
  {
    barangay: "Brgy. San Pablo / Anilao River",
    lat: 11.0124,
    lng: 124.6145,
    soil: "clay",
    zone: "Riparian Floodplain Corridor",
    heatIslandIndex: 58,
    stormwaterPriority: "Critical (Bank Stabilization)",
  },
  {
    barangay: "Brgy. Linao",
    lat: 11.0167,
    lng: 124.5915,
    soil: "rocky",
    zone: "Post-Construction Fill Zone",
    heatIslandIndex: 78,
    stormwaterPriority: "Moderate",
  },
  {
    barangay: "Brgy. Alegria",
    lat: 11.0052,
    lng: 124.6040,
    soil: "clay",
    zone: "Institutional / Residential",
    heatIslandIndex: 74,
    stormwaterPriority: "High",
  },
  {
    barangay: "Brgy. Tambulilid",
    lat: 11.0233,
    lng: 124.5840,
    soil: "sandy",
    zone: "Ormoc Bay Littoral Buffer",
    heatIslandIndex: 76,
    stormwaterPriority: "Critical (Coastal Windbreak)",
  },
  {
    barangay: "Brgy. Valencia",
    lat: 11.1068,
    lng: 124.5770,
    soil: "clay",
    zone: "Agro-Industrial Retention Belt",
    heatIslandIndex: 66,
    stormwaterPriority: "Critical (Bao Watershed)",
  },
  {
    barangay: "Brgy. Tongonan / Lake Danao",
    lat: 11.0840,
    lng: 124.6580,
    soil: "loam",
    zone: "Upland Headwater Sanctuary",
    heatIslandIndex: 45,
    stormwaterPriority: "Critical (Headwater Recharge)",
  },
];

/**
 * Infers nearest Ormoc barangay, soil profile, and UHI score for any custom GPS pin.
 */
export function inferOrmocSector(lat, lng) {
  let nearest = ORMOC_SECTORS[0];
  let bestDist = Infinity;
  for (const sector of ORMOC_SECTORS) {
    const dLat = lat - sector.lat;
    const dLng = lng - sector.lng;
    const dist = dLat * dLat + dLng * dLng;
    if (dist < bestDist) {
      bestDist = dist;
      nearest = sector;
    }
  }
  return {
    barangay: nearest.barangay,
    soil: nearest.soil,
    zone: nearest.zone,
    heatIslandIndex: nearest.heatIslandIndex,
    stormwaterPriority: nearest.stormwaterPriority,
  };
}

/**
 * Computes geodesic polygon area in square meters (m²) from [lat, lng] vertices.
 */
export function calculatePolygonAreaM2(latLngs = []) {
  if (!Array.isArray(latLngs) || latLngs.length < 3) return 0;
  const EARTH_RADIUS_M = 6378137;
  const toRad = (deg) => (deg * Math.PI) / 180;
  let total = 0;

  for (let i = 0; i < latLngs.length; i++) {
    const [lat1, lng1] = latLngs[i];
    const [lat2, lng2] = latLngs[(i + 1) % latLngs.length];
    total +=
      toRad(lng2 - lng1) *
      (2 + Math.sin(toRad(lat1)) + Math.sin(toRad(lat2)));
  }

  return Math.round(Math.abs((total * EARTH_RADIUS_M * EARTH_RADIUS_M) / 2));
}

export function m2ToHectares(m2) {
  const num = Number(m2);
  if (!Number.isFinite(num) || num <= 0) return 0;
  return Number((num / 10000).toFixed(4));
}

export function formatHectares(m2) {
  const ha = m2ToHectares(m2);
  return `${ha.toFixed(2)} ha`;
}

export function m2ToSqFt(m2) {
  const num = Number(m2);
  if (!Number.isFinite(num) || num <= 0) return 0;
  return Math.round(num * 10.7639);
}
