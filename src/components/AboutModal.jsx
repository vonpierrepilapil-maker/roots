import React, { useEffect } from "react";
import { TreePine, X, ShieldCheck, Cpu, Target, Award } from "lucide-react";

export default function AboutModal({ isOpen, onClose }) {
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 99999,
        background: "rgba(18, 30, 22, 0.65)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "#FFFFFF",
          borderRadius: 14,
          maxWidth: 680,
          width: "100%",
          maxHeight: "90vh",
          overflowY: "auto",
          padding: "28px 32px",
          boxShadow: "0 20px 40px -10px rgba(0,0,0,0.25)",
          position: "relative",
          border: "1px solid #D5E2D2",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="roots-btn"
          style={{
            position: "absolute",
            top: 20,
            right: 20,
            background: "#F0F4EE",
            border: "none",
            borderRadius: 8,
            padding: 6,
            color: "#4A5A50",
            cursor: "pointer",
          }}
          aria-label="Close dialog"
        >
          <X size={18} />
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 10,
              background: "#1B3A2B",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <TreePine size={22} color="#9FD6B4" />
          </div>
          <div>
            <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 22, margin: 0, color: "#18261E" }}>
              ROOTS — Ormoc City Capstone Overview
            </h2>
            <div style={{ fontSize: 12.5, color: "#5A6B60" }}>
              Western Leyte College (CICTE BSIT 4A) &amp; CENRO Ormoc Portal
            </div>
          </div>
        </div>

        <div style={{ fontSize: 13.5, color: "#2E3B33", lineHeight: 1.6, marginBottom: 20 }}>
          <strong>ROOTS</strong> (Tree Survival &amp; Ecological Intelligence Portal) unites civic
          volunteers, Western Leyte College NSTP-CWTS drives, and CENRO Ormoc City foresters on a
          Supabase-backed GIS workflow to ensure native tree survival across Ormoc barangays and watersheds.
        </div>

        <div className="roots-two-col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 22 }}>
          <MethodPillar
            icon={Cpu}
            title="AI Ecological Viability Model"
            desc="Multi-factor scoring matching Ormoc loam, clay, sandy, and rocky soils to native Philippine hardwoods (Narra, Molave, Yakal, Banaba)."
          />
          <MethodPillar
            icon={Target}
            title="Ormoc Geofenced GIS"
            desc="Interactive Leaflet & vector cartography locked to Ormoc City boundaries, Anilao/Bao rivers, and heat island corridors."
          />
          <MethodPillar
            icon={ShieldCheck}
            title="CENRO Adjudication & QR"
            desc="Human-in-the-Loop municipal approval queue paired with contactless QR check-in for verifiable NSTP service hours."
          />
          <MethodPillar
            icon={Award}
            title="Drone Canopy Telemetry"
            desc="Post-planting aerial survey logs monitoring sapling survival percentages, NDVI vigor, and 30-year carbon sequestration."
          />
        </div>

        <div style={{ background: "#F5F8F4", borderRadius: 10, padding: "16px 18px", border: "1px solid #DFE7DD", marginBottom: 20 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: "#2F6F4E", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 8 }}>
            Core Demonstration Workflow
          </div>
          <ol style={{ margin: 0, paddingLeft: 20, fontSize: 13, color: "#3B4B40", lineHeight: 1.6 }}>
            <li><strong>Resident / NGO Mode:</strong> Select an Ormoc parcel or click &ldquo;Pin Custom Site&rdquo; anywhere inside Ormoc City.</li>
            <li><strong>Live AI Preview:</strong> Adjust planting area and native Philippine species to inspect carbon, runoff, and ₱ budget yields.</li>
            <li><strong>CENRO Forester Review:</strong> Switch to &ldquo;City Forester&rdquo; in the top bar to approve or decline sites with conditions.</li>
            <li><strong>Volunteer QR &amp; Drone Tabs:</strong> Schedule planting drives, scan QR check-ins, and log post-planting drone survival rates.</li>
          </ol>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <button
            onClick={onClose}
            className="roots-btn"
            style={{
              padding: "9px 20px",
              borderRadius: 8,
              background: "#2F6F4E",
              color: "#FFFFFF",
              fontWeight: 600,
              fontSize: 13,
            }}
          >
            Got It, Back to App
          </button>
        </div>
      </div>
    </div>
  );
}

function MethodPillar({ icon: Icon, title, desc }) {
  return (
    <div style={{ background: "#F8FAF7", borderRadius: 8, padding: "12px 14px", border: "1px solid #E3ECE0" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#2F6F4E", fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
        <Icon size={14} />
        {title}
      </div>
      <div style={{ fontSize: 12, color: "#5B6B60", lineHeight: 1.45 }}>{desc}</div>
    </div>
  );
}
