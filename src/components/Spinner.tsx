import { colors } from "@/lib/colors";

interface Props {
    size?: number;
    color?: string;
    trackColor?: string;
}

/** Small rotating ring loader; drop into any button or panel that's waiting on an async call. */
export default function Spinner({ size = 16, color = "white", trackColor }: Props) {
    return (
        <span
            style={{
                display: "inline-block",
                width: size,
                height: size,
                border: `2px solid ${trackColor ?? "rgba(255,255,255,0.35)"}`,
                borderTopColor: color,
                borderRadius: "50%",
                animation: "spin 0.7s linear infinite",
                flex: "none",
            }}
        />
    );
}

/** Full-panel loading state — fills its flex container and centers a spinner + label. */
export function LoadingPanel({ label = "Loading…" }: { label?: string }) {
    return (
        <div
            style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 12,
                minHeight: "100vh",
            }}
        >
            <Spinner size={28} color={colors.accent} trackColor={colors.border} />
            <div style={{ fontSize: 13, fontWeight: 600, color: colors.muted }}>
                {label}
            </div>
        </div>
    );
}
