import { describe, it, expect, beforeEach } from "vitest";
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
} from "../src/utils/storage.js";
import {
  INITIAL_PROPOSALS,
  INITIAL_EVENTS,
  INITIAL_ATTENDANCE,
  INITIAL_DRONE_SURVEYS,
} from "../src/data/defaultProposals.js";

describe("Storage Utilities Test Suite", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("loads default Ormoc proposals when localStorage is empty", () => {
    const proposals = loadProposals();
    expect(proposals).toEqual(INITIAL_PROPOSALS);
  });

  it("saves and retrieves proposals correctly", () => {
    const testList = [{ id: "test_1", name: "Test Ormoc Grove", size: 300, status: "pending" }];
    saveProposals(testList);

    const loaded = loadProposals();
    expect(loaded).toEqual(testList);
  });

  it("handles corrupted or invalid JSON in localStorage gracefully", () => {
    localStorage.setItem("roots_proposals_v2", "{invalid-json-content");
    const loaded = loadProposals();
    expect(loaded).toEqual(INITIAL_PROPOSALS);
  });

  it("saves and loads custom parcels, events, attendance, and drone surveys", () => {
    const parcels = [{ id: "c1", label: "Custom Ormoc Lot", lat: 11.01, lng: 124.6, soil: "loam" }];
    saveCustomParcels(parcels);
    expect(loadCustomParcels()).toEqual(parcels);

    const evs = [{ id: "ev9", title: "Cogon Planting Drive" }];
    saveEvents(evs);
    expect(loadEvents()).toEqual(evs);

    const att = [{ id: "att9", volunteerName: "Juan Dela Cruz" }];
    saveAttendance(att);
    expect(loadAttendance()).toEqual(att);

    const surveys = [{ id: "ds9", survivalRatePct: 92 }];
    saveDroneSurveys(surveys);
    expect(loadDroneSurveys()).toEqual(surveys);
  });

  it("preserves empty proposals array when user deletes all proposals", () => {
    saveProposals([]);
    const loaded = loadProposals();
    expect(loaded).toEqual([]);
  });

  it("resets all data back to initial Ormoc defaults", () => {
    saveProposals([{ id: "temp", name: "Temporary" }]);
    saveCustomParcels([{ id: "temp_p", label: "Custom" }]);

    const resetResult = resetAllData();
    expect(resetResult.proposals).toEqual(INITIAL_PROPOSALS);
    expect(resetResult.customParcels).toEqual([]);
    expect(resetResult.events).toEqual(INITIAL_EVENTS);
    expect(resetResult.attendance).toEqual(INITIAL_ATTENDANCE);
    expect(resetResult.droneSurveys).toEqual(INITIAL_DRONE_SURVEYS);

    expect(loadProposals()).toEqual(INITIAL_PROPOSALS);
    expect(loadCustomParcels()).toEqual([]);
    expect(loadPendingCloudSync()).toBe(false);
  });

  it("persists and clears pending cloud sync flag", () => {
    expect(loadPendingCloudSync()).toBe(false);
    savePendingCloudSync(true);
    expect(loadPendingCloudSync()).toBe(true);
    savePendingCloudSync(false);
    expect(loadPendingCloudSync()).toBe(false);
  });
});
