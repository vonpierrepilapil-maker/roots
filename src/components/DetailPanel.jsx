import React, { useState, useEffect } from "react";
import {
  Check,
  X,
  Leaf,
  Droplets,
  Wind,
  Trees,
  Banknote,
  Printer,
  Trash2,
  FileCheck,
  Edit3,
  MapPin,
  QrCode,
} from "lucide-react";
import { STATUS_META } from "../data/defaultProposals.js";

export default function DetailPanel({
  proposal,
  role,
  onApprove,
  onReject,
  onDeleteProposal,
  onOpenVolunteerTab,
}) {
  const [reviewNotes, setReviewNotes] = useState(proposal?.reviewerNotes || "");
  const [conditions, setConditions] = useState(proposal?.reviewConditions || "");
  const [isEditingDecision, setIsEditingDecision] = useState(false);

  useEffect(() => {
    setReviewNotes(proposal?.reviewerNotes || "");
    setConditions(proposal?.reviewConditions || "");
    setIsEditingDecision(false);
  }, [proposal?.id, proposal?.reviewerNotes, proposal?.reviewConditions]);

  if (!proposal) {
    return (
      <div style={{ padding: "40px 20px", textAlign: "center", color: "#7B8C80", fontSize: 13 }}>
        Select an Ormoc City site proposal to view AI ecological intelligence and CENRO review controls.
      </div>
    );
  }

  const meta = STATUS_META[proposal.status] || STATUS_META.pending;
  const isPending = proposal.status === "pending";

  function handleApprove() {
    onApprove(proposal.id, reviewNotes, conditions);
    setIsEditingDecision(false);
  }

  function handleReject() {
    onReject(proposal.id, reviewNotes, conditions);
    setIsEditingDecision(false);
  }

  function handlePrint() {
    window.print();
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Header & Status */}
      <div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              fontSize: 11.5,
              fontWeight: 600,
              color: meta.color,
              background: meta.bg,
              border: `1px solid ${meta.border}`,
              padding: "4px 10px",
              borderRadius: 999,
            }}
          >
            {meta.label}
          </span>

          <button
            onClick={handlePrint}
            className="roots-btn no-print"
            title="Print or save as PDF"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              padding: "4px 8px",
              borderRadius: 6,
              background: "#F5F8F4",
              border: "1px solid #DCE6D8",
              fontSize: 11.5,
              color: "#5B6B60",
            }}
          >
            <Printer size={13} />
            Print
          </button>
        </div>

        <h2
          style={{
            fontFamily: "'Fraunces', serif",
            fontSize: 20,
            fontWeight: 650,
            color: "#18261E",
            margin: "8px 0 4px",
            lineHeight: 1.25,
          }}
        >
          {proposal.name}
        </h2>

        <div style={{ fontSize: 12, color: "#6A7B70", display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 3, color: "#2F6F4E", fontWeight: 600 }}>
            <MapPin size={12} /> {proposal.barangay || proposal.parcel?.barangay || "Ormoc City"}
          </span>
          <span>•</span>
          <span>{proposal.parcel?.label}</span>
          <span>•</span>
          <span>{(Number(proposal.size || 0) / 10000).toFixed(2)} ha ({proposal.size} m² · {Math.round(Number(proposal.size || 0) * 10.7639).toLocaleString()} sq ft)</span>
        </div>

        <div style={{ fontSize: 11.5, color: "#7B8C80", marginTop: 3 }}>
          By {proposal.submittedBy}
          {proposal.lat && proposal.lng && (
            <span style={{ marginLeft: 8, fontFamily: "'JetBrains Mono', monospace", fontSize: 10.5 }}>
              [{Number(proposal.lat).toFixed(4)}°N, {Number(proposal.lng).toFixed(4)}°E]
            </span>
          )}
        </div>
      </div>

      {/* Narrative Notes */}
      <div
        style={{
          background: "#F9FAF8",
          borderRadius: 8,
          border: "1px solid #E5EDE3",
          padding: "10px 12px",
          fontSize: 12.5,
          color: "#2E3B33",
          lineHeight: 1.45,
        }}
      >
        <strong style={{ display: "block", fontSize: 11, color: "#687B6F", marginBottom: 3 }}>
          COMMUNITY PROPOSAL RATIONALE
        </strong>
        {proposal.notes || "No notes submitted."}
      </div>

      {/* Target Species Tags */}
      {((proposal.selectedSpecies && proposal.selectedSpecies.length > 0) ||
        (proposal.recommendedSpecies && proposal.recommendedSpecies.length > 0)) && (
        <div>
          <span style={{ fontSize: 11, color: "#687B6F", fontWeight: 600, textTransform: "uppercase" }}>
            {proposal.selectedSpecies && proposal.selectedSpecies.length > 0
              ? "Proposed Native Species"
              : "AI Recommended Species for Ormoc Site"}
          </span>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginTop: 4 }}>
            {(proposal.selectedSpecies && proposal.selectedSpecies.length > 0
              ? proposal.selectedSpecies
              : proposal.recommendedSpecies.map((s) => s.name || s)
            ).map((s, idx) => (
              <span
                key={idx}
                style={{
                  fontSize: 11.5,
                  padding: "3px 8px",
                  borderRadius: 6,
                  background: "#E8F5E9",
                  color: "#2E7D32",
                  fontWeight: 500,
                  border: "1px solid #C8E6C9",
                }}
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* AI Ecological Intelligence Card */}
      <div
        style={{
          background: "#F5F8F4",
          border: "1px solid #DFE7DD",
          borderRadius: 12,
          padding: "14px 16px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#2F6F4E", fontWeight: 600, fontSize: 12 }}>
            <Leaf size={14} />
            AI Ecological Intelligence
          </div>
          <span
            style={{
              fontFamily: "'Fraunces', serif",
              fontSize: 22,
              fontWeight: 700,
              color:
                proposal.score >= 75 ? "#2F6F4E" : proposal.score >= 55 ? "#C98A2E" : "#9C4B3E",
            }}
          >
            {proposal.score}
            <span style={{ fontSize: 12, fontWeight: 500, color: "#6A7B70" }}>/100</span>
          </span>
        </div>

        {/* Viability Subscores */}
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
          <SubscoreRow
            label="Soil Compatibility"
            score={proposal.subscores?.soilCompatibility || proposal.score}
            hint={proposal.profile?.label || "Loam"}
          />
          <SubscoreRow
            label="Urban Heat Island Cooling"
            score={proposal.subscores?.heatMitigation || Math.round(proposal.score * 0.9)}
            hint={`-${proposal.coolingCelsius || 1.8}°C ambient`}
          />
          <SubscoreRow
            label="Stormwater Infiltration"
            score={proposal.subscores?.stormwaterRetention || Math.round(proposal.score * 0.95)}
            hint={`${((proposal.stormwaterLiters || 0) / 1000).toFixed(1)}k L/yr`}
          />
          <SubscoreRow
            label="Biodiversity & Habitat"
            score={proposal.subscores?.biodiversity || Math.round(proposal.score * 0.85)}
            hint="Native Leyte corridor"
          />
        </div>

        {/* Quantified Yield Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 8,
            marginTop: 14,
            paddingTop: 12,
            borderTop: "1px solid #E1EBE0",
          }}
        >
          <YieldCard
            icon={Trees}
            label="Mature Tree Canopy"
            value={`~${proposal.treeCount} trees`}
          />
          <YieldCard
            icon={Wind}
            label="Carbon Sequestration"
            value={`${proposal.carbon} kg/yr`}
            sub={`${proposal.carbon25YrTons || ((proposal.carbon * 25) / 1000).toFixed(1)}t lifetime`}
          />
          <YieldCard
            icon={Droplets}
            label="Stormwater Intercepted"
            value={`${((proposal.stormwaterLiters || 0) / 1000).toFixed(1)}k L/yr`}
            sub={`${((proposal.stormwaterGallons || 0) / 1000).toFixed(1)}k gal/yr`}
          />
          <YieldCard
            icon={Banknote}
            label="Est. Nursery Budget"
            value={`₱${(proposal.totalEstimatedCost || proposal.treeCount * 260).toLocaleString()}`}
          />
        </div>
      </div>

      {/* Quick shortcut for Approved sites to manage Volunteer Drive */}
      {proposal.status === "approved" && onOpenVolunteerTab && (
        <button
          onClick={onOpenVolunteerTab}
          className="roots-btn no-print"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            padding: "8px 12px",
            borderRadius: 8,
            background: "#EDF5EB",
            border: "1px solid #C4DFC0",
            color: "#1B3A2B",
            fontSize: 12,
            fontWeight: 600,
          }}
        >
          <QrCode size={14} />
          Manage Planting Drive &amp; QR Check-In
        </button>
      )}

      {/* Reviewer / Decision History Section */}
      {proposal.reviewedAt && (
        <div
          style={{
            background: meta.bg,
            border: `1px solid ${meta.border}`,
            borderRadius: 10,
            padding: "12px 14px",
            fontSize: 12.5,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
            <span style={{ fontWeight: 600, color: meta.color, display: "flex", alignItems: "center", gap: 5 }}>
              <FileCheck size={14} /> Official CENRO Review Record
            </span>
            <span style={{ fontSize: 11, color: "#6A7B70" }}>{proposal.reviewedAt}</span>
          </div>

          <div style={{ color: "#2B3C31", marginTop: 4 }}>
            <strong>Reviewer:</strong> {proposal.reviewedBy || "CENRO Ormoc City Forester"}
          </div>

          {proposal.reviewerNotes && (
            <div style={{ marginTop: 4, color: "#3B4D41" }}>
              <strong>Notes:</strong> {proposal.reviewerNotes}
            </div>
          )}

          {proposal.reviewConditions && (
            <div style={{ marginTop: 4, color: "#854D0E", background: "#FEF9C3", padding: "4px 8px", borderRadius: 6 }}>
              <strong>Condition:</strong> {proposal.reviewConditions}
            </div>
          )}
        </div>
      )}

      {/* Interactive Review Actions (For Reviewer Role) */}
      {role === "reviewer" && (
        <div
          style={{
            background: "#FFFFFF",
            border: "1px solid #DFE7DD",
            borderRadius: 10,
            padding: "14px 16px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: "#1B3A2B" }}>
              CENRO FORESTER ADJUDICATION
            </span>
            {!isPending && (
              <button
                type="button"
                onClick={() => setIsEditingDecision(!isEditingDecision)}
                className="roots-btn"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                  fontSize: 11,
                  fontWeight: 600,
                  color: isEditingDecision ? "#9C4B3E" : "#2F6F4E",
                  background: isEditingDecision ? "#FBEFEC" : "#EDF5EB",
                  padding: "3px 8px",
                  borderRadius: 6,
                  border: isEditingDecision ? "1px solid #F5C2BC" : "1px solid #C4DFC0",
                }}
              >
                <Edit3 size={12} />
                {isEditingDecision ? "Cancel Edit" : "Amend Decision"}
              </button>
            )}
          </div>

          {isPending || isEditingDecision ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div>
                <label style={{ fontSize: 11, color: "#6B7B70", display: "block", marginBottom: 3 }}>
                  Review Rationale / Field Notes:
                </label>
                <textarea
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  placeholder="Detail soil test results, utility checks, or site rationale..."
                  rows={2}
                  style={{
                    width: "100%",
                    padding: "7px 9px",
                    borderRadius: 6,
                    border: "1px solid #D0DDD0",
                    fontSize: 12,
                    boxSizing: "border-box",
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: 11, color: "#6B7B70", display: "block", marginBottom: 3 }}>
                  Special Conditions / Planting Requirements (Optional):
                </label>
                <input
                  type="text"
                  value={conditions}
                  onChange={(e) => setConditions(e.target.value)}
                  placeholder="e.g. Root barrier required, Monsoon planting window"
                  style={{
                    width: "100%",
                    padding: "7px 9px",
                    borderRadius: 6,
                    border: "1px solid #D0DDD0",
                    fontSize: 12,
                    boxSizing: "border-box",
                  }}
                />
              </div>

              <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
                <button
                  className="roots-btn"
                  onClick={handleApprove}
                  style={{
                    flex: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                    padding: "9px 0",
                    borderRadius: 7,
                    background: "#2F6F4E",
                    color: "#FFFFFF",
                    fontWeight: 600,
                    fontSize: 13,
                  }}
                >
                  <Check size={15} /> Approve Site
                </button>
                <button
                  className="roots-btn"
                  onClick={handleReject}
                  style={{
                    flex: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                    padding: "9px 0",
                    borderRadius: 7,
                    background: "#FBEFEC",
                    color: "#9C4B3E",
                    border: "1px solid #F5C2BC",
                    fontWeight: 600,
                    fontSize: 13,
                  }}
                >
                  <X size={15} /> Decline Site
                </button>
              </div>
            </div>
          ) : (
            <div style={{ fontSize: 12, color: "#5A6B60", lineHeight: 1.45 }}>
              This proposal has been officially adjudicated ({meta.label}). Click{" "}
              <strong>Amend Decision</strong> above to modify notes, conditions, or verdict.
            </div>
          )}
        </div>
      )}

      {/* Submitter Actions (Withdraw / Delete) */}
      {role === "submitter" && (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 8 }}>
          <span style={{ fontSize: 11.5, color: "#7B8C80" }}>
            Submitted by Ormoc community
          </span>
          <button
            onClick={() => onDeleteProposal(proposal.id)}
            className="roots-btn"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 4,
              padding: "5px 10px",
              borderRadius: 6,
              background: "transparent",
              color: "#9C4B3E",
              fontSize: 11.5,
              fontWeight: 500,
            }}
            title="Withdraw this proposal"
          >
            <Trash2 size={13} /> Withdraw Proposal
          </button>
        </div>
      )}
    </div>
  );
}

function SubscoreRow({ label, score, hint }) {
  const color = score >= 75 ? "#2F6F4E" : score >= 55 ? "#C98A2E" : "#9C4B3E";
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, marginBottom: 3 }}>
        <span style={{ color: "#4B5A50" }}>{label}</span>
        <div style={{ display: "flex", gap: 6 }}>
          {hint && <span style={{ color: "#7B8C80", fontSize: 10.5 }}>{hint}</span>}
          <strong style={{ color }}>{score}%</strong>
        </div>
      </div>
      <div style={{ height: 5, background: "#E5ECE2", borderRadius: 999 }}>
        <div
          style={{
            width: `${Math.min(100, Math.max(5, score))}%`,
            height: "100%",
            background: color,
            borderRadius: 999,
          }}
        />
      </div>
    </div>
  );
}

function YieldCard({ icon: Icon, label, value, sub }) {
  return (
    <div
      style={{
        background: "#FFFFFF",
        borderRadius: 8,
        padding: "8px 10px",
        border: "1px solid #E3ECE0",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 5, color: "#6A7B70", fontSize: 10.5, marginBottom: 2 }}>
        <Icon size={12} color="#2F6F4E" />
        <span>{label}</span>
      </div>
      <div style={{ fontWeight: 600, fontSize: 13, color: "#1E2C22" }}>{value}</div>
      {sub && <div style={{ fontSize: 10, color: "#8A9A90", marginTop: 1 }}>{sub}</div>}
    </div>
  );
}
