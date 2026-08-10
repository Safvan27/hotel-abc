"use client";

import { useEffect, useState } from "react";
import { colors } from "@/lib/colors";
import { fetchOrderHistory } from "@/lib/api";
import type { OrderHistoryEntry } from "@/lib/types";
import OrderHistoryList from "./OrderHistoryList";

interface Props {
    /** Current user's id — passed explicitly so this always shows just their own orders, admins included. */
    waiterId: string | null;
    onClose: () => void;
}

/** "My Orders" — the current user's own order history (waiter or admin), with per-order item details on expand. */
export default function OrderHistoryModal({ waiterId, onClose }: Props) {
    const [orders, setOrders] = useState<OrderHistoryEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;
        fetchOrderHistory(waiterId ?? undefined)
            .then((data) => {
                if (!cancelled) setOrders(data);
            })
            .catch((err) => {
                if (!cancelled) {
                    setError(err instanceof Error ? err.message : "Failed to load orders");
                }
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, [waiterId]);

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
                    maxWidth: 480,
                    maxHeight: "85vh",
                    background: colors.panelBgAlt,
                    borderRadius: 16,
                    display: "flex",
                    flexDirection: "column",
                    overflow: "hidden",
                }}
            >
                <div
                    style={{
                        flex: "none",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "16px 20px",
                        borderBottom: `1px solid ${colors.borderLight}`,
                        background: "white",
                    }}
                >
                    <div style={{ fontWeight: 800, fontSize: 15 }}>My Orders</div>
                    <button
                        onClick={onClose}
                        style={{
                            border: "none",
                            background: "none",
                            fontSize: 20,
                            lineHeight: 1,
                            cursor: "pointer",
                            color: colors.mutedLight,
                        }}
                    >
                        &times;
                    </button>
                </div>
                <div style={{ flex: 1, overflow: "auto", padding: 16 }}>
                    <OrderHistoryList orders={orders} loading={loading} error={error} />
                </div>
            </div>
        </div>
    );
}
