"use client";

import { colors } from "@/lib/colors";
import { HOTEL_NAME, HOTEL_TAGLINE } from "@/lib/data";
import type { CartItem, ServeSection } from "@/lib/types";

interface Props {
  /** "kot" = kitchen order ticket (no pricing, kitchen-facing); "bill" = customer bill (priced). */
  mode: "kot" | "bill";
  tableLabel: string;
  waiterName: string;
  /** Bill mode only: the order's id, so the printed bill can be matched back to its record. */
  orderId?: number | null;
  serveSection: ServeSection;
  customerName: string;
  items: CartItem[];
  /** KOT only: true when this table already had at least one KOT sent, so this preview is just the new lines. */
  isAdditional?: boolean;
  onClose: () => void;
  onConfirm: () => void;
  confirmDisabled?: boolean;
  emptyMessage?: string;
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", gap: 6 }}>
      <span style={{ color: colors.mutedLighter }}>{label}</span>
      <span style={{ fontWeight: 700, textAlign: "right" }}>{value}</span>
    </div>
  );
}

export default function PreviewBillModal({
  mode,
  tableLabel,
  waiterName,
  orderId,
  serveSection,
  customerName,
  items,
  isAdditional,
  onClose,
  onConfirm,
  confirmDisabled,
  emptyMessage,
}: Props) {
  const showPricing = mode === "bill";
  const subtotal = items.reduce((sum, it) => sum + it.price * it.qty, 0);
  const tax = subtotal * 0.05;
  const total = subtotal + tax;
  const now = new Date();

  const docBadge = mode === "kot" ? (isAdditional ? "KOT · Additional Items" : "KOT") : "Bill / Invoice";
  const itemCols = showPricing ? "22px 1fr 34px 50px 56px" : "22px 1fr 40px";

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.45)",
        zIndex: 110,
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
          maxWidth: 400,
          maxHeight: "88vh",
          background: "white",
          borderRadius: 16,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
        }}
      >
        <div style={{ flex: 1, overflow: "auto", padding: "22px 22px 4px" }}>
          <div style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: 2 }}>
            <div style={{ fontWeight: 900, fontSize: 18, letterSpacing: 0.2 }}>{HOTEL_NAME}</div>
            <div style={{ fontSize: 11, color: colors.muted }}>{HOTEL_TAGLINE}</div>
            <span
              style={{
                marginTop: 8,
                alignSelf: "center",
                padding: "4px 12px",
                borderRadius: 20,
                background: mode === "kot" ? "oklch(0.93 0.05 300)" : colors.panelBg,
                color: mode === "kot" ? "oklch(0.45 0.15 300)" : colors.dark,
                fontSize: 10.5,
                fontWeight: 800,
                letterSpacing: 0.4,
                textTransform: "uppercase",
              }}
            >
              {docBadge}
            </span>
          </div>

          <div style={{ borderTop: `1px dashed ${colors.border}`, margin: "14px 0" }} />

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px 10px", fontSize: 12 }}>
            {mode === "bill" && orderId != null && <MetaRow label="Order #" value={String(orderId)} />}
            <MetaRow label="Table" value={tableLabel} />
            <MetaRow label="Waiter" value={waiterName || "—"} />
            <MetaRow label="Type" value={serveSection} />
            <MetaRow label="Date" value={now.toLocaleDateString()} />
            <MetaRow label="Time" value={now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} />
            {customerName && <MetaRow label="Customer" value={customerName} />}
          </div>

          <div style={{ borderTop: `1px dashed ${colors.border}`, margin: "14px 0" }} />

          {items.length === 0 ? (
            <div style={{ padding: "24px 0", textAlign: "center", color: colors.mutedLighter, fontSize: 13 }}>
              {emptyMessage || "No items to show"}
            </div>
          ) : (
            <div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: itemCols,
                  gap: 6,
                  fontSize: 10.5,
                  fontWeight: 800,
                  color: colors.mutedLighter,
                  textTransform: "uppercase",
                  paddingBottom: 6,
                  borderBottom: `1px solid ${colors.borderLighter}`,
                }}
              >
                <span>#</span>
                <span>Item</span>
                <span style={{ textAlign: "right" }}>Qty</span>
                {showPricing && (
                  <>
                    <span style={{ textAlign: "right" }}>Rate</span>
                    <span style={{ textAlign: "right" }}>Amt</span>
                  </>
                )}
              </div>
              {items.map((it, i) => (
                <div
                  key={it.cartId}
                  style={{
                    display: "grid",
                    gridTemplateColumns: itemCols,
                    gap: 6,
                    fontSize: 12.5,
                    padding: "9px 0",
                    borderBottom: `1px solid ${colors.borderLighter}`,
                    alignItems: "start",
                  }}
                >
                  <span style={{ color: colors.mutedLighter }}>{i + 1}</span>
                  <span>
                    <div style={{ fontWeight: 700 }}>{it.name}</div>
                    {it.note && (
                      <div style={{ fontSize: 10.5, color: colors.accent, fontStyle: "italic", marginTop: 2 }}>{it.note}</div>
                    )}
                  </span>
                  <span style={{ textAlign: "right", fontWeight: 700 }}>{it.qty}</span>
                  {showPricing && (
                    <>
                      <span style={{ textAlign: "right", color: colors.muted }}>{it.price.toFixed(2)}</span>
                      <span style={{ textAlign: "right", fontWeight: 700 }}>{(it.price * it.qty).toFixed(2)}</span>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}

          {showPricing && items.length > 0 && (
            <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 4 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, color: colors.muted }}>
                <span>Sub Total</span>
                <span>{subtotal.toFixed(2)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, color: colors.muted }}>
                <span>Tax (5%)</span>
                <span>{tax.toFixed(2)}</span>
              </div>
              <div style={{ borderTop: `1px dashed ${colors.border}`, margin: "6px 0" }} />
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 16, fontWeight: 800 }}>
                <span>Total</span>
                <span style={{ color: colors.accent }}>&#8377;{total.toFixed(2)}</span>
              </div>
            </div>
          )}
        </div>

        <div style={{ flex: "none", display: "flex", gap: 10, padding: "14px 22px 20px", borderTop: `1px solid ${colors.borderLighter}` }}>
          <button
            onClick={onClose}
            style={{
              flex: 1,
              padding: 12,
              borderRadius: 9,
              border: `1px solid ${colors.border}`,
              background: "white",
              fontWeight: 700,
              fontSize: 13,
              cursor: "pointer",
            }}
          >
            Update Items
          </button>
          <button
            onClick={onConfirm}
            disabled={confirmDisabled}
            style={{
              flex: 1,
              padding: 12,
              borderRadius: 9,
              border: "none",
              background: confirmDisabled ? colors.panelBg : colors.accent,
              color: confirmDisabled ? colors.mutedLighter : "white",
              fontWeight: 700,
              fontSize: 13,
              cursor: confirmDisabled ? "default" : "pointer",
            }}
          >
            {mode === "kot" ? "Send KOT" : "Print Bill"}
          </button>
        </div>
      </div>
    </div>
  );
}
