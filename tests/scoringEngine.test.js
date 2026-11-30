import { describe, it, expect } from "vitest";
import {
  hashString,
  sanitizeArea,
  scoreParcel,
  buildProposal,
} from "../src/utils/scoringEngine.js";
import { PARCELS } from "../src/data/parcels.js";

describe("Scoring Engine - Unit & Edge Case Tests", () => {
  describe("hashString()", () => {
    it("returns consistent hash for identical input", () => {
      const h1 = hashString("Ormoc Plaza_p1_loam");
      const h2 = hashString("Ormoc Plaza_p1_loam");
      expect(h1).toBe(h2);
    });

    it("handles null, undefined, and non-string values safely", () => {
      expect(hashString(null)).toBe(0);
      expect(hashString(undefined)).toBe(0);
      expect(hashString(12345)).toBe(0);
      expect(hashString("")).toBe(0);
    });
  });

  describe("sanitizeArea()", () => {
    it("clamps negative, zero, and NaN areas to sensible defaults", () => {
      expect(sanitizeArea(0)).toBe(50);
      expect(sanitizeArea(-100)).toBe(50);
      expect(sanitizeArea("invalid")).toBe(50);
      expect(sanitizeArea(null)).toBe(50);
    });

    it("respects boundary limits (min 20, max 50000)", () => {
      expect(sanitizeArea(10)).toBe(20);
      expect(sanitizeArea(75000)).toBe(50000);
      expect(sanitizeArea(450.7)).toBe(451);
    });
  });

  describe("scoreParcel()", () => {
    it("scores standard loam parcel accurately with native Philippine species", () => {
      const parcel = { id: "p1", soil: "loam", heatIslandIndex: 84 };
      const result = scoreParcel(parcel, 400, "WLC Bonifacio Site");

      expect(result.score).toBeGreaterThanOrEqual(20);
      expect(result.score).toBeLessThanOrEqual(98);
      expect(result.profile.id).toBe("loam");
      expect(result.treeCount).toBeGreaterThan(0);
      expect(result.carbon).toBeGreaterThan(0);
      expect(result.stormwaterGallons).toBeGreaterThan(0);
      expect(result.coolingCelsius).toBeGreaterThan(0);
      expect(result.recommendedSpecies.some((sp) => sp.name === "Narra")).toBe(true);
      expect(result.toolAllocation.volunteersNeeded).toBeGreaterThan(0);
    });

    it("gracefully falls back when parcel or soil is missing or invalid", () => {
      const resultNull = scoreParcel(null, 300, "Site A");
      expect(resultNull.profile.id).toBe("loam");
      expect(resultNull.score).toBeGreaterThanOrEqual(20);

      const resultInvalidSoil = scoreParcel({ soil: "martian_dust" }, 300, "Site B");
      expect(resultInvalidSoil.profile.id).toBe("loam");
    });

    it("correctly evaluates different soil types", () => {
      const loamRes = scoreParcel({ id: "p1", soil: "loam" }, 400, "Site");
      const rockyRes = scoreParcel({ id: "p4", soil: "rocky" }, 400, "Site");

      expect(loamRes.profile.base).toBeGreaterThan(rockyRes.profile.base);
      expect(loamRes.subscores.soilCompatibility).toBeGreaterThan(rockyRes.subscores.soilCompatibility);
    });

    it("calculates budget and volunteer hours proportionally", () => {
      const smallSite = scoreParcel({ id: "p1", soil: "loam" }, 100, "Small");
      const largeSite = scoreParcel({ id: "p1", soil: "loam" }, 1000, "Large");

      expect(largeSite.treeCount).toBeGreaterThan(smallSite.treeCount);
      expect(largeSite.totalEstimatedCost).toBeGreaterThan(smallSite.totalEstimatedCost);
      expect(largeSite.volunteerHoursNeeded).toBeGreaterThan(smallSite.volunteerHoursNeeded);
    });

    it("weights carbon and stormwater yields by selected native Philippine species", () => {
      const parcel = { id: "p1", soil: "loam", heatIslandIndex: 84 };
      const highYield = scoreParcel(parcel, 420, "Yakal Grove", ["Yakal", "Dao"]);
      const lighterYield = scoreParcel(parcel, 420, "Ilang Grove", ["Ilang-Ilang"]);

      expect(highYield.carbon).toBeGreaterThan(lighterYield.carbon);
      expect(highYield.stormwaterGallons).toBeGreaterThan(lighterYield.stormwaterGallons);
    });
  });

  describe("buildProposal()", () => {
    it("enriches a proposal object with Ormoc parcel coordinates and ecological intelligence", () => {
      const rawProposal = {
        id: "s99",
        parcelId: "p1",
        name: "WLC Campus Canopy",
        size: 500,
        notes: "Great lot",
      };

      const enriched = buildProposal(rawProposal, PARCELS);
      expect(enriched.id).toBe("s99");
      expect(enriched.parcel.label).toBe("WLC A. Bonifacio Campus Margin");
      expect(enriched.barangay).toContain("Poblacion");
      expect(enriched.lat).toBeCloseTo(11.0068, 3);
      expect(enriched.score).toBeDefined();
      expect(enriched.subscores.heatMitigation).toBeDefined();
      expect(enriched.recommendedSpecies).toBeInstanceOf(Array);
    });

    it("handles custom parcels without predefined ID", () => {
      const customProposal = {
        id: "s100",
        parcelId: "custom_99",
        customParcel: {
          id: "custom_99",
          label: "Anilao Pocket Grove",
          barangay: "Brgy. San Pablo",
          soil: "clay",
          lat: 11.0124,
          lng: 124.6145,
        },
        name: "Anilao Pocket Grove",
        size: 250,
      };

      const enriched = buildProposal(customProposal, PARCELS);
      expect(enriched.parcel.soil).toBe("clay");
      expect(enriched.profile.id).toBe("clay");
      expect(enriched.score).toBeGreaterThan(0);
    });

    it("returns null safely for null or undefined input", () => {
      expect(buildProposal(null)).toBeNull();
      expect(buildProposal(undefined)).toBeNull();
    });
  });
});
