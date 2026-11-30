import React, { useState, useMemo, useEffect, useCallback, useRef } from "react";
import Header from "./components/Header.jsx";
import StatStrip from "./components/StatStrip.jsx";
import MapCanvas from "./components/MapCanvas.jsx";
import ProposalList from "./components/ProposalList.jsx";
import DetailPanel from "./components/DetailPanel.jsx";
import DraftForm from "./components/DraftForm.jsx";
import VolunteerModule from "./components/VolunteerModule.jsx";
import DroneTelemetryModule from "./components/DroneTelemetryModule.jsx";
import ImpactDashboard from "./components/ImpactDashboard.jsx";
import SpeciesCatalog from "./components/SpeciesCatalog.jsx";
import AboutModal from "./components/AboutModal.jsx";
import SupabaseSetupModal from "./components/SupabaseSetupModal.jsx";
import AuthModal from "./components/AuthModal.jsx";
import Toast from "./components/Toast.jsx";

import { PARCELS } from "./data/parcels.js";
import { buildProposal, scoreParcel } from "./utils/scoringEngine.js";
import {
  loadProposals,
  saveProposals,
  loadCustomParcels,
  saveCustomParcels,
  loadEvents,
  saveEvents,
  loadAttendance,
  saveAttendance,
  loadDroneSurveys,
  saveDroneSurveys,
  loadPendingCloudSync,
  savePendingCloudSync,
  resetAllData,
  exportProposalReport,
} from "./utils/storage.js";
import {
  supabase,
  isSupabaseConfigured,
} from "./lib/supabase.js";
import {
  hydrateFromSupabase,
  syncUpsertProposal,
  syncDeleteProposal,
  syncDeleteParcel,
  syncUpsertEvent,
  syncInsertAttendance,
  syncInsertDroneSurvey,
  syncPushLocalSnapshot,
  syncResetDemoData,
  subscribeToRealtimeChanges,
} from "./services/rootsRepository.js";

function makeId(prefix) {
  return `${prefix}${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
}

export default function App() {
  const [activeTab, setActiveTab] = useState("map"); // 'map' | 'volunteers' | 'telemetry' | 'analytics' | 'species'
  const [role, setRole] = useState("submitter"); // 'submitter' | 'reviewer'

  const [proposals, setProposals] = useState(() => loadProposals());
  const [customParcels, setCustomParcels] = useState(() => loadCustomParcels());
  const [events, setEvents] = useState(() => loadEvents());
  const [attendance, setAttendance] = useState(() => loadAttendance());
  const [droneSurveys, setDroneSurveys] = useState(() => loadDroneSurveys());

  const [selectedId, setSelectedId] = useState(() => {
    const list = loadProposals();
    return list.length > 0 ? list[0].id : null;
  });
  const [filter, setFilter] = useState("all");

  // Draft Proposal State
  const [draftParcel, setDraftParcel] = useState(null);
  const [draftName, setDraftName] = useState("");
  const [draftSize, setDraftSize] = useState(400);
  const [draftNotes, setDraftNotes] = useState("");

  // Supabase Cloud Sync State
  const [dbStatus, setDbStatus] = useState("offline"); // 'live' | 'needs_schema' | 'offline'
  const [dbError, setDbError] = useState("");
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState(false);
  const [hasPendingSync, setHasPendingSync] = useState(() => loadPendingCloudSync());

  // Modals & Notifications
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authUser, setAuthUser] = useState(null);
  const [toast, setToast] = useState(null);

  const syncSeqRef = useRef(0);
  const inFlightWritesRef = useRef(0);
  const suppressRealtimeUntilRef = useRef(0);
  const draftParcelRef = useRef(draftParcel);
  const localSnapshotRef = useRef({
    customParcels,
    proposals,
    events,
    attendance,
    droneSurveys,
    hasPendingSync,
  });

  useEffect(() => {
    draftParcelRef.current = draftParcel;
  }, [draftParcel]);

  useEffect(() => {
    localSnapshotRef.current = {
      customParcels,
      proposals,
      events,
      attendance,
      droneSurveys,
      hasPendingSync,
    };
  }, [customParcels, proposals, events, attendance, droneSurveys, hasPendingSync]);

  useEffect(() => {
    savePendingCloudSync(hasPendingSync);
  }, [hasPendingSync]);

  const updatePendingSync = useCallback((next) => {
    localSnapshotRef.current.hasPendingSync = next;
    savePendingCloudSync(next);
    setHasPendingSync(next);
  }, []);

  function extendRealtimeSuppression(suppressMs) {
    suppressRealtimeUntilRef.current = Math.max(
      suppressRealtimeUntilRef.current,
      Date.now() + suppressMs
    );
  }

  const syncFromCloud = useCallback(async (silent = false) => {
    const seq = ++syncSeqRef.current;
    let res;
    try {
      res = await hydrateFromSupabase();
    } catch (err) {
      res = {
        status: "offline",
        reason: err?.message || "Unable to connect to Supabase right now.",
      };
    }
    if (seq !== syncSeqRef.current || inFlightWritesRef.current > 0) return res;

    if (res.status === "live" && localSnapshotRef.current.hasPendingSync) {
      extendRealtimeSuppression(2500);
      const snap = localSnapshotRef.current;
      let pushRes;
      try {
        pushRes = await syncPushLocalSnapshot({
          customParcels: snap.customParcels,
          proposals: snap.proposals,
          events: snap.events,
          attendance: snap.attendance,
          droneSurveys: snap.droneSurveys,
        });
      } catch (err) {
        pushRes = { ok: false, error: err };
      }
      extendRealtimeSuppression(2500);
      if (seq !== syncSeqRef.current || inFlightWritesRef.current > 0) return res;

      if (pushRes?.ok) {
        updatePendingSync(false);
        try {
          const refreshed = await hydrateFromSupabase();
          if (seq !== syncSeqRef.current || inFlightWritesRef.current > 0) return res;
          if (refreshed?.status === "live") {
            res = refreshed;
          }
        } catch {
          // Keep pre-refresh live hydration result if refresh fails transiently
        }
      } else {
        setDbStatus("live");
        setDbError("");
        if (!silent) {
          setToast({
            message: `Connected, but failed to push offline changes: ${
              pushRes?.error?.message || "sync error"
            }`,
            type: "error",
          });
        }
        return {
          ...res,
          pushFailed: true,
          pushError: pushRes?.error,
        };
      }
    }

    setDbStatus(res.status);
    setDbError(res.reason || "");

    if (res.status === "live" && res.data) {
      const activeDraft = draftParcelRef.current;
      const nextCustomParcels =
        activeDraft?.isCustom && !res.data.customParcels.some((cp) => cp.id === activeDraft.id)
          ? [...res.data.customParcels, activeDraft]
          : res.data.customParcels;

      setCustomParcels(nextCustomParcels);
      setProposals(res.data.proposals);
      setEvents(res.data.events);
      setAttendance(res.data.attendance);
      setDroneSurveys(res.data.droneSurveys);
      setSelectedId((prev) =>
        prev && res.data.proposals.some((p) => p.id === prev)
          ? prev
          : res.data.proposals[0]?.id || null
      );
      if (!silent) {
        setToast({
          message: "Connected to Supabase PostgreSQL (Ormoc City Live Sync).",
          type: "success",
        });
      }
    } else if (!silent) {
      setToast({
        message:
          res.status === "needs_schema"
            ? "Supabase reachable, but tables are missing. Execute supabase/schema.sql first."
            : res.reason || "Unable to connect to Supabase right now.",
        type: "error",
      });
    }
    return res;
  }, [updatePendingSync]);

  // Hydrate from Supabase & restore Auth session on mount
  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    syncFromCloud(true);
    if (supabase?.auth) {
      supabase.auth.getSession().then(({ data }) => {
        const user = data?.session?.user || null;
        if (user) {
          setAuthUser(user);
          const userRole = user.user_metadata?.role;
          if (userRole === "reviewer" || userRole === "submitter") {
            setRole(userRole);
          }
        }
      });
    }
  }, [syncFromCloud]);

  // Subscribe to Realtime updates whenever live connection is active
  useEffect(() => {
    if (!isSupabaseConfigured() || dbStatus !== "live") return;
    let debounceTimer = null;
    const unsubscribe = subscribeToRealtimeChanges(() => {
      if (Date.now() < suppressRealtimeUntilRef.current || inFlightWritesRef.current > 0) return;
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        if (Date.now() < suppressRealtimeUntilRef.current || inFlightWritesRef.current > 0) return;
        syncFromCloud(true);
      }, 400);
    });
    function handleAuthSuccess(user) {
    setAuthUser(user);
    const userRole = user?.user_metadata?.role;
    if (userRole === "reviewer" || userRole === "submitter") {
      setRole(userRole);
    }
    setToast({
      message: `Signed in as ${user?.user_metadata?.full_name || user?.email || "ROOTS User"}.`,
      type: "success",
    });
  }

  async function handleSignOut() {
    if (supabase?.auth) {
      await supabase.auth.signOut();
    }
    setAuthUser(null);
    setToast({ message: "Signed out. Switched back to Demo Role Switcher mode.", type: "info" });
  }

  return () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      unsubscribe();
    };
  }, [dbStatus, syncFromCloud]);

  // Sync state to LocalStorage cache
  useEffect(() => {
    saveProposals(proposals);
  }, [proposals]);

  useEffect(() => {
    saveCustomParcels(customParcels);
  }, [customParcels]);

  useEffect(() => {
    saveEvents(events);
  }, [events]);

  useEffect(() => {
    saveAttendance(attendance);
  }, [attendance]);

  useEffect(() => {
    saveDroneSurveys(droneSurveys);
  }, [droneSurveys]);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    function handleAuthSuccess(user) {
    setAuthUser(user);
    const userRole = user?.user_metadata?.role;
    if (userRole === "reviewer" || userRole === "submitter") {
      setRole(userRole);
    }
    setToast({
      message: `Signed in as ${user?.user_metadata?.full_name || user?.email || "ROOTS User"}.`,
      type: "success",
    });
  }

  async function handleSignOut() {
    if (supabase?.auth) {
      await supabase.auth.signOut();
    }
    setAuthUser(null);
    setToast({ message: "Signed out. Switched back to Demo Role Switcher mode.", type: "info" });
  }

  return () => clearTimeout(timer);
  }, [toast]);

  // Combined Parcels (Ormoc standard + custom GPS pins)
  const allParcels = useMemo(() => {
    return [...PARCELS, ...customParcels];
  }, [customParcels]);

  // Enriched proposals with AI ecological metrics
  const enriched = useMemo(() => {
    return proposals.map((p) => buildProposal(p, allParcels));
  }, [proposals, allParcels]);

  const selected = enriched.find((p) => p.id === selectedId) || enriched[0] || null;

  // Aggregate Metrics
  const counts = useMemo(() => {
    return {
      all: enriched.length,
      pending: enriched.filter((p) => p.status === "pending").length,
      approved: enriched.filter((p) => p.status === "approved").length,
      rejected: enriched.filter((p) => p.status === "rejected").length,
    };
  }, [enriched]);

  const approvedProposals = useMemo(
    () => enriched.filter((p) => p.status === "approved"),
    [enriched]
  );

  const treesPledged = approvedProposals.reduce((sum, p) => sum + (p.treeCount || 0), 0);
  const carbonPledged = approvedProposals.reduce((sum, p) => sum + (p.carbon || 0), 0);
  const stormwaterPledged = approvedProposals.reduce((sum, p) => sum + (p.stormwaterGallons || 0), 0);

  // --- Proposal Actions ---

  function cleanupUnsubmittedDraftParcel(currentDraft = draftParcel) {
    if (currentDraft?.isCustom && !proposals.some((p) => p.parcelId === currentDraft.id)) {
      setCustomParcels((prev) => prev.filter((p) => p.id !== currentDraft.id));
    }
  }

  function handleSelectProposal(id) {
    cleanupUnsubmittedDraftParcel(draftParcel);
    setSelectedId(id);
    setDraftParcel(null);
  }

  function handleSelectDraftParcel(parcel) {
    cleanupUnsubmittedDraftParcel(draftParcel);
    setDraftParcel(parcel);
    setDraftName("");
    setDraftSize(parcel.maxAreaM2 ? Math.round(Math.min(500, parcel.maxAreaM2) / 10) * 10 : 400);
    setDraftNotes("");
  }

  function handleCancelDraft() {
    cleanupUnsubmittedDraftParcel(draftParcel);
    setDraftParcel(null);
    setDraftName("");
    setDraftNotes("");
  }

  function handlePlaceCustomPin(customParcel) {
    cleanupUnsubmittedDraftParcel(draftParcel);
    const initialSize = customParcel.measuredAreaM2 || 350;
    setCustomParcels((prev) => [...prev, customParcel]);
    setDraftParcel(customParcel);
    setDraftName(`${customParcel.barangay || "Ormoc"} Pocket Grove`);
    setDraftSize(initialSize);
    setDraftNotes("Resident designated reforestation parcel within Ormoc City.");
    setToast({
      message: `Ormoc site placed in ${customParcel.barangay || "Ormoc City"} (${(initialSize / 10000).toFixed(2)} ha · ${Number(customParcel.lat).toFixed(4)}°N, ${Number(customParcel.lng).toFixed(4)}°E).`,
      type: "info",
    });
  }

  function handleOutOfBoundsClick(lat, lng) {
    setToast({
      message: `Location [${lat.toFixed(3)}°N, ${lng.toFixed(3)}°E] is outside Ormoc City boundaries. Please pin a site within Ormoc City.`,
      type: "error",
    });
  }

  async function withWriteTracking(suppressMs, writeFn) {
    syncSeqRef.current++;
    inFlightWritesRef.current++;
    extendRealtimeSuppression(suppressMs);
    try {
      return await writeFn();
    } finally {
      extendRealtimeSuppression(suppressMs);
      inFlightWritesRef.current = Math.max(0, inFlightWritesRef.current - 1);
    }
  }

  async function runCloudWrite(
    writeFn,
    {
      failurePrefix = "Saved locally, but Supabase sync failed",
      suppressMs = 1500,
      markPendingWhenOffline = true,
      onError,
    } = {}
  ) {
    if (dbStatus !== "live") {
      if (markPendingWhenOffline) {
        updatePendingSync(true);
      }
      return { ok: false, offline: true };
    }

    let syncRes;
    try {
      syncRes = await withWriteTracking(suppressMs, writeFn);
    } catch (err) {
      syncRes = { ok: false, error: err };
    }

    if (!syncRes?.ok) {
      const handled = onError ? onError(syncRes) : false;
      if (!handled) {
        const errorMsg =
          syncRes?.error?.message ||
          (typeof syncRes?.error === "string" ? syncRes.error : "") ||
          "network error";
        updatePendingSync(true);
        setToast({
          message: `${failurePrefix}: ${errorMsg}`,
          type: "error",
        });
      }
    }
    return syncRes || { ok: false };
  }

  async function handleSubmitDraft({
    name,
    size,
    notes,
    soil,
    submitterName,
    volunteerHours,
    selectedSpecies,
  }) {
    if (!draftParcel || !name.trim()) return;

    syncSeqRef.current++;
    const newId = makeId("s");
    const updatedParcel = { ...draftParcel, soil: soil || draftParcel.soil };
    if (updatedParcel.isCustom) {
      setCustomParcels((prev) =>
        prev.some((cp) => cp.id === updatedParcel.id)
          ? prev.map((cp) => (cp.id === updatedParcel.id ? updatedParcel : cp))
          : [...prev, updatedParcel]
      );
    }

    const scored = scoreParcel(updatedParcel, size, name.trim(), selectedSpecies);

    const newProposal = {
      id: newId,
      parcelId: updatedParcel.id,
      customParcel: updatedParcel.isCustom ? updatedParcel : undefined,
      name: name.trim(),
      barangay: updatedParcel.barangay || "Ormoc City",
      size: Number(size),
      lat: updatedParcel.lat,
      lng: updatedParcel.lng,
      notes: notes.trim(),
      submittedBy: submitterName || "WLC Volunteer / Resident",
      submittedAt: new Date().toISOString().slice(0, 10),
      status: "pending",
      selectedSpecies,
      volunteerHours,
      reviewerNotes: "",
      reviewedAt: null,
      reviewedBy: null,
      reviewConditions: "",
    };

    setProposals((prev) => [newProposal, ...prev]);
    setSelectedId(newId);
    setDraftParcel(null);
    setDraftName("");
    setDraftNotes("");
    setFilter("all");

    setToast({
      message: `Proposal "${newProposal.name}" submitted successfully! Sent to CENRO Ormoc Forester queue.`,
      type: "success",
    });

    await runCloudWrite(() => syncUpsertProposal(newProposal, scored.score), {
      failurePrefix: "Saved locally, but Supabase sync failed",
    });
  }

  async function handleApprove(id, reviewerNotes, reviewConditions) {
    const target = proposals.find((p) => p.id === id);
    if (!target) return;

    syncSeqRef.current++;
    const today = new Date().toISOString().slice(0, 10);
    const updatedProposal = {
      ...target,
      status: "approved",
      reviewerNotes:
        reviewerNotes || "Approved for CENRO Ormoc urban reforestation initiative.",
      reviewConditions: reviewConditions || "",
      reviewedAt: today,
      reviewedBy: "Engr. Mateo Villanueva, CENRO Ormoc Forester",
    };

    setProposals((prev) => prev.map((p) => (p.id === id ? updatedProposal : p)));
    setToast({
      message: "Site proposal approved! Impact metrics and Ormoc canopy pledges updated.",
      type: "success",
    });

    await runCloudWrite(
      () => {
        const scored = buildProposal(updatedProposal, allParcels);
        return syncUpsertProposal(updatedProposal, scored?.score);
      },
      {
        failurePrefix: "Approved locally, but Supabase sync failed",
      }
    );
  }

  async function handleReject(id, reviewerNotes, reviewConditions) {
    const target = proposals.find((p) => p.id === id);
    if (!target) return;

    syncSeqRef.current++;
    const today = new Date().toISOString().slice(0, 10);
    const updatedProposal = {
      ...target,
      status: "rejected",
      reviewerNotes:
        reviewerNotes || "Site declined pending agronomic or geotechnical remediation.",
      reviewConditions: reviewConditions || "Remediation required.",
      reviewedAt: today,
      reviewedBy: "CENRO Ormoc Geotechnical & Forestry Unit",
    };

    setProposals((prev) => prev.map((p) => (p.id === id ? updatedProposal : p)));
    setToast({
      message: "Site proposal declined with CENRO review feedback recorded.",
      type: "info",
    });

    await runCloudWrite(
      () => {
        const scored = buildProposal(updatedProposal, allParcels);
        return syncUpsertProposal(updatedProposal, scored?.score);
      },
      {
        failurePrefix: "Declined locally, but Supabase sync failed",
      }
    );
  }

  async function handleDeleteProposal(id) {
    const target = proposals.find((p) => p.id === id);
    const confirmPrompt =
      target?.status === "approved"
        ? `Proposal "${target?.name || id}" has already received official CENRO approval. Are you sure you want to withdraw and cancel it?`
        : `Are you sure you want to withdraw proposal "${target?.name || id}"?`;

    if (!window.confirm(confirmPrompt)) {
      return;
    }

    syncSeqRef.current++;
    const removedEventIds = new Set(
      events.filter((ev) => ev.proposalId === id).map((ev) => ev.id)
    );

    setProposals((prev) => prev.filter((p) => p.id !== id));
    setEvents((prev) => prev.filter((ev) => ev.proposalId !== id));
    if (removedEventIds.size > 0) {
      setAttendance((prev) => prev.filter((att) => !removedEventIds.has(att.eventId)));
    }
    setDroneSurveys((prev) => prev.filter((ds) => ds.proposalId !== id));

    let customIdToDelete = null;
    if (target?.customParcel?.id || (target?.parcelId && target.parcelId.startsWith("custom_"))) {
      const customId = target?.customParcel?.id || target?.parcelId;
      if (!proposals.some((p) => p.id !== id && p.parcelId === customId)) {
        setCustomParcels((prev) => prev.filter((cp) => cp.id !== customId));
        customIdToDelete = customId;
      }
    }

    if (selectedId === id) {
      const remaining = proposals.filter((p) => p.id !== id);
      setSelectedId(remaining.length > 0 ? remaining[0].id : null);
    }

    setToast({
      message: "Proposal successfully withdrawn.",
      type: "info",
    });

    await runCloudWrite(
      async () => {
        const delRes = await syncDeleteProposal(id);
        if (!delRes?.ok) return delRes;
        if (customIdToDelete) {
          return syncDeleteParcel(customIdToDelete);
        }
        return { ok: true };
      },
      {
        failurePrefix: "Withdrawn locally, but Supabase delete failed",
        markPendingWhenOffline: false,
      }
    );
  }

  // --- Volunteer & QR Attendance Actions ---

  async function handleCreateEvent(eventInput) {
    syncSeqRef.current++;
    const newEvent = {
      id: makeId("ev"),
      ...eventInput,
      qrToken: `ROOTS-ORMOC-${Date.now().toString(36).toUpperCase()}-${Math.random()
        .toString(36)
        .slice(2, 5)
        .toUpperCase()}`,
      status: "scheduled",
    };
    setEvents((prev) => [...prev, newEvent]);
    setToast({
      message: `Planting drive "${newEvent.title}" created with QR token ${newEvent.qrToken}.`,
      type: "success",
    });

    await runCloudWrite(() => syncUpsertEvent(newEvent), {
      failurePrefix: "Event saved locally, but Supabase sync failed",
    });
  }

  async function handleCheckInVolunteer(recordInput) {
    const incomingToken = (recordInput.qrCodePayload || "").toLowerCase();
    const isDuplicate = attendance.some(
      (a) =>
        a.eventId === recordInput.eventId &&
        (a.qrCodePayload || "").toLowerCase() === incomingToken
    );

    if (isDuplicate) {
      setToast({
        message: `Duplicate QR check-in blocked for token ${recordInput.qrCodePayload}.`,
        type: "error",
      });
      return;
    }

    syncSeqRef.current++;
    const newRecord = {
      id: makeId("att"),
      ...recordInput,
      checkedInAt: new Date().toISOString(),
    };
    setAttendance((prev) => [newRecord, ...prev]);
    setToast({
      message: `${newRecord.volunteerName} checked in via QR (+${newRecord.hoursCredited} NSTP hrs).`,
      type: "success",
    });

    await runCloudWrite(() => syncInsertAttendance(newRecord), {
      failurePrefix: "Check-in saved locally, but Supabase sync failed",
      onError: (syncRes) => {
        if (syncRes?.error?.code === "23505") {
          setAttendance((prev) => prev.filter((a) => a.id !== newRecord.id));
          setToast({
            message: `Duplicate QR check-in blocked by Supabase for ${recordInput.qrCodePayload}.`,
            type: "error",
          });
          return true;
        }
        return false;
      },
    });
  }

  // --- Drone Telemetry Actions ---

  async function handleAddDroneSurvey(surveyInput) {
    syncSeqRef.current++;
    const newSurvey = {
      id: makeId("ds"),
      ...surveyInput,
    };
    setDroneSurveys((prev) => [newSurvey, ...prev]);
    setToast({
      message: `Drone survey saved: ${newSurvey.survivalRatePct}% survival rate recorded.`,
      type: "success",
    });

    await runCloudWrite(() => syncInsertDroneSurvey(newSurvey), {
      failurePrefix: "Survey saved locally, but Supabase sync failed",
    });
  }

  async function handlePushLocalToCloud() {
    try {
      const res = await withWriteTracking(2500, () =>
        syncPushLocalSnapshot({
          customParcels,
          proposals,
          events,
          attendance,
          droneSurveys,
        })
      );
      if (res?.ok) {
        updatePendingSync(false);
        setToast({
          message: "Local Ormoc City cache pushed to Supabase PostgreSQL.",
          type: "success",
        });
      }
      return res || { ok: false };
    } catch (err) {
      return { ok: false, error: err };
    }
  }

  async function handleResetData() {
    if (
      !window.confirm(
        "Reset all Ormoc City proposals, custom pins, events, and telemetry back to initial demo data?"
      )
    ) {
      return;
    }

    syncSeqRef.current++;
    const reset = resetAllData();
    setProposals(reset.proposals);
    setCustomParcels(reset.customParcels);
    setEvents(reset.events);
    setAttendance(reset.attendance);
    setDroneSurveys(reset.droneSurveys);
    updatePendingSync(false);
    setDraftParcel(null);
    setSelectedId(reset.proposals[0]?.id || null);
    setFilter("all");
    setToast({
      message: "Data restored to initial Ormoc City capstone demonstration state.",
      type: "success",
    });

    await runCloudWrite(() => syncResetDemoData(), {
      failurePrefix: "Local data reset, but Supabase reset failed",
      suppressMs: 3000,
      markPendingWhenOffline: false,
    });
  }

  function handleExportData() {
    exportProposalReport(enriched);
    setToast({
      message: "Exported Ormoc City proposal dossier (JSON) successfully.",
      type: "success",
    });
  }

  function handleAuthSuccess(user) {
    setAuthUser(user);
    const userRole = user?.user_metadata?.role;
    if (userRole === "reviewer" || userRole === "submitter") {
      setRole(userRole);
    }
    setToast({
      message: `Signed in as ${user?.user_metadata?.full_name || user?.email || "ROOTS User"}.`,
      type: "success",
    });
  }

  async function handleSignOut() {
    if (supabase?.auth) {
      await supabase.auth.signOut();
    }
    setAuthUser(null);
    setToast({ message: "Signed out. Switched back to Demo Role Switcher mode.", type: "info" });
  }

  return (
    <div
      className="roots-shell"
      style={{
        fontFamily: "'IBM Plex Sans', ui-sans-serif, system-ui, sans-serif",
        background: "#F5F8F4",
        color: "#18261E",
        height: "100vh",
        maxHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      {/* Toast Notification */}
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* About Capstone Modal */}
      <AboutModal isOpen={isAboutOpen} onClose={() => setIsAboutOpen(false)} />

      {/* Supabase Cloud Sync & SQL Setup Modal */}
      <SupabaseSetupModal
        isOpen={isSupabaseModalOpen}
        onClose={() => setIsSupabaseModalOpen(false)}
        dbStatus={dbStatus}
        dbError={dbError}
        hasPendingSync={hasPendingSync}
        onRetrySync={() => syncFromCloud(false)}
        onPushLocalToCloud={handlePushLocalToCloud}
      />

      {/* Supabase Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />

      {/* Top Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        role={role}
        setRole={setRole}
        onResetData={handleResetData}
        onExportData={handleExportData}
        onOpenAbout={() => setIsAboutOpen(true)}
        dbStatus={dbStatus}
        onOpenSupabaseModal={() => setIsSupabaseModalOpen(true)}
        authUser={authUser}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        onSignOut={handleSignOut}
      />

      {/* Ecological KPI Strip */}
      <StatStrip
        counts={counts}
        treesPledged={treesPledged}
        carbonPledged={carbonPledged}
        stormwaterPledged={stormwaterPledged}
      />

      {/* Main View Area */}
      {activeTab === "map" && (
        <div className="roots-map-workspace" style={{ display: "flex", flex: 1, minHeight: 0, overflow: "hidden" }}>
          <ProposalList
            proposals={enriched}
            selectedId={selectedId}
            onSelectProposal={handleSelectProposal}
            filter={filter}
            setFilter={setFilter}
            counts={counts}
          />

          <MapCanvas
            parcels={allParcels}
            proposals={enriched}
            selectedId={selectedId}
            onSelectProposal={handleSelectProposal}
            role={role}
            draftParcel={draftParcel}
            onSelectDraftParcel={handleSelectDraftParcel}
            onPlaceCustomPin={handlePlaceCustomPin}
            onOutOfBoundsClick={handleOutOfBoundsClick}
          />

          <aside
            className="roots-sidebar-right"
            style={{
              width: 360,
              flexShrink: 0,
              borderLeft: "1px solid #DFE7DD",
              background: "#FFFFFF",
              padding: "20px 22px 28px",
              overflowY: "auto",
            }}
          >
            {draftParcel ? (
              <DraftForm
                key={draftParcel.id}
                parcel={draftParcel}
                name={draftName}
                setName={setDraftName}
                size={draftSize}
                setSize={setDraftSize}
                notes={draftNotes}
                setNotes={setDraftNotes}
                onSubmit={handleSubmitDraft}
                onCancel={handleCancelDraft}
              />
            ) : selected ? (
              <DetailPanel
                key={selected.id}
                proposal={selected}
                role={role}
                onApprove={handleApprove}
                onReject={handleReject}
                onDeleteProposal={handleDeleteProposal}
                onOpenVolunteerTab={() => setActiveTab("volunteers")}
              />
            ) : (
              <div style={{ fontSize: 13, color: "#8A968E", marginTop: 40, textAlign: "center" }}>
                Select an Ormoc proposal from the map or list to inspect AI site analysis.
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Volunteer & QR Attendance Tab */}
      {activeTab === "volunteers" && (
        <VolunteerModule
          proposals={enriched}
          events={events}
          attendance={attendance}
          role={role}
          dbStatus={dbStatus}
          onCreateEvent={handleCreateEvent}
          onCheckInVolunteer={handleCheckInVolunteer}
        />
      )}

      {/* Drone Telemetry Tab */}
      {activeTab === "telemetry" && (
        <DroneTelemetryModule
          proposals={enriched}
          droneSurveys={droneSurveys}
          onAddDroneSurvey={handleAddDroneSurvey}
        />
      )}

      {/* Impact Analytics Tab */}
      {activeTab === "analytics" && (
        <ImpactDashboard
          proposals={enriched}
          attendance={attendance}
          droneSurveys={droneSurveys}
        />
      )}

      {/* Native Species Guide Tab */}
      {activeTab === "species" && <SpeciesCatalog />}
    </div>
  );
}
