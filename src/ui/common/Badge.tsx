import type { CSSProperties, ReactNode } from "react";
import { auroraStatusTokens } from "./VisualTokens";

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "blue" | "green" | "neutral" | "red" | "yellow";
}) {
  return <span style={{ ...badgeStyle, ...toneStyles[tone] }}>{children}</span>;
}

const badgeStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  border: "1px solid",
  borderRadius: "999px",
  fontSize: "12px",
  fontWeight: 850,
  lineHeight: 1.2,
  padding: "5px 9px",
};

const toneStyles: Record<NonNullable<Parameters<typeof Badge>[0]["tone"]>, CSSProperties> = {
  blue: {
    ...auroraStatusTokens.requiresReview,
  },
  green: {
    ...auroraStatusTokens.pass,
  },
  neutral: {
    ...auroraStatusTokens.neutral,
  },
  red: {
    ...auroraStatusTokens.fail,
  },
  yellow: {
    ...auroraStatusTokens.warn,
  },
};
