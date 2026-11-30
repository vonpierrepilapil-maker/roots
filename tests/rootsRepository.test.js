import { describe, it, expect } from "vitest";
import {
  hydrateFromSupabase,
  seedInitialOrmocDatabase,
  syncUpsertProposal,
  syncInsertAttendance,
  syncPushLocalSnapshot,
  syncResetDemoData,
} from "../src/services/rootsRepository.js";
import { INITIAL_PROPOSALS } from "../src/data/defaultProposals.js";

function createMockSupabase(tableHandlers = {}) {
  return {
    from(table) {
      const handler = tableHandlers[table] || {};
      const query = {
        select() {
          return query;
        },
        order() {
          return Promise.resolve(handler.select ?? { data: [], error: null });
        },
        upsert(payload) {
          if (handler.onUpsert) return Promise.resolve(handler.onUpsert(payload));
          return Promise.resolve(handler.upsert ?? { data: null, error: null });
        },
        delete() {
          return {
            neq() {
              return Promise.resolve(handler.delete ?? { data: null, error: null });
            },
            eq() {
              return Promise.resolve(handler.delete ?? { data: null, error: null });
            },
          };
        },
      };
      return query;
    },
  };
}

describe("rootsRepository Supabase Sync & Error Handling", () => {
  it("returns offline when Supabase is inactive or null", async () => {
    const res = await hydrateFromSupabase(null, false);
    expect(res.status).toBe("offline");
  });

  it("detects PGRST205 and 42P01 missing schema errors as needs_schema", async () => {
    const mockPgrst = createMockSupabase({
      parcels: {
        select: {
          data: null,
          error: { code: "PGRST205", message: "Could not find the table 'public.parcels' in the schema cache" },
        },
      },
    });
    const res1 = await hydrateFromSupabase(mockPgrst, true);
    expect(res1.status).toBe("needs_schema");

    const mock42P01 = createMockSupabase({
      proposals: {
        select: {
          data: null,
          error: { code: "42P01", message: "relation public.proposals does not exist" },
        },
      },
    });
    const res2 = await hydrateFromSupabase(mock42P01, true);
    expect(res2.status).toBe("needs_schema");
  });

  it("returns offline instead of live when empty DB auto-seeding fails", async () => {
    const mockClient = createMockSupabase({
      parcels: {
        select: { data: [], error: null },
        upsert: { data: null, error: { message: "RLS insert denied" } },
      },
    });
    const res = await hydrateFromSupabase(mockClient, true);
    expect(res.status).toBe("offline");
    expect(res.reason).toContain("RLS insert denied");
  });

  it("auto-seeds empty tables and returns live Ormoc defaults when upserts succeed", async () => {
    const upsertedTables = [];
    const mockClient = {
      from(table) {
        return {
          select() {
            return this;
          },
          order() {
            return Promise.resolve({ data: [], error: null });
          },
          upsert() {
            upsertedTables.push(table);
            return Promise.resolve({ data: null, error: null });
          },
        };
      },
    };
    const res = await hydrateFromSupabase(mockClient, true);
    expect(res.status).toBe("live");
    expect(res.data.proposals).toEqual(INITIAL_PROPOSALS);
    expect(upsertedTables).toEqual([
      "parcels",
      "species",
      "proposals",
      "planting_events",
      "volunteer_attendance",
      "drone_surveys",
    ]);
  });

  it("reconciles embedded custom_parcel from proposals into customParcels during hydration", async () => {
    const mockClient = createMockSupabase({
      parcels: {
        select: {
          data: [
            {
              id: "p1",
              label: "WLC Campus",
              barangay: "District 12",
              soil: "loam",
              lat: 11.0068,
              lng: 124.6069,
              is_custom: false,
            },
          ],
          error: null,
        },
      },
      proposals: {
        select: {
          data: [
            {
              id: "s90",
              parcel_id: "custom_90",
              name: "Custom Cogon Grove",
              size: 320,
              status: "pending",
              selected_species: ["Talisay"],
              custom_parcel: {
                id: "custom_90",
                label: "Cogon Pin",
                barangay: "Brgy. Cogon",
                soil: "sandy",
                lat: 11.0176,
                lng: 124.6031,
              },
            },
          ],
          error: null,
        },
      },
    });

    const res = await hydrateFromSupabase(mockClient, true);
    expect(res.status).toBe("live");
    expect(res.data.customParcels).toHaveLength(1);
    expect(res.data.customParcels[0].id).toBe("custom_90");
    expect(res.data.customParcels[0].isCustom).toBe(true);
  });

  it("propagates customParcel upsert failures in syncUpsertProposal", async () => {
    const mockClient = createMockSupabase({
      parcels: { upsert: { error: { message: "Check constraint on lat" } } },
    });
    const res = await syncUpsertProposal(
      {
        id: "s_err",
        parcelId: "custom_err",
        name: "Invalid",
        size: 300,
        customParcel: { id: "custom_err", label: "Err", soil: "loam", lat: 11.01, lng: 124.6 },
      },
      75,
      mockClient,
      true
    );
    expect(res.ok).toBe(false);
    expect(res.error.message).toContain("Check constraint");
  });

  it("stops syncResetDemoData and reports error if delete step fails", async () => {
    const mockClient = createMockSupabase({
      volunteer_attendance: { delete: { error: { message: "Delete blocked" } } },
    });
    const res = await syncResetDemoData(mockClient, true);
    expect(res.ok).toBe(false);
    expect(res.error.message).toBe("Delete blocked");
  });

  it("reports duplicate QR code error 23505 on syncInsertAttendance and supports push snapshot", async () => {
    const dupClient = createMockSupabase({
      volunteer_attendance: { upsert: { error: { code: "23505", message: "duplicate key" } } },
    });
    const dupRes = await syncInsertAttendance(
      { id: "att9", eventId: "ev1", volunteerName: "Test", qrCodePayload: "TOK|1" },
      dupClient,
      true
    );
    expect(dupRes.ok).toBe(false);
    expect(dupRes.error.code).toBe("23505");

    const okClient = createMockSupabase();
    const seedRes = await seedInitialOrmocDatabase(okClient, true);
    expect(seedRes.ok).toBe(true);

    const pushRes = await syncPushLocalSnapshot(
      {
        customParcels: [{ id: "custom_1", label: "Pin", soil: "loam", lat: 11.01, lng: 124.6 }],
        proposals: INITIAL_PROPOSALS,
        events: [],
        attendance: [],
        droneSurveys: [],
      },
      okClient,
      true
    );
    expect(pushRes.ok).toBe(true);
  });

  it("computes real AI viability_score instead of falling back to 75 when seeding or pushing raw proposals", async () => {
    let pushedProposals = null;
    const captureClient = createMockSupabase({
      proposals: {
        onUpsert(payload) {
          pushedProposals = payload;
          return { data: null, error: null };
        },
      },
    });

    await seedInitialOrmocDatabase(captureClient, true);
    expect(pushedProposals).toHaveLength(3);
    expect(pushedProposals.find((p) => p.id === "s1").viability_score).toBe(93);
    expect(pushedProposals.find((p) => p.id === "s2").viability_score).toBe(72);
    expect(pushedProposals.find((p) => p.id === "s3").viability_score).toBe(55);
  });
});
