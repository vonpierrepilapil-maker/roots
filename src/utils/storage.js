import {
  INITIAL_PROPOSALS,
  INITIAL_EVENTS,
  INITIAL_ATTENDANCE,
  INITIAL_DRONE_SURVEYS,
} from "../data/defaultProposals.js";

const STORAGE_KEYS = {
  PROPOSALS: "roots_proposals_v2",
  CUSTOM_PARCELS: "roots_custom_parcels_v2",
  EVENTS: "roots_events_v2",
  ATTENDANCE: "roots_attendance_v2",
  DRONE_SURVEYS: "roots_drone_surveys_v2",
  PENDING_CLOUD_SYNC: "roots_pending_cloud_sync_v1",
  ROLE: "roots_active_role",
};

function readJsonList(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null || raw === undefined) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch (e) {
    console.warn(`Failed to load ${key} from localStorage, using defaults:`, e);
    return fallback;
  }
}

function writeJsonList(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch (e) {
    console.warn(`Failed to save ${key} to localStorage:`, e);
  }
}

export function loadProposals() {
  return readJsonList(STORAGE_KEYS.PROPOSALS, INITIAL_PROPOSALS);
}

export function saveProposals(proposals) {
  writeJsonList(STORAGE_KEYS.PROPOSALS, proposals);
}

export function loadCustomParcels() {
  return readJsonList(STORAGE_KEYS.CUSTOM_PARCELS, []);
}

export function saveCustomParcels(parcels) {
  writeJsonList(STORAGE_KEYS.CUSTOM_PARCELS, parcels);
}

export function loadEvents() {
  return readJsonList(STORAGE_KEYS.EVENTS, INITIAL_EVENTS);
}

export function saveEvents(events) {
  writeJsonList(STORAGE_KEYS.EVENTS, events);
}

export function loadAttendance() {
  return readJsonList(STORAGE_KEYS.ATTENDANCE, INITIAL_ATTENDANCE);
}

export function saveAttendance(attendance) {
  writeJsonList(STORAGE_KEYS.ATTENDANCE, attendance);
}

export function loadDroneSurveys() {
  return readJsonList(STORAGE_KEYS.DRONE_SURVEYS, INITIAL_DRONE_SURVEYS);
}

export function saveDroneSurveys(surveys) {
  writeJsonList(STORAGE_KEYS.DRONE_SURVEYS, surveys);
}

export function loadPendingCloudSync() {
  try {
    return localStorage.getItem(STORAGE_KEYS.PENDING_CLOUD_SYNC) === "1";
  } catch {
    return false;
  }
}

export function savePendingCloudSync(pending) {
  try {
    if (pending) {
      localStorage.setItem(STORAGE_KEYS.PENDING_CLOUD_SYNC, "1");
    } else {
      localStorage.removeItem(STORAGE_KEYS.PENDING_CLOUD_SYNC);
    }
  } catch (e) {
    console.warn("Failed to save pending cloud sync flag:", e);
  }
}

export function resetAllData() {
  try {
    localStorage.removeItem(STORAGE_KEYS.PROPOSALS);
    localStorage.removeItem(STORAGE_KEYS.CUSTOM_PARCELS);
    localStorage.removeItem(STORAGE_KEYS.EVENTS);
    localStorage.removeItem(STORAGE_KEYS.ATTENDANCE);
    localStorage.removeItem(STORAGE_KEYS.DRONE_SURVEYS);
    localStorage.removeItem(STORAGE_KEYS.PENDING_CLOUD_SYNC);
  } catch (e) {
    console.warn("Failed to reset localStorage data:", e);
  }
  return {
    proposals: INITIAL_PROPOSALS,
    customParcels: [],
    events: INITIAL_EVENTS,
    attendance: INITIAL_ATTENDANCE,
    droneSurveys: INITIAL_DRONE_SURVEYS,
  };
}

export function exportProposalReport(proposals) {
  const jsonStr = JSON.stringify(proposals, null, 2);
  const fileName = `roots-ormoc-proposals-${new Date().toISOString().slice(0, 10)}.json`;

  try {
    if (typeof Blob !== "undefined" && typeof URL !== "undefined" && URL.createObjectURL) {
      const blob = new Blob([jsonStr], { type: "application/json;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const downloadAnchor = document.createElement("a");
      downloadAnchor.setAttribute("href", url);
      downloadAnchor.setAttribute("download", fileName);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      return;
    }
  } catch (e) {
    console.warn("Blob export failed, falling back to data URI:", e);
  }

  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(jsonStr);
  const downloadAnchor = document.createElement("a");
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", fileName);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}
