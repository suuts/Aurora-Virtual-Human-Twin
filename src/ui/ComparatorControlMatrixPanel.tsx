import { useState, type ChangeEvent, type CSSProperties } from "react";
import {
  getComparatorControlMatrix,
  getComparatorControlName,
  getDefaultComparatorStatusMap,
  type ComparatorControlId,
  type ComparatorPlanningStatus,
  type ComparatorStatusMap,
} from "./comparatorControlMatrixModel";

const STATUS_STYLES: Record<ComparatorPlanningStatus, CSSProperties> = {
  "Not evaluated": {
    background: "#f1f5f9",
    borderColor: "#cbd5e1",
    color: "#475569",
  },
  Required: {
    background: "#eff6ff",
    borderColor: "#bfdbfe",
    color: "#1d4ed8",
  },
  "In progress placeholder": {
    background: "#f5f3ff",
    borderColor: "#ddd6fe",
    color: "#6d28d9",
  },
  "Evidence needed": {
    background: "#fef3c7",
    borderColor: "#fcd34d",
    color: "#92400e",
  },
  "Boundary concern": {
    background: "#fee2e2",
    borderColor: "#fca5a5",
    color: "#991b1b",
  },
};

export function ComparatorControlMatrixPanel({
  onPlanningStatusesChange,
  planningStatuses,
}: {
  onPlanningStatusesChange?: (statuses: ComparatorStatusMap) => void;
  planningStatuses?: ComparatorStatusMap;
}) {
  const matrix = getComparatorControlMatrix();
  const [internalPlanningStatuses, setInternalPlanningStatuses] = useState(() =>
    getDefaultComparatorStatusMap(matrix.controls),
  );
  const activePlanningStatuses = planningStatuses ?? internalPlanningStatuses;

  function updatePlanningStatuses(statuses: ComparatorStatusMap) {
    setInternalPlanningStatuses(statuses);
    onPlanningStatusesChange?.(statuses);
  }

  function setPlanningStatus(
    id: ComparatorControlId,
    event: ChangeEvent<HTMLSelectElement>,
  ) {
    const status = event.target.value as ComparatorPlanningStatus;

    updatePlanningStatuses({
      ...activePlanningStatuses,
      [id]: status,
    });
  }

  return (
    <section aria-labelledby="comparator-matrix-title" style={panelStyle}>
      <div style={headerStyle}>
        <div>
          <h2 id="comparator-matrix-title" style={sectionTitleStyle}>
            {matrix.title}
          </h2>
          <p style={bodyTextStyle}>
            Educational and theoretical planning matrix. Controls isolate claims;
            they do not prove therapy, product readiness, or regulatory readiness.
          </p>
        </div>
        <span style={planningBadgeStyle}>Planning statuses only</span>
      </div>

      <section style={warningStyle}>
        <h3 style={subheadingStyle}>Complexity Must Earn Its Place</h3>
        <p style={bodyTextStyle}>{matrix.complexityWarning}</p>
      </section>

      <section style={{ marginTop: "16px" }}>
        <h3 style={subheadingStyle}>Comparator / Control Rows</h3>
        <div style={tableWrapStyle}>
          <table style={tableStyle}>
            <thead>
              <tr>
                <th style={thStyle}>Comparator / control</th>
                <th style={thStyle}>What it isolates</th>
                <th style={thStyle}>Claim challenged</th>
                <th style={thStyle}>Validation use</th>
                <th style={thStyle}>Failure meaning</th>
                <th style={thStyle}>Suggested readouts / assays</th>
                <th style={thStyle}>Current evidence</th>
                <th style={thStyle}>Planning status</th>
              </tr>
            </thead>
            <tbody>
              {matrix.controls.map((control) => {
                const status = activePlanningStatuses[control.id];

                return (
                  <tr key={control.id}>
                    <td style={tdStrongStyle}>{control.name}</td>
                    <td style={tdStyle}>{control.isolates}</td>
                    <td style={tdStyle}>{control.claimChallenged}</td>
                    <td style={tdStyle}>{control.validationUse}</td>
                    <td style={tdStyle}>{control.failureMeaning}</td>
                    <td style={tdStyle}>
                      <div style={chipWrapStyle}>
                        {control.readouts.map((readout) => (
                          <span key={readout} style={chipStyle}>
                            {readout}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td style={tdStyle}>
                      <StatusChip status={control.currentEvidenceStatus} />
                    </td>
                    <td style={tdStyle}>
                      <select
                        aria-label={`Planning status for ${control.name}`}
                        onChange={(event) => setPlanningStatus(control.id, event)}
                        style={{
                          ...selectStyle,
                          ...STATUS_STYLES[status],
                        }}
                        value={status}
                      >
                        {matrix.planningStatuses.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section style={{ marginTop: "16px" }}>
        <h3 style={subheadingStyle}>Claim-to-Control Map</h3>
        <div style={claimGridStyle}>
          {matrix.claimControlMap.map((entry) => (
            <article key={entry.claim} style={cardStyle}>
              <h4 style={cardTitleStyle}>{entry.claim}</h4>
              <ul style={listStyle}>
                {entry.requiredControlIds.map((id) => (
                  <li key={id}>{getComparatorControlName(id)}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <div style={twoColumnStyle}>
        <section style={cardStyle}>
          <h3 style={subheadingStyle}>Comparator Failure Logic</h3>
          <ul style={listStyle}>
            {matrix.comparatorFailureLogic.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section style={cardStyle}>
          <h3 style={subheadingStyle}>Minimum Comparator Set</h3>
          <ul style={listStyle}>
            {matrix.minimumComparatorSet.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      </div>
    </section>
  );
}

function StatusChip({ status }: { status: ComparatorPlanningStatus }) {
  return (
    <span
      style={{
        ...STATUS_STYLES[status],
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

const cardStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
  padding: "12px",
};

const cardTitleStyle: CSSProperties = {
  margin: "0 0 8px",
  color: "#1f2937",
  fontSize: "14px",
  lineHeight: 1.3,
};

const chipStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  border: "1px solid #cbd5e1",
  borderRadius: "999px",
  background: "#ffffff",
  color: "#334155",
  fontSize: "12px",
  fontWeight: 700,
  lineHeight: 1.25,
  padding: "4px 8px",
};

const chipWrapStyle: CSSProperties = {
  display: "flex",
  gap: "7px",
  flexWrap: "wrap",
};

const claimGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
  gap: "12px",
};

const headerStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "14px",
  flexWrap: "wrap",
  marginBottom: "16px",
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

const planningBadgeStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  border: "1px solid #cbd5e1",
  borderRadius: "999px",
  background: "#f8fafc",
  color: "#475569",
  fontSize: "13px",
  fontWeight: 850,
  lineHeight: 1.2,
  padding: "6px 10px",
};

const sectionTitleStyle: CSSProperties = {
  margin: "0 0 8px",
  color: "#1f2937",
  fontSize: "18px",
  lineHeight: 1.3,
};

const selectStyle: CSSProperties = {
  border: "1px solid",
  borderRadius: "6px",
  fontSize: "12px",
  fontWeight: 800,
  minWidth: "150px",
  padding: "7px 8px",
};

const subheadingStyle: CSSProperties = {
  margin: "0 0 10px",
  color: "#1f2937",
  fontSize: "15px",
  lineHeight: 1.3,
};

const tableStyle: CSSProperties = {
  borderCollapse: "collapse",
  minWidth: "1120px",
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

const twoColumnStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
  gap: "12px",
  marginTop: "16px",
};

const warningStyle: CSSProperties = {
  border: "1px solid #fcd34d",
  borderRadius: "8px",
  background: "#fffbeb",
  padding: "12px",
};
