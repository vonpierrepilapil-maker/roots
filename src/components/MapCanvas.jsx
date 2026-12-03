import React, { useState, useEffect, useRef } from "react";
import L from "leaflet";
import {
  MapPin,
  Flame,
  Layers,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  PlusCircle,
  Globe,
  Compass,
  Satellite,
} from "lucide-react";
import { SOIL_PROFILES } from "../data/soilProfiles.js";
import { STATUS_META } from "../data/defaultProposals.js";
import {
  RIVER_POINTS,
  ORMOC_BAY_POINTS,
  ROADS,
  PARK,
  HEAT_ISLAND_ZONES,
} from "../data/parcels.js";
import {
  ORMOC_CENTER,
  ORMOC_LEAFLET_BOUNDS,
  ORMOC_BOUNDARY_POLYGON,
  ORMOC_RIVER_LINES,
  isWithinOrmoc,
  isSvgPointInOrmocBay,
  svgToLatLng,
  latLngToSvg,
  inferOrmocSector,
  calculatePolygonAreaM2,
  m2ToHectares,
  m2ToSqFt,
} from "../data/ormocGeo.js";

const ORMOC_QUICK_SECTORS = [
  { label: "Ormoc Proper & WLC", lat: 11.0068, lng: 124.6069, zoom: 15 },
  { label: "Brgy. Cogon & Anilao", lat: 11.0155, lng: 124.609, zoom: 14 },
  { label: "Linao & Tambulilid Bay", lat: 11.0195, lng: 124.588, zoom: 14 },
  { label: "Brgy. Valencia Belt", lat: 11.1068, lng: 124.577, zoom: 13 },
  { label: "Lake Danao / Tongonan", lat: 11.084, lng: 124.658, zoom: 13 },
];

export default function MapCanvas({
  parcels,
  proposals,
  selectedId,
  onSelectProposal,
  role,
  draftParcel,
  onSelectDraftParcel,
  onPlaceCustomPin,
  onOutOfBoundsClick,
}) {
  const isTestEnv = import.meta.env?.MODE === "test";
  const [mapMode, setMapMode] = useState(isTestEnv ? "schematic" : "gis"); // 'gis' | 'schematic'
  const [tileLayerMode, setTileLayerMode] = useState("street"); // 'street' | 'satellite'
  const [showHeatMap, setShowHeatMap] = useState(false);
  const [showSoilOverlay, setShowSoilOverlay] = useState(false);
  const [isPlacingCustomPin, setIsPlacingCustomPin] = useState(false);
  const [isMeasuringHectares, setIsMeasuringHectares] = useState(false);
  const [measurePoints, setMeasurePoints] = useState([]);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [selectedSector, setSelectedSector] = useState("0");

  const leafletContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const tileLayerRef = useRef(null);
  const overlayGroupRef = useRef(null);
  const prevSelectedIdRef = useRef(selectedId);

  useEffect(() => {
    if (role !== "submitter") {
      setIsPlacingCustomPin(false);
      setIsMeasuringHectares(false);
      setMeasurePoints([]);
    }
  }, [role]);

  const callbacksRef = useRef({
    onSelectProposal,
    onSelectDraftParcel,
    onPlaceCustomPin,
    onOutOfBoundsClick,
    role,
    isPlacingCustomPin,
    isMeasuringHectares,
  });

  useEffect(() => {
    callbacksRef.current = {
      onSelectProposal,
      onSelectDraftParcel,
      onPlaceCustomPin,
      onOutOfBoundsClick,
      role,
      isPlacingCustomPin,
      isMeasuringHectares,
    };
  }, [
    onSelectProposal,
    onSelectDraftParcel,
    onPlaceCustomPin,
    onOutOfBoundsClick,
    role,
    isPlacingCustomPin,
    isMeasuringHectares,
  ]);

  const occupiedParcelIds = new Set(proposals.map((p) => p.parcelId));

  // Initialize Leaflet Map when in GIS mode
  useEffect(() => {
    if (mapMode !== "gis" || !leafletContainerRef.current || mapInstanceRef.current) {
      return;
    }

    const map = L.map(leafletContainerRef.current, {
      center: ORMOC_CENTER,
      zoom: 13,
      minZoom: 11,
      maxZoom: 18,
      maxBounds: ORMOC_LEAFLET_BOUNDS,
      maxBoundsViscosity: 0.9,
      zoomControl: false,
    });

    const overlayGroup = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    overlayGroupRef.current = overlayGroup;

    map.on("click", (e) => {
      const {
        isPlacingCustomPin: placing,
        isMeasuringHectares: measuring,
        onPlaceCustomPin: placePin,
        onOutOfBoundsClick: outOfBounds,
      } = callbacksRef.current;
      if (!placing && !measuring) return;

      const lat = Number(e.latlng.lat.toFixed(5));
      const lng = Number(e.latlng.lng.toFixed(5));

      if (!isWithinOrmoc(lat, lng)) {
        if (outOfBounds) outOfBounds(lat, lng);
        return;
      }

      const svgPt = latLngToSvg(lat, lng);

      if (measuring) {
        setMeasurePoints((prev) => [...prev, { lat, lng, x: svgPt.x, y: svgPt.y }]);
        return;
      }

      const sector = inferOrmocSector(lat, lng);

      const customParcel = {
        id: "custom_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
        x: Math.max(20, Math.min(svgPt.x - 55, 770)),
        y: Math.max(20, Math.min(svgPt.y - 40, 500)),
        w: 110,
        h: 80,
        lat,
        lng,
        soil: sector.soil,
        label: `Ormoc Pin (${lat.toFixed(4)}°N, ${lng.toFixed(4)}°E)`,
        barangay: sector.barangay,
        zone: sector.zone,
        heatIslandIndex: sector.heatIslandIndex,
        stormwaterPriority: sector.stormwaterPriority,
        maxAreaM2: 850,
        isCustom: true,
      };

      setIsPlacingCustomPin(false);
      placePin(customParcel);
    });

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      tileLayerRef.current = null;
      overlayGroupRef.current = null;
    };
  }, [mapMode]);

  // Keep Leaflet viewport sized cleanly across responsive layout changes
  useEffect(() => {
    const el = leafletContainerRef.current;
    const map = mapInstanceRef.current;
    if (!el || !map || mapMode !== "gis" || typeof ResizeObserver === "undefined") {
      return;
    }
    const observer = new ResizeObserver(() => {
      map.invalidateSize({ animate: false });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [mapMode]);

  // Update Leaflet Basemap Tiles (Street vs Satellite)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || mapMode !== "gis") return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const tileUrl =
      tileLayerMode === "satellite"
        ? "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
        : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";

    const attribution =
      tileLayerMode === "satellite"
        ? "Tiles &copy; Esri &mdash; Ormoc City GIS"
        : "&copy; OpenStreetMap contributors &middot; Ormoc City, Leyte";

    tileLayerRef.current = L.tileLayer(tileUrl, { attribution, maxZoom: 18 }).addTo(map);
  }, [mapMode, tileLayerMode]);

  // Synchronize Ormoc Boundaries, Parcels, Proposals, Heat Zones & Soil Layers onto Leaflet
  useEffect(() => {
    const group = overlayGroupRef.current;
    const map = mapInstanceRef.current;
    if (!group || !map || mapMode !== "gis") return;

    group.clearLayers();

    // 1. Ormoc City Municipal Geofence Polygon
    L.polygon(ORMOC_BOUNDARY_POLYGON, {
      color: "#1B3A2B",
      weight: 2,
      dashArray: "6 5",
      fillColor: "#2F6F4E",
      fillOpacity: 0.04,
      interactive: false,
    }).addTo(group);

    // 2. Anilao & Bao Rivers
    ORMOC_RIVER_LINES.forEach((river) => {
      L.polyline(river.coords, {
        color: "#60A5FA",
        weight: 4,
        opacity: 0.65,
        interactive: false,
      })
        .bindTooltip(river.name, { direction: "center" })
        .addTo(group);
    });

    // 3. Urban Heat Island Thermal Circles
    if (showHeatMap) {
      HEAT_ISLAND_ZONES.forEach((zone) => {
        L.circle([zone.lat, zone.lng], {
          radius: zone.radiusM,
          color: "#EF4444",
          weight: 1,
          fillColor: "#EF4444",
          fillOpacity: 0.25,
          interactive: false,
        }).addTo(group);
      });
    }

    // 4. Open / Vacant Ormoc Parcels
    parcels.forEach((pc) => {
      if (occupiedParcelIds.has(pc.id)) return;
      if (typeof pc.lat !== "number" || typeof pc.lng !== "number") return;

      const soilMeta = SOIL_PROFILES[pc.soil] || SOIL_PROFILES.loam;
      const isDraftingThis = draftParcel?.id === pc.id;
      const isClickable = role === "submitter";

      const markerColor = showSoilOverlay
        ? soilMeta.color
        : isDraftingThis
        ? "#D97706"
        : "#2F6F4E";

      const marker = L.circleMarker([pc.lat, pc.lng], {
        radius: isDraftingThis ? 11 : 9,
        color: markerColor,
        weight: isDraftingThis ? 3 : 2,
        dashArray: isDraftingThis ? undefined : "4 3",
        fillColor: showSoilOverlay ? soilMeta.color : isDraftingThis ? "#FEF3C7" : "#FFFFFF",
        fillOpacity: showSoilOverlay ? 0.5 : 0.92,
        interactive: !isPlacingCustomPin && !isMeasuringHectares,
      });

      marker.bindTooltip(
        `${pc.label} (${pc.barangay}) · ${soilMeta.label} soil · Open`,
        { direction: "top", className: "roots-pin-tooltip" }
      );

      if (isClickable) {
        marker.on("click", (ev) => {
          L.DomEvent.stopPropagation(ev);
          if (callbacksRef.current.isPlacingCustomPin || callbacksRef.current.isMeasuringHectares) return;
          callbacksRef.current.onSelectDraftParcel(pc);
        });
      }

      marker.addTo(group);
    });

    // 5. Submitted / Adjudicated Proposal Pins (render selected last so it stays on top)
    const orderedProposals = [...proposals].sort((a, b) =>
      a.id === selectedId ? 1 : b.id === selectedId ? -1 : 0
    );
    orderedProposals.forEach((p) => {
      const parcel = p.parcel || parcels.find((pc) => pc.id === p.parcelId);
      const lat = p.lat ?? parcel?.lat ?? ORMOC_CENTER[0];
      const lng = p.lng ?? parcel?.lng ?? ORMOC_CENTER[1];
      const meta = STATUS_META[p.status] || STATUS_META.pending;
      const isSelected = selectedId === p.id;

      if (isSelected) {
        L.circleMarker([lat, lng], {
          radius: 17,
          color: meta.color,
          weight: 2,
          fillColor: meta.color,
          fillOpacity: 0.16,
          interactive: false,
        }).addTo(group);
      }

      const pin = L.circleMarker([lat, lng], {
        radius: isSelected ? 10 : 8.5,
        color: "#FFFFFF",
        weight: 2.5,
        fillColor: meta.color,
        fillOpacity: 0.96,
        interactive: !isPlacingCustomPin && !isMeasuringHectares,
      });

      pin.bindTooltip(`${p.name} (${meta.label})`, {
        permanent: isSelected,
        direction: "top",
        offset: [0, -10],
        className: "roots-pin-tooltip",
      });

      pin.on("click", (ev) => {
        L.DomEvent.stopPropagation(ev);
        if (callbacksRef.current.isPlacingCustomPin || callbacksRef.current.isMeasuringHectares) return;
        callbacksRef.current.onSelectProposal(p.id);
      });

      pin.addTo(group);
      if (isSelected && typeof pin.bringToFront === "function") {
        pin.bringToFront();
      }
      if (Array.isArray(parcel?.polygonGeoJson) && parcel.polygonGeoJson.length >= 3) {
        L.polygon(parcel.polygonGeoJson, {
          color: meta.color,
          weight: isSelected ? 2.5 : 1.5,
          fillColor: meta.color,
          fillOpacity: isSelected ? 0.22 : 0.12,
          interactive: false,
        }).addTo(group);
      }
    });

    // 6. Active Hectare Measurement Polygon & Vertices
    if (measurePoints.length > 0) {
      const latLngs = measurePoints.map((pt) => [pt.lat, pt.lng]);
      if (measurePoints.length >= 3) {
        L.polygon(latLngs, {
          color: "#D97706",
          weight: 2.5,
          dashArray: "5 4",
          fillColor: "#F59E0B",
          fillOpacity: 0.22,
          interactive: false,
        }).addTo(group);
      } else if (measurePoints.length === 2) {
        L.polyline(latLngs, {
          color: "#D97706",
          weight: 2.5,
          dashArray: "5 4",
          interactive: false,
        }).addTo(group);
      }
      measurePoints.forEach((pt, idx) => {
        L.circleMarker([pt.lat, pt.lng], {
          radius: 5.5,
          color: "#FFFFFF",
          weight: 2,
          fillColor: "#D97706",
          fillOpacity: 1,
          interactive: false,
        })
          .bindTooltip(`Pt ${idx + 1}`, { direction: "top" })
          .addTo(group);
      });
    }
  }, [
    mapMode,
    parcels,
    proposals,
    selectedId,
    role,
    draftParcel,
    showHeatMap,
    showSoilOverlay,
    isPlacingCustomPin,
    isMeasuringHectares,
    measurePoints,
  ]);

  // Smoothly pan Leaflet map when user selects a different proposal in the list
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || mapMode !== "gis") return;
    if (prevSelectedIdRef.current === selectedId) return;
    prevSelectedIdRef.current = selectedId;

    const target = proposals.find((p) => p.id === selectedId);
    if (!target) return;
    const parcel = target.parcel || parcels.find((pc) => pc.id === target.parcelId);
    const lat = target.lat ?? parcel?.lat;
    const lng = target.lng ?? parcel?.lng;
    if (typeof lat === "number" && typeof lng === "number") {
      map.panTo([lat, lng], { animate: true, duration: 0.5 });
    }
  }, [selectedId, mapMode, proposals, parcels]);

  const measuredAreaM2 = calculatePolygonAreaM2(measurePoints.map((pt) => [pt.lat, pt.lng]));
  const measuredHectares = m2ToHectares(measuredAreaM2);

  function handleFinalizeMeasuredArea() {
    if (measurePoints.length < 3) return;
    const avgLat = Number(
      (measurePoints.reduce((sum, pt) => sum + pt.lat, 0) / measurePoints.length).toFixed(5)
    );
    const avgLng = Number(
      (measurePoints.reduce((sum, pt) => sum + pt.lng, 0) / measurePoints.length).toFixed(5)
    );
    const sector = inferOrmocSector(avgLat, avgLng);
    const svgPt = latLngToSvg(avgLat, avgLng);
    const safeAreaM2 = Math.min(50000, Math.max(80, measuredAreaM2 || 400));

    const customParcel = {
      id: "custom_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      x: Math.max(20, Math.min(svgPt.x - 55, 770)),
      y: Math.max(20, Math.min(svgPt.y - 40, 500)),
      w: 110,
      h: 80,
      lat: avgLat,
      lng: avgLng,
      soil: sector.soil,
      label: `Surveyed ${m2ToHectares(safeAreaM2).toFixed(2)} ha (${sector.barangay})`,
      barangay: sector.barangay,
      zone: sector.zone,
      heatIslandIndex: sector.heatIslandIndex,
      stormwaterPriority: sector.stormwaterPriority,
      maxAreaM2: safeAreaM2,
      measuredAreaM2: safeAreaM2,
      polygonGeoJson: measurePoints.map((pt) => [pt.lat, pt.lng]),
      isCustom: true,
    };

    setIsMeasuringHectares(false);
    setMeasurePoints([]);
    onPlaceCustomPin(customParcel);
  }

  function handleUseMyGps() {
    if (!navigator.geolocation) {
      if (onOutOfBoundsClick) onOutOfBoundsClick(0, 0);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(5));
        const lng = Number(pos.coords.longitude.toFixed(5));
        if (!isWithinOrmoc(lat, lng)) {
          if (onOutOfBoundsClick) onOutOfBoundsClick(lat, lng);
          return;
        }
        const sector = inferOrmocSector(lat, lng);
        const svgPt = latLngToSvg(lat, lng);
        if (mapInstanceRef.current) {
          mapInstanceRef.current.flyTo([lat, lng], 16, { duration: 0.6 });
        }
        onPlaceCustomPin({
          id: "custom_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
          x: Math.max(20, Math.min(svgPt.x - 55, 770)),
          y: Math.max(20, Math.min(svgPt.y - 40, 500)),
          w: 110,
          h: 80,
          lat,
          lng,
          soil: sector.soil,
          label: `GPS Pin (${lat.toFixed(4)}°N, ${lng.toFixed(4)}°E)`,
          barangay: sector.barangay,
          zone: sector.zone,
          heatIslandIndex: sector.heatIslandIndex,
          stormwaterPriority: sector.stormwaterPriority,
          maxAreaM2: 850,
          isCustom: true,
        });
      },
      () => {
        if (onOutOfBoundsClick) onOutOfBoundsClick(0, 0);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  // Schematic SVG map click handler (offline vector mode & tests)
  function handleSvgMapClick(e) {
    if (!isPlacingCustomPin && !isMeasuringHectares) return;

    let x, y;
    const svgElem = e.currentTarget;
    if (svgElem && svgElem.getScreenCTM && svgElem.createSVGPoint && e.clientX !== undefined) {
      try {
        const pt = svgElem.createSVGPoint();
        pt.x = e.clientX;
        pt.y = e.clientY;
        const ctm = svgElem.getScreenCTM();
        if (ctm) {
          const svgP = pt.matrixTransform(ctm.inverse());
          x = Math.round(svgP.x);
          y = Math.round(svgP.y);
        }
      } catch {
        // fallback
      }
    }

    if (x === undefined || Number.isNaN(x)) {
      const svgRect = svgElem.getBoundingClientRect();
      const width = svgRect.width > 0 ? svgRect.width : 900;
      const height = svgRect.height > 0 ? svgRect.height : 600;
      const clientX = e.clientX ?? 300;
      const clientY = e.clientY ?? 250;

      const rawX = Math.round(((clientX - (svgRect.left || 0)) / width) * 900);
      const rawY = Math.round(((clientY - (svgRect.top || 0)) / height) * 600);
      x = Number.isNaN(rawX) ? 350 : rawX;
      y = Number.isNaN(rawY) ? 250 : rawY;
    }

    const coords = svgToLatLng(x, y);
    if (isSvgPointInOrmocBay(x, y) || !isWithinOrmoc(coords.lat, coords.lng)) {
      if (onOutOfBoundsClick) onOutOfBoundsClick(coords.lat, coords.lng);
      return;
    }

    if (isMeasuringHectares) {
      setMeasurePoints((prev) => [...prev, { lat: coords.lat, lng: coords.lng, x, y }]);
      return;
    }

    const sector = inferOrmocSector(coords.lat, coords.lng);

    const customParcel = {
      id: "custom_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      x: Math.max(20, Math.min(x - 55, 770)),
      y: Math.max(20, Math.min(y - 40, 500)),
      w: 110,
      h: 80,
      lat: coords.lat,
      lng: coords.lng,
      soil: sector.soil,
      label: `Site at [${x}, ${y}] (${sector.barangay})`,
      barangay: sector.barangay,
      zone: sector.zone,
      heatIslandIndex: sector.heatIslandIndex,
      stormwaterPriority: sector.stormwaterPriority,
      maxAreaM2: 850,
      isCustom: true,
    };

    setIsPlacingCustomPin(false);
    onPlaceCustomPin(customParcel);
  }

  function handleZoomIn() {
    if (mapMode === "gis" && mapInstanceRef.current) {
      mapInstanceRef.current.zoomIn();
    } else {
      setZoomLevel((z) => Math.min(1.4, z + 0.1));
    }
  }

  function handleZoomOut() {
    if (mapMode === "gis" && mapInstanceRef.current) {
      mapInstanceRef.current.zoomOut();
    } else {
      setZoomLevel((z) => Math.max(0.8, z - 0.1));
    }
  }

  function handleResetZoom() {
    setSelectedSector("0");
    if (mapMode === "gis" && mapInstanceRef.current) {
      mapInstanceRef.current.setView(ORMOC_CENTER, 13);
    } else {
      setZoomLevel(1);
    }
  }

  function handleSectorJump(e) {
    const val = e.target.value;
    setSelectedSector(val);
    const idx = Number(val);
    const sec = ORMOC_QUICK_SECTORS[idx];
    if (sec && mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([sec.lat, sec.lng], sec.zoom, { duration: 0.7 });
    }
  }

  return (
    <main
      className="roots-map-main"
      style={{
        flex: 1,
        minWidth: 0,
        position: "relative",
        display: "flex",
        flexDirection: "column",
        padding: "10px 14px 12px",
        gap: 8,
        background:
          "radial-gradient(circle at 35% 25%, #F8FBF7 0%, #EFF5EC 65%, #E6EFE1 100%)",
        overflow: "hidden",
      }}
    >
      {/* Slim Non-overlapping Map Toolbar (Guide + Layer Controls) */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 8,
          flexShrink: 0,
        }}
      >
        <div
          style={{
            background: "#1B3A2B",
            color: "#E9F3EA",
            fontSize: 12,
            padding: "6px 13px",
            borderRadius: 999,
            display: "flex",
            alignItems: "center",
            gap: 8,
            boxShadow: "0 2px 6px rgba(0, 0, 0, 0.08)",
          }}
        >
          <MapPin size={14} color="#9FD6B4" style={{ flexShrink: 0 }} />
          <span>
            {isPlacingCustomPin ? (
              <strong style={{ color: "#FDE047" }}>
                Click anywhere inside Ormoc City to place your custom planting site!
              </strong>
            ) : isMeasuringHectares ? (
              <strong style={{ color: "#FDE047" }}>
                Click 3+ boundary points inside Ormoc City to measure hectares ({measurePoints.length} pts · {measuredHectares.toFixed(2)} ha)
              </strong>
            ) : role === "submitter" ? (
              "Ormoc City Grid: Click a parcel or pin a site within Ormoc City to propose."
            ) : (
              "Reviewer Mode: Click Ormoc City pins or parcels to inspect AI viability and adjudicate."
            )}
          </span>
        </div>

        {/* Map Layer Controls */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            flexWrap: "wrap",
          }}
        >
          {role === "submitter" && (
            <>
              <button
                onClick={() => {
                  setIsMeasuringHectares(false);
                  setMeasurePoints([]);
                  setIsPlacingCustomPin(!isPlacingCustomPin);
                }}
                className="roots-btn"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                  padding: "6px 11px",
                  borderRadius: 8,
                  background: isPlacingCustomPin ? "#D97706" : "#FFFFFF",
                  color: isPlacingCustomPin ? "#FFFFFF" : "#1B3A2B",
                  border: "1px solid #D1DDD0",
                  fontSize: 11.5,
                  fontWeight: 600,
                  boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
                }}
              >
                <PlusCircle size={13.5} />
                {isPlacingCustomPin ? "Cancel Pin Mode" : "Pin Custom Site"}
              </button>

              <button
                onClick={() => {
                  setIsPlacingCustomPin(false);
                  if (isMeasuringHectares) {
                    setIsMeasuringHectares(false);
                    setMeasurePoints([]);
                  } else {
                    setIsMeasuringHectares(true);
                  }
                }}
                className="roots-btn"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                  padding: "6px 11px",
                  borderRadius: 8,
                  background: isMeasuringHectares ? "#B45309" : "#FFFFFF",
                  color: isMeasuringHectares ? "#FFFFFF" : "#1B3A2B",
                  border: "1px solid #D1DDD0",
                  fontSize: 11.5,
                  fontWeight: 600,
                  boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
                }}
              >
                {isMeasuringHectares ? "Cancel Measure" : "Measure Hectare"}
              </button>

              <button
                onClick={handleUseMyGps}
                className="roots-btn"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                  padding: "6px 11px",
                  borderRadius: 8,
                  background: "#FFFFFF",
                  color: "#1B3A2B",
                  border: "1px solid #D1DDD0",
                  fontSize: 11.5,
                  fontWeight: 600,
                  boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
                }}
                title="Drop a pin at your current device GPS location in Ormoc City"
              >
                Use My GPS
              </button>
            </>
          )}

          <button
            onClick={() => setShowHeatMap(!showHeatMap)}
            className="roots-btn"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              padding: "6px 10px",
              borderRadius: 8,
              background: showHeatMap ? "#EF4444" : "#FFFFFF",
              color: showHeatMap ? "#FFFFFF" : "#4B5563",
              border: "1px solid #D1DDD0",
              fontSize: 11.5,
              fontWeight: 600,
              boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
            }}
            title="Toggle Ormoc Urban Heat Island layer"
          >
            <Flame size={13.5} />
            Heat Island
          </button>

          <button
            onClick={() => setShowSoilOverlay(!showSoilOverlay)}
            className="roots-btn"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              padding: "6px 10px",
              borderRadius: 8,
              background: showSoilOverlay ? "#2F6F4E" : "#FFFFFF",
              color: showSoilOverlay ? "#FFFFFF" : "#4B5563",
              border: "1px solid #D1DDD0",
              fontSize: 11.5,
              fontWeight: 600,
              boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
            }}
            title="Color Ormoc parcels by soil classification"
          >
            <Layers size={13.5} />
            Soil Types
          </button>

          {mapMode === "gis" && (
            <button
              onClick={() =>
                setTileLayerMode((m) => (m === "street" ? "satellite" : "street"))
              }
              className="roots-btn"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 5,
                padding: "6px 10px",
                borderRadius: 8,
                background: tileLayerMode === "satellite" ? "#1E3A8A" : "#FFFFFF",
                color: tileLayerMode === "satellite" ? "#FFFFFF" : "#4B5563",
                border: "1px solid #D1DDD0",
                fontSize: 11.5,
                fontWeight: 600,
                boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
              }}
              title="Toggle Street Map / Satellite Imagery"
            >
              <Satellite size={13.5} />
              {tileLayerMode === "satellite" ? "Satellite" : "Street"}
            </button>
          )}

          <button
            onClick={() => setMapMode((m) => (m === "gis" ? "schematic" : "gis"))}
            className="roots-btn"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              padding: "6px 10px",
              borderRadius: 8,
              background: "#FFFFFF",
              color: "#1B3A2B",
              border: "1px solid #D1DDD0",
              fontSize: 11.5,
              fontWeight: 600,
              boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
            }}
            title="Switch between Live Ormoc GIS Map and Offline Vector Schematic"
          >
            {mapMode === "gis" ? <Compass size={13.5} /> : <Globe size={13.5} />}
            {mapMode === "gis" ? "Vector" : "Live GIS"}
          </button>
        </div>
      </div>

      {/* Hectare Survey Action Bar */}
      {isMeasuringHectares && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 8,
            padding: "7px 12px",
            borderRadius: 9,
            background: "#FFFBEB",
            border: "1px solid #FCD34D",
            fontSize: 12,
            color: "#78350F",
          }}
        >
          <span>
            <strong>Surveyed Area:</strong> {measuredHectares.toFixed(2)} ha ({measuredAreaM2.toLocaleString()} m² · {m2ToSqFt(measuredAreaM2).toLocaleString()} sq ft) · {measurePoints.length} boundary {measurePoints.length === 1 ? "point" : "points"}
          </span>
          <div style={{ display: "flex", gap: 6 }}>
            <button
              type="button"
              onClick={() => setMeasurePoints((prev) => prev.slice(0, -1))}
              disabled={measurePoints.length === 0}
              className="roots-btn"
              style={{ padding: "4px 9px", borderRadius: 6, background: "#FFFFFF", border: "1px solid #F59E0B", color: "#92400E", fontSize: 11.5, fontWeight: 600 }}
            >
              Undo Point
            </button>
            <button
              type="button"
              onClick={() => setMeasurePoints([])}
              disabled={measurePoints.length === 0}
              className="roots-btn"
              style={{ padding: "4px 9px", borderRadius: 6, background: "#FFFFFF", border: "1px solid #F59E0B", color: "#92400E", fontSize: 11.5, fontWeight: 600 }}
            >
              Clear
            </button>
            <button
              type="button"
              onClick={handleFinalizeMeasuredArea}
              disabled={measurePoints.length < 3}
              className="roots-btn"
              style={{ padding: "4px 11px", borderRadius: 6, background: measurePoints.length >= 3 ? "#2F6F4E" : "#CBD5E1", color: "#FFFFFF", fontSize: 11.5, fontWeight: 600 }}
            >
              Use Surveyed Area ({measuredHectares.toFixed(2)} ha)
            </button>
          </div>
        </div>
      )}

      {/* Map Viewport */}
      <div
        className="roots-map-viewport"
        style={{
          width: "100%",
          flex: 1,
          minHeight: 0,
          overflow: "hidden",
          borderRadius: 14,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          cursor: isPlacingCustomPin || isMeasuringHectares ? "crosshair" : "default",
        }}
      >
        {mapMode === "gis" ? (
          <div
            ref={leafletContainerRef}
            data-testid="roots-leaflet-map"
            className={`roots-leaflet-map-el ${isPlacingCustomPin || isMeasuringHectares ? "roots-pinning-cursor" : ""}`}
            style={{
              width: "100%",
              height: "100%",
              flex: 1,
              alignSelf: "stretch",
              borderRadius: 14,
              border: "1px solid #D8E3D4",
              boxShadow: "0 8px 24px -4px rgba(0, 0, 0, 0.08)",
              cursor: isPlacingCustomPin || isMeasuringHectares ? "crosshair" : "grab",
            }}
          />
        ) : (
          <svg
            data-testid="roots-map-canvas"
            viewBox="0 0 900 600"
            onClick={handleSvgMapClick}
            style={{
              width: "100%",
              height: "100%",
              maxWidth: 960,
              maxHeight: 640,
              background: "#F0F5ED",
              borderRadius: 14,
              border: "1px solid #D8E3D4",
              boxShadow: "0 8px 24px -4px rgba(0, 0, 0, 0.08)",
              transform: `scale(${zoomLevel})`,
              transition: "transform 0.2s ease-out",
            }}
          >
            <defs>
              <linearGradient id="riverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#C4DFEE" />
                <stop offset="100%" stopColor="#A8CEE2" />
              </linearGradient>

              <linearGradient id="bayGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#B8D9EA" />
                <stop offset="100%" stopColor="#94C5DF" />
              </linearGradient>

              <radialGradient id="heatGradient" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#EF4444" stopOpacity="0.45" />
                <stop offset="60%" stopColor="#F97316" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
              </radialGradient>

              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#E2EADF" strokeWidth="0.8" />
              </pattern>
            </defs>

            {/* Background Grid */}
            <rect width="900" height="600" fill="url(#grid)" />

            {/* Ormoc Bay Coastline */}
            <polygon points={ORMOC_BAY_POINTS} fill="url(#bayGrad)" stroke="#7EB1CD" strokeWidth="1.5" />
            <text
              x="290"
              y="555"
              fill="#3F7492"
              fontSize="13"
              fontWeight="700"
              letterSpacing="0.16em"
              style={{ pointerEvents: "none", userSelect: "none" }}
            >
              ORMOC BAY COASTAL WATERS
            </text>

            {/* Anilao River Corridor */}
            <polygon
              points={RIVER_POINTS}
              fill="url(#riverGrad)"
              stroke="#92BDD5"
              strokeWidth="1.5"
            />
            <text
              x="618"
              y="220"
              fill="#4E809B"
              fontSize="11"
              fontWeight="600"
              letterSpacing="0.08em"
              transform="rotate(78, 618, 220)"
              style={{ pointerEvents: "none", userSelect: "none" }}
            >
              ANILAO RIVER CORRIDOR
            </text>

            {/* Road Network */}
            {ROADS.map((r) => (
              <g key={r.id}>
                <line
                  x1={r.x1}
                  y1={r.y1}
                  x2={r.x2}
                  y2={r.y2}
                  stroke="#CAD7C5"
                  strokeWidth={24}
                  strokeLinecap="round"
                />
                <line
                  x1={r.x1}
                  y1={r.y1}
                  x2={r.x2}
                  y2={r.y2}
                  stroke="#DDE6DA"
                  strokeWidth={18}
                  strokeLinecap="round"
                />
                <line
                  x1={r.x1}
                  y1={r.y1}
                  x2={r.x2}
                  y2={r.y2}
                  stroke="#FFFFFF"
                  strokeWidth={1.5}
                  strokeDasharray="8 6"
                />
              </g>
            ))}

            {/* Ormoc City Plaza & WLC Core */}
            <rect
              x={PARK.x}
              y={PARK.y}
              width={PARK.w}
              height={PARK.h}
              fill="#D5E8D6"
              stroke="#BDDAC0"
              strokeWidth="2"
              rx={8}
            />
            <g transform={`translate(${PARK.x + PARK.w / 2}, ${PARK.y + PARK.h / 2})`}>
              <circle r="22" fill="#C2DEC5" opacity="0.6" />
              <text
                y="-4"
                textAnchor="middle"
                fontSize="12"
                fontWeight="600"
                fill="#3A6342"
                fontFamily="'Fraunces', serif"
              >
                Ormoc Plaza &amp; WLC
              </text>
              <text y="12" textAnchor="middle" fontSize="9.5" fill="#527D5B">
                Civic Ecological Core
              </text>
            </g>

            {/* Heat Island Overlay Layer */}
            {showHeatMap && (
              <g style={{ transition: "opacity 0.3s ease" }}>
                {HEAT_ISLAND_ZONES.map((zone, idx) => (
                  <g key={idx}>
                    <circle cx={zone.x} cy={zone.y} r={zone.r} fill="url(#heatGradient)" />
                    <text
                      x={zone.x}
                      y={zone.y + 4}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="600"
                      fill="#DC2626"
                      opacity="0.85"
                      style={{ pointerEvents: "none" }}
                    >
                      High Heat Zone
                    </text>
                  </g>
                ))}
              </g>
            )}

            {/* Open / Vacant Ormoc Parcels */}
            {parcels.map((pc) => {
              const isOccupied = occupiedParcelIds.has(pc.id);
              if (isOccupied) return null;

              const isDraftingThis = draftParcel?.id === pc.id;
              const isClickable = role === "submitter";
              const soilMeta = SOIL_PROFILES[pc.soil] || SOIL_PROFILES.loam;

              let fillColor = "#FFFFFF";
              let strokeColor = "#B7C7B2";

              if (showSoilOverlay) {
                fillColor = soilMeta.color + "25";
                strokeColor = soilMeta.color;
              } else if (isDraftingThis) {
                fillColor = "#FEF3C7";
                strokeColor = "#D97706";
              }

              return (
                <g
                  key={pc.id}
                  style={{
                    cursor: isPlacingCustomPin
                      ? "crosshair"
                      : isClickable
                      ? "pointer"
                      : "default",
                  }}
                  onClick={() => {
                    if (isPlacingCustomPin) return;
                    if (isClickable) onSelectDraftParcel(pc);
                  }}
                >
                  <rect
                    className={isClickable ? "parcel-shape" : ""}
                    x={pc.x}
                    y={pc.y}
                    width={pc.w}
                    height={pc.h}
                    fill={fillColor}
                    stroke={strokeColor}
                    strokeDasharray={isDraftingThis ? "none" : "6 4"}
                    strokeWidth={isDraftingThis ? 2.5 : 1.5}
                    rx={5}
                  />
                  <text
                    x={pc.x + pc.w / 2}
                    y={pc.y + pc.h / 2 - 5}
                    textAnchor="middle"
                    fontSize={10.5}
                    fontWeight="600"
                    fill="#4D5D53"
                    style={{ pointerEvents: "none" }}
                  >
                    {pc.label.length > 20 ? pc.label.slice(0, 18) + "…" : pc.label}
                  </text>
                  <text
                    x={pc.x + pc.w / 2}
                    y={pc.y + pc.h / 2 + 10}
                    textAnchor="middle"
                    fontSize={9}
                    fill="#78887E"
                    style={{ pointerEvents: "none" }}
                  >
                    {soilMeta.label} · Open
                  </text>
                </g>
              );
            })}

            {/* Proposal Sites & Pins (render selected last so label stays on top) */}
            {[...proposals]
              .sort((a, b) => (a.id === selectedId ? 1 : b.id === selectedId ? -1 : 0))
              .map((p) => {
              const parcel = p.parcel || parcels.find((pc) => pc.id === p.parcelId) || {
                x: 410,
                y: 310,
                w: 110,
                h: 75,
              };
              const meta = STATUS_META[p.status] || STATUS_META.pending;
              const isSelected = selectedId === p.id;
              const cx = parcel.x + parcel.w / 2;
              const cy = parcel.y + parcel.h / 2;

              return (
                <g
                  key={p.id}
                  className="pin"
                  onClick={() => {
                    if (isPlacingCustomPin) return;
                    onSelectProposal(p.id);
                  }}
                  transform={`translate(${cx}, ${cy})`}
                  style={{ cursor: isPlacingCustomPin ? "crosshair" : "pointer" }}
                >
                  <rect
                    x={-parcel.w / 2}
                    y={-parcel.h / 2}
                    width={parcel.w}
                    height={parcel.h}
                    fill={isSelected ? "#FFFFFF" : meta.bg}
                    stroke={isSelected ? meta.color : meta.border}
                    strokeWidth={isSelected ? 2.5 : 1.5}
                    rx={6}
                    style={{
                      filter: isSelected
                        ? "drop-shadow(0 4px 8px rgba(0,0,0,0.15))"
                        : "none",
                      transition: "all 0.15s ease",
                    }}
                  />

                  {isSelected && (
                    <circle
                      r={18}
                      fill="none"
                      stroke={meta.color}
                      strokeWidth={2}
                      opacity={0.4}
                      style={{ animation: "pulse 1.8s infinite ease-in-out" }}
                    />
                  )}

                  <circle className="ring" r={12} fill={meta.color} opacity={0.2} />
                  <circle r={6.5} fill={meta.color} />

                  <rect
                    x={-72}
                    y={-parcel.h / 2 - 24}
                    width={144}
                    height={18}
                    fill="#FFFFFF"
                    stroke={isSelected ? meta.color : "#D1DDD0"}
                    strokeWidth={isSelected ? 1.5 : 1}
                    rx={4}
                  />
                  <text
                    x={0}
                    y={-parcel.h / 2 - 11}
                    textAnchor="middle"
                    fontSize={10.5}
                    fontWeight={600}
                    fill="#1E2A23"
                    style={{ pointerEvents: "none" }}
                  >
                    {p.name.length > 20 ? p.name.slice(0, 18) + "…" : p.name}
                  </text>
                </g>
              );
            })}
            {measurePoints.length > 0 && (
              <g style={{ pointerEvents: "none" }}>
                {measurePoints.length >= 3 ? (
                  <polygon
                    points={measurePoints.map((pt) => `${pt.x},${pt.y}`).join(" ")}
                    fill="rgba(245, 158, 11, 0.22)"
                    stroke="#D97706"
                    strokeWidth={2.5}
                    strokeDasharray="6 4"
                  />
                ) : measurePoints.length === 2 ? (
                  <line
                    x1={measurePoints[0].x}
                    y1={measurePoints[0].y}
                    x2={measurePoints[1].x}
                    y2={measurePoints[1].y}
                    stroke="#D97706"
                    strokeWidth={2.5}
                    strokeDasharray="6 4"
                  />
                ) : null}
                {measurePoints.map((pt, idx) => (
                  <circle key={idx} cx={pt.x} cy={pt.y} r={5} fill="#D97706" stroke="#FFFFFF" strokeWidth={2} />
                ))}
              </g>
            )}
          </svg>
        )}

        {/* Bottom Map Overlay: Non-overlapping Zoom/Sector Controls & Legend */}
        <div
          style={{
            position: "absolute",
            bottom: 20,
            left: 12,
            right: 12,
            zIndex: 400,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            flexWrap: "wrap-reverse",
            gap: 8,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              gap: 6,
              pointerEvents: "auto",
              maxWidth: "100%",
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 3,
                background: "#FFFFFF",
                borderRadius: 8,
                border: "1px solid #D5E0D2",
                padding: 3,
                boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
              }}
            >
              <button
                onClick={handleZoomIn}
                className="roots-btn"
                style={{ padding: 5, background: "transparent", color: "#3A4A3E" }}
                title="Zoom In"
                aria-label="Zoom In"
              >
                <ZoomIn size={15} />
              </button>
              <button
                onClick={handleZoomOut}
                className="roots-btn"
                style={{ padding: 5, background: "transparent", color: "#3A4A3E" }}
                title="Zoom Out"
                aria-label="Zoom Out"
              >
                <ZoomOut size={15} />
              </button>
              <button
                onClick={handleResetZoom}
                className="roots-btn"
                style={{ padding: 5, background: "transparent", color: "#3A4A3E" }}
                title="Center on Ormoc City"
                aria-label="Reset Zoom"
              >
                <RotateCcw size={14} />
              </button>
            </div>

            {mapMode === "gis" && (
              <select
                aria-label="Jump to Ormoc Barangay"
                onChange={handleSectorJump}
                value={selectedSector}
                style={{
                  padding: "6px 9px",
                  borderRadius: 8,
                  border: "1px solid #D5E0D2",
                  background: "rgba(255,255,255,0.95)",
                  fontSize: 11,
                  fontWeight: 600,
                  color: "#1B3A2B",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                  maxWidth: 175,
                }}
              >
                {ORMOC_QUICK_SECTORS.map((sec, idx) => (
                  <option key={sec.label} value={String(idx)}>
                    Fly to: {sec.label}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div
            style={{
              pointerEvents: "auto",
              background: "rgba(255, 255, 255, 0.95)",
              backdropFilter: "blur(6px)",
              borderRadius: 8,
              border: "1px solid #D5E0D2",
              padding: "6px 10px",
              fontSize: 10.5,
              color: "#4B5A50",
              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 9,
              boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
              maxWidth: "100%",
            }}
          >
            <span style={{ fontWeight: 700, color: "#1B3A2B" }}>Ormoc City</span>
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <span style={{ width: 8, height: 8, borderRadius: 999, background: "#C98A2E" }} />
              <span>Pending</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <span style={{ width: 8, height: 8, borderRadius: 999, background: "#2F6F4E" }} />
              <span>Approved</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <span style={{ width: 8, height: 8, borderRadius: 999, background: "#9C4B3E" }} />
              <span>Declined</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <span
                style={{
                  width: 10,
                  height: 8,
                  borderRadius: 2,
                  border: "1px dashed #78887E",
                  background: "#FFF",
                }}
              />
              <span>Open Parcel</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
