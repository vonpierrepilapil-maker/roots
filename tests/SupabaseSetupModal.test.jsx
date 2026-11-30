import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import SupabaseSetupModal from "../src/components/SupabaseSetupModal.jsx";

describe("SupabaseSetupModal checkNote banner & interactions", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("renders error styling (not green success) when Push Local Cache fails while dbStatus is live", async () => {
    const onPushLocalToCloud = vi.fn().mockResolvedValue({
      ok: false,
      error: { message: "RLS insert denied on proposals" },
    });

    render(
      <SupabaseSetupModal
        isOpen={true}
        onClose={() => {}}
        dbStatus="live"
        dbError=""
        onRetrySync={vi.fn()}
        onPushLocalToCloud={onPushLocalToCloud}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /push local cache/i }));

    const statusBanner = await screen.findByRole("status");
    expect(statusBanner).toHaveTextContent("Push failed: RLS insert denied on proposals");
    expect(statusBanner).toHaveAttribute("data-status", "error");
    expect(statusBanner).toHaveStyle({
      backgroundColor: "#FEF2F2",
      color: "#991B1B",
      borderColor: "#FECACA",
    });
  });

  it("renders error styling when Push Local Cache rejects with an exception while dbStatus is live", async () => {
    const onPushLocalToCloud = vi.fn().mockRejectedValue(new Error("Socket timeout"));

    render(
      <SupabaseSetupModal
        isOpen={true}
        onClose={() => {}}
        dbStatus="live"
        dbError=""
        onRetrySync={vi.fn()}
        onPushLocalToCloud={onPushLocalToCloud}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /push local cache/i }));

    const statusBanner = await screen.findByRole("status");
    expect(statusBanner).toHaveTextContent("Push failed: Socket timeout");
    expect(statusBanner).toHaveAttribute("data-status", "error");
    expect(statusBanner).toHaveStyle({
      backgroundColor: "#FEF2F2",
      color: "#991B1B",
      borderColor: "#FECACA",
    });
  });

  it("renders green success styling when Push Local Cache succeeds while dbStatus is live", async () => {
    const onPushLocalToCloud = vi.fn().mockResolvedValue({ ok: true });

    render(
      <SupabaseSetupModal
        isOpen={true}
        onClose={() => {}}
        dbStatus="live"
        dbError=""
        onRetrySync={vi.fn()}
        onPushLocalToCloud={onPushLocalToCloud}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /push local cache/i }));

    const statusBanner = await screen.findByRole("status");
    expect(statusBanner).toHaveTextContent(
      "Local Ormoc cache records synced up to Supabase PostgreSQL."
    );
    expect(statusBanner).toHaveAttribute("data-status", "success");
    expect(statusBanner).toHaveStyle({
      backgroundColor: "#E8F5E9",
      color: "#1B3A2B",
      borderColor: "#B2DFC5",
    });
  });

  it("styles checkNote from check outcome rather than stale dbStatus prop", async () => {
    // Case A: dbStatus is currently "live", but re-verify fails offline -> must render error style
    const failingRetry = vi.fn().mockResolvedValue({
      status: "offline",
      reason: "503 Service Unavailable",
    });

    const { rerender } = render(
      <SupabaseSetupModal
        isOpen={true}
        onClose={() => {}}
        dbStatus="live"
        dbError=""
        onRetrySync={failingRetry}
        onPushLocalToCloud={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /verify & connect live database/i }));
    const errBanner = await screen.findByRole("status");
    expect(errBanner).toHaveTextContent("Check failed: 503 Service Unavailable");
    expect(errBanner).toHaveAttribute("data-status", "error");
    expect(errBanner).toHaveStyle({
      backgroundColor: "#FEF2F2",
      color: "#991B1B",
      borderColor: "#FECACA",
    });

    // Case B: dbStatus is still "live", check returns needs_schema -> warning style (not green)
    const schemaRetry = vi.fn().mockResolvedValue({ status: "needs_schema" });
    rerender(
      <SupabaseSetupModal
        isOpen={true}
        onClose={() => {}}
        dbStatus="live"
        dbError=""
        onRetrySync={schemaRetry}
        onPushLocalToCloud={vi.fn()}
      />
    );
    fireEvent.click(screen.getByRole("button", { name: /verify & connect live database/i }));
    const warnBanner = await screen.findByRole("status");
    expect(warnBanner).toHaveTextContent(/Tables still not found on Supabase/i);
    expect(warnBanner).toHaveAttribute("data-status", "warning");
    expect(warnBanner).toHaveStyle({
      backgroundColor: "#FFFBEB",
      color: "#92400E",
      borderColor: "#FCD34D",
    });

    // Case C: dbStatus prop is still "offline", check returns live -> green success style immediately
    const liveRetry = vi.fn().mockResolvedValue({ status: "live" });
    rerender(
      <SupabaseSetupModal
        isOpen={true}
        onClose={() => {}}
        dbStatus="offline"
        dbError="Previous error"
        onRetrySync={liveRetry}
        onPushLocalToCloud={vi.fn()}
      />
    );
    fireEvent.click(screen.getByRole("button", { name: /verify & connect live database/i }));
    const okBanner = await screen.findByRole("status");
    expect(okBanner).toHaveTextContent(/Live connection verified!/i);
    expect(okBanner).toHaveAttribute("data-status", "success");
    expect(okBanner).toHaveStyle({
      backgroundColor: "#E8F5E9",
      color: "#1B3A2B",
      borderColor: "#B2DFC5",
    });
    // Case D: onRetrySync rejects with exception -> error style
    const throwingRetry = vi.fn().mockRejectedValue(new Error("DNS failure"));
    rerender(
      <SupabaseSetupModal
        isOpen={true}
        onClose={() => {}}
        dbStatus="live"
        dbError=""
        onRetrySync={throwingRetry}
        onPushLocalToCloud={vi.fn()}
      />
    );
    fireEvent.click(screen.getByRole("button", { name: /verify & connect live database/i }));
    const rejectedBanner = await screen.findByRole("status");
    expect(rejectedBanner).toHaveTextContent("Check failed: DNS failure");
    expect(rejectedBanner).toHaveAttribute("data-status", "error");
    expect(rejectedBanner).toHaveStyle({
      backgroundColor: "#FEF2F2",
      color: "#991B1B",
      borderColor: "#FECACA",
    });
  });

  it("clears previous checkNote when modal closes and reopens", async () => {
    const onPushLocalToCloud = vi.fn().mockResolvedValue({ ok: false, error: { message: "Fail" } });

    const { rerender } = render(
      <SupabaseSetupModal
        isOpen={true}
        onClose={() => {}}
        dbStatus="live"
        dbError=""
        onRetrySync={vi.fn()}
        onPushLocalToCloud={onPushLocalToCloud}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /push local cache/i }));
    expect(await screen.findByRole("status")).toBeInTheDocument();

    rerender(
      <SupabaseSetupModal
        isOpen={false}
        onClose={() => {}}
        dbStatus="live"
        dbError=""
        onRetrySync={vi.fn()}
        onPushLocalToCloud={onPushLocalToCloud}
      />
    );
    rerender(
      <SupabaseSetupModal
        isOpen={true}
        onClose={() => {}}
        dbStatus="live"
        dbError=""
        onRetrySync={vi.fn()}
        onPushLocalToCloud={onPushLocalToCloud}
      />
    );

    await waitFor(() => {
      expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });
  });

  it("preserves checkNote banner when parent rerenders with a fresh onClose prop while modal stays open", async () => {
    const onPushLocalToCloud = vi.fn().mockResolvedValue({ ok: true });

    const { rerender } = render(
      <SupabaseSetupModal
        isOpen={true}
        onClose={() => {}}
        dbStatus="live"
        dbError=""
        hasPendingSync={true}
        onRetrySync={vi.fn()}
        onPushLocalToCloud={onPushLocalToCloud}
      />
    );

    expect(screen.getByText(/Local unsynced changes detected/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /push local cache/i }));
    const banner = await screen.findByRole("status");
    expect(banner).toHaveAttribute("data-status", "success");

    rerender(
      <SupabaseSetupModal
        isOpen={true}
        onClose={() => {}}
        dbStatus="live"
        dbError=""
        hasPendingSync={false}
        onRetrySync={vi.fn()}
        onPushLocalToCloud={onPushLocalToCloud}
      />
    );

    expect(screen.getByRole("status")).toHaveTextContent(
      "Local Ormoc cache records synced up to Supabase PostgreSQL."
    );
  });

  it("shows amber warning banner when onRetrySync succeeds in connecting but pushFailed is true", async () => {
    const onRetrySync = vi.fn().mockResolvedValue({
      status: "live",
      pushFailed: true,
      pushError: { message: "Timeout pushing snapshot" },
    });

    render(
      <SupabaseSetupModal
        isOpen={true}
        onClose={() => {}}
        dbStatus="offline"
        dbError="Offline"
        hasPendingSync={true}
        onRetrySync={onRetrySync}
        onPushLocalToCloud={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /verify & connect live database/i }));
    const warnBanner = await screen.findByRole("status");
    expect(warnBanner).toHaveTextContent(
      /Connected to Supabase, but failed to push offline changes: Timeout pushing snapshot/i
    );
    expect(warnBanner).toHaveAttribute("data-status", "warning");
    expect(warnBanner).toHaveStyle({
      backgroundColor: "#FFFBEB",
      color: "#92400E",
      borderColor: "#FCD34D",
    });
  });

  it("ignores stale async check result if modal was closed before check resolved", async () => {
    let resolveRetry;
    const onRetrySync = vi.fn(
      () =>
        new Promise((resolve) => {
          resolveRetry = resolve;
        })
    );

    const { rerender } = render(
      <SupabaseSetupModal
        isOpen={true}
        onClose={() => {}}
        dbStatus="offline"
        dbError=""
        onRetrySync={onRetrySync}
        onPushLocalToCloud={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /verify & connect live database/i }));

    rerender(
      <SupabaseSetupModal
        isOpen={false}
        onClose={() => {}}
        dbStatus="offline"
        dbError=""
        onRetrySync={onRetrySync}
        onPushLocalToCloud={vi.fn()}
      />
    );

    resolveRetry({ status: "offline", reason: "Old failure" });

    rerender(
      <SupabaseSetupModal
        isOpen={true}
        onClose={() => {}}
        dbStatus="offline"
        dbError=""
        onRetrySync={onRetrySync}
        onPushLocalToCloud={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });
  });

  it("handles Copy SQL success and shows warning banner if clipboard copy is blocked", async () => {
    const writeText = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error("Denied"));
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });
    const execMock = vi.fn().mockReturnValue(false);
    document.execCommand = execMock;

    render(
      <SupabaseSetupModal
        isOpen={true}
        onClose={() => {}}
        dbStatus="needs_schema"
        dbError=""
        onRetrySync={vi.fn()}
        onPushLocalToCloud={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /copy sql/i }));
    await waitFor(() => {
      expect(screen.getByText(/copied sql!/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /copied sql!/i }));
    const warnBanner = await screen.findByRole("status");
    expect(warnBanner).toHaveAttribute("data-status", "warning");
    expect(warnBanner).toHaveTextContent(/Automatic clipboard copy was blocked/i);
  });
});
