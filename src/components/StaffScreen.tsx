"use client";

import { useState } from "react";
import { colors } from "@/lib/colors";
import type { NewStaffInput } from "@/lib/api";
import type { StaffMember } from "@/lib/types";
import StaffFormModal from "./StaffFormModal";

interface Props {
    staff: StaffMember[];
    onAddStaff: (input: NewStaffInput) => Promise<void>;
    onDeleteStaff: (id: string) => Promise<void>;
}

export default function StaffScreen({ staff, onAddStaff, onDeleteStaff }: Props) {
    const [formOpen, setFormOpen] = useState(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);

    const handleDeleteClick = async (s: StaffMember) => {
        if (!window.confirm(`Remove ${s.displayName} (@${s.username})? This can't be undone.`)) return;
        setDeletingId(s.id);
        try {
            await onDeleteStaff(s.id);
        } catch {
            // failure toast is surfaced by the caller
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ fontSize: 18, fontWeight: 800 }}>Staff Accounts</div>
                <button
                    onClick={() => setFormOpen(true)}
                    style={{
                        padding: "8px 14px",
                        borderRadius: 9,
                        border: "none",
                        background: colors.accent,
                        color: "white",
                        fontWeight: 700,
                        fontSize: "12.5px",
                        cursor: "pointer",
                    }}
                >
                    + Add Staff
                </button>
            </div>

            <div
                style={{
                    background: "white",
                    borderRadius: 12,
                    border: `1px solid ${colors.borderLight}`,
                    overflow: "hidden",
                }}
            >
                {staff.length === 0 && (
                    <div style={{ padding: "14px 16px", fontSize: "12.5px", color: colors.mutedLight }}>No staff accounts yet</div>
                )}
                {staff.map((s, i) => (
                    <div
                        key={s.id}
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 12,
                            padding: "12px 16px",
                            borderTop: i ? `1px solid ${colors.panelBg}` : "none",
                        }}
                    >
                        <div
                            style={{
                                width: 32,
                                height: 32,
                                borderRadius: "50%",
                                background: "oklch(0.9 0.02 250)",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontWeight: 700,
                                fontSize: 12,
                                flex: "none",
                            }}
                        >
                            {s.displayName[0]}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontWeight: 700, fontSize: 13 }}>{s.displayName}</div>
                            <div style={{ fontSize: "11.5px", color: colors.mutedLight }}>@{s.username}</div>
                        </div>
                        <span
                            style={{
                                fontSize: "10.5px",
                                fontWeight: 700,
                                padding: "3px 10px",
                                borderRadius: 20,
                                background: s.role === "admin" ? "oklch(0.93 0.05 250)" : "oklch(0.93 0.006 250)",
                                color: s.role === "admin" ? colors.accent : colors.mutedLight,
                            }}
                        >
                            {s.role === "admin" ? "Admin" : "Waiter"}
                        </span>
                        {s.role === "waiter" && (
                            <button
                                onClick={() => handleDeleteClick(s)}
                                disabled={deletingId === s.id}
                                title="Remove staff account"
                                style={{
                                    padding: "6px 10px",
                                    borderRadius: 7,
                                    border: `1px solid ${colors.dangerBorder}`,
                                    background: "white",
                                    fontSize: "11.5px",
                                    fontWeight: 700,
                                    color: colors.danger,
                                    cursor: deletingId === s.id ? "default" : "pointer",
                                    opacity: deletingId === s.id ? 0.45 : 1,
                                }}
                            >
                                Remove
                            </button>
                        )}
                    </div>
                ))}
            </div>

            {formOpen && (
                <StaffFormModal
                    onClose={() => setFormOpen(false)}
                    onSubmit={onAddStaff}
                />
            )}
        </div>
    );
}
