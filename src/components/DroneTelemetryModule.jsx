import React, { useState, useMemo, useEffect } from "react";
import { Radio, Camera, TreePine, Activity, Plus, CheckCircle2 } from "lucide-react";

export default function DroneTelemetryModule({ proposals, droneSurveys, onAddDroneSurvey }) {
  const approvedProposals = useMemo(
    () => proposals.filter((p) => p.status === "approved"),
    [proposals]
  );

  const [selectedProposalId, setSelectedProposalId] = useState(approvedProposals[0]?.id || "");
  const [droneModel, setDroneModel] = useState("DJI Mini 3 Pro (4K Orthomosaic)");
  const [pilotName, setPilotName] = useState("WLC-CENRO Aerial Survey Team");
  const [surveyDate, setSurveyDate] = useState("2026-11-29");
  const [altitudeM, setAltitudeM] = useState(45);
  const [saplingsPlanted, setSaplingsPlanted] = useState(24);
  const [saplingsSurviving, setSaplingsSurviving] = useState(22);
  const [canopyCoveragePct, setCanopyCoveragePct] = useState(32.5);
  const [ndviHealthIndex, setNdviHealthIndex] = useState(0.78);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (approvedProposals.length === 0) {
      if (selectedProposalId !== "") setSelectedProposalId("");
    } else if (!approvedProposals.some((p) => p.id === selectedProposalId)) {
      setSelectedProposalId(approvedProposals[0].id);
    }
  }, [approvedProposals, selectedProposalId]);

  const activeProposal =
    approvedProposals.find((p) => p.id === selectedProposalId) || approvedProposals[0] || null;

  const siteSurveys = useMemo(() => {
    const filtered = activeProposal
      ? droneSurveys.filter((s) => s.proposalId === activeProposal.id)
      : droneSurveys;
    return [...filtered].sort((a, b) =>
      String(b.surveyDate || "").localeCompare(String(a.surveyDate || ""))
    );
  }, [droneSurveys, activeProposal]);

  const latestSurvey = siteSurveys[0] || null;

  const previewPlanted = Math.max(1, Number(saplingsPlanted) || 1);
  const previewSurviving = Math.min(previewPlanted, Math.max(0, Number(saplingsSurviving) || 0));
  const previewSurvivalPct = Number(((previewSurviving / previewPlanted) * 100).toFixed(1));
  const previewCarbonKg = Number((previewSurviving * 22.4).toFixed(1));

  const avgSurvival =
    droneSurveys.length > 0
      ? (
          droneSurveys.reduce((sum, s) => sum + Number(s.survivalRatePct || 0), 0) /
          droneSurveys.length
        ).toFixed(1)
      : "0.0";

  function handleSubmitSurvey(e) {
    e.preventDefault();
    if (!activeProposal) return;

    const planted = Math.max(1, Math.round(Number(saplingsPlanted) || 1));
    const surviving = Math.min(planted, Math.max(0, Math.round(Number(saplingsSurviving) || 0)));
    const survivalRatePct = Number(((surviving / planted) * 100).toFixed(2));
    const estimatedCarbonKg = Number((surviving * 22.4).toFixed(2));
    const safeCanopy =
      canopyCoveragePct === "" || !Number.isFinite(Number(canopyCoveragePct))
        ? 0
        : Math.min(100, Math.max(0, Number(canopyCoveragePct)));
    const safeNdvi =
      ndviHealthIndex === "" || !Number.isFinite(Number(ndviHealthIndex))
        ? 0.72
        : Math.min(1, Math.max(0, Number(ndviHealthIndex)));
    const safeAltitude =
      altitudeM === "" || !Number.isFinite(Number(altitudeM))
        ? 45
        : Math.min(120, Math.max(15, Number(altitudeM)));

    onAddDroneSurvey({
      proposalId: activeProposal.id,
      surveyDate: surveyDate || new Date().toISOString().slice(0, 10),
      droneModel: droneModel.trim() || "DJI Mini 3 Pro",
      pilotName: pilotName.trim() || "WLC-CENRO Aerial Survey Team",
      altitudeM: safeAltitude,
      saplingsPlanted: planted,
      saplingsSurviving: surviving,
      survivalRatePct,
      canopyCoveragePct: safeCanopy,
      ndviHealthIndex: safeNdvi,
      estimatedCarbonKg,
      notes:
        notes.trim() ||
        `Orthomosaic survey over ${activeProposal.name} (${activeProposal.barangay}).`,
    });

    setNotes("");
  }

  return (
    <div className="roots-page-container" style={{ flex: 1, overflowY: "auto", padding: "28px 36px", background: "#F5F8F4" }}>
      <div style={{ maxWidth: 1120, margin: "0 auto" }}>
        <div style={{ marginBottom: 22 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#2F6F4E", fontSize: 13, fontWeight: 600 }}>
            <Radio size={16} />
            AERIAL PHOTOGRAMMETRY &amp; SAPLING SURVIVAL TELEMETRY
          </div>
          <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: 28, fontWeight: 700, color: "#16281E", margin: "6px 0 4px" }}>
            Drone Canopy Growth &amp; Survival Tracker
          </h1>
          <p style={{ fontSize: 14, color: "#5F7166", margin: 0 }}>
            Post-planting drone orthomosaic logs tracking Ormoc City sapling survival rates, crown density coverage, NDVI vigor, and verified CO₂ sequestration.
          </p>
        </div>

        {/* Summary KPI Strip */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 14, marginBottom: 22 }}>
          <TelemetryCard
            icon={CheckCircle2}
            label="Fleet Avg. Survival Rate"
            value={`${avgSurvival}%`}
            sub="Target benchmark: > 85% survival"
          />
          <TelemetryCard
            icon={Camera}
            label="Logged Drone Flights"
            value={droneSurveys.length}
            sub="Commercial 4K quadcopter flights"
          />
          <TelemetryCard
            icon={TreePine}
            label="Latest Canopy Coverage"
            value={latestSurvey ? `${latestSurvey.canopyCoveragePct}%` : "N/A"}
            sub={activeProposal ? activeProposal.barangay : "Select approved site"}
          />
          <TelemetryCard
            icon={Activity}
            label="NDVI Vegetation Vigor"
            value={latestSurvey ? latestSurvey.ndviHealthIndex : "N/A"}
            sub={latestSurvey ? `${latestSurvey.estimatedCarbonKg} kg CO₂ verified` : "No telemetry yet"}
          />
        </div>

        {/* Site Selector */}
        <div
          style={{
            background: "#FFFFFF",
            borderRadius: 12,
            border: "1px solid #DFE7DD",
            padding: "14px 18px",
            marginBottom: 20,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <span style={{ fontSize: 13, fontWeight: 600, color: "#1B3A2B" }}>
            Monitored Approved Ormoc Site:
          </span>
          {approvedProposals.length > 0 ? (
            <select
              value={activeProposal?.id || ""}
              onChange={(e) => setSelectedProposalId(e.target.value)}
              style={{
                padding: "8px 12px",
                borderRadius: 8,
                border: "1px solid #C7D4C3",
                fontSize: 13,
                minWidth: 0,
                width: "100%",
                maxWidth: 460,
                fontWeight: 500,
              }}
            >
              {approvedProposals.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {p.barangay} ({p.treeCount} target trees)
                </option>
              ))}
            </select>
          ) : (
            <span style={{ fontSize: 12.5, color: "#9C4B3E" }}>
              Approve a site proposal first to log drone telemetry surveys.
            </span>
          )}
        </div>

        <div className="roots-two-col" style={{ display: "grid", gridTemplateColumns: "1fr 1.15fr", gap: 20, alignItems: "start" }}>
          {/* Log New Drone Survey Form */}
          <form
            onSubmit={handleSubmitSurvey}
            style={{
              background: "#FFFFFF",
              borderRadius: 12,
              border: "1px solid #DFE7DD",
              padding: "18px 20px",
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            <h3 style={{ fontFamily: "'Fraunces', serif", fontSize: 17, margin: 0, color: "#18261E" }}>
              Log Aerial Survey Telemetry
            </h3>

            <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 8 }}>
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 600, color: "#3A4B3E", display: "block", marginBottom: 3 }}>
                  Drone Hardware
                </label>
                <input
                  type="text"
                  value={droneModel}
                  onChange={(e) => setDroneModel(e.target.value)}
                  style={{ width: "100%", padding: "7px 9px", borderRadius: 7, border: "1px solid #C7D4C3", fontSize: 12.5 }}
                />
              </div>
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 600, color: "#3A4B3E", display: "block", marginBottom: 3 }}>
                  Survey Date
                </label>
                <input
                  type="date"
                  required
                  value={surveyDate}
                  onChange={(e) => setSurveyDate(e.target.value)}
                  style={{ width: "100%", boxSizing: "border-box", padding: "7px 9px", borderRadius: 7, border: "1px solid #C7D4C3", fontSize: 12.5 }}
                />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 8 }}>
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 600, color: "#3A4B3E", display: "block", marginBottom: 3 }}>
                  Pilot / Operator
                </label>
                <input
                  type="text"
                  value={pilotName}
                  onChange={(e) => setPilotName(e.target.value)}
                  style={{ width: "100%", padding: "7px 9px", borderRadius: 7, border: "1px solid #C7D4C3", fontSize: 12.5 }}
                />
              </div>
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 600, color: "#3A4B3E", display: "block", marginBottom: 3 }}>
                  Altitude (m)
                </label>
                <input
                  type="number"
                  min={15}
                  max={120}
                  value={altitudeM}
                  onChange={(e) => setAltitudeM(e.target.value)}
                  style={{ width: "100%", padding: "7px 9px", borderRadius: 7, border: "1px solid #C7D4C3", fontSize: 12.5 }}
                />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 600, color: "#3A4B3E", display: "block", marginBottom: 3 }}>
                  Saplings Planted
                </label>
                <input
                  type="number"
                  min={1}
                  value={saplingsPlanted}
                  onChange={(e) => setSaplingsPlanted(e.target.value)}
                  style={{ width: "100%", padding: "7px 9px", borderRadius: 7, border: "1px solid #C7D4C3", fontSize: 12.5 }}
                />
              </div>
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 600, color: "#3A4B3E", display: "block", marginBottom: 3 }}>
                  Saplings Surviving
                </label>
                <input
                  type="number"
                  min={0}
                  value={saplingsSurviving}
                  onChange={(e) => setSaplingsSurviving(e.target.value)}
                  style={{ width: "100%", padding: "7px 9px", borderRadius: 7, border: "1px solid #C7D4C3", fontSize: 12.5 }}
                />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 600, color: "#3A4B3E", display: "block", marginBottom: 3 }}>
                  Canopy Coverage (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min={0}
                  max={100}
                  value={canopyCoveragePct}
                  onChange={(e) => setCanopyCoveragePct(e.target.value)}
                  style={{ width: "100%", padding: "7px 9px", borderRadius: 7, border: "1px solid #C7D4C3", fontSize: 12.5 }}
                />
              </div>
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 600, color: "#3A4B3E", display: "block", marginBottom: 3 }}>
                  NDVI Health Index (0-1)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min={0}
                  max={1}
                  value={ndviHealthIndex}
                  onChange={(e) => setNdviHealthIndex(e.target.value)}
                  style={{ width: "100%", padding: "7px 9px", borderRadius: 7, border: "1px solid #C7D4C3", fontSize: 12.5 }}
                />
              </div>
            </div>

            <div>
              <label style={{ fontSize: 11.5, fontWeight: 600, color: "#3A4B3E", display: "block", marginBottom: 3 }}>
                Photogrammetry Observations
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Crown density notes, mortality flags, weeding needed..."
                style={{ width: "100%", padding: "7px 9px", borderRadius: 7, border: "1px solid #C7D4C3", fontSize: 12.5 }}
              />
            </div>

            <div
              style={{
                background: "#F5F8F4",
                border: "1px solid #DFE7DD",
                borderRadius: 8,
                padding: "8px 10px",
                fontSize: 11.5,
                color: "#2F3B33",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span>
                Calculated Survival: <strong style={{ color: previewSurvivalPct >= 85 ? "#2F6F4E" : "#C98A2E" }}>{previewSurvivalPct}%</strong>
              </span>
              <span>
                Est. CO₂: <strong>{previewCarbonKg} kg/yr</strong>
              </span>
            </div>

            <button
              type="submit"
              disabled={!activeProposal}
              className="roots-btn"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                padding: "10px 14px",
                borderRadius: 8,
                background: "#2F6F4E",
                color: "#FFFFFF",
                fontWeight: 600,
                fontSize: 13,
                marginTop: 4,
              }}
            >
              <Plus size={15} />
              Save Drone Survey Telemetry
            </button>
          </form>

          {/* Survey History & Survival Bars */}
          <div style={{ background: "#FFFFFF", borderRadius: 12, border: "1px solid #DFE7DD", padding: "18px 20px" }}>
            <h3 style={{ fontFamily: "'Fraunces', serif", fontSize: 17, margin: "0 0 12px", color: "#18261E" }}>
              Aerial Survey History &amp; Survival Telemetry
            </h3>

            {siteSurveys.length === 0 ? (
              <div style={{ padding: "28px 16px", textAlign: "center", fontSize: 13, color: "#7B8C80", background: "#F8FAF7", borderRadius: 8 }}>
                No drone survey records logged for this site yet.
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {siteSurveys.map((s) => (
                  <div
                    key={s.id}
                    style={{
                      borderRadius: 10,
                      border: "1px solid #E1EBE0",
                      background: "#FAFDF9",
                      padding: "14px 16px",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 8 }}>
                      <div>
                        <strong style={{ fontSize: 13.5, color: "#18261E" }}>{s.surveyDate}</strong>
                        <span style={{ fontSize: 11.5, color: "#6A7B70", marginLeft: 8 }}>
                          {s.droneModel} · {s.altitudeM}m AGL
                        </span>
                      </div>
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: 700,
                          padding: "3px 9px",
                          borderRadius: 999,
                          background: s.survivalRatePct >= 85 ? "#E8F5E9" : "#FFF8E1",
                          color: s.survivalRatePct >= 85 ? "#2F6F4E" : "#C98A2E",
                        }}
                      >
                        {s.survivalRatePct}% Survival ({s.saplingsSurviving}/{s.saplingsPlanted})
                      </span>
                    </div>

                    {/* Survival & Canopy Bars */}
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 8 }}>
                      <div>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#5F7166", marginBottom: 3 }}>
                          <span>Sapling Survival</span>
                          <strong>{s.survivalRatePct}%</strong>
                        </div>
                        <div style={{ height: 6, background: "#E5ECE2", borderRadius: 999 }}>
                          <div style={{ width: `${Math.min(100, s.survivalRatePct)}%`, height: "100%", background: "#2F6F4E", borderRadius: 999 }} />
                        </div>
                      </div>
                      <div>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#5F7166", marginBottom: 3 }}>
                          <span>Canopy Coverage</span>
                          <strong>{s.canopyCoveragePct}%</strong>
                        </div>
                        <div style={{ height: 6, background: "#E5ECE2", borderRadius: 999 }}>
                          <div style={{ width: `${Math.min(100, s.canopyCoveragePct)}%`, height: "100%", background: "#1B3A2B", borderRadius: 999 }} />
                        </div>
                      </div>
                    </div>

                    <div style={{ display: "flex", flexWrap: "wrap", gap: 10, fontSize: 11.5, color: "#3A4B3E", marginBottom: 6 }}>
                      <span>NDVI: <strong>{s.ndviHealthIndex}</strong></span>
                      <span>Verified Carbon: <strong>{s.estimatedCarbonKg} kg CO₂/yr</strong></span>
                      <span>Pilot: {s.pilotName}</span>
                    </div>

                    {s.notes && (
                      <div style={{ fontSize: 12, color: "#4A5A50", lineHeight: 1.45, background: "#FFFFFF", padding: "8px 10px", borderRadius: 6, border: "1px solid #E5EDE3" }}>
                        {s.notes}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function TelemetryCard({ icon: Icon, label, value, sub }) {
  return (
    <div style={{ background: "#FFFFFF", borderRadius: 12, padding: "16px 18px", border: "1px solid #DFE7DD" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#6A7B70", fontSize: 12, marginBottom: 4 }}>
        <Icon size={15} color="#2F6F4E" />
        <span style={{ fontWeight: 500 }}>{label}</span>
      </div>
      <div style={{ fontFamily: "'Fraunces', serif", fontSize: 22, fontWeight: 700, color: "#18261E" }}>{value}</div>
      <div style={{ fontSize: 11, color: "#8A9A90", marginTop: 2 }}>{sub}</div>
    </div>
  );
}
