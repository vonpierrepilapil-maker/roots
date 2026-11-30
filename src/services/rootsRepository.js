import { supabase, isSupabaseConfigured } from "../lib/supabase.js";
import { PARCELS } from "../data/parcels.js";
import { SPECIES_CATALOG } from "../data/species.js";
import { buildProposal } from "../utils/scoringEngine.js";
import {
  INITIAL_PROPOSALS,
  INITIAL_EVENTS,
  INITIAL_ATTENDANCE,
  INITIAL_DRONE_SURVEYS,
} from "../data/defaultProposals.js";

function mapParcelFromDb(row) {
  return {
    id: row.id,
    label: row.label,
    barangay: row.barangay || "Ormoc City",
    zone: row.zone || "Resident Designated",
    soil: row.soil || "loam",
    lat: Number(row.lat),
    lng: Number(row.lng),
    x: Number(row.x ?? 450),
    y: Number(row.y ?? 300),
    w: Number(row.w ?? 110),
    h: Number(row.h ?? 80),
    heatIslandIndex: Number(row.heat_island_index ?? 70),
    stormwaterPriority: row.stormwater_priority || "Moderate",
    maxAreaM2: Number(row.max_area_m2 ?? 850),
    isCustom: Boolean(row.is_custom),
    polygonGeoJson: Array.isArray(row.polygon_geojson) ? row.polygon_geojson : undefined,
  };
}

function mapParcelToDb(parcel) {
  return {
    id: parcel.id,
    label: parcel.label,
    barangay: parcel.barangay || "Ormoc City",
    zone: parcel.zone || "Resident Designated",
    soil: parcel.soil || "loam",
    lat: Number(parcel.lat ?? 11.0068),
    lng: Number(parcel.lng ?? 124.6069),
    x: Math.round(parcel.x ?? 450),
    y: Math.round(parcel.y ?? 300),
    w: Math.round(parcel.w ?? 110),
    h: Math.round(parcel.h ?? 80),
    heat_island_index: Math.round(parcel.heatIslandIndex ?? 70),
    stormwater_priority: parcel.stormwaterPriority || "Moderate",
    max_area_m2: Math.round(parcel.maxAreaM2 ?? 850),
    is_custom: Boolean(parcel.isCustom),
    polygon_geojson: Array.isArray(parcel.polygonGeoJson) ? parcel.polygonGeoJson : null,
  };
}

function mapProposalFromDb(row) {
  return {
    id: row.id,
    parcelId: row.parcel_id,
    name: row.name,
    barangay: row.barangay || "Ormoc City",
    size: Number(row.size),
    notes: row.notes || "",
    submittedBy: row.submitted_by || "Community Resident",
    submittedAt: row.submitted_at || new Date().toISOString().slice(0, 10),
    status: row.status || "pending",
    selectedSpecies: Array.isArray(row.selected_species) ? row.selected_species : [],
    volunteerHours: Number(row.volunteer_hours ?? 20),
    lat: row.lat !== null && row.lat !== undefined ? Number(row.lat) : undefined,
    lng: row.lng !== null && row.lng !== undefined ? Number(row.lng) : undefined,
    reviewerNotes: row.reviewer_notes || "",
    reviewedAt: row.reviewed_at || null,
    reviewedBy: row.reviewed_by || null,
    reviewConditions: row.review_conditions || "",
    customParcel: row.custom_parcel || undefined,
  };
}

function mapProposalToDb(p, scoreOverride) {
  const needsScore = scoreOverride === undefined && (p.score === undefined || p.score === null);
  const computed = needsScore ? buildProposal(p, PARCELS) : null;
  return {
    id: p.id,
    parcel_id: p.parcelId,
    name: p.name,
    barangay: p.barangay || p.parcel?.barangay || computed?.barangay || "Ormoc City",
    size: Math.round(Number(p.size) || 400),
    notes: p.notes || "",
    submitted_by: p.submittedBy || "Community Resident",
    submitted_at: p.submittedAt || new Date().toISOString().slice(0, 10),
    status: p.status || "pending",
    selected_species: Array.isArray(p.selectedSpecies) ? p.selectedSpecies : [],
    volunteer_hours: Math.round(Number(p.volunteerHours) || 0),
    lat: p.lat ?? p.parcel?.lat ?? p.customParcel?.lat ?? computed?.lat ?? 11.0068,
    lng: p.lng ?? p.parcel?.lng ?? p.customParcel?.lng ?? computed?.lng ?? 124.6069,
    viability_score: Math.round(scoreOverride ?? p.score ?? computed?.score ?? 75),
    reviewer_notes: p.reviewerNotes || "",
    reviewed_at: p.reviewedAt || null,
    reviewed_by: p.reviewedBy || null,
    review_conditions: p.reviewConditions || "",
    custom_parcel: p.customParcel || null,
  };
}

function mapEventFromDb(row) {
  return {
    id: row.id,
    proposalId: row.proposal_id,
    title: row.title,
    barangay: row.barangay,
    eventDate: row.event_date,
    meetingPoint: row.meeting_point,
    maxVolunteers: Number(row.max_volunteers ?? 40),
    qrToken: row.qr_token,
    toolsSummary: row.tools_summary || "",
    status: row.status || "scheduled",
  };
}

function mapEventToDb(ev) {
  return {
    id: ev.id,
    proposal_id: ev.proposalId,
    title: ev.title,
    barangay: ev.barangay || "Ormoc City",
    event_date: ev.eventDate,
    meeting_point: ev.meetingPoint,
    max_volunteers: Math.round(Number(ev.maxVolunteers) || 40),
    qr_token: ev.qrToken,
    tools_summary: ev.toolsSummary || "",
    status: ev.status || "scheduled",
  };
}

function mapAttendanceFromDb(row) {
  return {
    id: row.id,
    eventId: row.event_id,
    volunteerName: row.volunteer_name,
    organization: row.organization || "WLC NSTP-CWTS",
    studentId: row.student_id || "",
    hoursCredited: Number(row.hours_credited ?? 4),
    checkInMethod: row.check_in_method || "qr_scan",
    qrCodePayload: row.qr_code_payload,
    checkedInAt: row.checked_in_at,
  };
}

function mapAttendanceToDb(rec) {
  return {
    id: rec.id,
    event_id: rec.eventId,
    volunteer_name: rec.volunteerName,
    organization: rec.organization || "WLC NSTP-CWTS",
    student_id: rec.studentId || "",
    hours_credited: Number(rec.hoursCredited ?? 4),
    check_in_method: rec.checkInMethod || "qr_scan",
    qr_code_payload: rec.qrCodePayload,
    checked_in_at: rec.checkedInAt || new Date().toISOString(),
  };
}

function mapSurveyFromDb(row) {
  return {
    id: row.id,
    proposalId: row.proposal_id,
    surveyDate: row.survey_date,
    droneModel: row.drone_model,
    pilotName: row.pilot_name,
    altitudeM: Number(row.altitude_m ?? 45),
    saplingsPlanted: Number(row.saplings_planted ?? 0),
    saplingsSurviving: Number(row.saplings_surviving ?? 0),
    survivalRatePct: Number(row.survival_rate_pct ?? 0),
    canopyCoveragePct: Number(row.canopy_coverage_pct ?? 0),
    ndviHealthIndex: Number(row.ndvi_health_index ?? 0.72),
    estimatedCarbonKg: Number(row.estimated_carbon_kg ?? 0),
    notes: row.notes || "",
    photoUrl: row.photo_url || "",
  };
}

function mapSurveyToDb(s) {
  return {
    id: s.id,
    proposal_id: s.proposalId,
    survey_date: s.surveyDate,
    drone_model: s.droneModel,
    pilot_name: s.pilotName,
    altitude_m: Math.round(Number(s.altitudeM) || 45),
    saplings_planted: Math.round(Number(s.saplingsPlanted) || 0),
    saplings_surviving: Math.round(Number(s.saplingsSurviving) || 0),
    survival_rate_pct: Number(s.survivalRatePct ?? 0),
    canopy_coverage_pct: Number(s.canopyCoveragePct ?? 0),
    ndvi_health_index: Number(s.ndviHealthIndex ?? 0.72),
    estimated_carbon_kg: Number(s.estimatedCarbonKg ?? 0),
    notes: s.notes || "",
    photo_url: s.photoUrl || null,
  };
}

function isMissingSchemaError(err) {
  const code = err?.code || "";
  const msg = String(err?.message || "");
  return (
    code === "PGRST205" ||
    code === "42P01" ||
    msg.includes("schema cache") ||
    msg.includes("does not exist")
  );
}

/**
 * Fetches live Ormoc City operational data from Supabase.
 * Automatically detects whether schema.sql has been executed yet.
 */
export async function hydrateFromSupabase(client = supabase, configuredOverride = undefined) {
  const configured = configuredOverride !== undefined ? configuredOverride : isSupabaseConfigured();
  if (!configured || !client) {
    return { status: "offline", reason: "Supabase client inactive in current mode." };
  }

  try {
    const [parcelsRes, proposalsRes, eventsRes, attRes, surveysRes] = await Promise.all([
      client.from("parcels").select("*").order("created_at", { ascending: true }),
      client.from("proposals").select("*").order("created_at", { ascending: false }),
      client.from("planting_events").select("*").order("event_date", { ascending: true }),
      client.from("volunteer_attendance").select("*").order("checked_in_at", { ascending: false }),
      client.from("drone_surveys").select("*").order("survey_date", { ascending: false }),
    ]);

    const firstError =
      parcelsRes.error ||
      proposalsRes.error ||
      eventsRes.error ||
      attRes.error ||
      surveysRes.error;

    if (firstError) {
      if (isMissingSchemaError(firstError)) {
        return {
          status: "needs_schema",
          reason: firstError.message,
        };
      }
      return {
        status: "offline",
        reason: firstError.message || "Unable to reach Supabase tables.",
      };
    }

    const dbParcels = (parcelsRes.data || []).map(mapParcelFromDb);
    const customParcels = dbParcels.filter((p) => p.isCustom);
    const baseParcels = dbParcels.filter((p) => !p.isCustom);
    const proposals = (proposalsRes.data || []).map(mapProposalFromDb);
    const events = (eventsRes.data || []).map(mapEventFromDb);
    const attendance = (attRes.data || []).map(mapAttendanceFromDb);
    const droneSurveys = (surveysRes.data || []).map(mapSurveyFromDb);

    // Reconcile any embedded custom_parcel payloads not yet in parcels list
    const knownCustomIds = new Set(customParcels.map((cp) => cp.id));
    for (const prop of proposals) {
      if (prop.customParcel && prop.customParcel.id && !knownCustomIds.has(prop.customParcel.id)) {
        knownCustomIds.add(prop.customParcel.id);
        customParcels.push({ ...prop.customParcel, isCustom: true });
      }
    }

    // If tables exist but are completely empty on first launch, seed Ormoc defaults
    if (baseParcels.length === 0 && proposals.length === 0) {
      const seedRes = await seedInitialOrmocDatabase(client, configured);
      if (!seedRes.ok) {
        return {
          status: "offline",
          reason: seedRes.error?.message || "Tables reachable, but initial Ormoc seeding failed.",
        };
      }
      return {
        status: "live",
        data: {
          customParcels: [],
          proposals: INITIAL_PROPOSALS,
          events: INITIAL_EVENTS,
          attendance: INITIAL_ATTENDANCE,
          droneSurveys: INITIAL_DRONE_SURVEYS,
        },
      };
    }

    return {
      status: "live",
      data: {
        customParcels,
        proposals,
        events,
        attendance,
        droneSurveys,
      },
    };
  } catch (err) {
    return {
      status: "offline",
      reason: err?.message || "Network error connecting to Supabase.",
    };
  }
}

export async function seedInitialOrmocDatabase(client = supabase, configuredOverride = undefined) {
  const configured = configuredOverride !== undefined ? configuredOverride : isSupabaseConfigured();
  if (!configured || !client) return { ok: false };
  try {
    const steps = [
      client.from("parcels").upsert(PARCELS.map(mapParcelToDb), { onConflict: "id" }),
      client.from("species").upsert(
        SPECIES_CATALOG.map((sp) => ({
          id: sp.id,
          name: sp.name,
          scientific_name: sp.scientificName,
          soils: sp.soils,
          mature_height: sp.matureHeight,
          canopy_spread: sp.canopySpread,
          carbon_per_year: sp.carbonPerYear,
          stormwater_gal_per_year: sp.stormwaterGalPerYear,
          drought_tolerance: sp.droughtTolerance,
          wildlife_value: sp.wildlifeValue,
          category: sp.category,
          description: sp.description,
          best_for: sp.bestFor,
        })),
        { onConflict: "id" }
      ),
      client
        .from("proposals")
        .upsert(INITIAL_PROPOSALS.map((p) => mapProposalToDb(p)), { onConflict: "id" }),
      client
        .from("planting_events")
        .upsert(INITIAL_EVENTS.map(mapEventToDb), { onConflict: "id" }),
      client
        .from("volunteer_attendance")
        .upsert(INITIAL_ATTENDANCE.map(mapAttendanceToDb), { onConflict: "id" }),
      client
        .from("drone_surveys")
        .upsert(INITIAL_DRONE_SURVEYS.map(mapSurveyToDb), { onConflict: "id" }),
    ];

    for (const promise of steps) {
      const res = await promise;
      if (res?.error) {
        return { ok: false, error: res.error };
      }
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e };
  }
}

export async function syncUpsertParcel(parcel, client = supabase, configuredOverride = undefined) {
  const configured = configuredOverride !== undefined ? configuredOverride : isSupabaseConfigured();
  if (!configured || !client || !parcel) return { ok: false };
  const { error } = await client.from("parcels").upsert(mapParcelToDb(parcel), { onConflict: "id" });
  return { ok: !error, error };
}

export async function syncDeleteParcel(parcelId, client = supabase, configuredOverride = undefined) {
  const configured = configuredOverride !== undefined ? configuredOverride : isSupabaseConfigured();
  if (!configured || !client || !parcelId) return { ok: false };
  const { error } = await client.from("parcels").delete().eq("id", parcelId);
  return { ok: !error, error };
}

export async function syncUpsertProposal(
  proposal,
  scoreOverride,
  client = supabase,
  configuredOverride = undefined
) {
  const configured = configuredOverride !== undefined ? configuredOverride : isSupabaseConfigured();
  if (!configured || !client || !proposal) return { ok: false };
  if (proposal.customParcel) {
    const parcelRes = await syncUpsertParcel(proposal.customParcel, client, configured);
    if (!parcelRes.ok) return parcelRes;
  }
  const { error } = await client
    .from("proposals")
    .upsert(mapProposalToDb(proposal, scoreOverride), { onConflict: "id" });
  return { ok: !error, error };
}

export async function syncDeleteProposal(proposalId, client = supabase, configuredOverride = undefined) {
  const configured = configuredOverride !== undefined ? configuredOverride : isSupabaseConfigured();
  if (!configured || !client || !proposalId) return { ok: false };
  const { error } = await client.from("proposals").delete().eq("id", proposalId);
  return { ok: !error, error };
}

export async function syncUpsertEvent(event, client = supabase, configuredOverride = undefined) {
  const configured = configuredOverride !== undefined ? configuredOverride : isSupabaseConfigured();
  if (!configured || !client || !event) return { ok: false };
  const { error } = await client
    .from("planting_events")
    .upsert(mapEventToDb(event), { onConflict: "id" });
  return { ok: !error, error };
}

export async function syncInsertAttendance(record, client = supabase, configuredOverride = undefined) {
  const configured = configuredOverride !== undefined ? configuredOverride : isSupabaseConfigured();
  if (!configured || !client || !record) return { ok: false };
  const { error } = await client
    .from("volunteer_attendance")
    .upsert(mapAttendanceToDb(record), { onConflict: "id" });
  return { ok: !error, error };
}

export async function syncInsertDroneSurvey(survey, client = supabase, configuredOverride = undefined) {
  const configured = configuredOverride !== undefined ? configuredOverride : isSupabaseConfigured();
  if (!configured || !client || !survey) return { ok: false };
  const { error } = await client
    .from("drone_surveys")
    .upsert(mapSurveyToDb(survey), { onConflict: "id" });
  return { ok: !error, error };
}

export async function syncPushLocalSnapshot(
  { customParcels = [], proposals = [], events = [], attendance = [], droneSurveys = [] },
  client = supabase,
  configuredOverride = undefined
) {
  const configured = configuredOverride !== undefined ? configuredOverride : isSupabaseConfigured();
  if (!configured || !client) return { ok: false };
  try {
    const mergedCustomMap = new Map();
    for (const cp of customParcels) {
      if (cp?.id) mergedCustomMap.set(cp.id, mapParcelToDb({ ...cp, isCustom: true }));
    }
    for (const prop of proposals) {
      if (prop?.customParcel?.id && !mergedCustomMap.has(prop.customParcel.id)) {
        mergedCustomMap.set(
          prop.customParcel.id,
          mapParcelToDb({ ...prop.customParcel, isCustom: true })
        );
      }
    }
    const parcelPayloads = Array.from(mergedCustomMap.values());
    if (parcelPayloads.length > 0) {
      const { error } = await client
        .from("parcels")
        .upsert(parcelPayloads, { onConflict: "id" });
      if (error) return { ok: false, error };
    }
    if (proposals.length > 0) {
      const { error } = await client
        .from("proposals")
        .upsert(proposals.map((p) => mapProposalToDb(p)), { onConflict: "id" });
      if (error) return { ok: false, error };
    }
    if (events.length > 0) {
      const { error } = await client
        .from("planting_events")
        .upsert(events.map(mapEventToDb), { onConflict: "id" });
      if (error) return { ok: false, error };
    }
    if (attendance.length > 0) {
      const { error } = await client
        .from("volunteer_attendance")
        .upsert(attendance.map(mapAttendanceToDb), { onConflict: "id" });
      if (error) return { ok: false, error };
    }
    if (droneSurveys.length > 0) {
      const { error } = await client
        .from("drone_surveys")
        .upsert(droneSurveys.map(mapSurveyToDb), { onConflict: "id" });
      if (error) return { ok: false, error };
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e };
  }
}

export async function syncResetDemoData(client = supabase, configuredOverride = undefined) {
  const configured = configuredOverride !== undefined ? configuredOverride : isSupabaseConfigured();
  if (!configured || !client) return { ok: false };
  try {
    const deletes = [
      client.from("volunteer_attendance").delete().neq("id", ""),
      client.from("planting_events").delete().neq("id", ""),
      client.from("drone_surveys").delete().neq("id", ""),
      client.from("proposals").delete().neq("id", ""),
      client.from("parcels").delete().eq("is_custom", true),
    ];
    for (const promise of deletes) {
      const res = await promise;
      if (res?.error) return { ok: false, error: res.error };
    }
    return await seedInitialOrmocDatabase(client, configured);
  } catch (e) {
    return { ok: false, error: e };
  }
}

export async function uploadCanopyPhoto(file, client = supabase, configuredOverride = undefined) {
  const configured = configuredOverride !== undefined ? configuredOverride : isSupabaseConfigured();
  if (!configured || !client || !file || !client.storage) return { ok: false };
  try {
    const ext = (file.name?.split(".").pop() || "jpg").replace(/[^a-zA-Z0-9]/g, "");
    const path = `audits/${Date.now()}_${Math.random().toString(36).slice(2, 7)}.${ext}`;
    const { error } = await client.storage.from("canopy-photos").upload(path, file, {
      cacheControl: "3600",
      upsert: false,
    });
    if (error) return { ok: false, error };
    const { data } = client.storage.from("canopy-photos").getPublicUrl(path);
    return { ok: true, publicUrl: data?.publicUrl || "" };
  } catch (err) {
    return { ok: false, error: err };
  }
}

export function subscribeToRealtimeChanges(onUpdate) {
  if (!isSupabaseConfigured() || !supabase) return () => {};
  const channel = supabase
    .channel("roots-ormoc-sync")
    .on("postgres_changes", { event: "*", schema: "public", table: "proposals" }, onUpdate)
    .on("postgres_changes", { event: "*", schema: "public", table: "parcels" }, onUpdate)
    .on("postgres_changes", { event: "*", schema: "public", table: "planting_events" }, onUpdate)
    .on("postgres_changes", { event: "*", schema: "public", table: "volunteer_attendance" }, onUpdate)
    .on("postgres_changes", { event: "*", schema: "public", table: "drone_surveys" }, onUpdate)
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
