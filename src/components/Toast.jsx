import React from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export default function Toast({ toast, onClose }) {
  if (!toast) return null;

  const icons = {
    success: <CheckCircle2 size={18} className="text-emerald-400" />,
    error: <AlertCircle size={18} className="text-rose-400" />,
    info: <Info size={18} className="text-sky-400" />,
  };

  const bgColors = {
    success: "#1B3A2B",
    error: "#4A1814",
    info: "#162E3B",
  };

  return (
    <div
      style={{
        position: "fixed",
        bottom: 24,
        right: 24,
        zIndex: 9999,
        background: bgColors[toast.type] || "#1B3A2B",
        color: "#FFFFFF",
        padding: "12px 18px",
        borderRadius: 10,
        boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.3), 0 8px 10px -6px rgba(0, 0, 0, 0.2)",
        display: "flex",
        alignItems: "center",
        gap: 12,
        maxWidth: 420,
        animation: "slideInUp 0.25s ease-out",
        border: "1px solid rgba(255, 255, 255, 0.15)",
        fontSize: 13.5,
      }}
    >
      {icons[toast.type] || icons.info}
      <span style={{ flex: 1, lineHeight: 1.4 }}>{toast.message}</span>
      <button
        onClick={onClose}
        style={{
          background: "transparent",
          border: "none",
          color: "rgba(255, 255, 255, 0.7)",
          cursor: "pointer",
          padding: 2,
          display: "flex",
          alignItems: "center",
        }}
        aria-label="Close notification"
      >
        <X size={16} />
      </button>
    </div>
  );
}
