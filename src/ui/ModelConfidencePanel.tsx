import type { CSSProperties } from "react";

const CONFIDENCE_FIELDS: Array<{ label: string; value: string }> = [
  {
    label: "Context of use",
    value: "Educational / software validation only",
  },
  {
    label: "Population",
    value: "Simplified 70 kg adult reference",
  },
  {
    label: "Route support",
    value: "Oral and IV educational examples only",
  },
  {
    label: "Model type",
    value: "Simplified five-compartment PBPK-style model",
  },
  {
    label: "Solver",
    value: "Deterministic fixed-step RK4",
  },
  {
    label: "Validation status",
    value: "Not clinically validated",
  },
  {
    label: "Regulatory status",
    value: "Not a regulatory decision tool",
  },
];

const APPLICABILITY_WARNINGS = [
  "Not for clinical dosing",
  "Not for patient-specific prediction",
  "Not for children, pregnancy, renal/hepatic impairment, or disease-state physiology",
  "Not for emergency or medical decision-making",
];

export function ModelConfidencePanel() {
  return (
    <section aria-labelledby="model-confidence-title" style={panelStyle}>
      <h2 id="model-confidence-title" style={headingStyle}>
        Model Confidence / Applicability
      </h2>
      <div style={{ display: "grid", gap: "8px", marginBottom: "14px" }}>
        {CONFIDENCE_FIELDS.map((field) => (
          <div
            key={field.label}
            style={{
              display: "grid",
              gridTemplateColumns: "minmax(120px, 0.8fr) minmax(160px, 1.2fr)",
              gap: "10px",
              alignItems: "baseline",
            }}
          >
            <strong style={labelStyle}>{field.label}</strong>
            <span style={valueStyle}>{field.value}</span>
          </div>
        ))}
      </div>

      <h3 style={subheadingStyle}>Applicability Warnings</h3>
      <ul style={listStyle}>
        {APPLICABILITY_WARNINGS.map((warning) => (
          <li key={warning}>{warning}</li>
        ))}
      </ul>
    </section>
  );
}

const panelStyle: CSSProperties = {
  background: "#ffffff",
  border: "1px solid #d8dee6",
  borderRadius: "8px",
  boxShadow: "0 8px 24px rgba(15, 23, 42, 0.06)",
  padding: "18px 20px",
};

const headingStyle: CSSProperties = {
  margin: "0 0 12px",
  fontSize: "18px",
  lineHeight: 1.3,
};

const subheadingStyle: CSSProperties = {
  margin: "0 0 8px",
  color: "#1f2937",
  fontSize: "15px",
  lineHeight: 1.3,
};

const labelStyle: CSSProperties = {
  color: "#334155",
  fontSize: "13px",
  lineHeight: 1.35,
};

const valueStyle: CSSProperties = {
  color: "#475569",
  fontSize: "13px",
  lineHeight: 1.35,
};

const listStyle: CSSProperties = {
  margin: 0,
  paddingLeft: "18px",
  color: "#475569",
  fontSize: "13px",
  lineHeight: 1.5,
};
