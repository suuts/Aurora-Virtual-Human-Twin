import type { CSSProperties } from "react";
import { Badge } from "../common/Badge";
import {
  materialsAtlasFamilies,
  type DecisionStatus,
  type MaterialFamilyId,
} from "../materialsAtlasModel";

export function MaterialsAtlasCards({
  onSelectMaterial,
  selectedMaterialId,
}: {
  onSelectMaterial: (materialId: MaterialFamilyId) => void;
  selectedMaterialId: MaterialFamilyId;
}) {
  return (
    <>
      <p style={{ ...bodyTextStyle, marginBottom: "14px" }}>
        The comparator library contains baseline and alternative material
        families used to compare failure modes, clearance questions, and
        validation requirements against the BPMO-PEtG-ELH candidate.
      </p>
      <p style={{ ...bodyTextStyle, marginBottom: "14px" }}>
        Comparator cards are supporting reference material only. They do not
        define the primary candidate, do not imply success, and do not supply
        quantitative nanocarrier biodistribution values.
      </p>

      <div style={cardGridStyle}>
        {materialsAtlasFamilies.map((family) => {
          const selected = family.id === selectedMaterialId;

          return (
            <button
              key={family.id}
              aria-pressed={selected}
              onClick={() => onSelectMaterial(family.id)}
              style={{
                ...materialCardStyle,
                borderColor: selected ? "#2563eb" : "#d8dee6",
                boxShadow: selected
                  ? "inset 4px 0 0 #2563eb, 0 8px 18px rgba(37, 99, 235, 0.12)"
                  : "0 6px 16px rgba(15, 23, 42, 0.05)",
              }}
              type="button"
            >
              <span style={cardTitleStyle}>{family.name}</span>
              <span style={supportingRoleStyle}>comparator / failure baseline</span>
              <span style={smallLabelStyle}>Role</span>
              <span style={cardTextStyle}>{family.primaryRole}</span>
              <span style={smallLabelStyle}>Strength</span>
              <span style={cardTextStyle}>{family.mainStrength}</span>
              <DecisionBadge status={family.status} />
            </button>
          );
        })}
      </div>
    </>
  );
}

export function DecisionBadge({ status }: { status: DecisionStatus }) {
  const tone: Record<DecisionStatus, Parameters<typeof Badge>[0]["tone"]> = {
    Advance: "green",
    Redesign: "yellow",
    Defer: "blue",
    "Return to Atlas": "neutral",
  };

  return <Badge tone={tone[status]}>{status}</Badge>;
}

const bodyTextStyle: CSSProperties = {
  margin: 0,
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.55,
};

const cardGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
  gap: "12px",
};

const cardTextStyle: CSSProperties = {
  margin: 0,
  color: "#475569",
  fontSize: "13px",
  lineHeight: 1.45,
};

const cardTitleStyle: CSSProperties = {
  color: "#1f2937",
  fontSize: "15px",
  fontWeight: 850,
  lineHeight: 1.3,
};

const materialCardStyle: CSSProperties = {
  display: "grid",
  gap: "7px",
  border: "1px solid",
  borderRadius: "8px",
  background: "#ffffff",
  cursor: "pointer",
  padding: "13px",
  textAlign: "left",
};

const supportingRoleStyle: CSSProperties = {
  color: "#64748b",
  fontSize: "12px",
  fontWeight: 850,
  lineHeight: 1.25,
};

const smallLabelStyle: CSSProperties = {
  color: "#64748b",
  fontSize: "11px",
  fontWeight: 850,
  letterSpacing: "0.03em",
  lineHeight: 1.25,
  textTransform: "uppercase",
};
