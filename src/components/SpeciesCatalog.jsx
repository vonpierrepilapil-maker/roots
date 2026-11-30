import React, { useState, useMemo } from "react";
import { Search, BookOpen, Wind, Droplets } from "lucide-react";
import { SPECIES_CATALOG } from "../data/species.js";
import { SOIL_PROFILES } from "../data/soilProfiles.js";

export default function SpeciesCatalog() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSoil, setSelectedSoil] = useState("all");

  const filteredSpecies = useMemo(() => {
    return SPECIES_CATALOG.filter((sp) => {
      const matchesSoil = selectedSoil === "all" || sp.soils.includes(selectedSoil);
      if (!matchesSoil) return false;

      if (!searchTerm.trim()) return true;
      const q = searchTerm.toLowerCase();
      return (
        sp.name.toLowerCase().includes(q) ||
        sp.scientificName.toLowerCase().includes(q) ||
        sp.category.toLowerCase().includes(q) ||
        sp.description.toLowerCase().includes(q)
      );
    });
  }, [searchTerm, selectedSoil]);

  return (
    <div
      className="roots-page-container"
      style={{
        flex: 1,
        overflowY: "auto",
        padding: "28px 36px",
        background: "#F5F8F4",
      }}
    >
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#2F6F4E", fontSize: 13, fontWeight: 600 }}>
            <BookOpen size={16} />
            CENRO ORMOC &amp; LEYTE RAINFORESTATION FIELD GUIDE
          </div>
          <h1
            style={{
              fontFamily: "'Fraunces', serif",
              fontSize: 28,
              fontWeight: 700,
              color: "#16281E",
              margin: "6px 0 6px",
            }}
          >
            Native Tree Species Catalog
          </h1>
          <p style={{ fontSize: 14, color: "#5F7166", margin: 0, maxWidth: 800 }}>
            Botanical index of indigenous Philippine and Leyte-adapted tree species evaluated by the ROOTS AI engine for Ormoc City canopy restoration and typhoon resilience.
          </p>
        </div>

        {/* Toolbar: Search & Soil Filters */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 12,
            justifyContent: "space-between",
            alignItems: "center",
            background: "#FFFFFF",
            padding: "14px 18px",
            borderRadius: 10,
            border: "1px solid #DFE7DD",
            marginBottom: 24,
          }}
        >
          <div style={{ position: "relative", minWidth: 260, flex: 1, maxWidth: 400 }}>
            <Search size={15} color="#8A9A90" style={{ position: "absolute", left: 11, top: 10 }} />
            <input
              type="text"
              placeholder="Search Philippine species, genus, or site..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: "100%",
                padding: "8px 10px 8px 32px",
                borderRadius: 7,
                border: "1px solid #D1DDD0",
                fontSize: 13,
                boxSizing: "border-box",
                background: "#F8FAF7",
              }}
            />
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: "#6A7B70" }}>Filter Soil:</span>
            {["all", "loam", "clay", "sandy", "rocky"].map((soil) => {
              const isActive = selectedSoil === soil;
              return (
                <button
                  key={soil}
                  onClick={() => setSelectedSoil(soil)}
                  className="roots-btn"
                  style={{
                    padding: "6px 12px",
                    borderRadius: 6,
                    fontSize: 12,
                    fontWeight: 600,
                    textTransform: "capitalize",
                    background: isActive ? "#1B3A2B" : "#EDF3EA",
                    color: isActive ? "#FFFFFF" : "#4B5B50",
                    border: "none",
                  }}
                >
                  {soil}
                </button>
              );
            })}
          </div>
        </div>

        {/* Species Cards Grid */}
        {filteredSpecies.length === 0 ? (
          <div
            style={{
              background: "#FFFFFF",
              borderRadius: 12,
              border: "1px dashed #C7D4C3",
              padding: "42px 24px",
              textAlign: "center",
              color: "#5F7166",
            }}
          >
            <div style={{ fontFamily: "'Fraunces', serif", fontSize: 18, fontWeight: 600, color: "#18261E", marginBottom: 6 }}>
              No native species match your filters
            </div>
            <p style={{ fontSize: 13, margin: "0 0 14px" }}>
              Try clearing the search query or selecting &ldquo;All&rdquo; soil classifications.
            </p>
            <button
              onClick={() => {
                setSearchTerm("");
                setSelectedSoil("all");
              }}
              className="roots-btn"
              style={{
                padding: "8px 16px",
                borderRadius: 8,
                background: "#2F6F4E",
                color: "#FFFFFF",
                fontSize: 12.5,
                fontWeight: 600,
              }}
            >
              Reset Species Filters
            </button>
          </div>
        ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
            gap: 20,
          }}
        >
          {filteredSpecies.map((sp) => (
            <div
              key={sp.id}
              style={{
                background: "#FFFFFF",
                borderRadius: 12,
                border: "1px solid #DFE7DD",
                padding: "20px 22px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                boxShadow: "0 2px 6px rgba(0,0,0,0.03)",
                transition: "transform 0.15s ease, box-shadow 0.15s ease",
              }}
            >
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                  <div>
                    <h3
                      style={{
                        fontFamily: "'Fraunces', serif",
                        fontSize: 19,
                        fontWeight: 650,
                        color: "#18261E",
                        margin: 0,
                      }}
                    >
                      {sp.name}
                    </h3>
                    <div style={{ fontSize: 12, fontStyle: "italic", color: "#6A7B70" }}>
                      {sp.scientificName}
                    </div>
                  </div>

                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      padding: "3px 8px",
                      borderRadius: 6,
                      background: "#E8F5E9",
                      color: "#2E7D32",
                      border: "1px solid #C8E6C9",
                    }}
                  >
                    {sp.category}
                  </span>
                </div>

                <p style={{ fontSize: 12.5, color: "#4A5A50", lineHeight: 1.45, margin: "10px 0 14px" }}>
                  {sp.description}
                </p>

                <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 12 }}>
                  <span style={{ fontSize: 11, color: "#7B8C80", fontWeight: 500 }}>Compatible Soils:</span>
                  {sp.soils.map((s) => (
                    <span
                      key={s}
                      style={{
                        fontSize: 10.5,
                        fontWeight: 600,
                        padding: "2px 6px",
                        borderRadius: 4,
                        background: SOIL_PROFILES[s]?.color + "20",
                        color: SOIL_PROFILES[s]?.color || "#2F6F4E",
                        textTransform: "capitalize",
                      }}
                    >
                      {s}
                    </span>
                  ))}
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 12, color: "#3A4B40", borderTop: "1px solid #EEF3EC", paddingTop: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "#7B8C80" }}>Mature Dimensions:</span>
                    <span style={{ fontWeight: 500 }}>{sp.matureHeight} (spread {sp.canopySpread})</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "#7B8C80" }}>Drought Tolerance:</span>
                    <span style={{ fontWeight: 500 }}>{sp.droughtTolerance}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "#7B8C80" }}>Wildlife Value:</span>
                    <span style={{ fontWeight: 500, fontSize: 11, textAlign: "right" }}>{sp.wildlifeValue}</span>
                  </div>
                  {sp.bestFor && (
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                      <span style={{ color: "#7B8C80", flexShrink: 0 }}>Ormoc Sites:</span>
                      <span style={{ fontWeight: 500, fontSize: 11, textAlign: "right", color: "#2F6F4E" }}>{sp.bestFor}</span>
                    </div>
                  )}
                </div>
              </div>

              <div
                style={{
                  marginTop: 16,
                  paddingTop: 12,
                  borderTop: "1px solid #EEF3EC",
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 8,
                }}
              >
                <div style={{ background: "#F6FAF6", padding: "6px 10px", borderRadius: 6, border: "1px solid #E1EBE0" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10.5, color: "#6A7B70" }}>
                    <Wind size={11} color="#2F6F4E" /> CO₂ Absorption
                  </div>
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: "#1B3A2B", marginTop: 2 }}>
                    {sp.carbonPerYear} kg / yr
                  </div>
                </div>

                <div style={{ background: "#F6FAF6", padding: "6px 10px", borderRadius: 6, border: "1px solid #E1EBE0" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10.5, color: "#6A7B70" }}>
                    <Droplets size={11} color="#2F6F4E" /> Stormwater
                  </div>
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: "#1B3A2B", marginTop: 2 }}>
                    {Math.round(sp.stormwaterGalPerYear * 3.785).toLocaleString()} L / yr
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        )}
      </div>
    </div>
  );
}
