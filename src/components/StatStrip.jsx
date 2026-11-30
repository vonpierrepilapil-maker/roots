import React from "react";
import { FileText, Clock, CheckCircle2, Trees, Wind, Droplets } from "lucide-react";

export default function StatStrip({ counts, treesPledged, carbonPledged, stormwaterPledged }) {
  return (
    <div
      className="roots-stat-strip"
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
        background: "linear-gradient(180deg, #FFFFFF 0%, #F7FAF6 100%)",
        borderBottom: "1px solid #D8E4D5",
        boxShadow: "0 2px 6px rgba(21, 46, 32, 0.04)",
      }}
    >
      <StatItem
        icon={FileText}
        label="Proposals submitted"
        value={counts.all}
        accent="#1B2420"
      />
      <StatItem
        icon={Clock}
        label="Awaiting review"
        value={counts.pending}
        accent="#C98A2E"
      />
      <StatItem
        icon={CheckCircle2}
        label="Approved sites"
        value={counts.approved}
        accent="#2F6F4E"
      />
      <StatItem
        icon={Trees}
        label="Trees pledged"
        value={treesPledged.toLocaleString()}
        accent="#2F6F4E"
      />
      <StatItem
        icon={Wind}
        label="CO₂ offset / yr"
        value={`${carbonPledged.toLocaleString()} kg`}
        accent="#1F5D3E"
        subvalue={`~${(carbonPledged / 1000).toFixed(1)} metric tons`}
      />
      <StatItem
        icon={Droplets}
        label="Stormwater diverted"
        value={`${(stormwaterPledged / 1000).toFixed(1)}k gal/yr`}
        accent="#1F5D3E"
        last
      />
    </div>
  );
}

function StatItem({ icon: Icon, label, value, accent, subvalue, last }) {
  return (
    <div
      className="roots-stat-item"
      style={{
        padding: "12px 20px",
        borderRight: last ? "none" : "1px solid #EEF2EC",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 3 }}>
        <Icon size={14} color={accent} style={{ opacity: 0.85 }} />
        <span style={{ fontSize: 11.5, color: "#6B7B70", fontWeight: 500, letterSpacing: "0.01em" }}>
          {label}
        </span>
      </div>
      <div
        style={{
          fontFamily: "'Fraunces', serif",
          fontSize: 22,
          fontWeight: 650,
          fontVariantNumeric: "tabular-nums",
          color: accent || "#1B2420",
          lineHeight: 1.1,
        }}
      >
        {value}
      </div>
      {subvalue && (
        <span style={{ fontSize: 10.5, color: "#8B9A90", marginTop: 2 }}>{subvalue}</span>
      )}
    </div>
  );
}
