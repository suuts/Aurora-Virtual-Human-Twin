import type { CSSProperties, ReactNode } from "react";
import { auroraTokens } from "./VisualTokens";

export function CollapsiblePanel<SectionId extends string>({
  children,
  description,
  expanded,
  id,
  onToggle,
  title,
}: {
  children: ReactNode;
  description: string;
  expanded: boolean;
  id: SectionId;
  onToggle: (id: SectionId) => void;
  title: string;
}) {
  const contentId = `${id}-content`;

  return (
    <section aria-labelledby={`${id}-title`} id={id} style={panelStyle}>
      <div style={collapsibleHeaderStyle}>
        <div>
          <h2 id={`${id}-title`} style={sectionTitleStyle}>
            {title}
          </h2>
          <p style={bodyTextStyle}>{description}</p>
        </div>
        <button
          aria-controls={contentId}
          aria-expanded={expanded}
          aria-label={`${expanded ? "Collapse" : "Expand"} ${title}`}
          onClick={() => onToggle(id)}
          style={collapseButtonStyle}
          type="button"
        >
          {expanded ? "Hide" : "Show"}
        </button>
      </div>
      <div id={contentId} style={{ display: expanded ? "block" : "none" }}>
        {children}
      </div>
    </section>
  );
}

const bodyTextStyle: CSSProperties = {
  margin: 0,
  color: auroraTokens.mutedText,
  fontSize: "14px",
  lineHeight: 1.55,
};

const collapseButtonStyle: CSSProperties = {
  border: `1px solid ${auroraTokens.border}`,
  borderRadius: "6px",
  background: auroraTokens.cardBackground,
  color: auroraTokens.text,
  cursor: "pointer",
  fontSize: "13px",
  fontWeight: 850,
  padding: "8px 10px",
};

const collapsibleHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "12px",
  flexWrap: "wrap",
  marginBottom: "14px",
};

const panelStyle: CSSProperties = {
  background: auroraTokens.cardBackground,
  border: `1px solid ${auroraTokens.border}`,
  borderRadius: auroraTokens.radius,
  boxShadow: auroraTokens.shadow,
  padding: "18px 20px",
};

const sectionTitleStyle: CSSProperties = {
  margin: "0 0 8px",
  color: auroraTokens.text,
  fontSize: "18px",
  lineHeight: 1.3,
};
