import { describe, it, expect } from "vitest";
import {
  isWithinOrmoc,
  isSvgPointInOrmocBay,
  inferOrmocSector,
  svgToLatLng,
  latLngToSvg,
  calculatePolygonAreaM2,
  m2ToHectares,
} from "../src/data/ormocGeo.js";
import { PARCELS, PARK } from "../src/data/parcels.js";

describe("Ormoc City Geospatial Geofence & Sector Tests", () => {
  it("verifies all predefined Ormoc City parcels lie within municipal boundaries", () => {
    for (const parcel of PARCELS) {
      expect(isWithinOrmoc(parcel.lat, parcel.lng)).toBe(true);
    }
  });

  it("accepts core Ormoc City landmarks and rejects outside locations", () => {
    // Inside Ormoc City
    expect(isWithinOrmoc(11.0068, 124.6069)).toBe(true); // WLC / City Proper
    expect(isWithinOrmoc(11.0176, 124.6031)).toBe(true); // Brgy. Cogon
    expect(isWithinOrmoc(11.0840, 124.6580)).toBe(true); // Tongonan / Lake Danao

    // Outside Ormoc City
    expect(isWithinOrmoc(10.9800, 124.5700)).toBe(false); // Ormoc Bay open water
    expect(isWithinOrmoc(10.9880, 124.6150)).toBe(false); // Ormoc Bay near Camp Downes water
    expect(isWithinOrmoc(11.2440, 125.0038)).toBe(false); // Tacloban City
    expect(isWithinOrmoc(10.3157, 123.8854)).toBe(false); // Cebu City
    expect(isWithinOrmoc(NaN, 124.6)).toBe(false);
    expect(isWithinOrmoc(Infinity, 124.6)).toBe(false);
    expect(isWithinOrmoc("11.0068", "124.6069")).toBe(false);
  });

  it("infers nearest Ormoc barangay and soil classification accurately", () => {
    const anilao = inferOrmocSector(11.0124, 124.6145);
    expect(anilao.barangay).toContain("Anilao");
    expect(anilao.soil).toBe("clay");

    const linao = inferOrmocSector(11.0167, 124.5915);
    expect(linao.barangay).toContain("Linao");
    expect(linao.soil).toBe("rocky");

    const tambulilid = inferOrmocSector(11.0233, 124.5840);
    expect(tambulilid.barangay).toContain("Tambulilid");
    expect(tambulilid.soil).toBe("sandy");
  });

  it("converts between SVG schematic points and Ormoc GPS coordinates", () => {
    const coords = svgToLatLng(300, 250);
    expect(isWithinOrmoc(coords.lat, coords.lng)).toBe(true);

    const svg = latLngToSvg(11.0068, 124.6069);
    expect(svg.x).toBeGreaterThanOrEqual(20);
    expect(svg.x).toBeLessThanOrEqual(860);
    expect(svg.y).toBeGreaterThanOrEqual(20);
    expect(svg.y).toBeLessThanOrEqual(560);

    // Zero coordinates should map to top-left corner, not fallback center
    const origin = svgToLatLng(0, 0);
    expect(origin.lat).toBeCloseTo(11.145, 3);
    expect(origin.lng).toBeCloseTo(124.535, 3);
  });

  it("detects Ormoc Bay water polygons in Vector SVG mode and keeps schematic parcels non-overlapping", () => {
    expect(isSvgPointInOrmocBay(550, 540)).toBe(true);
    expect(isSvgPointInOrmocBay(50, 570)).toBe(true);
    expect(isSvgPointInOrmocBay(300, 250)).toBe(false);

    const boxes = [
      ...PARCELS.map((p) => {
        const cx = p.x + p.w / 2;
        return {
          id: p.id,
          x1: Math.min(p.x, cx - 72),
          y1: p.y - 24,
          x2: Math.max(p.x + p.w, cx + 72),
          y2: p.y + p.h,
        };
      }),
      {
        id: "PARK",
        x1: PARK.x,
        y1: PARK.y,
        x2: PARK.x + PARK.w,
        y2: PARK.y + PARK.h,
      },
    ];

    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i];
        const b = boxes[j];
        const overlapX = Math.max(0, Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1));
        const overlapY = Math.max(0, Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1));
        expect(overlapX * overlapY, `Overlap between ${a.id} and ${b.id}`).toBe(0);
      }
    }
  });
});
