import React from "react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import App from "../src/App.jsx";

describe("ROOTS Ormoc City App Component Integration Tests", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.spyOn(window, "confirm").mockImplementation(() => true);
    vi.spyOn(window, "print").mockImplementation(() => {});
  });

  it("renders main header, Ormoc City badge, and initial Ormoc proposal list", () => {
    render(<App />);

    expect(screen.getByText("ROOTS")).toBeInTheDocument();
    expect(screen.getAllByText("Ormoc City").length).toBeGreaterThan(0);
    expect(screen.getByText("Proposals submitted")).toBeInTheDocument();
    expect(screen.getByText("Awaiting review")).toBeInTheDocument();

    expect(screen.getAllByText("Ormoc Plaza & Real St. Pollinator Canopy").length).toBeGreaterThan(0);
  });

  it("switches navigation tabs (Volunteer & QR, Drone Telemetry, Impact Dashboard, Field Guide)", () => {
    render(<App />);

    // Volunteer & QR
    fireEvent.click(screen.getByRole("button", { name: /volunteer & qr/i }));
    expect(screen.getByText("Planting Drives & QR Attendance Ledger")).toBeInTheDocument();

    // Canopy & Survival
    fireEvent.click(screen.getByRole("button", { name: /canopy & survival/i }));
    expect(screen.getByText("Canopy Growth & Survival Audit")).toBeInTheDocument();

    // Impact Dashboard
    fireEvent.click(screen.getByRole("button", { name: /impact dashboard/i }));
    expect(screen.getByText("Ormoc Canopy Forecast & Reforestation Return")).toBeInTheDocument();
    expect(screen.getByText("Carbon Sequestration Trajectory")).toBeInTheDocument();

    // Field Guide
    fireEvent.click(screen.getByRole("button", { name: /field guide/i }));
    expect(screen.getByText("Native Tree Species Catalog")).toBeInTheDocument();
    expect(screen.getByText("Narra")).toBeInTheDocument();

    // Return to Map
    fireEvent.click(screen.getByRole("button", { name: /interactive map/i }));
    expect(screen.getAllByText("Ormoc Plaza & Real St. Pollinator Canopy").length).toBeGreaterThan(0);
  });

  it("switches roles between Resident/NGO and City Forester", () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: /city forester/i }));
    expect(
      screen.getByText(/Reviewer Mode: Click Ormoc City pins or parcels/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /resident \/ ngo/i }));
    expect(
      screen.getByText(/Ormoc City Grid: Click a parcel or pin a site within Ormoc City/i)
    ).toBeInTheDocument();
  });

  it("allows selecting a proposal to inspect its ecological metrics", () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: /Alegria Elementary Shade & Cooling Belt/i }));
    expect(screen.getAllByText(/Alegria Elementary Shade & Cooling Belt/i).length).toBeGreaterThan(0);
    expect(screen.getByText("AI Ecological Intelligence")).toBeInTheDocument();
    expect(screen.getByText("Soil Compatibility")).toBeInTheDocument();
  });

  it("allows a City Forester to approve a pending Ormoc proposal", async () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: /city forester/i }));
    fireEvent.click(screen.getByRole("button", { name: /Alegria Elementary Shade & Cooling Belt/i }));

    const approveBtn = screen.getByRole("button", { name: /approve site/i });
    expect(approveBtn).toBeInTheDocument();
    fireEvent.click(approveBtn);

    await waitFor(() => {
      expect(screen.getByText(/Site proposal approved!/i)).toBeInTheDocument();
    });
  });

  it("filters proposals by status tabs and search query", () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: /pending/i }));
    expect(screen.getByText("Alegria Elementary Shade & Cooling Belt")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /all/i }));
    const searchInput = screen.getByPlaceholderText(/Search barangay, soil, site.../i);
    fireEvent.change(searchInput, { target: { value: "Linao" } });

    expect(screen.getByText("Linao Compacted Fill Rehabilitation")).toBeInTheDocument();
    expect(screen.queryByText("Alegria Elementary Shade & Cooling Belt")).not.toBeInTheDocument();
  });

  it("opens and closes the About Capstone modal and Supabase Setup modal", () => {
    render(<App />);

    fireEvent.click(screen.getByLabelText("About ROOTS"));
    expect(screen.getByText("ROOTS — Ormoc City Capstone Overview")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /got it, back to app/i }));
    expect(screen.queryByText("ROOTS — Ormoc City Capstone Overview")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /local cache|supabase/i }));
    expect(screen.getByText("Supabase Cloud Sync — Ormoc City Portal")).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText("Close Supabase Modal"));
    expect(screen.queryByText("Supabase Cloud Sync — Ormoc City Portal")).not.toBeInTheDocument();
  });

  it("allows placing a custom pin within Ormoc City and drafting a proposal", async () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: /pin custom site/i }));
    expect(
      screen.getByText(/Click anywhere inside Ormoc City to place your custom planting site!/i)
    ).toBeInTheDocument();

    const svgMap = screen.getByTestId("roots-map-canvas");
    fireEvent.click(svgMap, { clientX: 300, clientY: 250 });

    expect(screen.getByText("NEW ORMOC SITE PROPOSAL DRAFT")).toBeInTheDocument();
    expect(screen.getByText("Live AI Viability Engine")).toBeInTheDocument();

    const nameInput = screen.getByLabelText(/Site Name/i);
    fireEvent.change(nameInput, { target: { value: "Dolores Community Canopy" } });

    fireEvent.click(screen.getByRole("button", { name: /submit proposal/i }));

    await waitFor(() => {
      expect(screen.getByText(/Proposal "Dolores Community Canopy" submitted successfully!/i)).toBeInTheDocument();
    });
    expect(screen.getAllByText("Dolores Community Canopy").length).toBeGreaterThan(0);
  });

  it("blocks custom pins placed outside Ormoc City boundaries", async () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: /pin custom site/i }));
    const svgMap = screen.getByTestId("roots-map-canvas");
    // Bottom-left corner falls in Ormoc Bay open water outside land boundary
    fireEvent.click(svgMap, { clientX: 50, clientY: 570 });

    await waitFor(() => {
      expect(screen.getByText(/outside Ormoc City boundaries/i)).toBeInTheDocument();
    });
    expect(screen.queryByText("NEW ORMOC SITE PROPOSAL DRAFT")).not.toBeInTheDocument();
  });

  it("allows a submitter to withdraw a proposal and cleans up unsubmitted custom drafts", async () => {
    render(<App />);

    // Cancel unsubmitted custom draft
    fireEvent.click(screen.getByRole("button", { name: /pin custom site/i }));
    fireEvent.click(screen.getByTestId("roots-map-canvas"), { clientX: 300, clientY: 250 });
    expect(screen.getByText("NEW ORMOC SITE PROPOSAL DRAFT")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /cancel/i }));
    expect(screen.queryByText("NEW ORMOC SITE PROPOSAL DRAFT")).not.toBeInTheDocument();

    // Withdraw existing proposal
    fireEvent.click(screen.getByRole("button", { name: /Alegria Elementary Shade & Cooling Belt/i }));
    fireEvent.click(screen.getByRole("button", { name: /withdraw proposal/i }));

    await waitFor(() => {
      expect(screen.getByText(/Proposal successfully withdrawn/i)).toBeInTheDocument();
    });
  });

  it("synchronizes DetailPanel review notes and allows amending decisions", async () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: /city forester/i }));
    fireEvent.click(screen.getByRole("button", { name: /Ormoc Plaza & Real St. Pollinator Canopy/i }));
    expect(screen.getByText(/Approved under CENRO Ormoc Urban Greening Cycle/i)).toBeInTheDocument();

    const amendBtn = screen.getByRole("button", { name: /amend decision/i });
    fireEvent.click(amendBtn);

    const notesInput = screen.getByPlaceholderText(/Detail soil test results, utility checks/i);
    fireEvent.change(notesInput, { target: { value: "Amended: Added 10 Narra saplings." } });

    fireEvent.click(screen.getByRole("button", { name: /approve site/i }));

    await waitFor(() => {
      expect(screen.getByText(/Site proposal approved!/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /Alegria Elementary Shade & Cooling Belt/i }));
    expect(screen.getByPlaceholderText(/Detail soil test results, utility checks/i).value).toBe("");
  });

  it("supports Volunteer QR check-in with duplicate prevention and Drone Survey logging", async () => {
    render(<App />);

    // Volunteer QR check-in
    fireEvent.click(screen.getByRole("button", { name: /volunteer & qr/i }));
    fireEvent.change(screen.getByPlaceholderText(/Volunteer Full Name/i), {
      target: { value: "Santos, Maria L." },
    });
    fireEvent.change(screen.getByPlaceholderText(/WLC ID/i), {
      target: { value: "21-WLC-IT0999" },
    });
    fireEvent.click(screen.getByRole("button", { name: /record qr check-in/i }));

    await waitFor(() => {
      expect(screen.getByText(/Santos, Maria L. checked in via QR/i)).toBeInTheDocument();
    });

    // Attempt duplicate check-in with same ID/token
    fireEvent.change(screen.getByPlaceholderText(/Volunteer Full Name/i), {
      target: { value: "Santos, Maria L." },
    });
    fireEvent.change(screen.getByPlaceholderText(/WLC ID/i), {
      target: { value: "21-WLC-IT0999" },
    });
    fireEvent.click(screen.getByRole("button", { name: /record qr check-in/i }));

    await waitFor(() => {
      expect(screen.getByText(/Duplicate QR check-in blocked/i)).toBeInTheDocument();
    });

    // Canopy & Survival audit logging
    fireEvent.click(screen.getByRole("button", { name: /canopy & survival/i }));
    fireEvent.click(screen.getByRole("button", { name: /save canopy & survival audit/i }));

    await waitFor(() => {
      expect(screen.getByText(/Drone survey saved:/i)).toBeInTheDocument();
    });
  });

  it("triggers proposal JSON export and Ormoc demo data reset", async () => {
    render(<App />);

    fireEvent.click(screen.getByLabelText("Export Proposals"));
    await waitFor(() => {
      expect(screen.getByText(/Exported Ormoc City proposal dossier \(JSON\) successfully/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByLabelText("Reset Demo Data"));
    await waitFor(() => {
      expect(screen.getByText(/Data restored to initial Ormoc City capstone demonstration state/i)).toBeInTheDocument();
    });
  });

  it("cancels active custom pin mode when switching to City Forester reviewer role", () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: /pin custom site/i }));
    expect(
      screen.getByText(/Click anywhere inside Ormoc City to place your custom planting site!/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /city forester/i }));
    expect(
      screen.queryByText(/Click anywhere inside Ormoc City to place your custom planting site!/i)
    ).not.toBeInTheDocument();
    expect(
      screen.getByText(/Reviewer Mode: Click Ormoc City pins or parcels/i)
    ).toBeInTheDocument();
  });

  it("allows distinct walk-in volunteers without student ID while blocking duplicate same-name walk-ins", async () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /volunteer & qr/i }));

    fireEvent.change(screen.getByPlaceholderText(/Volunteer Full Name/i), {
      target: { value: "Walkin One" },
    });
    fireEvent.click(screen.getByRole("button", { name: /record qr check-in/i }));
    await waitFor(() => {
      expect(screen.getByText(/Walkin One checked in via QR/i)).toBeInTheDocument();
    });

    // Different walk-in volunteer with empty WLC ID should succeed
    fireEvent.change(screen.getByPlaceholderText(/Volunteer Full Name/i), {
      target: { value: "Walkin Two" },
    });
    fireEvent.click(screen.getByRole("button", { name: /record qr check-in/i }));
    await waitFor(() => {
      expect(screen.getByText(/Walkin Two checked in via QR/i)).toBeInTheDocument();
    });

    // Same walk-in volunteer with empty WLC ID should be blocked as duplicate
    fireEvent.change(screen.getByPlaceholderText(/Volunteer Full Name/i), {
      target: { value: "Walkin One" },
    });
    fireEvent.click(screen.getByRole("button", { name: /record qr check-in/i }));
    await waitFor(() => {
      expect(screen.getByText(/Duplicate QR check-in blocked/i)).toBeInTheDocument();
    });
  });

  it("cascades removal of linked planting events and drone surveys when withdrawing an approved proposal", async () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: /Ormoc Plaza & Real St. Pollinator Canopy/i }));
    fireEvent.click(screen.getByRole("button", { name: /withdraw proposal/i }));

    await waitFor(() => {
      expect(screen.getByText(/Proposal successfully withdrawn/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /volunteer & qr/i }));
    expect(screen.queryByText(/Ormoc Plaza & Real St. NSTP Planting Drive/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /canopy & survival/i }));
    expect(
      screen.getByText(/Approve a site proposal first to log canopy & survival audits/i)
    ).toBeInTheDocument();
  });

  it("shows empty state and reset button in SpeciesCatalog when search matches nothing", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /field guide/i }));

    const searchInput = screen.getByPlaceholderText(/Search Philippine species, genus, or site/i);
    fireEvent.change(searchInput, { target: { value: "NonExistentTreeXYZ" } });
    expect(screen.getByText(/No native species match your filters/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /reset species filters/i }));
    expect(screen.getByText("Narra")).toBeInTheDocument();
  });

  it("blocks Vector clicks inside Ormoc Bay coastal water and cleans up abandoned custom pins", async () => {
    render(<App />);

    // Click blue Ormoc Bay coastal waters (550, 540) in Vector SVG mode
    fireEvent.click(screen.getByRole("button", { name: /pin custom site/i }));
    const svgMap = screen.getByTestId("roots-map-canvas");
    fireEvent.click(svgMap, { clientX: 550, clientY: 540 });

    await waitFor(() => {
      expect(screen.getByText(/outside Ormoc City boundaries/i)).toBeInTheDocument();
    });
    expect(screen.queryByText("NEW ORMOC SITE PROPOSAL DRAFT")).not.toBeInTheDocument();

    // Place valid custom pin, then abandon it by selecting an existing proposal
    fireEvent.click(svgMap, { clientX: 300, clientY: 250 });
    expect(screen.getByText("NEW ORMOC SITE PROPOSAL DRAFT")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("roots_custom_parcels_v2") || "[]")).toHaveLength(1);

    fireEvent.click(screen.getByRole("button", { name: /Ormoc Plaza & Real St. Pollinator Canopy/i }));
    expect(screen.queryByText("NEW ORMOC SITE PROPOSAL DRAFT")).not.toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("roots_custom_parcels_v2") || "[]")).toHaveLength(0);
  });

  it("handles blank volunteer hours default, zero NDVI preservation, and empty events state", async () => {
    render(<App />);

    // Blank hours defaults to 4 instead of clamping "" -> 0 -> 1
    fireEvent.click(screen.getByRole("button", { name: /volunteer & qr/i }));
    fireEvent.change(screen.getByPlaceholderText(/Volunteer Full Name/i), {
      target: { value: "Blank Hours Volunteer" },
    });
    const hoursInput = screen.getByTitle("Service hours credited");
    fireEvent.change(hoursInput, { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: /record qr check-in/i }));
    await waitFor(() => {
      expect(screen.getByText(/Blank Hours Volunteer checked in via QR \(\+4 NSTP hrs\)/i)).toBeInTheDocument();
    });

    // Zero NDVI is preserved instead of falling back to 0.72
    fireEvent.click(screen.getByRole("button", { name: /canopy & survival/i }));
    const ndviInput = screen.getByDisplayValue("0.78");
    fireEvent.change(ndviInput, { target: { value: "0" } });
    fireEvent.click(screen.getByRole("button", { name: /save canopy & survival audit/i }));
    await waitFor(() => {
      expect(screen.getByText(/Drone survey saved:/i)).toBeInTheDocument();
    });
    const savedSurveys = JSON.parse(localStorage.getItem("roots_drone_surveys_v2") || "[]");
    expect(savedSurveys[0].ndviHealthIndex).toBe(0);

    // Deleting approved proposal shows empty state in Scheduled Ormoc Planting Drives
    fireEvent.click(screen.getByRole("button", { name: /interactive map/i }));
    fireEvent.click(screen.getByRole("button", { name: /Ormoc Plaza & Real St. Pollinator Canopy/i }));
    fireEvent.click(screen.getByRole("button", { name: /withdraw proposal/i }));
    await waitFor(() => {
      expect(screen.getByText(/Proposal successfully withdrawn/i)).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole("button", { name: /volunteer & qr/i }));
    expect(screen.getByText(/No planting drives scheduled yet/i)).toBeInTheDocument();
  });
});
