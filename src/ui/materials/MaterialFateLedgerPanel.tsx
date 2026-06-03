import type { CSSProperties } from "react";
import type { FateLedgerEntry } from "../materialsAtlasModel";

export function MaterialFateLedgerPanel({
  entries,
}: {
  entries: FateLedgerEntry[];
}) {
  return (
    <>
      <p style={{ ...bodyTextStyle, marginBottom: "12px", fontWeight: 750 }}>
        Conceptual material-fate ledger. Placeholder until experimental or
        literature-derived parameters are supplied.
      </p>
      <div style={detailGridStyle}>
        {entries.map((entry) => (
          <DetailCell key={entry.category} label={entry.category} value={entry.note} />
        ))}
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

const smallLabelStyle: CSSProperties = {
  color: "#64748b",
  fontSize: "11px",
  fontWeight: 850,
  letterSpacing: "0.03em",
  lineHeight: 1.25,
  textTransform: "uppercase",
};
