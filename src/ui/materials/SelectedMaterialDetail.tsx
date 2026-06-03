import type { CSSProperties } from "react";
import type { MaterialFamily } from "../materialsAtlasModel";
import { DecisionBadge } from "./MaterialsAtlasCards";

export function SelectedMaterialDetail({
  material,
}: {
  material: MaterialFamily;
}) {
  return (
    <>
      <div style={headerStyle}>
        <div>
          <h3 style={sectionTitleStyle}>{material.name}</h3>
          <p style={{ ...bodyTextStyle, marginBottom: "6px" }}>
            Comparator-library entry used to challenge Vimana assumptions and
            identify failure baselines.
          </p>
          <p style={bodyTextStyle}>{material.caution}</p>
        </div>
        <DecisionBadge status={material.status} />
      </div>
      <div style={detailGridStyle}>
        <DetailCell label="Primary role" value={material.primaryRole} />
        <DetailCell label="Main strength" value={material.mainStrength} />
        <DetailCell label="Main limitation" value={material.mainLimitation} />
        <DetailCell label="Comparator status" value={material.gen6Status} />
      </div>
    </>
  );
}

function DetailCell({ label, value }: { label: string; value: string }) {
  return (
    <div style={detailCellStyle}>
      <div style={smallLabelStyle}>{label}</div>
      <p style={cardTextStyle}>{value}</p>
    </div>
  );
}

const bodyTextStyle: CSSProperties = {
  margin: 0,
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.55,
};

const cardTextStyle: CSSProperties = {
  margin: 0,
  color: "#475569",
  fontSize: "13px",
  lineHeight: 1.45,
};

const detailCellStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
  padding: "12px",
};

const detailGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
  gap: "10px",
};

const headerStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "12px",
  flexWrap: "wrap",
  marginBottom: "12px",
};

const sectionTitleStyle: CSSProperties = {
  margin: "0 0 8px",
  color: "#1f2937",
  fontSize: "18px",
  lineHeight: 1.3,
};

const smallLabelStyle: CSSProperties = {
  color: "#64748b",
  fontSize: "11px",
  fontWeight: 850,
  letterSpacing: "0.03em",
  lineHeight: 1.25,
  textTransform: "uppercase",
};
