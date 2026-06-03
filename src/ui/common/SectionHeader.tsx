import type { CSSProperties, ReactNode } from "react";
import { auroraTokens } from "./VisualTokens";

export function SectionHeader({
  badge,
  description,
  title,
}: {
  badge?: ReactNode;
  description?: string;
  title: string;
}) {
  return (
    <div style={headerStyle}>
      <div>
        <h2 style={sectionTitleStyle}>{title}</h2>
        {description ? <p style={bodyTextStyle}>{description}</p> : null}
      </div>
      {badge}
    </div>
  );
}

const bodyTextStyle: CSSProperties = {
  margin: 0,
  color: auroraTokens.mutedText,
  fontSize: "14px",
  lineHeight: 1.55,
};

const headerStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "14px",
  flexWrap: "wrap",
  marginBottom: "14px",
};

const sectionTitleStyle: CSSProperties = {
  margin: "0 0 8px",
  color: auroraTokens.text,
  fontSize: "18px",
  lineHeight: 1.3,
};
