import React, { useState, useMemo, useEffect } from "react";
import { Radio, Camera, TreePine, Activity, Plus, CheckCircle2, Upload } from "lucide-react";
import { uploadCanopyPhoto } from "../services/rootsRepository.js";

/**
 * Pure-software BSIT Computer Vision helper:
 * Computes Green Canopy Coverage % and Excess Greenness (ExG) vigor index
 * from any uploaded field photo using HTML5 Canvas pixel analysis.
 */
function analyzeFieldPhotoPixels(img) {
  const canvas = document.createElement("canvas");
  const maxDim = 240;
  const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
  canvas.width = Math.max(1, Math.round((img.width || 100) * scale));
  canvas.height = Math.max(1, Math.round((img.height || 100) * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const totalPixels = data.length / 4;
  if (totalPixels === 0) return null;

  let greenPixels = 0;
  let exgSum = 0;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const exg = 2 * g - r - b;
    if (exg > 18 && g > r && g > b) {
      greenPixels++;
    }
    exgSum += Math.max(0, Math.min(1, (exg + 255) / 510));
  }

  const canopyPct = Number(((greenPixels / totalPixels) * 100).toFixed(1));
  const vigorIndex = Number((exgSum / totalPixels).toFixed(2));
  return { canopyPct, vigorIndex };
}

export default function DroneTelemetryModule({ proposals, droneSurveys, onAddDroneSurvey }) {
  const approvedProposals = useMemo(
    () => proposals.filter((p) => p.status === "approved"),
    [proposals]
  );

  const [selectedProposalId, setSelectedProposalId] = useState(approvedProposals[0]?.id || "");
  const [droneModel, setDroneModel] = useState("Smartphone Field Photo + ExG CV");
  const [pilotName, setPilotName] = useState("WLC BSIT / CENRO Field Auditor");
  const [surveyDate, setSurveyDate] = useState("2026-12-01");
  const [saplingsPlanted, setSaplingsPlanted] = useState(24);
  const [saplingsSurviving, setSaplingsSurviving] = useState(22);
  const [canopyCoveragePct, setCanopyCoveragePct] = useState(32.5);
  const [ndviHealthIndex, setNdviHealthIndex] = useState(0.78);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState("");
  const [selectedPhotoFile, setSelectedPhotoFile] = useState(null);
  const [photoAnalysisNote, setPhotoAnalysisNote] = useState("");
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

  function handlePhotoUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedPhotoFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      setPhotoPreviewUrl(dataUrl);
      const img = new Image();
      img.onload = () => {
        const res = analyzeFieldPhotoPixels(img);
        if (res) {
          setCanopyCoveragePct(res.canopyPct);
          setNdviHealthIndex(res.vigorIndex);
          setPhotoAnalysisNote(
            `Auto-analyzed "${file.name}": ${res.canopyPct}% green canopy coverage, ${res.vigorIndex} ExG vigor.`
          );
        }
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }

  async function handleSubmitSurvey(e) {
    e.preventDefault();
    if (!activeProposal) return;

    let uploadedUrl = photoPreviewUrl || "";
    if (selectedPhotoFile) {
      const upRes = await uploadCanopyPhoto(selectedPhotoFile);
      if (upRes?.ok && upRes.publicUrl) {
        uploadedUrl = upRes.publicUrl;
      }
    }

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

    onAddDroneSurvey({
      proposalId: activeProposal.id,
      surveyDate: surveyDate || new Date().toISOString().slice(0, 10),
      droneModel: droneModel.trim() || "Smartphone Field Photo + ExG CV",
      pilotName: pilotName.trim() || "WLC BSIT / CENRO Field Auditor",
      altitudeM: 2,
      saplingsPlanted: planted,
      saplingsSurviving: surviving,
      survivalRatePct,
      canopyCoveragePct: safeCanopy,
      ndviHealthIndex: safeNdvi,
      estimatedCarbonKg,
      notes:
        notes.trim() ||
        photoAnalysisNote ||
        `Field survival & canopy audit over ${activeProposal.name} (${activeProposal.barangay}).`,
      photoUrl: uploadedUrl,
    });

    setNotes("");
    setSelectedPhotoFile(null);
    setPhotoPreviewUrl("");
    setPhotoAnalysisNote("");
  }

  return (
    <div className="roots-page-container" style={{ flex: 1, overflowY: "auto", padding: "28px 36px", background: "#F5F8F4" }}>
      <div style={{ maxWidth: 1120, margin: "0 auto" }}>
        <div style={{ marginBottom: 22 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#2F6F4E", fontSize: 13, fontWeight: 600 }}>
            <Radio size={16} />
            PURE-SOFTWARE CANOPY CV, GIS VIGOR &amp; SAPLING SURVIVAL AUDIT
          </div>
          <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: 28, fontWeight: 700, color: "#16281E", margin: "6px 0 4px" }}>
            Canopy Growth &amp; Survival Audit
          </h1>
          <p style={{ fontSize: 14, color: "#5F7166", margin: 0 }}>
            Upload a smartphone field photo for in-browser Greenness (ExG) &amp; Canopy Coverage analysis, log sapling survival counts, and track GIS vegetation vigor across Ormoc City.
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
            label="Logged Field Audits"
            value={droneSurveys.length}
            sub="Photo CV & survival logs"
          />
          <TelemetryCard
            icon={TreePine}
            label="Latest Canopy Coverage"
            value={latestSurvey ? `${latestSurvey.canopyCoveragePct}%` : "N/A"}
            sub={activeProposal ? activeProposal.barangay : "Select approved site"}
          />
          <TelemetryCard
            icon={Activity}
            label="Vegetation Vigor (ExG/NDVI)"
            value={latestSurvey ? latestSurvey.ndviHealthIndex : "N/A"}
            sub={latestSurvey ? `${latestSurvey.estimatedCarbonKg} kg CO₂ verified` : "No audits yet"}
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
                  {p.name} — {(Number(p.size || 0) / 10000).toFixed(2)} ha ({p.treeCount} target trees)
                </option>
              ))}
            </select>
          ) : (
            <span style={{ fontSize: 12.5, color: "#9C4B3E" }}>
              Approve a site proposal first to log canopy &amp; survival audits.
            </span>
          )}
        </div>

        <div className="roots-two-col" style={{ display: "grid", gridTemplateColumns: "1fr 1.15fr", gap: 20, alignItems: "start" }}>
          {/* Log New Canopy & Survival Audit Form */}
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
              Log Canopy &amp; Survival Audit
            </h3>

            {/* In-Browser Photo Canopy Analyzer */}
            <div style={{ background: "#F5F8F4", border: "1px dashed #9FC29A", borderRadius: 9, padding: "10px 12px" }}>
              <label style={{ fontSize: 11.5, fontWeight: 600, color: "#1B3A2B", display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                <Upload size={14} color="#2F6F4E" />
                In-Browser Photo Canopy Analyzer (Optional)
              </label>
              <input type="file" accept="image/*" onChange={handlePhotoUpload} style={{ fontSize: 11.5, width: "100%" }} />
              {photoPreviewUrl && (
                <img
                  src={photoPreviewUrl}
                  alt="Field canopy preview"
                  style={{ marginTop: 8, maxHeight: 90, borderRadius: 6, objectFit: "cover", border: "1px solid #D5E2D2" }}
                />
              )}
              {photoAnalysisNote && (
                <div style={{ fontSize: 11, color: "#2F6F4E", fontWeight: 600, marginTop: 4 }}>{photoAnalysisNote}</div>
              )}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 8 }}>
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 600, color: "#3A4B3E", display: "block", marginBottom: 3 }}>
                  Verification Method / Device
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
                  Audit Date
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

            <div>
              <label style={{ fontSize: 11.5, fontWeight: 600, color: "#3A4B3E", display: "block", marginBottom: 3 }}>
                Field Auditor / Coordinator
              </label>
              <input
                type="text"
                value={pilotName}
                onChange={(e) => setPilotName(e.target.value)}
                style={{ width: "100%", padding: "7px 9px", borderRadius: 7, border: "1px solid #C7D4C3", fontSize: 12.5 }}
              />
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
                  Vegetation Vigor (0-1)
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
                Field Observations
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
              Save Canopy &amp; Survival Audit
            </button>
          </form>

          {/* Audit History & Survival Bars */}
          <div style={{ background: "#FFFFFF", borderRadius: 12, border: "1px solid #DFE7DD", padding: "18px 20px" }}>
            <h3 style={{ fontFamily: "'Fraunces', serif", fontSize: 17, margin: "0 0 12px", color: "#18261E" }}>
              Audit History &amp; Survival Telemetry
            </h3>

            {siteSurveys.length === 0 ? (
              <div style={{ padding: "28px 16px", textAlign: "center", fontSize: 13, color: "#7B8C80", background: "#F8FAF7", borderRadius: 8 }}>
                No canopy &amp; survival audits logged for this site yet.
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
                          {s.droneModel}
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

                    <div style={{ display: "flex", gap: 14, flexWrap: "wrap", fontSize: 11.5, color: "#3A4B3E", marginBottom: 6 }}>
                      <span>Vigor: <strong>{s.ndviHealthIndex}</strong></span>
                      <span>Verified Carbon: <strong>{s.estimatedCarbonKg} kg CO₂/yr</strong></span>
                      <span>Auditor: {s.pilotName}</span>
                    </div>

                    {s.notes && (
                      <div style={{ fontSize: 12, color: "#4A5A50", lineHeight: 1.45, background: "#FFFFFF", padding: "8px 10px", borderRadius: 6, border: "1px solid #E5EDE3" }}>
                        {s.notes}
                      </div>
                    )}
                    {s.photoUrl && (
                      <img
                        src={s.photoUrl}
                        alt={`Canopy audit ${s.surveyDate}`}
                        style={{ marginTop: 8, maxHeight: 120, borderRadius: 7, objectFit: "cover", border: "1px solid #D5E2D2" }}
                      />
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
