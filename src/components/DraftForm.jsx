import React, { useState, useEffect, useRef } from "react";
import { Sprout, Leaf, Trees, Wind, Droplets, Sparkles, Check, MapPin } from "lucide-react";
import { SOIL_PROFILES } from "../data/soilProfiles.js";
import { scoreParcel } from "../utils/scoringEngine.js";

export default function DraftForm({
  parcel,
  name,
  setName,
  size,
  setSize,
  notes,
  setNotes,
  onSubmit,
  onCancel,
}) {
  const [soilType, setSoilType] = useState(parcel?.soil || "loam");
  const [submitterName, setSubmitterName] = useState("WLC Volunteer / Resident");
  const [volunteerHours, setVolunteerHours] = useState(25);
  const [selectedSpecies, setSelectedSpecies] = useState([]);
  const submittingRef = useRef(false);

  useEffect(() => {
    setSoilType(parcel?.soil || "loam");
    setSelectedSpecies([]);
    submittingRef.current = false;
  }, [parcel?.id, parcel?.soil]);

  const currentParcel = { ...parcel, soil: soilType };
  const preview = scoreParcel(
    currentParcel,
    size,
    name || "Ormoc Planting Site",
    selectedSpecies
  );
  const profile = SOIL_PROFILES[soilType] || SOIL_PROFILES.loam;

  function toggleSpecies(spName) {
    if (selectedSpecies.includes(spName)) {
      setSelectedSpecies(selectedSpecies.filter((s) => s !== spName));
    } else {
      setSelectedSpecies([...selectedSpecies, spName]);
    }
  }

  function handleSubmit(e) {
    if (e && e.preventDefault) e.preventDefault();
    const formEl = e?.currentTarget?.form || e?.currentTarget;
    if (formEl && typeof formEl.reportValidity === "function" && !formEl.reportValidity()) {
      return;
    }
    if (submittingRef.current || !name.trim()) return;
    submittingRef.current = true;

    const parsedSize = Number(size);
    const safeSize = Number.isFinite(parsedSize)
      ? Math.min(50000, Math.max(20, Math.round(parsedSize)))
      : 400;
    const parsedHours = Number(volunteerHours);
    const safeHours =
      volunteerHours === "" || !Number.isFinite(parsedHours)
        ? 25
        : Math.min(500, Math.max(0, Math.round(parsedHours)));

    onSubmit({
      name: name.trim(),
      size: safeSize,
      notes: notes.trim() || "Proactive Ormoc City urban reforestation proposal.",
      soil: soilType,
      submitterName: submitterName.trim() || "WLC Volunteer / Resident",
      volunteerHours: safeHours,
      selectedSpecies: selectedSpecies.length > 0 ? selectedSpecies : profile.species.slice(0, 2),
    });
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#2F6F4E", fontSize: 11.5, fontWeight: 600 }}>
          <Sprout size={14} />
          NEW ORMOC SITE PROPOSAL DRAFT
        </div>
        <h3
          style={{
            fontFamily: "'Fraunces', serif",
            fontSize: 19,
            fontWeight: 650,
            margin: "4px 0 3px",
            color: "#18261E",
          }}
        >
          {parcel.label}
        </h3>
        <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11.5, color: "#2F6F4E", fontWeight: 600, marginBottom: 4 }}>
          <MapPin size={12} />
          <span>{parcel.barangay || "Ormoc City, Leyte"}</span>
          {parcel.lat && parcel.lng && (
            <span style={{ color: "#7B8C80", fontWeight: 400, fontFamily: "'JetBrains Mono', monospace", fontSize: 10.5 }}>
              ({Number(parcel.lat).toFixed(4)}°N, {Number(parcel.lng).toFixed(4)}°E)
            </span>
          )}
        </div>
        <p style={{ fontSize: 12, color: "#6A7B70", margin: 0 }}>
          {profile.label} soil — {profile.note}
        </p>
      </div>

      {/* Site Name Input */}
      <div>
        <label style={{ fontSize: 12, fontWeight: 600, color: "#3A4B3E", display: "block", marginBottom: 4 }}>
          Site Name <span style={{ color: "#DC2626" }}>*</span>
        </label>
        <input
          type="text"
          aria-label="Site Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. WLC Bonifacio Shade Corridor"
          required
          style={{
            width: "100%",
            padding: "8px 10px",
            borderRadius: 7,
            border: "1px solid #C7D4C3",
            fontSize: 13,
            boxSizing: "border-box",
            background: "#FFFFFF",
          }}
        />
      </div>

      {/* Soil Type Selection (custom parcels can adjust observed field soil) */}
      {parcel.isCustom && (
        <div>
          <label style={{ fontSize: 12, fontWeight: 600, color: "#3A4B3E", display: "block", marginBottom: 4 }}>
            Observed Soil Profile (Field Kit)
          </label>
          <select
            value={soilType}
            onChange={(e) => setSoilType(e.target.value)}
            style={{
              width: "100%",
              padding: "7px 10px",
              borderRadius: 7,
              border: "1px solid #C7D4C3",
              fontSize: 12.5,
              background: "#FFFFFF",
            }}
          >
            {Object.values(SOIL_PROFILES).map((s) => (
              <option key={s.id} value={s.id}>
                {s.label} ({s.drainage} drainage)
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Planting Area (Hectares & m²) */}
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12, marginBottom: 4 }}>
          <span style={{ fontWeight: 600, color: "#3A4B3E" }}>Planting Area</span>
          <span style={{ fontWeight: 700, color: "#2F6F4E" }}>
            {(Number(size) / 10000).toFixed(2)} ha ({Number(size).toLocaleString()} m² · {Math.round(Number(size) * 10.7639).toLocaleString()} sq ft)
          </span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 110px", gap: 8, alignItems: "center" }}>
          <input
            type="range"
            min={80}
            max={Math.max(1200, Number(size) || 1200)}
            step={10}
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
            style={{ width: "100%", accentColor: "#2F6F4E" }}
          />
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <input
              type="number"
              aria-label="Area in hectares"
              min={0.01}
              max={5}
              step={0.01}
              value={Number((Number(size || 0) / 10000).toFixed(2))}
              onChange={(e) => {
                const ha = Number(e.target.value);
                if (Number.isFinite(ha) && ha > 0) {
                  setSize(Math.min(50000, Math.max(20, Math.round(ha * 10000))));
                }
              }}
              style={{ width: "100%", padding: "4px 6px", borderRadius: 6, border: "1px solid #C7D4C3", fontSize: 12 }}
            />
            <span style={{ fontSize: 11, fontWeight: 600, color: "#5F7166" }}>ha</span>
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10.5, color: "#8A9A90", marginTop: 2 }}>
          <span>0.01 ha (Pocket)</span>
          <span>0.06 ha (Grove)</span>
          <span>0.12+ ha (Watershed)</span>
        </div>
      </div>

      {/* Target Native Species Selector */}
      <div>
        <label style={{ fontSize: 12, fontWeight: 600, color: "#3A4B3E", display: "block", marginBottom: 5 }}>
          Native Philippine Species (Select Preferences)
        </label>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {profile.species.map((sp) => {
            const isChecked = selectedSpecies.includes(sp);
            return (
              <button
                type="button"
                key={sp}
                onClick={() => toggleSpecies(sp)}
                className="roots-btn"
                style={{
                  padding: "4px 8px",
                  borderRadius: 6,
                  fontSize: 11.5,
                  fontWeight: 500,
                  background: isChecked ? "#2F6F4E" : "#EDF3EA",
                  color: isChecked ? "#FFFFFF" : "#324438",
                  border: isChecked ? "1px solid #2F6F4E" : "1px solid #D5E2D2",
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                }}
              >
                {isChecked && <Check size={12} />}
                {sp}
              </button>
            );
          })}
        </div>
      </div>

      {/* Notes / Rationale */}
      <div>
        <label style={{ fontSize: 12, fontWeight: 600, color: "#3A4B3E", display: "block", marginBottom: 4 }}>
          Community Rationale &amp; Objectives
        </label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          placeholder="Why is this Ormoc site beneficial? e.g., pedestrian shade deficit, Anilao flood mitigation..."
          style={{
            width: "100%",
            padding: "7px 9px",
            borderRadius: 7,
            border: "1px solid #C7D4C3",
            fontSize: 12.5,
            boxSizing: "border-box",
            resize: "vertical",
          }}
        />
      </div>

      {/* Submitter Info & Volunteer Hours */}
      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 8 }}>
        <div>
          <label style={{ fontSize: 11.5, fontWeight: 500, color: "#5A6B60", display: "block", marginBottom: 3 }}>
            Submitted By
          </label>
          <input
            type="text"
            value={submitterName}
            onChange={(e) => setSubmitterName(e.target.value)}
            style={{
              width: "100%",
              padding: "6px 8px",
              borderRadius: 6,
              border: "1px solid #C7D4C3",
              fontSize: 12,
              boxSizing: "border-box",
            }}
          />
        </div>
        <div>
          <label style={{ fontSize: 11.5, fontWeight: 500, color: "#5A6B60", display: "block", marginBottom: 3 }}>
            Volunteer Hours
          </label>
          <input
            type="number"
            min={0}
            max={500}
            value={volunteerHours}
            onChange={(e) => setVolunteerHours(e.target.value)}
            style={{
              width: "100%",
              padding: "6px 8px",
              borderRadius: 6,
              border: "1px solid #C7D4C3",
              fontSize: 12,
              boxSizing: "border-box",
            }}
          />
        </div>
      </div>

      {/* Live AI Ecological Intelligence Preview */}
      <div
        style={{
          background: "#F5F8F4",
          border: "1px solid #D5E3D2",
          borderRadius: 10,
          padding: "12px 14px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
          <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11.5, fontWeight: 600, color: "#2F6F4E" }}>
            <Sparkles size={13} />
            Live AI Viability Engine
          </span>
          <span
            style={{
              fontFamily: "'Fraunces', serif",
              fontSize: 18,
              fontWeight: 700,
              color: preview.score >= 75 ? "#2F6F4E" : "#C98A2E",
            }}
          >
            {preview.score} / 100
          </span>
        </div>

        <div style={{ height: 5, background: "#E2EAE0", borderRadius: 999, marginBottom: 10 }}>
          <div
            style={{
              width: `${preview.score}%`,
              height: "100%",
              background: preview.score >= 75 ? "#2F6F4E" : "#C98A2E",
              borderRadius: 999,
              transition: "width 0.2s ease",
            }}
          />
        </div>

        <div style={{ fontSize: 11.5, color: "#5A6B60", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <Trees size={12} color="#2F6F4E" /> ~{preview.treeCount} mature trees
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <Wind size={12} color="#2F6F4E" /> {preview.carbon} kg CO₂ / yr
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <Droplets size={12} color="#2F6F4E" /> ~{(preview.stormwaterLiters / 1000).toFixed(1)}k L runoff
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <Leaf size={12} color="#2F6F4E" /> -{preview.coolingCelsius}°C cooling
          </div>
        </div>
        <div style={{ fontSize: 11, color: "#5A6B60", marginTop: 8, paddingTop: 6, borderTop: "1px solid #E1EBE0" }}>
          Est. Budget: <strong>₱{preview.totalEstimatedCost.toLocaleString()}</strong> · Dispatch:{" "}
          <strong>{preview.toolAllocation.volunteersNeeded} volunteers</strong> ({preview.toolAllocation.shovelsAndAugers} spades)
        </div>
      </div>

      {/* Action Buttons */}
      <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
        <button
          type="submit"
          className="roots-btn"
          onClick={handleSubmit}
          disabled={!name.trim()}
          style={{
            flex: 1,
            padding: "10px 0",
            borderRadius: 8,
            background: name.trim() ? "#2F6F4E" : "#B3C4B0",
            color: "#FFFFFF",
            fontWeight: 600,
            fontSize: 13.5,
            cursor: name.trim() ? "pointer" : "not-allowed",
            transition: "all 0.15s ease",
          }}
        >
          Submit Proposal
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="roots-btn"
          style={{
            padding: "10px 16px",
            borderRadius: 8,
            background: "#F0F4EE",
            color: "#5B6B60",
            fontWeight: 600,
            fontSize: 13,
          }}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
