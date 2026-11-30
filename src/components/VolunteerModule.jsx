import React, { useState, useEffect, useMemo } from "react";
import QRCode from "qrcode";
import {
  QrCode,
  Users,
  Calendar,
  MapPin,
  Wrench,
  CheckCircle2,
  Plus,
  ScanLine,
  Award,
  Printer,
} from "lucide-react";

export default function VolunteerModule({
  proposals,
  events,
  attendance,
  role,
  dbStatus = "offline",
  onCreateEvent,
  onCheckInVolunteer,
}) {
  const approvedProposals = useMemo(
    () => proposals.filter((p) => p.status === "approved"),
    [proposals]
  );

  const [selectedEventId, setSelectedEventId] = useState(events[0]?.id || "");
  const [qrDataUrl, setQrDataUrl] = useState("");

  // New Event Form State
  const [showNewEventForm, setShowNewEventForm] = useState(false);
  const [newProposalId, setNewProposalId] = useState(approvedProposals[0]?.id || "");
  const [newTitle, setNewTitle] = useState("");
  const [newDate, setNewDate] = useState("2026-12-12");
  const [newMeetingPoint, setNewMeetingPoint] = useState("");

  // Volunteer QR Pass & Check-in Form State
  const [volunteerName, setVolunteerName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [organization, setOrganization] = useState("WLC NSTP-CWTS");
  const [hoursCredited, setHoursCredited] = useState(4);
  const [scanPayloadInput, setScanPayloadInput] = useState("");

  useEffect(() => {
    if (events.length === 0) {
      if (selectedEventId !== "") setSelectedEventId("");
    } else if (!events.some((ev) => ev.id === selectedEventId)) {
      setSelectedEventId(events[0].id);
    }
  }, [events, selectedEventId]);

  useEffect(() => {
    if (approvedProposals.length === 0) {
      if (newProposalId !== "") setNewProposalId("");
    } else if (!approvedProposals.some((p) => p.id === newProposalId)) {
      setNewProposalId(approvedProposals[0].id);
    }
  }, [approvedProposals, newProposalId]);

  const activeEvent = events.find((ev) => ev.id === selectedEventId) || events[0] || null;

  const eventAttendance = useMemo(
    () => attendance.filter((a) => !activeEvent || a.eventId === activeEvent.id),
    [attendance, activeEvent]
  );

  const qrPayload = useMemo(() => {
    if (!activeEvent) return "ROOTS-ORMOC-EVENT";
    const idPart = studentId.trim() || "WALKIN";
    return `${activeEvent.qrToken}|${idPart}`;
  }, [activeEvent, studentId]);

  useEffect(() => {
    let mounted = true;
    QRCode.toDataURL(qrPayload, {
      width: 180,
      margin: 2,
      color: { dark: "#1B3A2B", light: "#FFFFFF" },
    })
      .then((url) => {
        if (mounted) setQrDataUrl(url);
      })
      .catch(() => {
        if (mounted) setQrDataUrl("");
      });
    return () => {
      mounted = false;
    };
  }, [qrPayload]);

  function handleCreateEventSubmit(e) {
    e.preventDefault();
    const targetProposal = approvedProposals.find((p) => p.id === newProposalId);
    if (!targetProposal || !newTitle.trim()) return;

    const tools = targetProposal.toolAllocation || {
      volunteersNeeded: 25,
      shovelsAndAugers: 12,
      wateringCans: 8,
      mulchSacks: 10,
    };

    onCreateEvent({
      proposalId: targetProposal.id,
      title: newTitle.trim(),
      barangay: targetProposal.barangay || targetProposal.parcel?.barangay || "Ormoc City",
      eventDate: newDate || new Date().toISOString().slice(0, 10),
      meetingPoint:
        newMeetingPoint.trim() ||
        `${targetProposal.parcel?.label || targetProposal.name} Staging Area, Ormoc City`,
      maxVolunteers: tools.volunteersNeeded,
      toolsSummary: `${tools.shovelsAndAugers} Shovels/Augers, ${targetProposal.treeCount} Native Saplings, ${tools.mulchSacks} Mulch Sacks, ${tools.wateringCans} Watering Cans`,
    });

    setNewTitle("");
    setNewMeetingPoint("");
    setShowNewEventForm(false);
  }

  function handleQrCheckInSubmit(e) {
    e.preventDefault();
    if (!activeEvent || !volunteerName.trim()) return;
    const cleanName = volunteerName.trim();
    const cleanStudentId = studentId.trim();
    const fallbackWalkinSlug =
      cleanName
        .toUpperCase()
        .replace(/[^A-Z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "WALKIN";
    const computedPayload = cleanStudentId
      ? `${activeEvent.qrToken}|${cleanStudentId}`
      : `${activeEvent.qrToken}|WALKIN-${fallbackWalkinSlug}`;
    const payload = scanPayloadInput.trim() || computedPayload;
    const parsedHours = Number(hoursCredited);
    const safeHours =
      hoursCredited === "" || !Number.isFinite(parsedHours)
        ? 4
        : Math.min(12, Math.max(1, parsedHours));

    onCheckInVolunteer({
      eventId: activeEvent.id,
      volunteerName: cleanName,
      studentId: cleanStudentId || "CIVIC-ORMOC",
      organization: organization.trim() || "WLC NSTP-CWTS",
      hoursCredited: safeHours,
      checkInMethod: "qr_scan",
      qrCodePayload: payload,
    });

    setVolunteerName("");
    setStudentId("");
    setScanPayloadInput("");
  }

  const totalServiceHours = attendance.reduce((sum, a) => sum + Number(a.hoursCredited || 0), 0);

  function handlePrintCertificate(att) {
    const win = window.open("", "_blank", "width=760,height=560");
    if (!win) {
      window.print();
      return;
    }
    win.document.write(`
      <html>
        <head><title>WLC NSTP Service Certificate — ${att.volunteerName}</title></head>
        <body style="font-family: Georgia, serif; padding: 48px; text-align: center; border: 8px double #1B3A2B; margin: 24px;">
          <div style="font-size: 13px; letter-spacing: 2px; color: #2F6F4E; font-weight: bold;">WESTERN LEYTE COLLEGE OF ORMOC CITY · CENRO ORMOC</div>
          <h1 style="font-size: 30px; color: #18261E; margin: 18px 0 8px;">Certificate of Civic Reforestation Service</h1>
          <p style="font-size: 15px; color: #4A5A50;">This certifies that</p>
          <h2 style="font-size: 26px; color: #1B3A2B; margin: 10px 0;">${att.volunteerName}</h2>
          <p style={{fontSize:14}}>${att.studentId} · ${att.organization}</p>
          <p style="font-size: 15px; color: #2E3B33; max-width: 540px; margin: 20px auto; line-height: 1.6;">
            has completed <strong>${att.hoursCredited} verified service hours</strong> in the
            <strong>${activeEvent?.title || "Ormoc City Reforestation Drive"}</strong>
            (${activeEvent?.barangay || "Ormoc City, Leyte"}), verified via ROOTS QR Attendance Token
            <code>${att.qrCodePayload}</code>.
          </p>
          <div style="margin-top: 44px; display: flex; justify-content: space-around; font-size: 13px; color: #5A6B60;">
            <div>_______________________<br/>CENRO Ormoc Forester</div>
            <div>_______________________<br/>WLC NSTP-CWTS Coordinator</div>
          </div>
        </body>
      </html>
    `);
    win.document.close();
    win.focus();
    win.print();
  }

  return (
    <div className="roots-page-container" style={{ flex: 1, overflowY: "auto", padding: "28px 36px", background: "#F5F8F4" }}>
      <div style={{ maxWidth: 1120, margin: "0 auto" }}>
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            flexWrap: "wrap",
            gap: 12,
            marginBottom: 22,
          }}
        >
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#2F6F4E", fontSize: 13, fontWeight: 600 }}>
              <QrCode size={16} />
              ORMOC CITY VOLUNTEER LOGISTICS &amp; NSTP QR CHECK-IN
            </div>
            <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: 28, fontWeight: 700, color: "#16281E", margin: "6px 0 4px" }}>
              Planting Drives &amp; QR Attendance Ledger
            </h1>
            <p style={{ fontSize: 14, color: "#5F7166", margin: 0 }}>
              Coordinate Western Leyte College NSTP-CWTS drives, predictive tool dispatch, and contactless QR service credits across Ormoc City.
            </p>
          </div>

          <button
            onClick={() => setShowNewEventForm(!showNewEventForm)}
            className="roots-btn"
            disabled={approvedProposals.length === 0}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "9px 16px",
              borderRadius: 9,
              background: "#1B3A2B",
              color: "#FFFFFF",
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            <Plus size={15} />
            Schedule Planting Drive
          </button>
        </div>

        {/* Summary Strip */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 14, marginBottom: 22 }}>
          <SummaryCard icon={Calendar} label="Active Planting Drives" value={events.length} sub="Approved Ormoc City sites" />
          <SummaryCard icon={Users} label="Verified QR Check-Ins" value={attendance.length} sub="Duplicate-protected records" />
          <SummaryCard icon={Award} label="Service Hours Credited" value={`${totalServiceHours} hrs`} sub="WLC NSTP & Civic Youth" />
          <SummaryCard
            icon={Wrench}
            label="Active Event Capacity"
            value={activeEvent ? `${eventAttendance.length} / ${activeEvent.maxVolunteers}` : "0"}
            sub={activeEvent ? activeEvent.barangay : "No event selected"}
          />
        </div>

        {/* Schedule New Planting Drive Drawer */}
        {showNewEventForm && (
          <form
            onSubmit={handleCreateEventSubmit}
            style={{
              background: "#FFFFFF",
              border: "1px solid #C8DEC4",
              borderRadius: 12,
              padding: "18px 20px",
              marginBottom: 22,
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 12,
            }}
          >
            <div>
              <label style={{ fontSize: 11.5, fontWeight: 600, color: "#3A4B3E", display: "block", marginBottom: 4 }}>
                Approved Ormoc Site
              </label>
              <select
                value={newProposalId}
                onChange={(e) => setNewProposalId(e.target.value)}
                style={{ width: "100%", padding: "8px 10px", borderRadius: 7, border: "1px solid #C7D4C3", fontSize: 12.5 }}
              >
                {approvedProposals.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.barangay})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 11.5, fontWeight: 600, color: "#3A4B3E", display: "block", marginBottom: 4 }}>
                Drive Title
              </label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. WLC NSTP Anilao Planting Day"
                style={{ width: "100%", padding: "8px 10px", borderRadius: 7, border: "1px solid #C7D4C3", fontSize: 12.5 }}
              />
            </div>
            <div>
              <label style={{ fontSize: 11.5, fontWeight: 600, color: "#3A4B3E", display: "block", marginBottom: 4 }}>
                Event Date
              </label>
              <input
                type="date"
                required
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                style={{ width: "100%", boxSizing: "border-box", padding: "8px 10px", borderRadius: 7, border: "1px solid #C7D4C3", fontSize: 12.5 }}
              />
            </div>
            <div>
              <label style={{ fontSize: 11.5, fontWeight: 600, color: "#3A4B3E", display: "block", marginBottom: 4 }}>
                Ormoc Meeting Point
              </label>
              <input
                type="text"
                value={newMeetingPoint}
                onChange={(e) => setNewMeetingPoint(e.target.value)}
                placeholder="e.g. Ormoc City Plaza Rotonda"
                style={{ width: "100%", padding: "8px 10px", borderRadius: 7, border: "1px solid #C7D4C3", fontSize: 12.5 }}
              />
            </div>
            <div style={{ gridColumn: "1 / -1", display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button
                type="button"
                onClick={() => setShowNewEventForm(false)}
                className="roots-btn"
                style={{ padding: "8px 14px", borderRadius: 7, background: "#F0F4EE", color: "#4A5A50", fontSize: 12.5, fontWeight: 600 }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="roots-btn"
                style={{ padding: "8px 16px", borderRadius: 7, background: "#2F6F4E", color: "#FFFFFF", fontSize: 12.5, fontWeight: 600 }}
              >
                Publish Event &amp; Generate QR Token
              </button>
            </div>
          </form>
        )}

        {/* Main Grid: Event Selector + QR Pass Scanner + Attendance Ledger */}
        <div className="roots-two-col" style={{ display: "grid", gridTemplateColumns: "1.1fr 1fr", gap: 20, alignItems: "start" }}>
          {/* Left: Event Cards & QR Pass */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16, minWidth: 0 }}>
            <div style={{ background: "#FFFFFF", borderRadius: 12, border: "1px solid #DFE7DD", padding: "18px 20px", minWidth: 0 }}>
              <h3 style={{ fontFamily: "'Fraunces', serif", fontSize: 17, margin: "0 0 12px", color: "#18261E" }}>
                Scheduled Ormoc Planting Drives
              </h3>

              {events.length === 0 ? (
                <div style={{ padding: "20px 14px", textAlign: "center", fontSize: 12.5, color: "#7B8C80", background: "#F8FAF7", borderRadius: 8 }}>
                  No planting drives scheduled yet. Approve an Ormoc site and click &ldquo;Schedule Planting Drive&rdquo; above.
                </div>
              ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {events.map((ev) => {
                  const isSelected = activeEvent?.id === ev.id;
                  const count = attendance.filter((a) => a.eventId === ev.id).length;
                  return (
                    <button
                      key={ev.id}
                      onClick={() => setSelectedEventId(ev.id)}
                      className="roots-btn"
                      style={{
                        textAlign: "left",
                        padding: "12px 14px",
                        borderRadius: 9,
                        background: isSelected ? "#EDF5EB" : "#F8FAF7",
                        border: isSelected ? "1.5px solid #2F6F4E" : "1px solid #E1EBE0",
                        minWidth: 0,
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                        <strong style={{ fontSize: 13.5, color: "#18261E" }}>{ev.title}</strong>
                        <span style={{ fontSize: 11, fontWeight: 700, color: "#2F6F4E", background: "#FFFFFF", padding: "2px 8px", borderRadius: 999, border: "1px solid #C8E6C9" }}>
                          {count}/{ev.maxVolunteers} Volunteers
                        </span>
                      </div>
                      <div style={{ fontSize: 11.5, color: "#5F7166", marginTop: 4, display: "flex", flexWrap: "wrap", gap: 10 }}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                          <MapPin size={12} /> {ev.barangay}
                        </span>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                          <Calendar size={12} /> {ev.eventDate}
                        </span>
                      </div>
                      <div style={{ fontSize: 11, color: "#4B5A50", marginTop: 6, background: "#FFFFFF", padding: "6px 8px", borderRadius: 6, border: "1px solid #E5EDE3" }}>
                        <strong>Predictive Tool Dispatch:</strong> {ev.toolsSummary}
                      </div>
                    </button>
                  );
                })}
              </div>
              )}
            </div>

            {/* Dynamic QR Code Pass & Scanner Simulation */}
            {activeEvent && (
              <div style={{ background: "#FFFFFF", borderRadius: 12, border: "1px solid #DFE7DD", padding: "18px 20px", minWidth: 0 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
                  <div>
                    <h3 style={{ fontFamily: "'Fraunces', serif", fontSize: 17, margin: 0, color: "#18261E" }}>
                      Volunteer QR Pass &amp; Field Check-In
                    </h3>
                    <span style={{ fontSize: 11.5, color: "#6A7B70", overflowWrap: "anywhere" }}>
                      Event Token: <code>{activeEvent.qrToken}</code>
                    </span>
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 600, color: "#2F6F4E", background: "#E8F5E9", padding: "3px 8px", borderRadius: 6 }}>
                    {role === "reviewer" ? "CENRO / Team Lead Scanner" : "Volunteer QR Badge"}
                  </span>
                </div>

                <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap", marginBottom: 14 }}>
                  <div
                    style={{
                      padding: 10,
                      borderRadius: 10,
                      border: "1px solid #DCE6D8",
                      background: "#FFFFFF",
                      textAlign: "center",
                      maxWidth: "100%",
                    }}
                  >
                    {qrDataUrl ? (
                      <img src={qrDataUrl} alt="Event Volunteer QR Code" width={136} height={136} style={{ display: "block", margin: "0 auto" }} />
                    ) : (
                      <div style={{ width: 136, height: 136, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: "#7B8C80" }}>
                        QR Ready
                      </div>
                    )}
                    <div style={{ fontSize: 10, fontFamily: "'JetBrains Mono', monospace", color: "#5F7166", marginTop: 4, overflowWrap: "anywhere" }}>
                      {qrPayload}
                    </div>
                  </div>

                  <form onSubmit={handleQrCheckInSubmit} style={{ flex: 1, minWidth: 0, width: "100%", display: "flex", flexDirection: "column", gap: 8 }}>
                    <input
                      type="text"
                      required
                      value={volunteerName}
                      onChange={(e) => setVolunteerName(e.target.value)}
                      placeholder="Volunteer Full Name (e.g. Dela Cruz, Juan)"
                      style={{ width: "100%", boxSizing: "border-box", padding: "7px 10px", borderRadius: 7, border: "1px solid #C7D4C3", fontSize: 12.5 }}
                    />
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                      <input
                        type="text"
                        value={studentId}
                        onChange={(e) => setStudentId(e.target.value)}
                        placeholder="WLC ID (e.g. 21-WLC-IT0455)"
                        style={{ width: "100%", minWidth: 0, boxSizing: "border-box", padding: "7px 10px", borderRadius: 7, border: "1px solid #C7D4C3", fontSize: 12 }}
                      />
                      <input
                        type="text"
                        value={organization}
                        onChange={(e) => setOrganization(e.target.value)}
                        placeholder="Affiliation (WLC NSTP)"
                        style={{ width: "100%", minWidth: 0, boxSizing: "border-box", padding: "7px 10px", borderRadius: 7, border: "1px solid #C7D4C3", fontSize: 12 }}
                      />
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1.4fr 0.8fr", gap: 8 }}>
                      <div style={{ minWidth: 0 }}>
                        <label style={{ fontSize: 10.5, fontWeight: 600, color: "#5F7166", display: "block", marginBottom: 2 }}>
                          Scanned QR Token (optional)
                        </label>
                        <input
                          type="text"
                          value={scanPayloadInput}
                          onChange={(e) => setScanPayloadInput(e.target.value)}
                          placeholder="Auto-generated if blank"
                          style={{ width: "100%", boxSizing: "border-box", padding: "7px 10px", borderRadius: 7, border: "1px solid #C7D4C3", fontSize: 12 }}
                        />
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <label style={{ fontSize: 10.5, fontWeight: 600, color: "#5F7166", display: "block", marginBottom: 2 }}>
                          NSTP Hours (1–12)
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={12}
                          value={hoursCredited}
                          onChange={(e) => setHoursCredited(e.target.value)}
                          title="Service hours credited"
                          style={{ width: "100%", boxSizing: "border-box", padding: "7px 10px", borderRadius: 7, border: "1px solid #C7D4C3", fontSize: 12 }}
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="roots-btn"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 6,
                        padding: "9px 12px",
                        borderRadius: 8,
                        background: "#2F6F4E",
                        color: "#FFFFFF",
                        fontSize: 13,
                        fontWeight: 600,
                      }}
                    >
                      <ScanLine size={15} />
                      Record QR Check-In
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>

          {/* Right: Live Verified Attendance Ledger */}
          <div style={{ background: "#FFFFFF", borderRadius: 12, border: "1px solid #DFE7DD", padding: "18px 20px", minWidth: 0 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <div>
                <h3 style={{ fontFamily: "'Fraunces', serif", fontSize: 17, margin: 0, color: "#18261E" }}>
                  Verified Attendance &amp; NSTP Service Ledger
                </h3>
                <span style={{ fontSize: 12, color: "#6A7B70" }}>
                  {dbStatus === "live"
                    ? `Synced with Supabase PostgreSQL (${eventAttendance.length} records)`
                    : `Local cache active · ${eventAttendance.length} ${eventAttendance.length === 1 ? "record" : "records"}`}
                </span>
              </div>
            </div>

            {eventAttendance.length === 0 ? (
              <div style={{ padding: "28px 16px", textAlign: "center", fontSize: 13, color: "#7B8C80", background: "#F8FAF7", borderRadius: 8 }}>
                No volunteers checked in for this drive yet. Scan or submit a QR check-in to credit service hours.
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {eventAttendance.map((att) => (
                  <div
                    key={att.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 10,
                      padding: "10px 12px",
                      borderRadius: 8,
                      border: "1px solid #E5EDE3",
                      background: "#FAFDF9",
                    }}
                  >
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
                        <CheckCircle2 size={14} color="#2F6F4E" />
                        <strong style={{ fontSize: 13, color: "#18261E" }}>{att.volunteerName}</strong>
                        <span style={{ fontSize: 10.5, fontFamily: "'JetBrains Mono', monospace", background: "#E8F5E9", color: "#2E7D32", padding: "1px 6px", borderRadius: 4 }}>
                          {att.studentId}
                        </span>
                      </div>
                      <div style={{ fontSize: 11.5, color: "#6A7B70", marginTop: 2, overflowWrap: "anywhere" }}>
                        {att.organization} · QR: <code>{att.qrCodePayload}</code>
                      </div>
                    </div>
                    <div style={{ textAlign: "right", flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
                      <div style={{ fontWeight: 700, fontSize: 13, color: "#2F6F4E" }}>
                        +{att.hoursCredited} hrs
                      </div>
                      <button
                        type="button"
                        onClick={() => handlePrintCertificate(att)}
                        className="roots-btn"
                        title="Print WLC NSTP Service Certificate"
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 3,
                          fontSize: 10.5,
                          fontWeight: 600,
                          color: "#1B3A2B",
                          background: "#EDF5EB",
                          border: "1px solid #C4DFC0",
                          padding: "2px 7px",
                          borderRadius: 5,
                        }}
                      >
                        <Printer size={11} /> Certificate
                      </button>
                    </div>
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

function SummaryCard({ icon: Icon, label, value, sub }) {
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
