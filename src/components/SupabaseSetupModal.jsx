import React, { useState, useEffect, useRef } from "react";
import { Database, X, Check, Copy, RefreshCw, ExternalLink, AlertTriangle, CheckCircle2, UploadCloud } from "lucide-react";
import { getSupabaseProjectInfo } from "../lib/supabase.js";
import schemaSqlRaw from "../../supabase/schema.sql?raw";

const CHECK_NOTE_STYLES = {
  success: {
    background: "#E8F5E9",
    color: "#1B3A2B",
    border: "1px solid #B2DFC5",
  },
  warning: {
    background: "#FFFBEB",
    color: "#92400E",
    border: "1px solid #FCD34D",
  },
  error: {
    background: "#FEF2F2",
    color: "#991B1B",
    border: "1px solid #FECACA",
  },
};

export default function SupabaseSetupModal({
  isOpen,
  onClose,
  dbStatus,
  dbError,
  hasPendingSync = false,
  onRetrySync,
  onPushLocalToCloud,
}) {
  const [copied, setCopied] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [pushing, setPushing] = useState(false);
  const [checkNote, setCheckNote] = useState(null);

  const onCloseRef = useRef(onClose);
  const isOpenRef = useRef(isOpen);
  const modalSessionRef = useRef(0);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    isOpenRef.current = isOpen;
    modalSessionRef.current += 1;
    if (isOpen) {
      setCheckNote(null);
      setCopied(false);
    } else if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
      setCopied(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(e) {
      if (e.key === "Escape") onCloseRef.current?.();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  if (!isOpen) return null;

  const projectInfo = getSupabaseProjectInfo();
  const projectRef = projectInfo.url.replace(/^https?:\/\//, "").split(".")[0] || "fmpkqmhqlhdpgtfuujzy";
  const sqlEditorUrl = `https://supabase.com/dashboard/project/${projectRef}/sql/new`;

  async function handleCopySql() {
    let didCopy = false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(schemaSqlRaw);
        didCopy = true;
      }
    } catch {
      didCopy = false;
    }

    if (!didCopy) {
      try {
        const ta = document.createElement("textarea");
        ta.value = schemaSqlRaw;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        didCopy =
          typeof document.execCommand === "function" ? Boolean(document.execCommand("copy")) : false;
        ta.remove();
      } catch {
        didCopy = false;
      }
    }

    if (!didCopy) {
      setCheckNote({
        type: "warning",
        message: "Automatic clipboard copy was blocked. Please copy the SQL script manually from the box above.",
      });
      return;
    }

    setCopied(true);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => {
      copyTimerRef.current = null;
      setCopied(false);
    }, 3000);
  }

  async function handleRetry() {
    if (!onRetrySync) return;
    const callSession = modalSessionRef.current;
    setRetrying(true);
    setCheckNote(null);
    try {
      const res = await onRetrySync();
      if (!isOpenRef.current || modalSessionRef.current !== callSession) return;
      if (res?.status === "live") {
        if (res?.pushFailed) {
          setCheckNote({
            type: "warning",
            message: `Connected to Supabase, but failed to push offline changes: ${
              res?.pushError?.message || "sync error"
            }. Retry via Push Local Cache.`,
          });
        } else {
          setCheckNote({
            type: "success",
            message: "Live connection verified! Supabase tables & Realtime sync are active.",
          });
        }
      } else if (res?.status === "needs_schema") {
        setCheckNote({
          type: "warning",
          message: "Tables still not found on Supabase. Run supabase/schema.sql in SQL Editor first.",
        });
      } else {
        setCheckNote({
          type: "error",
          message: `Check failed: ${res?.reason || "Unable to connect to Supabase right now."}`,
        });
      }
    } catch (err) {
      if (!isOpenRef.current || modalSessionRef.current !== callSession) return;
      setCheckNote({
        type: "error",
        message: `Check failed: ${err?.message || "Unable to connect to Supabase right now."}`,
      });
    } finally {
      setRetrying(false);
    }
  }

  async function handlePushLocal() {
    if (!onPushLocalToCloud) return;
    const callSession = modalSessionRef.current;
    setPushing(true);
    setCheckNote(null);
    try {
      const res = await onPushLocalToCloud();
      if (!isOpenRef.current || modalSessionRef.current !== callSession) return;
      if (res?.ok) {
        setCheckNote({
          type: "success",
          message: "Local Ormoc cache records synced up to Supabase PostgreSQL.",
        });
      } else {
        setCheckNote({
          type: "error",
          message: `Push failed: ${res?.error?.message || "Unable to sync local cache."}`,
        });
      }
    } catch (err) {
      if (!isOpenRef.current || modalSessionRef.current !== callSession) return;
      setCheckNote({
        type: "error",
        message: `Push failed: ${err?.message || "Unable to sync local cache."}`,
      });
    } finally {
      setPushing(false);
    }
  }

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 99999,
        background: "rgba(18, 30, 22, 0.65)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "#FFFFFF",
          borderRadius: 14,
          maxWidth: 680,
          width: "100%",
          maxHeight: "90vh",
          overflowY: "auto",
          padding: "26px 30px",
          boxShadow: "0 20px 40px -10px rgba(0,0,0,0.25)",
          position: "relative",
          border: "1px solid #D5E2D2",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="roots-btn"
          style={{
            position: "absolute",
            top: 18,
            right: 18,
            background: "#F0F4EE",
            borderRadius: 8,
            padding: 6,
            color: "#4A5A50",
          }}
          aria-label="Close Supabase Modal"
        >
          <X size={18} />
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              background: dbStatus === "live" ? "#1B3A2B" : "#78350F",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Database size={20} color="#A7F3D0" />
          </div>
          <div>
            <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 20, margin: 0, color: "#18261E" }}>
              Supabase Cloud Sync — Ormoc City Portal
            </h2>
            <div style={{ fontSize: 12, color: "#5A6B60", fontFamily: "'JetBrains Mono', monospace" }}>
              {projectInfo.restUrl || "Not configured"}
            </div>
          </div>
        </div>

        {/* Connection Banner */}
        <div
          style={{
            padding: "12px 14px",
            borderRadius: 10,
            marginBottom: 16,
            background: dbStatus === "live" ? "#EFF8F3" : "#FFFBEB",
            border: dbStatus === "live" ? "1px solid #B2DFC5" : "1px solid #FCD34D",
            display: "flex",
            alignItems: "flex-start",
            gap: 10,
          }}
        >
          {dbStatus === "live" ? (
            <CheckCircle2 size={18} color="#2F6F4E" style={{ flexShrink: 0, marginTop: 2 }} />
          ) : (
            <AlertTriangle size={18} color="#D97706" style={{ flexShrink: 0, marginTop: 2 }} />
          )}
          <div style={{ fontSize: 13, color: "#1E2C22", lineHeight: 1.45 }}>
            {dbStatus === "live" ? (
              <>
                <strong>Connected to Supabase Live PostgreSQL + Realtime.</strong> All Ormoc City parcels,
                site proposals, CENRO decisions, volunteer QR check-ins, and drone surveys sync directly
                to your cloud database.
              </>
            ) : dbStatus === "needs_schema" ? (
              <>
                <strong>Supabase API reachable, but tables are not initialized yet.</strong> Because the
                public <code>anon</code> key cannot run <code>CREATE TABLE</code> commands directly, execute{" "}
                <code>supabase/schema.sql</code> once in your Supabase SQL Editor below, then click{" "}
                <strong>Verify &amp; Connect</strong>. Until then, edits save safely in browser cache.
              </>
            ) : (
              <>
                <strong>Running in Local Cache Mode.</strong>{" "}
                {dbError || "Unable to reach Supabase right now."} Your data remains saved locally and
                can sync once connected.
              </>
            )}
            {hasPendingSync && dbStatus !== "live" && (
              <div style={{ marginTop: 6, color: "#92400E", fontWeight: 600 }}>
                Local unsynced changes detected — clicking &ldquo;Verify &amp; Connect Live Database&rdquo; after creating tables will sync them to Supabase.
              </div>
            )}
            {hasPendingSync && dbStatus === "live" && (
              <div style={{ marginTop: 6, color: "#92400E", fontWeight: 600 }}>
                Local unsynced changes detected — click &ldquo;Push Local Cache&rdquo; below to upload pending edits to Supabase.
              </div>
            )}
          </div>
        </div>

        {/* One-Click SQL Setup Instructions */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 8 }}>
            <span style={{ fontSize: 12.5, fontWeight: 700, color: "#1B3A2B" }}>
              Supabase SQL Schema &amp; Ormoc Seed Script (supabase/schema.sql)
            </span>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                onClick={handleCopySql}
                className="roots-btn"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                  padding: "6px 12px",
                  borderRadius: 7,
                  background: copied ? "#2F6F4E" : "#EDF3EA",
                  color: copied ? "#FFFFFF" : "#1B3A2B",
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? "Copied SQL!" : "Copy SQL"}
              </button>

              <a
                href={sqlEditorUrl}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  padding: "6px 12px",
                  borderRadius: 7,
                  background: "#1B3A2B",
                  color: "#FFFFFF",
                  fontSize: 12,
                  fontWeight: 600,
                  textDecoration: "none",
                }}
              >
                Open SQL Editor <ExternalLink size={13} />
              </a>
            </div>
          </div>

          <pre
            style={{
              background: "#142219",
              color: "#D1FAE5",
              padding: "12px 14px",
              borderRadius: 9,
              fontSize: 11,
              fontFamily: "'JetBrains Mono', monospace",
              maxHeight: 200,
              overflow: "auto",
              margin: 0,
              lineHeight: 1.45,
            }}
          >
            {schemaSqlRaw}
          </pre>
        </div>

        {checkNote && (
          <div
            role="status"
            data-status={checkNote.type}
            style={{
              padding: "9px 12px",
              borderRadius: 8,
              marginBottom: 12,
              fontSize: 12.5,
              fontWeight: 500,
              ...(CHECK_NOTE_STYLES[checkNote.type] || CHECK_NOTE_STYLES.error),
            }}
          >
            {checkNote.message}
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              onClick={handleRetry}
              disabled={retrying || pushing}
              className="roots-btn"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: "9px 16px",
                borderRadius: 8,
                background: "#2F6F4E",
                color: "#FFFFFF",
                fontSize: 13,
                fontWeight: 600,
                opacity: retrying || pushing ? 0.7 : 1,
                cursor: retrying || pushing ? "not-allowed" : "pointer",
              }}
            >
              <RefreshCw size={14} />
              {retrying ? "Checking Supabase..." : "Verify & Connect Live Database"}
            </button>

            {dbStatus === "live" && onPushLocalToCloud && (
              <button
                onClick={handlePushLocal}
                disabled={retrying || pushing}
                className="roots-btn"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "9px 14px",
                  borderRadius: 8,
                  background: "#EDF5EB",
                  color: "#1B3A2B",
                  border: "1px solid #C4DFC0",
                  fontSize: 12.5,
                  fontWeight: 600,
                  opacity: retrying || pushing ? 0.7 : 1,
                  cursor: retrying || pushing ? "not-allowed" : "pointer",
                }}
              >
                <UploadCloud size={14} />
                {pushing ? "Syncing..." : "Push Local Cache"}
              </button>
            )}
          </div>

          <button
            onClick={onClose}
            className="roots-btn"
            style={{
              padding: "9px 16px",
              borderRadius: 8,
              background: "#F0F4EE",
              color: "#4A5A50",
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
