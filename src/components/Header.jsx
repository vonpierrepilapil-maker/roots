import React from "react";
import {
  TreePine,
  Users,
  Building2,
  BarChart3,
  BookOpen,
  Map as MapIcon,
  HelpCircle,
  Download,
  RotateCcw,
  QrCode,
  Radio,
  Database,
  LogIn,
  LogOut,
} from "lucide-react";

export default function Header({
  activeTab,
  setActiveTab,
  role,
  setRole,
  onResetData,
  onExportData,
  onOpenAbout,
  dbStatus = "offline",
  onOpenSupabaseModal,
  authUser = null,
  onOpenAuthModal,
  onSignOut,
}) {
  const dbBadgeMeta =
    dbStatus === "live"
      ? { label: "Supabase Live", bg: "#E8F5E9", color: "#2E7D32", border: "#B2DFC5", dot: "#22C55E" }
      : dbStatus === "needs_schema"
      ? { label: "Setup Supabase DB", bg: "#FEF3C7", color: "#92400E", border: "#FCD34D", dot: "#F59E0B" }
      : { label: "Local Cache", bg: "#F1F5F9", color: "#475569", border: "#CBD5E1", dot: "#94A3B8" };

  return (
    <header
      className="roots-header"
      style={{
        padding: "12px 22px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        borderBottom: "1px solid #0F2318",
        background: "linear-gradient(135deg, #132A1E 0%, #1B3A2B 60%, #234B37 100%)",
        color: "#FFFFFF",
        flexWrap: "wrap",
        gap: 12,
        boxShadow: "0 4px 14px rgba(19, 42, 30, 0.18)",
      }}
    >
      {/* Brand */}
      <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: 10,
            background: "rgba(167, 243, 208, 0.14)",
            border: "1px solid rgba(167, 243, 208, 0.28)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <TreePine size={20} color="#A7F3D0" />
        </div>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
            <span
              style={{
                fontFamily: "'Fraunces', serif",
                fontSize: 21,
                fontWeight: 700,
                letterSpacing: "-0.01em",
                color: "#FFFFFF",
                lineHeight: 1,
              }}
            >
              ROOTS
            </span>
            <span
              style={{
                fontSize: 9.5,
                fontWeight: 700,
                padding: "2px 7px",
                borderRadius: 999,
                background: "rgba(167, 243, 208, 0.18)",
                color: "#A7F3D0",
                border: "1px solid rgba(167, 243, 208, 0.35)",
                letterSpacing: "0.05em",
                textTransform: "uppercase",
              }}
            >
              Ormoc City
            </span>
            <button
              onClick={onOpenSupabaseModal}
              className="roots-btn"
              title="Inspect Supabase cloud sync status & SQL setup"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
                fontSize: 10,
                fontWeight: 600,
                padding: "2px 8px",
                borderRadius: 999,
                background: dbBadgeMeta.bg,
                color: dbBadgeMeta.color,
                border: `1px solid ${dbBadgeMeta.border}`,
                whiteSpace: "nowrap",
              }}
            >
              <span style={{ width: 6, height: 6, borderRadius: 999, background: dbBadgeMeta.dot }} />
              <Database size={10} />
              {dbBadgeMeta.label}
            </button>
          </div>
          <div className="roots-header-subtitle" style={{ fontSize: 11, color: "#B8D4C2", marginTop: 2 }}>
            CENRO Ormoc &amp; WLC Reforestation AI
          </div>
        </div>
      </div>

      {/* Main Navigation Tabs */}
      <nav
        className="roots-nav-scroll"
        style={{
          display: "flex",
          background: "rgba(255, 255, 255, 0.1)",
          border: "1px solid rgba(255, 255, 255, 0.14)",
          borderRadius: 11,
          padding: 3,
          gap: 3,
          flexWrap: "wrap",
        }}
        aria-label="Platform navigation"
      >
        {[
          { id: "map", label: "Interactive Map", icon: MapIcon },
          { id: "volunteers", label: "Volunteer & QR", icon: QrCode },
          { id: "telemetry", label: "Canopy & Survival", icon: Radio },
          { id: "analytics", label: "Impact Dashboard", icon: BarChart3 },
          { id: "species", label: "Field Guide", icon: BookOpen },
        ].map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className="roots-btn"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 5,
                padding: "6px 11px",
                borderRadius: 8,
                fontSize: 12,
                fontWeight: isActive ? 700 : 500,
                background: isActive ? "#FFFFFF" : "transparent",
                color: isActive ? "#152E20" : "#E2EFE6",
                boxShadow: isActive ? "0 2px 6px rgba(0,0,0,0.16)" : "none",
                whiteSpace: "nowrap",
                transition: "all 0.15s ease",
              }}
            >
              <Icon size={13.5} color={isActive ? "#2F6F4E" : "#A7F3D0"} />
              {label}
            </button>
          );
        })}
      </nav>

      {/* Right Controls: Role Switcher & Utility Actions */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        {/* Role Switcher (locked to authenticated role when signed in) */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            background: "#EEF3EC",
            borderRadius: 9,
            padding: 3,
            gap: 2,
            border: "1px solid #DFE7DD",
          }}
        >
          <button
            onClick={() => !authUser && setRole("submitter")}
            disabled={Boolean(authUser && role !== "submitter")}
            className="roots-btn"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 4,
              padding: "5px 9px",
              borderRadius: 7,
              fontSize: 11.5,
              fontWeight: 600,
              background: role === "submitter" ? "#1B3A2B" : "transparent",
              color: role === "submitter" ? "#EAF4EC" : "#5B6B60",
              whiteSpace: "nowrap",
              transition: "all 0.15s ease",
            }}
            title={authUser ? "Role managed by Supabase Auth" : "Switch to Resident / WLC / NGO Submitter role"}
          >
            <Users size={12.5} />
            Resident / NGO
          </button>
          <button
            onClick={() => !authUser && setRole("reviewer")}
            disabled={Boolean(authUser && role !== "reviewer")}
            className="roots-btn"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 4,
              padding: "5px 9px",
              borderRadius: 7,
              fontSize: 11.5,
              fontWeight: 600,
              background: role === "reviewer" ? "#1B3A2B" : "transparent",
              color: role === "reviewer" ? "#EAF4EC" : "#5B6B60",
              whiteSpace: "nowrap",
              transition: "all 0.15s ease",
            }}
            title={authUser ? "Role managed by Supabase Auth" : "Switch to CENRO City Forester Reviewer role"}
          >
            <Building2 size={12.5} />
            City Forester
          </button>
        </div>

        {/* Supabase Auth Sign-In / Sign-Out */}
        {onOpenAuthModal && (
          authUser ? (
            <button
              onClick={onSignOut}
              className="roots-btn icon-action-btn"
              title={`Signed in as ${authUser.email} — Click to sign out`}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 4,
                padding: "6px 9px",
                borderRadius: 8,
                background: "#E8F5E9",
                border: "1px solid #B2DFC5",
                fontSize: 11.5,
                color: "#1B3A2B",
                fontWeight: 600,
              }}
            >
              <LogOut size={13} />
              <span className="hidden-mobile">Sign Out</span>
            </button>
          ) : (
            <button
              onClick={onOpenAuthModal}
              className="roots-btn icon-action-btn"
              title="Sign in with Supabase Auth"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 4,
                padding: "6px 9px",
                borderRadius: 8,
                background: "#F5F8F4",
                border: "1px solid #DCE6D8",
                fontSize: 11.5,
                color: "#1B3A2B",
                fontWeight: 600,
              }}
            >
              <LogIn size={13} />
              <span className="hidden-mobile">Sign In</span>
            </button>
          )
        )}

        {/* Action icons */}
        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <button
            onClick={onExportData}
            className="roots-btn icon-action-btn"
            title="Export Ormoc Proposal Dossier (JSON)"
            aria-label="Export Proposals"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 4,
              padding: "6px 9px",
              borderRadius: 8,
              background: "#F5F8F4",
              border: "1px solid #DCE6D8",
              fontSize: 11.5,
              color: "#3A4B40",
              fontWeight: 500,
            }}
          >
            <Download size={13.5} />
            <span className="hidden-mobile">Export</span>
          </button>

          <button
            onClick={onResetData}
            className="roots-btn icon-action-btn"
            title="Reset data to initial Ormoc capstone demonstration state"
            aria-label="Reset Demo Data"
            style={{
              display: "flex",
              alignItems: "center",
              padding: "6px 9px",
              borderRadius: 8,
              background: "#F5F8F4",
              border: "1px solid #DCE6D8",
              fontSize: 12,
              color: "#5A6B60",
            }}
          >
            <RotateCcw size={13.5} />
          </button>

          <button
            onClick={onOpenAbout}
            className="roots-btn"
            title="About ROOTS Ormoc Capstone"
            aria-label="About ROOTS"
            style={{
              display: "flex",
              alignItems: "center",
              padding: "6px 9px",
              borderRadius: 8,
              background: "#1B3A2B",
              border: "none",
              color: "#9FD6B4",
            }}
          >
            <HelpCircle size={14} />
          </button>
        </div>
      </div>
    </header>
  );
}
