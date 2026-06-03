import type { ReactNode } from "react";
import {
  auroraStatusTokens,
  type AuroraStatusTone,
} from "./VisualTokens";

export function StatusBadge({
  children,
  tone,
}: {
  children: ReactNode;
  tone: AuroraStatusTone;
}) {
  return (
    <span className="aurora-status-badge" style={auroraStatusTokens[tone]}>
      {children}
    </span>
  );
}

export function getStatusTone(label: string): AuroraStatusTone {
  const normalized = label.toLowerCase();

  if (normalized.includes("pass")) {
    return "pass";
  }

  if (normalized.includes("warn")) {
    return "warn";
  }

  if (normalized.includes("fail")) {
    return "fail";
  }

  if (normalized.includes("blocker")) {
    return "blocker";
  }

  if (normalized.includes("boundary")) {
    return "boundary";
  }

  if (normalized.includes("user-supplied") || normalized.includes("unverified")) {
    return "userSupplied";
  }

  if (normalized.includes("conceptual")) {
    return "conceptual";
  }

  if (normalized.includes("review")) {
    return "requiresReview";
  }

  if (normalized.includes("not supplied")) {
    return "notSupplied";
  }

  if (normalized.includes("not evaluated")) {
    return "notEvaluated";
  }

  return "neutral";
}
