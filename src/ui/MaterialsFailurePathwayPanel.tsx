import type { CSSProperties } from "react";
import {
  getDecisionExplanation,
  getMaterialsFailurePathway,
  type FailureCriterionStatus,
} from "./materialsFailurePathwayModel";
import type { DecisionStatus, MaterialFamily } from "./materialsAtlasModel";

const CRITERION_STYLES: Record<FailureCriterionStatus, CSSProperties> = {
  "Candidate strength": {
    background: "#ecfdf5",
    borderColor: "#a7f3d0",
    color: "#047857",
  },
  "Requires assay": {
    background: "#eff6ff",
    borderColor: "#bfdbfe",
    color: "#1d4ed8",
  },
  "Boundary concern": {
    background: "#fef3c7",
    borderColor: "#fcd34d",
    color: "#92400e",
  },
  "Comparator needed": {
    background: "#f5f3ff",
    borderColor: "#ddd6fe",
    color: "#6d28d9",
  },
  "Not evaluated": {
    background: "#f1f5f9",
    borderColor: "#cbd5e1",
    color: "#475569",
  },
};

const DECISION_STYLES: Record<DecisionStatus, CSSProperties> = {
  Advance: {
    background: "#dcfce7",
    borderColor: "#86efac",
    color: "#166534",
  },
  Redesign: {
    background: "#fef3c7",
    borderColor: "#fcd34d",
    color: "#92400e",
  },
  Defer: {
    background: "#e0f2fe",
    borderColor: "#7dd3fc",
    color: "#075985",
  },
  "Return to Atlas": {
    background: "#f1f5f9",
    borderColor: "#cbd5e1",
    color: "#475569",
  },
};

export function MaterialsFailurePathwayPanel({
  material,
}: {
  material: MaterialFamily;
}) {
  const pathway = getMaterialsFailurePathway(material.id);
  const decisionExplanation = getDecisionExplanation(material.status);

  return (
    <section aria-labelledby="failure-pathway-title" style={panelStyle}>
      <div style={headerStyle}>
        <div>
          <h2 id="failure-pathway-title" style={sectionTitleStyle}>
            Materials Failure Pathway Explorer
          </h2>
          <p style={bodyTextStyle}>
            Educational and theoretical only. Retention, kidney burden,
            liver/spleen/macrophage-rich retention, and unaccounted residue are
            risks to test, not guaranteed outcomes.
          </p>
        </div>
        <DecisionBadge status={material.status} />
      </div>

      <section style={{ marginBottom: "16px" }}>
        <h3 style={subheadingStyle}>Criteria Table</h3>
        <div style={tableWrapStyle}>
          <table style={tableStyle}>
            <thead>
              <tr>
                <th style={thStyle}>Criterion</th>
                <th style={thStyle}>Qualitative status</th>
                <th style={thStyle}>Why it matters</th>
              </tr>
            </thead>
            <tbody>
              {pathway.criteria.map((criterion) => (
                <tr key={criterion.criterion}>
                  <td style={tdStrongStyle}>{criterion.criterion}</td>
                  <td style={tdStyle}>
                    <StatusChip status={criterion.status} />
                  </td>
                  <td style={tdStyle}>{criterion.rationale}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div style={threeColumnStyle}>
        <InfoList title="Why it may fail" items={pathway.whyItMayFail} />
        <InfoList
          title="What would make it succeed?"
          items={pathway.successEvidence}
        />
        <InfoList
          title="Suggested next assays"
          items={pathway.suggestedNextAssays}
        />
      </div>

      <section style={decisionCardStyle}>
        <div>
          <h3 style={{ ...subheadingStyle, marginBottom: "5px" }}>
            Decision Explanation
          </h3>
          <DecisionBadge status={decisionExplanation.status} />
        </div>
        <p style={bodyTextStyle}>{decisionExplanation.detail}</p>
      </section>
    </section>
  );
}

function InfoList({ items, title }: { items: string[]; title: string }) {
  return (
    <section style={infoCardStyle}>
      <h3 style={subheadingStyle}>{title}</h3>
      <ul style={listStyle}>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

function DecisionBadge({ status }: { status: DecisionStatus }) {
  return (
    <span
      style={{
        ...DECISION_STYLES[status],
        display: "inline-flex",
        alignItems: "center",
        border: "1px solid",
        borderRadius: "999px",
        fontSize: "12px",
        fontWeight: 800,
        lineHeight: 1.2,
        padding: "4px 9px",
      }}
    >
      {status}
    </span>
  );
}

function StatusChip({ status }: { status: FailureCriterionStatus }) {
  return (
    <span
      style={{
        ...CRITERION_STYLES[status],
        display: "inline-flex",
        alignItems: "center",
        border: "1px solid",
        borderRadius: "999px",
        fontSize: "12px",
        fontWeight: 800,
        lineHeight: 1.2,
        padding: "4px 9px",
      }}
    >
      {status}
    </span>
  );
}

const bodyTextStyle: CSSProperties = {
  margin: 0,
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.55,
};

const decisionCardStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "12px",
  flexWrap: "wrap",
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
  marginTop: "16px",
  padding: "12px",
};

const headerStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "14px",
  flexWrap: "wrap",
  marginBottom: "16px",
};

const infoCardStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
  padding: "12px",
};

const listStyle: CSSProperties = {
  margin: 0,
  paddingLeft: "20px",
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.55,
};

const panelStyle: CSSProperties = {
  background: "#ffffff",
  border: "1px solid #d8dee6",
  borderRadius: "8px",
  boxShadow: "0 8px 24px rgba(15, 23, 42, 0.06)",
  padding: "18px 20px",
};

const sectionTitleStyle: CSSProperties = {
  margin: "0 0 8px",
  color: "#1f2937",
  fontSize: "18px",
  lineHeight: 1.3,
};

const subheadingStyle: CSSProperties = {
  margin: "0 0 10px",
  color: "#1f2937",
  fontSize: "15px",
  lineHeight: 1.3,
};

const tableStyle: CSSProperties = {
  borderCollapse: "collapse",
  minWidth: "760px",
  width: "100%",
};

const tableWrapStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  overflowX: "auto",
};

const tdStyle: CSSProperties = {
  borderTop: "1px solid #e5eaf0",
  color: "#475569",
  fontSize: "13px",
  lineHeight: 1.45,
  padding: "10px",
  verticalAlign: "top",
};

const tdStrongStyle: CSSProperties = {
  ...tdStyle,
  color: "#1f2937",
  fontWeight: 800,
};

const thStyle: CSSProperties = {
  background: "#f8fafc",
  color: "#475569",
  fontSize: "12px",
  fontWeight: 850,
  lineHeight: 1.3,
  padding: "10px",
  textAlign: "left",
  textTransform: "uppercase",
};

const threeColumnStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
  gap: "12px",
};
