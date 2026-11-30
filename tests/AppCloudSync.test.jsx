import React from "react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

const mocks = vi.hoisted(() => ({
  configured: true,
  hydrateFromSupabase: vi.fn(),
  syncUpsertProposal: vi.fn(),
  syncDeleteProposal: vi.fn(),
  syncDeleteParcel: vi.fn(),
  syncUpsertEvent: vi.fn(),
  syncInsertAttendance: vi.fn(),
  syncInsertDroneSurvey: vi.fn(),
  syncPushLocalSnapshot: vi.fn(),
  syncResetDemoData: vi.fn(),
  subscribeToRealtimeChanges: vi.fn(() => () => {}),
}));

vi.mock("../src/lib/supabase.js", () => ({
  isSupabaseConfigured: () => mocks.configured,
  getSupabaseProjectInfo: () => ({
    url: "https://fmpkqmhqlhdpgtfuujzy.supabase.co",
    restUrl: "https://fmpkqmhqlhdpgtfuujzy.supabase.co/rest/v1/",
    configured: mocks.configured,
  }),
  supabase: null,
}));

vi.mock("../src/services/rootsRepository.js", () => ({
  hydrateFromSupabase: (...args) => mocks.hydrateFromSupabase(...args),
  syncUpsertProposal: (...args) => mocks.syncUpsertProposal(...args),
  syncDeleteProposal: (...args) => mocks.syncDeleteProposal(...args),
  syncDeleteParcel: (...args) => mocks.syncDeleteParcel(...args),
  syncUpsertEvent: (...args) => mocks.syncUpsertEvent(...args),
  syncInsertAttendance: (...args) => mocks.syncInsertAttendance(...args),
  syncInsertDroneSurvey: (...args) => mocks.syncInsertDroneSurvey(...args),
  syncPushLocalSnapshot: (...args) => mocks.syncPushLocalSnapshot(...args),
  syncResetDemoData: (...args) => mocks.syncResetDemoData(...args),
  subscribeToRealtimeChanges: (...args) => mocks.subscribeToRealtimeChanges(...args),
}));

import App from "../src/App.jsx";
import {
  INITIAL_PROPOSALS,
  INITIAL_EVENTS,
  INITIAL_ATTENDANCE,
  INITIAL_DRONE_SURVEYS,
} from "../src/data/defaultProposals.js";

function liveHydrationPayload() {
  return {
    status: "live",
    data: {
      customParcels: [],
      proposals: structuredClone(INITIAL_PROPOSALS),
      events: structuredClone(INITIAL_EVENTS),
      attendance: structuredClone(INITIAL_ATTENDANCE),
      droneSurveys: structuredClone(INITIAL_DRONE_SURVEYS),
    },
  };
}

describe("App.jsx cloud write tracking & error handling", () => {
  beforeEach(() => {
    localStorage.clear();
    mocks.configured = true;
    mocks.hydrateFromSupabase.mockReset().mockResolvedValue(liveHydrationPayload());
    mocks.syncUpsertProposal.mockReset().mockResolvedValue({ ok: true });
    mocks.syncDeleteProposal.mockReset().mockResolvedValue({ ok: true });
    mocks.syncDeleteParcel.mockReset().mockResolvedValue({ ok: true });
    mocks.syncUpsertEvent.mockReset().mockResolvedValue({ ok: true });
    mocks.syncInsertAttendance.mockReset().mockResolvedValue({ ok: true });
    mocks.syncInsertDroneSurvey.mockReset().mockResolvedValue({ ok: true });
    mocks.syncPushLocalSnapshot.mockReset().mockResolvedValue({ ok: true });
    mocks.syncResetDemoData.mockReset().mockResolvedValue({ ok: true });
    mocks.subscribeToRealtimeChanges.mockReset().mockReturnValue(() => {});

    vi.spyOn(window, "confirm").mockImplementation(() => true);
    vi.spyOn(window, "print").mockImplementation(() => {});
  });

  async function renderLiveApp() {
    render(<App />);
    await waitFor(() => {
      expect(screen.getByRole("button", { name: /supabase live/i })).toBeInTheDocument();
    });
  }

  it("submits draft proposal in live mode and flags pending sync if upsert fails", async () => {
    mocks.syncUpsertProposal.mockResolvedValueOnce({
      ok: false,
      error: { message: "Insert blocked" },
    });

    await renderLiveApp();

    fireEvent.click(screen.getByRole("button", { name: /pin custom site/i }));
    fireEvent.click(screen.getByTestId("roots-map-canvas"), { clientX: 300, clientY: 250 });
    fireEvent.change(screen.getByLabelText(/Site Name/i), {
      target: { value: "San Pablo Rain Grove" },
    });
    fireEvent.click(screen.getByRole("button", { name: /submit proposal/i }));

    await waitFor(() => {
      expect(screen.getByText(/Saved locally, but Supabase sync failed: Insert blocked/i)).toBeInTheDocument();
    });
    expect(localStorage.getItem("roots_pending_cloud_sync_v1")).toBe("1");
    expect(screen.getAllByText("San Pablo Rain Grove").length).toBeGreaterThan(0);
  });

  it("handles thrown errors during live proposal approval and rejection without leaving unhandled rejections", async () => {
    mocks.syncUpsertProposal
      .mockRejectedValueOnce(new Error("Approve timeout"))
      .mockResolvedValueOnce({ ok: false, error: { message: "Reject policy error" } });

    await renderLiveApp();

    fireEvent.click(screen.getByRole("button", { name: /city forester/i }));
    fireEvent.click(screen.getByRole("button", { name: /Alegria Elementary Shade & Cooling Belt/i }));
    fireEvent.click(screen.getByRole("button", { name: /approve site/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/Approved locally, but Supabase sync failed: Approve timeout/i)
      ).toBeInTheDocument();
    });
    expect(localStorage.getItem("roots_pending_cloud_sync_v1")).toBe("1");

    // Reset flag by pushing local cache cleanly, then test decline failure
    fireEvent.click(screen.getByRole("button", { name: /supabase live/i }));
    fireEvent.click(screen.getByRole("button", { name: /push local cache/i }));
    await waitFor(() => {
      expect(localStorage.getItem("roots_pending_cloud_sync_v1")).toBeNull();
    });
    fireEvent.click(screen.getByLabelText("Close Supabase Modal"));

    fireEvent.click(screen.getByRole("button", { name: /amend decision/i }));
    fireEvent.click(screen.getByRole("button", { name: /decline site/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/Declined locally, but Supabase sync failed: Reject policy error/i)
      ).toBeInTheDocument();
    });
    expect(localStorage.getItem("roots_pending_cloud_sync_v1")).toBe("1");
  });

  it("handles event creation, duplicate QR 23505 rollback, attendance error, and drone survey error", async () => {
    mocks.syncUpsertEvent.mockResolvedValueOnce({
      ok: false,
      error: { message: "Event upsert failed" },
    });
    mocks.syncInsertAttendance
      .mockResolvedValueOnce({
        ok: false,
        error: { code: "23505", message: "duplicate key" },
      })
      .mockResolvedValueOnce({
        ok: false,
        error: { message: "Network offline" },
      });
    mocks.syncInsertDroneSurvey.mockResolvedValueOnce({
      ok: false,
      error: { message: "Survey RLS error" },
    });

    await renderLiveApp();

    // 1. Create event failure
    fireEvent.click(screen.getByRole("button", { name: /volunteer & qr/i }));
    fireEvent.click(screen.getByRole("button", { name: /schedule planting drive/i }));
    fireEvent.change(screen.getByPlaceholderText(/WLC NSTP Anilao Planting Day/i), {
      target: { value: "Cogon Arbor Day" },
    });
    fireEvent.click(screen.getByRole("button", { name: /publish event & generate qr token/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/Event saved locally, but Supabase sync failed: Event upsert failed/i)
      ).toBeInTheDocument();
    });
    expect(localStorage.getItem("roots_pending_cloud_sync_v1")).toBe("1");

    // Clear pending sync before testing 23505 rollback
    fireEvent.click(screen.getByRole("button", { name: /supabase live/i }));
    fireEvent.click(screen.getByRole("button", { name: /push local cache/i }));
    await waitFor(() => {
      expect(localStorage.getItem("roots_pending_cloud_sync_v1")).toBeNull();
    });
    fireEvent.click(screen.getByLabelText("Close Supabase Modal"));

    // 2. Volunteer QR 23505 duplicate rollback -> should NOT set pending sync
    fireEvent.change(screen.getByPlaceholderText(/Volunteer Full Name/i), {
      target: { value: "Remote Duplicate" },
    });
    fireEvent.change(screen.getByPlaceholderText(/WLC ID/i), {
      target: { value: "21-WLC-DUP01" },
    });
    fireEvent.click(screen.getByRole("button", { name: /record qr check-in/i }));

    await waitFor(() => {
      expect(screen.getByText(/Duplicate QR check-in blocked by Supabase/i)).toBeInTheDocument();
    });
    expect(screen.queryByText("Remote Duplicate")).not.toBeInTheDocument();
    expect(localStorage.getItem("roots_pending_cloud_sync_v1")).toBeNull();

    // 3. Generic attendance failure -> keeps local record and sets pending sync
    fireEvent.change(screen.getByPlaceholderText(/Volunteer Full Name/i), {
      target: { value: "Offline Volunteer" },
    });
    fireEvent.change(screen.getByPlaceholderText(/WLC ID/i), {
      target: { value: "21-WLC-OFF01" },
    });
    fireEvent.click(screen.getByRole("button", { name: /record qr check-in/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/Check-in saved locally, but Supabase sync failed: Network offline/i)
      ).toBeInTheDocument();
    });
    expect(screen.getByText("Offline Volunteer")).toBeInTheDocument();
    expect(localStorage.getItem("roots_pending_cloud_sync_v1")).toBe("1");

    // 4. Canopy & Survival audit failure
    fireEvent.click(screen.getByRole("button", { name: /canopy & survival/i }));
    fireEvent.click(screen.getByRole("button", { name: /save canopy & survival audit/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/Survey saved locally, but Supabase sync failed: Survey RLS error/i)
      ).toBeInTheDocument();
    });
  });

  it("handles delete proposal short-circuiting custom parcel delete on failure, and reset demo failure", async () => {
    await renderLiveApp();

    // Submit a custom proposal first (succeeds)
    fireEvent.click(screen.getByRole("button", { name: /pin custom site/i }));
    fireEvent.click(screen.getByTestId("roots-map-canvas"), { clientX: 300, clientY: 250 });
    fireEvent.change(screen.getByLabelText(/Site Name/i), {
      target: { value: "Custom Delete Test" },
    });
    fireEvent.click(screen.getByRole("button", { name: /submit proposal/i }));
    await waitFor(() => {
      expect(mocks.syncUpsertProposal).toHaveBeenCalledTimes(1);
    });

    // If syncDeleteProposal fails, syncDeleteParcel must not run
    mocks.syncDeleteProposal.mockResolvedValueOnce({
      ok: false,
      error: { message: "Delete denied" },
    });
    fireEvent.click(screen.getByRole("button", { name: /withdraw proposal/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/Withdrawn locally, but Supabase delete failed: Delete denied/i)
      ).toBeInTheDocument();
    });
    expect(mocks.syncDeleteParcel).not.toHaveBeenCalled();
    expect(localStorage.getItem("roots_pending_cloud_sync_v1")).toBe("1");

    // Reset failure sets pending sync and error toast
    mocks.syncResetDemoData.mockResolvedValueOnce({
      ok: false,
      error: { message: "Reset RPC error" },
    });
    fireEvent.click(screen.getByLabelText("Reset Demo Data"));

    await waitFor(() => {
      expect(
        screen.getByText(/Local data reset, but Supabase reset failed: Reset RPC error/i)
      ).toBeInTheDocument();
    });
    expect(localStorage.getItem("roots_pending_cloud_sync_v1")).toBe("1");
  });

  it("shows red error banner inside SupabaseSetupModal when Push Local Cache fails in live mode", async () => {
    mocks.syncPushLocalSnapshot.mockResolvedValueOnce({
      ok: false,
      error: { message: "Payload rejected" },
    });

    await renderLiveApp();

    fireEvent.click(screen.getByRole("button", { name: /supabase live/i }));
    fireEvent.click(screen.getByRole("button", { name: /push local cache/i }));

    const banner = await screen.findByRole("status");
    expect(banner).toHaveTextContent("Push failed: Payload rejected");
    expect(banner).toHaveAttribute("data-status", "error");
    expect(banner).toHaveStyle({
      backgroundColor: "#FEF2F2",
      color: "#991B1B",
      borderColor: "#FECACA",
    });
  });

  it("deletes custom parcel after successful proposal deletion and releases in-flight write lock for subsequent realtime sync", async () => {
    let realtimeHandler = null;
    mocks.subscribeToRealtimeChanges.mockImplementation((cb) => {
      realtimeHandler = cb;
      return () => {};
    });

    await renderLiveApp();

    // Create custom proposal while live
    fireEvent.click(screen.getByRole("button", { name: /pin custom site/i }));
    fireEvent.click(screen.getByTestId("roots-map-canvas"), { clientX: 300, clientY: 250 });
    fireEvent.change(screen.getByLabelText(/Site Name/i), {
      target: { value: "Realtime Release Site" },
    });
    fireEvent.click(screen.getByRole("button", { name: /submit proposal/i }));

    await waitFor(() => {
      expect(mocks.syncUpsertProposal).toHaveBeenCalledTimes(1);
    });
    const customId = mocks.syncUpsertProposal.mock.calls[0][0].parcelId;

    // Delete custom proposal -> both proposal and custom parcel deleted on Supabase
    fireEvent.click(screen.getByRole("button", { name: /withdraw proposal/i }));
    await waitFor(() => {
      expect(mocks.syncDeleteProposal).toHaveBeenCalledTimes(1);
      expect(mocks.syncDeleteParcel).toHaveBeenCalledWith(customId);
    });
    expect(localStorage.getItem("roots_pending_cloud_sync_v1")).toBeNull();

    // Realtime callback is suppressed during the 1500ms suppression window, then works once elapsed
    const callsBefore = mocks.hydrateFromSupabase.mock.calls.length;
    expect(typeof realtimeHandler).toBe("function");

    const nowSpy = vi.spyOn(Date, "now").mockReturnValue(Date.now() + 5000);
    try {
      realtimeHandler();
      await waitFor(() => {
        expect(mocks.hydrateFromSupabase.mock.calls.length).toBeGreaterThan(callsBefore);
      });
    } finally {
      nowSpy.mockRestore();
    }
  });

  it("marks pending sync on offline edits but keeps pending sync clear on offline delete or reset", async () => {
    mocks.configured = false;
    render(<App />);

    // Offline delete must not set pending sync flag
    fireEvent.click(screen.getByRole("button", { name: /Alegria Elementary Shade & Cooling Belt/i }));
    fireEvent.click(screen.getByRole("button", { name: /withdraw proposal/i }));
    await waitFor(() => {
      expect(screen.getByText(/Proposal successfully withdrawn/i)).toBeInTheDocument();
    });
    expect(localStorage.getItem("roots_pending_cloud_sync_v1")).toBeNull();

    // Offline submit must set pending sync flag
    fireEvent.click(screen.getByRole("button", { name: /pin custom site/i }));
    fireEvent.click(screen.getByTestId("roots-map-canvas"), { clientX: 300, clientY: 250 });
    fireEvent.change(screen.getByLabelText(/Site Name/i), {
      target: { value: "Offline Queued Site" },
    });
    fireEvent.click(screen.getByRole("button", { name: /submit proposal/i }));
    await waitFor(() => {
      expect(localStorage.getItem("roots_pending_cloud_sync_v1")).toBe("1");
    });

    // Offline reset must clear pending sync flag and keep it cleared
    fireEvent.click(screen.getByLabelText("Reset Demo Data"));
    await waitFor(() => {
      expect(screen.getByText(/Data restored to initial Ormoc City/i)).toBeInTheDocument();
    });
    expect(localStorage.getItem("roots_pending_cloud_sync_v1")).toBeNull();
  });

  it("keeps green success checkNote visible inside SupabaseSetupModal when Push Local Cache or Verify & Connect succeeds in App", async () => {
    await renderLiveApp();

    fireEvent.click(screen.getByRole("button", { name: /supabase live/i }));

    // Clicking Push Local Cache triggers App state updates (setToast), creating a fresh onClose prop:
    // modal must keep the green success checkNote visible rather than clearing it on parent re-render.
    fireEvent.click(screen.getByRole("button", { name: /push local cache/i }));

    const pushBanner = await screen.findByRole("status");
    expect(pushBanner).toHaveTextContent(
      "Local Ormoc cache records synced up to Supabase PostgreSQL."
    );
    expect(pushBanner).toHaveAttribute("data-status", "success");
    expect(pushBanner).toHaveStyle({
      backgroundColor: "#E8F5E9",
      color: "#1B3A2B",
      borderColor: "#B2DFC5",
    });

    // Clicking Verify & Connect Live Database also updates App state (dbStatus/toast):
    // banner must remain visible with green success styling.
    fireEvent.click(screen.getByRole("button", { name: /verify & connect live database/i }));

    await waitFor(() => {
      const verifyBanner = screen.getByRole("status");
      expect(verifyBanner).toHaveTextContent(
        "Live connection verified! Supabase tables & Realtime sync are active."
      );
      expect(verifyBanner).toHaveAttribute("data-status", "success");
    });
  });

  it("preserves offline edits and shows warning/error feedback when syncPushLocalSnapshot fails during Verify & Connect", async () => {
    // Start offline, create an offline proposal so hasPendingSync becomes true
    mocks.hydrateFromSupabase.mockResolvedValueOnce({
      status: "offline",
      reason: "Initial offline",
    });

    render(<App />);
    await waitFor(() => {
      expect(mocks.hydrateFromSupabase).toHaveBeenCalledTimes(1);
    });

    fireEvent.click(screen.getByRole("button", { name: /pin custom site/i }));
    fireEvent.click(screen.getByTestId("roots-map-canvas"), { clientX: 300, clientY: 250 });
    fireEvent.change(screen.getByLabelText(/Site Name/i), {
      target: { value: "Preserved Offline Site" },
    });
    fireEvent.click(screen.getByRole("button", { name: /submit proposal/i }));

    await waitFor(() => {
      expect(localStorage.getItem("roots_pending_cloud_sync_v1")).toBe("1");
    });

    // Now Supabase becomes reachable, but syncPushLocalSnapshot fails on Verify & Connect
    mocks.hydrateFromSupabase.mockResolvedValueOnce(liveHydrationPayload());
    mocks.syncPushLocalSnapshot.mockResolvedValueOnce({
      ok: false,
      error: { message: "Batch insert failed" },
    });

    fireEvent.click(screen.getByRole("button", { name: /local cache/i }));
    fireEvent.click(screen.getByRole("button", { name: /verify & connect live database/i }));

    const warnBanner = await screen.findByRole("status");
    expect(warnBanner).toHaveTextContent(
      /Connected to Supabase, but failed to push offline changes: Batch insert failed/i
    );
    expect(warnBanner).toHaveAttribute("data-status", "warning");
    expect(warnBanner).toHaveStyle({
      backgroundColor: "#FFFBEB",
      color: "#92400E",
      borderColor: "#FCD34D",
    });

    // Error toast must NOT be overwritten by a green "Connected..." success toast
    expect(
      screen.getByText(/Connected, but failed to push offline changes: Batch insert failed/i)
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/Connected to Supabase PostgreSQL \(Ormoc City Live Sync\)\./i)
    ).not.toBeInTheDocument();

    // Offline proposal and pending sync flag must NOT be wiped out by remote payload
    expect(localStorage.getItem("roots_pending_cloud_sync_v1")).toBe("1");
    expect(screen.getAllByText("Preserved Offline Site").length).toBeGreaterThan(0);
  });

  it("ignores stale pre-write realtime debounce timers during suppression window and prevents stale hydration from overwriting Push Local Cache", async () => {
    let realtimeHandler = null;
    mocks.subscribeToRealtimeChanges.mockImplementation((cb) => {
      realtimeHandler = cb;
      return () => {};
    });

    await renderLiveApp();
    expect(typeof realtimeHandler).toBe("function");

    // Queue a realtime debounce timer before starting a write
    const baseCalls = mocks.hydrateFromSupabase.mock.calls.length;
    realtimeHandler();

    // Trigger a live write within 400ms; suppression window becomes Date.now() + 1500ms
    fireEvent.click(screen.getByRole("button", { name: /city forester/i }));
    fireEvent.click(screen.getByRole("button", { name: /Alegria Elementary Shade & Cooling Belt/i }));
    fireEvent.click(screen.getByRole("button", { name: /approve site/i }));
    await waitFor(() => {
      expect(mocks.syncUpsertProposal).toHaveBeenCalledTimes(1);
    });

    // Wait >450ms (past the 400ms debounce, still inside 1500ms suppression window):
    // stale debounce timer must NOT hydrate!
    await new Promise((r) => setTimeout(r, 500));
    expect(mocks.hydrateFromSupabase.mock.calls.length).toBe(baseCalls);

    // Next test: stale in-flight realtime syncFromCloud started before Push Local Cache must not overwrite state
    let resolveDeferredHydration;
    mocks.hydrateFromSupabase.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveDeferredHydration = resolve;
        })
    );

    // Advance past suppression window so realtimeHandler starts a background hydration
    const nowSpy = vi.spyOn(Date, "now").mockReturnValue(Date.now() + 5000);
    try {
      realtimeHandler();
      await waitFor(() => {
        expect(typeof resolveDeferredHydration).toBe("function");
      });
    } finally {
      nowSpy.mockRestore();
    }

    // Open modal and push local cache while background hydration is still pending
    fireEvent.click(screen.getByRole("button", { name: /supabase live/i }));
    fireEvent.click(screen.getByRole("button", { name: /push local cache/i }));
    await waitFor(() => {
      expect(mocks.syncPushLocalSnapshot).toHaveBeenCalledTimes(1);
    });

    // Now resolve the old background hydration with a payload that omits the approved status
    const stalePayload = liveHydrationPayload();
    resolveDeferredHydration(stalePayload);
    await new Promise((r) => setTimeout(r, 50));

    // Approved status of Alegria Elementary (pushed locally) must NOT be reverted to pending!
    fireEvent.click(screen.getByLabelText("Close Supabase Modal"));
    expect(screen.getAllByText(/Approved/i).length).toBeGreaterThan(0);
    expect(screen.queryByText(/Awaiting CENRO Review/i)).not.toBeInTheDocument();
  });
});
