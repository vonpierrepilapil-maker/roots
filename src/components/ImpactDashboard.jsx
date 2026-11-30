import React from "react";
import {
  Trees,
  Wind,
  Droplets,
  Banknote,
  TrendingUp,
  CheckCircle2,
  Clock,
  XCircle,
  ShieldCheck,
  Radio,
  QrCode,
} from "lucide-react";

export default function ImpactDashboard({ proposals, attendance = [], droneSurveys = [] }) {
  const approved = proposals.filter((p) => p.status === "approved");
  const pending = proposals.filter((p) => p.status === "pending");
  const rejected = proposals.filter((p) => p.status === "rejected");

  const totalTrees = approved.reduce((sum, p) => sum + (p.treeCount || 0), 0);
  const totalAreaM2 = approved.reduce((sum, p) => sum + (p.size || 0), 0);
  const annualCarbonKg = approved.reduce((sum, p) => sum + (p.carbon || 0), 0);
  const lifetimeCarbonTons = Number(((annualCarbonKg * 25) / 1000).toFixed(1));
  const stormwaterLiters = approved.reduce((sum, p) => sum + (p.stormwaterLiters || 0), 0);
  const totalBudget = approved.reduce((sum, p) => sum + (p.totalEstimatedCost || p.treeCount * 260), 0);
  const volunteerHours = approved.reduce(
    (sum, p) =>
      sum +
      (p.volunteerHours !== undefined && p.volunteerHours !== null
        ? Number(p.volunteerHours)
        : p.volunteerHoursNeeded || 20),
    0
  );

  const avgSurvival =
    droneSurveys.length > 0
      ? (
          droneSurveys.reduce((sum, s) => sum + Number(s.survivalRatePct || 0), 0) /
          droneSurveys.length
        ).toFixed(1)
      : "—";

  const verifiedQrHours = attendance.reduce((sum, a) => sum + Number(a.hoursCredited || 0), 0);

  const trajectoryYears = [
    { year: "Yr 1", label: "Establishment", carbon: Math.round(annualCarbonKg * 0.15), pct: 15 },
    { year: "Yr 5", label: "Sapling Growth", carbon: Math.round(annualCarbonKg * 0.45), pct: 45 },
    { year: "Yr 10", label: "Canopy Closure", carbon: Math.round(annualCarbonKg * 0.8), pct: 80 },
    { year: "Yr 20", label: "Mature Forest", carbon: annualCarbonKg, pct: 100 },
    { year: "Yr 30", label: "Peak Keystone", carbon: Math.round(annualCarbonKg * 1.15), pct: 115 },
  ];

  const totalCount = proposals.length;
  const soilCounts = proposals.reduce((acc, p) => {
    const soil = p.parcel?.soil || "loam";
    acc[soil] = (acc[soil] || 0) + 1;
    return acc;
  }, {});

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
        {/* Title */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#2F6F4E", fontSize: 13, fontWeight: 600 }}>
            <TrendingUp size={16} />
            CENRO ORMOC ECOLOGICAL IMPACT &amp; CAPSTONE METRICS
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
            Ormoc Canopy Forecast &amp; Reforestation Return
          </h1>
          <p style={{ fontSize: 14, color: "#5F7166", margin: 0, maxWidth: 800 }}>
            Real-time aggregate data modeling ecosystem benefits, watershed flood interception, drone-verified survival, and carbon drawdown across Ormoc City.
          </p>
        </div>

        {/* Big KPI Cards */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 16,
            marginBottom: 22,
          }}
        >
          <KpiCard
            icon={Trees}
            label="Total Pledged Trees"
            value={totalTrees.toLocaleString()}
            sub={`${(totalAreaM2 / 10000).toFixed(2)} ha (${totalAreaM2.toLocaleString()} m²) Ormoc canopy`}
            color="#2F6F4E"
          />
          <KpiCard
            icon={Wind}
            label="25-Year Carbon Storage"
            value={`${lifetimeCarbonTons} metric tons`}
            sub={`${annualCarbonKg.toLocaleString()} kg CO₂ annually at maturity`}
            color="#1F5D3E"
          />
          <KpiCard
            icon={Droplets}
            label="Annual Stormwater Diverted"
            value={`${(stormwaterLiters / 1000).toFixed(1)}k Liters`}
            sub="Alleviates Anilao & urban drainage"
            color="#2B6CB0"
          />
          <KpiCard
            icon={Banknote}
            label="Estimated Nursery Budget"
            value={`₱${totalBudget.toLocaleString()}`}
            sub={`${volunteerHours} pledged · ${verifiedQrHours} QR-verified hrs`}
            color="#C98A2E"
          />
        </div>

        {/* Drone & Volunteer Telemetry Strip */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 16, marginBottom: 24 }}>
          <div style={{ background: "#FFFFFF", borderRadius: 12, padding: "14px 18px", border: "1px solid #DFE7DD", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Radio size={20} color="#2F6F4E" />
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#18261E" }}>Verified Sapling Survival</div>
                <div style={{ fontSize: 11.5, color: "#6A7B70" }}>{droneSurveys.length} canopy &amp; survival audits logged in Ormoc</div>
              </div>
            </div>
            <span style={{ fontFamily: "'Fraunces', serif", fontSize: 22, fontWeight: 700, color: "#2F6F4E" }}>
              {avgSurvival === "—" ? "—" : `${avgSurvival}%`}
            </span>
          </div>

          <div style={{ background: "#FFFFFF", borderRadius: 12, padding: "14px 18px", border: "1px solid #DFE7DD", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <QrCode size={20} color="#2F6F4E" />
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#18261E" }}>QR Volunteer Attendance Ledger</div>
                <div style={{ fontSize: 11.5, color: "#6A7B70" }}>{attendance.length} WLC &amp; CENRO volunteers checked in</div>
              </div>
            </div>
            <span style={{ fontFamily: "'Fraunces', serif", fontSize: 22, fontWeight: 700, color: "#2F6F4E" }}>
              {verifiedQrHours} hrs
            </span>
          </div>
        </div>

        {/* Visual Charts Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 380px), 1fr))", gap: 20, marginBottom: 28 }}>
          {/* Carbon Trajectory Chart */}
          <div
            style={{
              background: "#FFFFFF",
              borderRadius: 12,
              padding: "22px 24px",
              border: "1px solid #DFE7DD",
              boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
              <div>
                <h3 style={{ fontFamily: "'Fraunces', serif", fontSize: 18, margin: 0, color: "#18261E" }}>
                  Carbon Sequestration Trajectory
                </h3>
                <span style={{ fontSize: 12, color: "#7B8C80" }}>
                  Projected annual absorption (kg CO₂/yr) as trees mature
                </span>
              </div>
              <span style={{ fontSize: 12, fontWeight: 600, color: "#2F6F4E", background: "#E8F5E9", padding: "4px 8px", borderRadius: 6 }}>
                30-Yr Outlook
              </span>
            </div>

            {annualCarbonKg > 0 ? (
              <>
                <div style={{ display: "flex", alignItems: "flex-end", gap: 16, height: 160, paddingTop: 20, borderBottom: "1px solid #E5EDE2" }}>
                  {trajectoryYears.map((item, idx) => {
                    const heightPct = Math.min(100, Math.max(10, Math.round((item.carbon / (annualCarbonKg * 1.2 || 1)) * 100)));
                    return (
                      <div key={idx} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", height: "100%", justifyContent: "flex-end" }}>
                        <span style={{ fontSize: 11, fontWeight: 600, color: "#2F6F4E", marginBottom: 6 }}>
                          {item.carbon.toLocaleString()}
                        </span>
                        <div
                          style={{
                            width: "100%",
                            height: `${heightPct}%`,
                            background: idx === 3 ? "#2F6F4E" : idx === 4 ? "#1B3A2B" : "#A7D7B9",
                            borderRadius: "6px 6px 0 0",
                            transition: "height 0.4s ease",
                          }}
                        />
                      </div>
                    );
                  })}
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
                  {trajectoryYears.map((item, idx) => (
                    <div key={idx} style={{ flex: 1, textAlign: "center" }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: "#2F3B33" }}>{item.year}</div>
                      <div style={{ fontSize: 10, color: "#7B8C80" }}>{item.label}</div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div
                style={{
                  height: 188,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#7B8C80",
                  fontSize: 13,
                  textAlign: "center",
                  padding: "0 20px",
                  background: "#F9FAF8",
                  borderRadius: 8,
                  border: "1px dashed #D5E0D2",
                }}
              >
                No approved site proposals yet. Review and approve Ormoc proposals in the Interactive Map to model 30-year canopy carbon sequestration.
              </div>
            )}
          </div>

          {/* Proposal Funnel & Soil Mix */}
          <div
            style={{
              background: "#FFFFFF",
              borderRadius: 12,
              padding: "22px 24px",
              border: "1px solid #DFE7DD",
              boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div>
              <h3 style={{ fontFamily: "'Fraunces', serif", fontSize: 18, margin: 0, color: "#18261E" }}>
                Review Pipeline &amp; CENRO Adjudication
              </h3>
              <span style={{ fontSize: 12, color: "#7B8C80" }}>
                Breakdown of Ormoc City proposals across review phases
              </span>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginTop: 16 }}>
                <StatusCounter
                  icon={Clock}
                  label="Pending Review"
                  count={pending.length}
                  color="#C98A2E"
                  bg="#FFF9EB"
                />
                <StatusCounter
                  icon={CheckCircle2}
                  label="Approved Sites"
                  count={approved.length}
                  color="#2F6F4E"
                  bg="#EFF8F3"
                />
                <StatusCounter
                  icon={XCircle}
                  label="Declined"
                  count={rejected.length}
                  color="#9C4B3E"
                  bg="#FDF1F0"
                />
              </div>

              <div style={{ marginTop: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 6 }}>
                  <span style={{ fontWeight: 600, color: "#3A4B3E" }}>Ormoc Soil Classification Mix</span>
                  <span style={{ color: "#7B8C80" }}>
                    {totalCount} total {totalCount === 1 ? "proposal" : "proposals"}
                  </span>
                </div>
                <div style={{ display: "flex", height: 10, borderRadius: 999, overflow: "hidden", background: "#E2EAE0" }}>
                  {totalCount > 0 ? (
                    <>
                      <div style={{ width: `${((soilCounts.loam || 0) / totalCount) * 100}%`, background: "#6B8E23" }} title="Loam" />
                      <div style={{ width: `${((soilCounts.clay || 0) / totalCount) * 100}%`, background: "#CD853F" }} title="Clay" />
                      <div style={{ width: `${((soilCounts.sandy || 0) / totalCount) * 100}%`, background: "#DAA520" }} title="Sandy" />
                      <div style={{ width: `${((soilCounts.rocky || 0) / totalCount) * 100}%`, background: "#708090" }} title="Rocky" />
                    </>
                  ) : null}
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#6A7B70", marginTop: 6 }}>
                  <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <span style={{ width: 8, height: 8, borderRadius: 999, background: "#6B8E23" }} /> Loam ({soilCounts.loam || 0})
                  </span>
                  <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <span style={{ width: 8, height: 8, borderRadius: 999, background: "#CD853F" }} /> Clay ({soilCounts.clay || 0})
                  </span>
                  <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <span style={{ width: 8, height: 8, borderRadius: 999, background: "#DAA520" }} /> Sandy ({soilCounts.sandy || 0})
                  </span>
                  <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <span style={{ width: 8, height: 8, borderRadius: 999, background: "#708090" }} /> Rocky ({soilCounts.rocky || 0})
                  </span>
                </div>
              </div>
            </div>

            <div
              style={{
                marginTop: 20,
                background: "#F6F9F5",
                borderRadius: 8,
                padding: "10px 14px",
                border: "1px solid #E1EBE0",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <ShieldCheck size={18} color="#2F6F4E" />
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "#1B3A2B" }}>
                    Ormoc Municipal Canopy Goal Progress
                  </div>
                  <div style={{ fontSize: 11, color: "#687B70" }}>
                    {approved.length} of 10 pilot Ormoc barangay sites approved for 2026
                  </div>
                </div>
              </div>
              <span style={{ fontFamily: "'Fraunces', serif", fontSize: 18, fontWeight: 700, color: "#2F6F4E" }}>
                {Math.min(100, approved.length * 10)}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function KpiCard({ icon: Icon, label, value, sub, color }) {
  return (
    <div
      style={{
        background: "#FFFFFF",
        borderRadius: 12,
        padding: "18px 20px",
        border: "1px solid #DFE7DD",
        boxShadow: "0 2px 6px rgba(0,0,0,0.03)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 7, color: "#6A7B70", fontSize: 12, marginBottom: 6 }}>
        <Icon size={16} color={color} />
        <span style={{ fontWeight: 500 }}>{label}</span>
      </div>
      <div
        style={{
          fontFamily: "'Fraunces', serif",
          fontSize: 24,
          fontWeight: 700,
          color: color || "#18261E",
          lineHeight: 1.15,
        }}
      >
        {value}
      </div>
      <div style={{ fontSize: 11.5, color: "#8B9A90", marginTop: 4 }}>{sub}</div>
    </div>
  );
}

function StatusCounter({ icon: Icon, label, count, color, bg }) {
  return (
    <div
      style={{
        background: bg,
        borderRadius: 8,
        padding: "10px 12px",
        border: `1px solid ${color}30`,
        textAlign: "center",
      }}
    >
      <Icon size={16} color={color} style={{ margin: "0 auto 4px" }} />
      <div style={{ fontFamily: "'Fraunces', serif", fontSize: 20, fontWeight: 700, color }}>
        {count}
      </div>
      <div style={{ fontSize: 11, color: "#5F7166", fontWeight: 500 }}>{label}</div>
    </div>
  );
}
