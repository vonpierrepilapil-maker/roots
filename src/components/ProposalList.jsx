import React, { useState, useMemo } from "react";
import { Search, ArrowUpDown, Trees } from "lucide-react";
import { STATUS_META } from "../data/defaultProposals.js";

export default function ProposalList({
  proposals,
  selectedId,
  onSelectProposal,
  filter,
  setFilter,
  counts,
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("newest"); // 'newest' | 'score' | 'size' | 'trees'

  const filteredAndSorted = useMemo(() => {
    const result = proposals.filter((p) => {
      const matchesFilter = filter === "all" || p.status === filter;
      if (!matchesFilter) return false;
      if (!searchTerm.trim()) return true;

      const q = searchTerm.toLowerCase();
      const name = (p.name || "").toLowerCase();
      const submitter = (p.submittedBy || "").toLowerCase();
      const parcelLabel = (p.parcel?.label || "").toLowerCase();
      const barangay = (p.barangay || p.parcel?.barangay || "").toLowerCase();
      const soil = (p.parcel?.soil || "").toLowerCase();

      return (
        name.includes(q) ||
        submitter.includes(q) ||
        parcelLabel.includes(q) ||
        barangay.includes(q) ||
        soil.includes(q)
      );
    });

    return [...result].sort((a, b) => {
      if (sortBy === "score") return (b.score || 0) - (a.score || 0);
      if (sortBy === "size") return (b.size || 0) - (a.size || 0);
      if (sortBy === "trees") return (b.treeCount || 0) - (a.treeCount || 0);

      const parseTime = (item) => {
        if (item.id && item.id.startsWith("s") && item.id.length > 8) {
          const num = parseInt(item.id.slice(1), 10);
          if (!isNaN(num) && num > 1000000000) return num;
        }
        return item.submittedAt ? new Date(item.submittedAt).getTime() : 0;
      };
      const diff = parseTime(b) - parseTime(a);
      if (diff !== 0) return diff;
      return (b.id || "").localeCompare(a.id || "", undefined, { numeric: true });
    });
  }, [proposals, filter, searchTerm, sortBy]);

  return (
    <aside
      className="roots-sidebar-left"
      style={{
        width: 320,
        flexShrink: 0,
        borderRight: "1px solid #DFE7DD",
        background: "#FFFFFF",
        display: "flex",
        flexDirection: "column",
        height: "100%",
      }}
    >
      {/* Filter Tabs */}
      <div
        style={{
          display: "flex",
          padding: "10px 10px 0",
          borderBottom: "1px solid #EEF3EC",
          gap: 2,
        }}
      >
        {["all", "pending", "approved", "rejected"].map((f) => {
          const isActive = filter === f;
          return (
            <button
              key={f}
              className="roots-btn"
              onClick={() => setFilter(f)}
              style={{
                flex: 1,
                padding: "8px 3px",
                fontSize: 11.5,
                fontWeight: isActive ? 600 : 500,
                color: isActive ? "#1B3A2B" : "#7B8C80",
                background: "transparent",
                borderBottom: isActive ? "2.5px solid #2F6F4E" : "2.5px solid transparent",
                textTransform: "capitalize",
                textAlign: "center",
                whiteSpace: "nowrap",
                transition: "all 0.15s ease",
              }}
            >
              {f === "rejected" ? "declined" : f}{" "}
              <span style={{ fontSize: 10.5, opacity: 0.8 }}>({counts[f] || 0})</span>
            </button>
          );
        })}
      </div>

      {/* Search and Sort Toolbar */}
      <div style={{ padding: "12px 14px 8px", display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ position: "relative" }}>
          <Search
            size={14}
            color="#8A9A90"
            style={{ position: "absolute", left: 10, top: 10 }}
          />
          <input
            type="text"
            placeholder="Search barangay, soil, site..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: "100%",
              padding: "7px 10px 7px 30px",
              borderRadius: 7,
              border: "1px solid #D8E3D5",
              fontSize: 12.5,
              background: "#F8FAF7",
              boxSizing: "border-box",
              color: "#2C3E33",
            }}
          />
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontSize: 11, color: "#7B8C80", fontWeight: 500 }}>
            {filteredAndSorted.length} {filteredAndSorted.length === 1 ? "site" : "sites"} in Ormoc
          </span>

          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <ArrowUpDown size={12} color="#7B8C80" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={{
                fontSize: 11.5,
                color: "#4B5A50",
                border: "none",
                background: "transparent",
                fontWeight: 600,
                cursor: "pointer",
                outline: "none",
              }}
            >
              <option value="newest">Recent</option>
              <option value="score">Highest Score</option>
              <option value="size">Largest Area</option>
              <option value="trees">Most Trees</option>
            </select>
          </div>
        </div>
      </div>

      {/* Proposals Scrollable List */}
      <div style={{ overflowY: "auto", padding: "6px 10px 16px", flex: 1 }}>
        {filteredAndSorted.length === 0 ? (
          <div
            style={{
              padding: "32px 16px",
              textAlign: "center",
              fontSize: 13,
              color: "#7B8C80",
            }}
          >
            No Ormoc proposals match your current filter or query.
          </div>
        ) : (
          filteredAndSorted.map((p) => {
            const isSelected = selectedId === p.id;
            const meta = STATUS_META[p.status] || STATUS_META.pending;

            return (
              <button
                key={p.id}
                className="roots-btn row-btn"
                onClick={() => onSelectProposal(p.id)}
                style={{
                  width: "100%",
                  textAlign: "left",
                  background: isSelected ? "#EDF5EB" : "transparent",
                  border: isSelected ? "1px solid #C4DFC0" : "1px solid transparent",
                  borderRadius: 9,
                  padding: "10px 12px",
                  marginBottom: 6,
                  display: "flex",
                  flexDirection: "column",
                  gap: 5,
                  transition: "all 0.12s ease",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 7, flex: 1, minWidth: 0 }}>
                    <span
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: 999,
                        background: meta.color,
                        flexShrink: 0,
                      }}
                    />
                    <span
                      style={{
                        fontWeight: 600,
                        fontSize: 13,
                        color: "#1F2B24",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {p.name}
                    </span>
                  </div>

                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      color:
                        p.score >= 75 ? "#2F6F4E" : p.score >= 55 ? "#C98A2E" : "#9C4B3E",
                      background:
                        p.score >= 75 ? "#E8F5E9" : p.score >= 55 ? "#FFF8E1" : "#FFEBEE",
                      padding: "2px 6px",
                      borderRadius: 6,
                      marginLeft: 6,
                      flexShrink: 0,
                    }}
                  >
                    {p.score} pts
                  </span>
                </div>

                <div
                  style={{
                    fontSize: 11.5,
                    color: "#68776E",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    flexWrap: "wrap",
                  }}
                >
                  <span>{p.barangay || p.parcel?.barangay || "Ormoc City"}</span>
                  <span>·</span>
                  <span>{p.size} m²</span>
                  <span>·</span>
                  <span style={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Trees size={11} /> {p.treeCount} trees
                  </span>
                </div>
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
}
