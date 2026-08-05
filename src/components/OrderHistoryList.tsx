"use client";

import { useState } from "react";
import { colors } from "@/lib/colors";
import type { OrderHistoryEntry, OrderStatus } from "@/lib/types";
import Spinner from "./Spinner";

interface Props {
    orders: OrderHistoryEntry[];
    loading: boolean;
    error: string | null;
    /** Show which waiter took each order — used by the admin "all waiters" view. */
    showWaiter?: boolean;
}

type CompletionFilter = "all" | "pending" | "completed";

const COMPLETION_FILTERS: { value: CompletionFilter; label: string }[] = [
    { value: "all", label: "All" },
    { value: "pending", label: "Not Completed" },
    { value: "completed", label: "Completed" },
];

function matchesCompletion(o: OrderHistoryEntry, filter: CompletionFilter) {
    if (filter === "completed") return o.status === "completed";
    if (filter === "pending") return o.status !== "completed";
    return true;
}

const STATUS_STYLE: Record<OrderStatus, { bg: string; color: string; label: string }> = {
    open: { bg: "oklch(0.94 0.03 150)", color: "oklch(0.5 0.13 150)", label: "Open" },
    held: { bg: "oklch(0.95 0.04 90)", color: "oklch(0.5 0.12 90)", label: "Held" },
    sent: { bg: "oklch(0.93 0.05 300)", color: "oklch(0.5 0.16 300)", label: "Order Sent" },
    billing: { bg: "oklch(0.93 0.03 250)", color: colors.accent, label: "Ready to Bill" },
    completed: { bg: "oklch(0.94 0.03 150)", color: colors.green, label: "Completed" },
    cancelled: { bg: "oklch(0.95 0.03 30)", color: colors.danger, label: "Cancelled" },
};

function formatWhen(iso: string) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleString(undefined, {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
    });
}

export default function OrderHistoryList({ orders, loading, error, showWaiter = false }: Props) {
    const [expandedId, setExpandedId] = useState<number | null>(null);
    const [completionFilter, setCompletionFilter] = useState<CompletionFilter>("all");

    if (loading) {
        return (
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 10,
                    padding: 40,
                }}
            >
                <Spinner size={20} color={colors.accent} trackColor={colors.border} />
                <span style={{ fontSize: 13, fontWeight: 600, color: colors.muted }}>
                    Loading orders…
                </span>
            </div>
        );
    }

    if (error) {
        return (
            <div style={{ padding: 30, textAlign: "center", color: colors.danger, fontSize: 13 }}>
                {error}
            </div>
        );
    }

    if (orders.length === 0) {
        return (
            <div style={{ padding: 30, textAlign: "center", color: colors.mutedLight, fontSize: 13 }}>
                No orders yet
            </div>
        );
    }

    const filteredOrders = orders.filter((o) => matchesCompletion(o, completionFilter));

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {COMPLETION_FILTERS.map((f) => {
                    const active = completionFilter === f.value;
                    const count = orders.filter((o) => matchesCompletion(o, f.value)).length;
                    return (
                        <button
                            key={f.value}
                            onClick={() => setCompletionFilter(f.value)}
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 6,
                                padding: "7px 12px",
                                borderRadius: 20,
                                fontSize: 12,
                                fontWeight: 600,
                                cursor: "pointer",
                                whiteSpace: "nowrap",
                                background: active ? colors.panelBg : "white",
                                color: active ? colors.text : colors.muted,
                                border: `1px solid ${active ? colors.accent : colors.border}`,
                            }}
                        >
                            {f.label}
                            <span style={{ fontWeight: 700, opacity: 0.6 }}>{count}</span>
                        </button>
                    );
                })}
            </div>

            {filteredOrders.length === 0 ? (
                <div style={{ padding: 30, textAlign: "center", color: colors.mutedLight, fontSize: 13 }}>
                    No orders match this filter
                </div>
            ) : (
                filteredOrders.map((o) => {
                const st = STATUS_STYLE[o.status];
                const expanded = expandedId === o.id;
                return (
                    <div
                        key={o.id}
                        style={{
                            background: "white",
                            borderRadius: 12,
                            border: `1px solid ${colors.borderLight}`,
                            overflow: "hidden",
                        }}
                    >
                        <button
                            onClick={() => setExpandedId(expanded ? null : o.id)}
                            style={{
                                width: "100%",
                                display: "flex",
                                alignItems: "center",
                                gap: 12,
                                padding: "12px 16px",
                                border: "none",
                                background: "none",
                                cursor: "pointer",
                                textAlign: "left",
                            }}
                        >
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ fontWeight: 700, fontSize: 13 }}>
                                    Table {o.tableNum || "—"}
                                    {o.tableSection ? ` · ${o.tableSection}` : ""}
                                </div>
                                <div
                                    style={{
                                        fontSize: 11.5,
                                        color: colors.mutedLight,
                                        marginTop: 2,
                                    }}
                                >
                                    {showWaiter ? `${o.waiterName} · ` : ""}
                                    {formatWhen(o.createdAt)} · {o.items.length} item
                                    {o.items.length === 1 ? "" : "s"}
                                </div>
                            </div>
                            <span
                                style={{
                                    fontSize: 10.5,
                                    fontWeight: 700,
                                    padding: "3px 10px",
                                    borderRadius: 20,
                                    background: st.bg,
                                    color: st.color,
                                    whiteSpace: "nowrap",
                                }}
                            >
                                {st.label}
                            </span>
                            <div style={{ fontWeight: 800, fontSize: 13, minWidth: 60, textAlign: "right" }}>
                                &#8377;{o.total.toFixed(0)}
                            </div>
                            <span
                                style={{
                                    color: colors.mutedLighter,
                                    fontSize: 11,
                                    transform: expanded ? "rotate(180deg)" : "none",
                                    transition: "transform 0.15s ease",
                                }}
                            >
                                &#9662;
                            </span>
                        </button>

                        {expanded && (
                            <div style={{ borderTop: `1px solid ${colors.borderLighter}` }}>
                                {o.customerName && (
                                    <div
                                        style={{
                                            padding: "8px 16px",
                                            fontSize: 11.5,
                                            color: colors.muted,
                                            background: colors.panelBg,
                                        }}
                                    >
                                        Customer: <strong>{o.customerName}</strong>
                                        {o.customerPhone ? ` · ${o.customerPhone}` : ""}
                                    </div>
                                )}
                                {o.items.map((item) => (
                                    <div
                                        key={item.cartId}
                                        style={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            gap: 8,
                                            padding: "8px 16px",
                                            borderTop: `1px solid ${colors.panelBg}`,
                                            fontSize: 12.5,
                                        }}
                                    >
                                        <div>
                                            <span>{item.name}</span>{" "}
                                            <span style={{ color: colors.mutedLight }}>
                                                &times;{item.qty}
                                            </span>
                                            {item.note && (
                                                <div
                                                    style={{
                                                        fontSize: 10.5,
                                                        color: colors.accent,
                                                        fontStyle: "italic",
                                                    }}
                                                >
                                                    {item.note}
                                                </div>
                                            )}
                                        </div>
                                        <div style={{ fontWeight: 700, flex: "none" }}>
                                            &#8377;{(item.price * item.qty).toFixed(0)}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                );
                })
            )}
        </div>
    );
}
