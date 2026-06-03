export const auroraTokens = {
  appBackground: "#eef2f5",
  background:
    "linear-gradient(180deg, #f8fafc 0%, #eef2f5 44%, #e9eef5 100%)",
  cardBackground: "#ffffff",
  cardBorder: "#d8dee6",
  clinicalBlue: "#2563eb",
  focus: "rgba(37, 99, 235, 0.5)",
  mutedText: "#64748b",
  notEvaluated: "#64748b",
  radius: "8px",
  selectedBlue: "#eff6ff",
  shadow: "0 8px 24px rgba(15, 23, 42, 0.06)",
  spacing: {
    xs: "6px",
    sm: "10px",
    md: "16px",
    lg: "24px",
    xl: "34px",
  },
  subtleGold: "#d6b25e",
  surface: "#ffffff",
  surfaceElevated: "#f8fafc",
  textPrimary: "#1f2937",
  warning: "#f59e0b",

  // Backward-compatible aliases used by existing shared UI components.
  border: "#d8dee6",
  borderStrong: "#bfdbfe",
  text: "#1f2937",
} as const;

export type AuroraStatusTone =
  | "boundary"
  | "blocker"
  | "conceptual"
  | "fail"
  | "neutral"
  | "notEvaluated"
  | "notSupplied"
  | "pass"
  | "requiresReview"
  | "userSupplied"
  | "warn";

export const auroraStatusTokens: Record<
  AuroraStatusTone,
  { background: string; border: string; color: string }
> = {
  boundary: {
    background: "#fffbeb",
    border: "#fcd34d",
    color: "#92400e",
  },
  blocker: {
    background: "#fee2e2",
    border: "#fca5a5",
    color: "#991b1b",
  },
  conceptual: {
    background: "#f8fafc",
    border: "#cbd5e1",
    color: "#475569",
  },
  fail: {
    background: "#fee2e2",
    border: "#fca5a5",
    color: "#991b1b",
  },
  neutral: {
    background: "#f1f5f9",
    border: "#cbd5e1",
    color: "#475569",
  },
  notEvaluated: {
    background: "#f1f5f9",
    border: "#cbd5e1",
    color: "#475569",
  },
  notSupplied: {
    background: "#f8fafc",
    border: "#cbd5e1",
    color: "#64748b",
  },
  pass: {
    background: "#dcfce7",
    border: "#86efac",
    color: "#166534",
  },
  requiresReview: {
    background: "#eff6ff",
    border: "#bfdbfe",
    color: "#1d4ed8",
  },
  userSupplied: {
    background: "#eef2ff",
    border: "#c7d2fe",
    color: "#3730a3",
  },
  warn: {
    background: "#fef3c7",
    border: "#fcd34d",
    color: "#92400e",
  },
};
