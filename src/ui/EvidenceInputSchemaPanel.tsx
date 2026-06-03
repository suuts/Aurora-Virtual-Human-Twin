import { useState, type CSSProperties } from "react";
import {
  evidenceFilterOptions,
  evidenceSchemaFields,
  formatEvidenceStatus,
  getAssayEvidenceCards,
  type EvidenceFilter,
} from "./evidenceInputModel";

export function EvidenceInputSchemaPanel() {
  const [selectedFilter, setSelectedFilter] = useState<EvidenceFilter>("All");
  const cards = getAssayEvidenceCards(selectedFilter);

  return (
    <section aria-labelledby="evidence-schema-title" style={panelStyle}>
      <div style={headerStyle}>
        <div>
          <h2 id="evidence-schema-title" style={sectionTitleStyle}>
            Evidence Input Schema
          </h2>
          <p style={bodyTextStyle}>
            This schema defines what evidence would be needed before any
            material-fate or validation claim could be made. No evidence is
            supplied by default.
          </p>
        </div>
        <span style={statusBadgeStyle}>No evidence supplied</span>
      </div>

      <section style={warningStyle}>
        <h3 style={subheadingStyle}>Planning schemas are not evidence</h3>
        <p style={bodyTextStyle}>
          A validation checkpoint should not be marked Pass unless evidence is
          supplied, traceable, and interpretable against controls.
        </p>
      </section>

      <section style={{ marginTop: "16px" }}>
        <h3 style={subheadingStyle}>Evidence Entry Fields</h3>
        <div style={schemaGridStyle}>
          {evidenceSchemaFields.map((field) => (
            <div key={field.field} style={schemaCellStyle}>
              <div style={smallLabelStyle}>{field.label}</div>
              <p style={cardTextStyle}>not supplied allowed</p>
            </div>
          ))}
        </div>
      </section>

      <section style={{ marginTop: "16px" }}>
        <div style={sectionHeaderStyle}>
          <div>
            <h3 style={subheadingStyle}>Assay Evidence Cards</h3>
            <p style={bodyTextStyle}>
              Read-only placeholders for future literature or experimental data.
              These cards do not alter Vimana validation checkpoint statuses.
            </p>
          </div>
          <span style={statusBadgeStyle}>No evidence supplied</span>
        </div>

        <div
          role="group"
          aria-label="Evidence card filters"
          style={filterWrapStyle}
        >
          {evidenceFilterOptions.map((filter) => {
            const selected = filter === selectedFilter;

            return (
              <button
                key={filter}
                aria-pressed={selected}
                onClick={() => setSelectedFilter(filter)}
                style={{
                  ...filterButtonStyle,
                  background: selected ? "#eff6ff" : "#ffffff",
                  borderColor: selected ? "#2563eb" : "#cbd5e1",
                  color: selected ? "#1d4ed8" : "#334155",
                }}
                type="button"
              >
                {filter}
              </button>
            );
          })}
        </div>

        <div style={cardGridStyle}>
          {cards.map((card) => (
            <article key={card.assayName} style={assayCardStyle}>
              <div style={assayCardHeaderStyle}>
                <h4 style={cardTitleStyle}>{card.assayName}</h4>
                <span style={statusBadgeStyle}>
                  {formatEvidenceStatus(card.evidenceStatus)}
                </span>
              </div>
              <DetailLine label="What it would test" value={card.tests} />
              <DetailLine label="Linked gate" value={card.linkedGate} />
              <DetailLine
                label="Linked material class"
                value={card.linkedMaterialClass}
              />
              <DetailLine label="Why it matters" value={card.whyItMatters} />
            </article>
          ))}
        </div>
      </section>
    </section>
  );
}

function DetailLine({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ marginBottom: "9px" }}>
      <div style={smallLabelStyle}>{label}</div>
      <p style={cardTextStyle}>{value}</p>
    </div>
  );
}

const assayCardHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "10px",
  flexWrap: "wrap",
  marginBottom: "9px",
};

const assayCardStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#ffffff",
  padding: "12px",
};

const bodyTextStyle: CSSProperties = {
  margin: 0,
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.55,
};

const cardGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
  gap: "12px",
};

const cardTextStyle: CSSProperties = {
  margin: 0,
  color: "#475569",
  fontSize: "13px",
  lineHeight: 1.45,
};

const cardTitleStyle: CSSProperties = {
  margin: 0,
  color: "#1f2937",
  fontSize: "15px",
  lineHeight: 1.3,
};

const filterButtonStyle: CSSProperties = {
  border: "1px solid",
  borderRadius: "6px",
  cursor: "pointer",
  fontSize: "13px",
  fontWeight: 800,
  padding: "8px 10px",
};

const filterWrapStyle: CSSProperties = {
  display: "flex",
  gap: "8px",
  flexWrap: "wrap",
  margin: "12px 0",
};

const headerStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "14px",
  flexWrap: "wrap",
  marginBottom: "16px",
};

const panelStyle: CSSProperties = {
  background: "#ffffff",
  border: "1px solid #d8dee6",
  borderRadius: "8px",
  boxShadow: "0 8px 24px rgba(15, 23, 42, 0.06)",
  padding: "18px 20px",
};

const schemaCellStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
  padding: "10px",
};

const schemaGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
  gap: "10px",
};

const sectionHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "12px",
  flexWrap: "wrap",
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
  marginBottom: "4px",
  textTransform: "uppercase",
};

const statusBadgeStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  border: "1px solid #cbd5e1",
  borderRadius: "999px",
  background: "#f8fafc",
  color: "#475569",
  fontSize: "12px",
  fontWeight: 850,
  lineHeight: 1.2,
  padding: "5px 9px",
};

const subheadingStyle: CSSProperties = {
  margin: "0 0 10px",
  color: "#1f2937",
  fontSize: "15px",
  lineHeight: 1.3,
};

const warningStyle: CSSProperties = {
  border: "1px solid #fcd34d",
  borderRadius: "8px",
  background: "#fffbeb",
  padding: "12px",
};
