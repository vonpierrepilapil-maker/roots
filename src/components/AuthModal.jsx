import React, { useState } from "react";
import { ShieldCheck, X, LogIn, UserPlus } from "lucide-react";
import { supabase, isSupabaseConfigured } from "../lib/supabase.js";

export default function AuthModal({ isOpen, onClose, onAuthSuccess }) {
  const [mode, setMode] = useState("signin"); // 'signin' | 'signup'
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [accountRole, setAccountRole] = useState("submitter");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [infoMsg, setInfoMsg] = useState("");

  if (!isOpen) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg("");
    setInfoMsg("");

    if (!isSupabaseConfigured() || !supabase) {
      setErrorMsg("Supabase Auth is inactive in local/test mode.");
      return;
    }

    setLoading(true);
    try {
      if (mode === "signin") {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) {
          setErrorMsg(error.message);
          return;
        }
        onAuthSuccess?.(data.user);
        onClose();
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim() || email.trim(),
              role: accountRole,
            },
          },
        });
        if (error) {
          setErrorMsg(error.message);
          return;
        }
        if (data?.session && data?.user) {
          onAuthSuccess?.(data.user);
          onClose();
        } else {
          setInfoMsg("Account created! Check your email to confirm, then sign in.");
        }
      }
    } catch (err) {
      setErrorMsg(err?.message || "Authentication failed.");
    } finally {
      setLoading(false);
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
          maxWidth: 420,
          width: "100%",
          padding: "24px 26px",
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
            top: 16,
            right: 16,
            background: "#F0F4EE",
            borderRadius: 8,
            padding: 6,
            color: "#4A5A50",
          }}
          aria-label="Close Auth Modal"
        >
          <X size={17} />
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
          <div style={{ width: 38, height: 38, borderRadius: 10, background: "#1B3A2B", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <ShieldCheck size={20} color="#A7F3D0" />
          </div>
          <div>
            <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 19, margin: 0, color: "#18261E" }}>
              ROOTS Account &amp; RBAC
            </h2>
            <div style={{ fontSize: 11.5, color: "#5A6B60" }}>
              Supabase Auth · Ormoc City Portal
            </div>
          </div>
        </div>

        <div style={{ display: "flex", background: "#F2F6F1", borderRadius: 8, padding: 3, marginBottom: 14 }}>
          <button
            type="button"
            onClick={() => { setMode("signin"); setErrorMsg(""); setInfoMsg(""); }}
            className="roots-btn"
            style={{
              flex: 1,
              padding: "6px 0",
              borderRadius: 6,
              fontSize: 12.5,
              fontWeight: 600,
              background: mode === "signin" ? "#FFFFFF" : "transparent",
              color: mode === "signin" ? "#1B3A2B" : "#5B6B60",
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setMode("signup"); setErrorMsg(""); setInfoMsg(""); }}
            className="roots-btn"
            style={{
              flex: 1,
              padding: "6px 0",
              borderRadius: 6,
              fontSize: 12.5,
              fontWeight: 600,
              background: mode === "signup" ? "#FFFFFF" : "transparent",
              color: mode === "signup" ? "#1B3A2B" : "#5B6B60",
            }}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {mode === "signup" && (
            <>
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 600, color: "#3A4B3E", display: "block", marginBottom: 3 }}>
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Pilapil, Von Pierre P."
                  style={{ width: "100%", padding: "8px 10px", borderRadius: 7, border: "1px solid #C7D4C3", fontSize: 12.5 }}
                />
              </div>
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 600, color: "#3A4B3E", display: "block", marginBottom: 3 }}>
                  Portal Role
                </label>
                <select
                  value={accountRole}
                  onChange={(e) => setAccountRole(e.target.value)}
                  style={{ width: "100%", padding: "8px 10px", borderRadius: 7, border: "1px solid #C7D4C3", fontSize: 12.5 }}
                >
                  <option value="submitter">Resident / WLC Student / NGO</option>
                  <option value="reviewer">CENRO Ormoc City Forester</option>
                </select>
              </div>
            </>
          )}

          <div>
            <label style={{ fontSize: 11.5, fontWeight: 600, color: "#3A4B3E", display: "block", marginBottom: 3 }}>
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@wlcormoc.edu.ph"
              style={{ width: "100%", padding: "8px 10px", borderRadius: 7, border: "1px solid #C7D4C3", fontSize: 12.5 }}
            />
          </div>

          <div>
            <label style={{ fontSize: 11.5, fontWeight: 600, color: "#3A4B3E", display: "block", marginBottom: 3 }}>
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              style={{ width: "100%", padding: "8px 10px", borderRadius: 7, border: "1px solid #C7D4C3", fontSize: 12.5 }}
            />
          </div>

          {errorMsg && (
            <div style={{ padding: "8px 10px", borderRadius: 7, background: "#FEF2F2", color: "#991B1B", fontSize: 12 }}>
              {errorMsg}
            </div>
          )}
          {infoMsg && (
            <div style={{ padding: "8px 10px", borderRadius: 7, background: "#E8F5E9", color: "#1B3A2B", fontSize: 12 }}>
              {infoMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="roots-btn"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              padding: "10px 0",
              borderRadius: 8,
              background: "#2F6F4E",
              color: "#FFFFFF",
              fontWeight: 600,
              fontSize: 13,
              marginTop: 4,
            }}
          >
            {mode === "signin" ? <LogIn size={15} /> : <UserPlus size={15} />}
            {loading ? "Authenticating..." : mode === "signin" ? "Sign In" : "Register Account"}
          </button>
        </form>
      </div>
    </div>
  );
}
