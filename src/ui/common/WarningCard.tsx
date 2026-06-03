import type { CSSProperties, ReactNode } from "react";
import { auroraTokens } from "./VisualTokens";

export function WarningCard({
  children,
  title,
}: {
  children: ReactNode;
  title: string;
}) {
  return (
    <section style={warningStyle}>
      <h3 style={subheadingStyle}>{title}</h3>
      {children}
    </section>
  );
}

const subheadingStyle: CSSProperties = {
  margin: "0 0 10px",
  color: auroraTokens.text,
  fontSize: "15px",
  lineHeight: 1.3,
};

const warningStyle: CSSProperties = {
  border: `1px solid ${auroraTokens.warning}`,
  borderRadius: auroraTokens.radius,
  background: "#fffbeb",
  padding: "12px",
};
