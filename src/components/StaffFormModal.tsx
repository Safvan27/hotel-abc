"use client";

import { useState } from "react";
import { colors } from "@/lib/colors";
import type { NewStaffInput } from "@/lib/api";

interface Props {
  onClose: () => void;
  onSubmit: (input: NewStaffInput) => Promise<void>;
}

export default function StaffFormModal({ onClose, onSubmit }: Props) {
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!displayName.trim()) {
      setError("Enter a name");
      return;
    }
    if (!username.trim()) {
      setError("Enter a username");
      return;
    }
    if (password.length < 4) {
      setError("Password must be at least 4 characters");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await onSubmit({ username: username.trim(), password, displayName: displayName.trim() });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.4)",
        zIndex: 100,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: 360,
          background: "white",
          borderRadius: 16,
          padding: 20,
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        <div style={{ fontWeight: 800, fontSize: 15 }}>Add Waiter</div>

        <label style={{ display: "flex", flexDirection: "column", gap: 5, fontSize: 12, fontWeight: 600, color: colors.muted }}>
          Name
          <input
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="e.g. Priya S"
            style={{ padding: "10px 12px", borderRadius: 9, border: `1px solid ${colors.border}`, fontSize: 13, outline: "none" }}
          />
        </label>

        <label style={{ display: "flex", flexDirection: "column", gap: 5, fontSize: 12, fontWeight: 600, color: colors.muted }}>
          Username
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="e.g. priya"
            style={{ padding: "10px 12px", borderRadius: 9, border: `1px solid ${colors.border}`, fontSize: 13, outline: "none" }}
          />
        </label>

        <label style={{ display: "flex", flexDirection: "column", gap: 5, fontSize: 12, fontWeight: 600, color: colors.muted }}>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••"
            style={{ padding: "10px 12px", borderRadius: 9, border: `1px solid ${colors.border}`, fontSize: 13, outline: "none" }}
          />
        </label>

        {error && <div style={{ fontSize: 12, color: colors.danger, fontWeight: 700 }}>{error}</div>}

        <div style={{ display: "flex", gap: 10 }}>
          <button
            onClick={onClose}
            style={{
              flex: 1,
              padding: 11,
              borderRadius: 9,
              border: `1px solid ${colors.border}`,
              background: "white",
              color: colors.muted,
              fontWeight: 700,
              fontSize: 13,
              cursor: "pointer",
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={submitting}
            style={{
              flex: 1,
              padding: 11,
              borderRadius: 9,
              border: "none",
              background: colors.accent,
              color: "white",
              fontWeight: 700,
              fontSize: 13,
              cursor: submitting ? "default" : "pointer",
              opacity: submitting ? 0.7 : 1,
            }}
          >
            {submitting ? "Adding…" : "Add Waiter"}
          </button>
        </div>
      </div>
    </div>
  );
}
