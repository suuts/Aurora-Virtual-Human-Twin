import { type CSSProperties } from "react";
import {
  beforePublicReleaseChecklistItems,
  countReleaseStatuses,
  evaluateReleaseReadiness,
  getReleaseBlockingItems,
  privateCollaboratorOnboardingNote,
  releaseChecklistItems,
  releaseChecklistStatusValues,
  updateReleaseReadinessStatus,
  type ReleaseChecklistCategory,
  type ReleaseChecklistStatus,
  type ReleaseReadinessStatusMap,
} from "./releaseReadinessModel";

const categoryOrder: ReleaseChecklistCategory[] = [
  "Scientific boundary checks",
  "Evidence integrity checks",
  "Open-source readiness checks",
  "Software-quality checks",
];

export function ReleaseReadinessPanel({
  onStatusesChange,
  statuses,
}: {
  onStatusesChange: (statuses: ReleaseReadinessStatusMap) => void;
  statuses: ReleaseReadinessStatusMap;
}) {
  const evaluation = evaluateReleaseReadiness(statuses);
  const blockingItems = getReleaseBlockingItems(statuses);
  const counts = countReleaseStatuses(statuses);

  function updateStatus(itemId: string, status: ReleaseChecklistStatus) {
    onStatusesChange(updateReleaseReadinessStatus(statuses, itemId, status));
  }

  return (
    <section aria-labelledby="release-readiness-title" style={panelStyle}>
      <div style={headerStyle}>
        <div>
          <h2 id="release-readiness-title" style={sectionTitleStyle}>
            Public Release Readiness / Safety Audit
          </h2>
          <p style={bodyTextStyle}>
            This checklist helps decide whether the project is safe to share
            publicly. It does not validate the model, materials, evidence, or
            Vimana candidate.
          </p>
        </div>
        <span style={statusBadgeStyle}>{evaluation.state}</span>
      </div>

      <section style={warningStyle}>
        <h3 style={subheadingStyle}>Public release warning</h3>
        <p style={bodyTextStyle}>
          Do not make the repository public until release blockers are resolved
          and safety language is reviewed.
        </p>
      </section>

      <section style={privateNoteStyle}>
        <h3 style={subheadingStyle}>Private collaborator onboarding</h3>
        <p style={bodyTextStyle}>
          {privateCollaboratorOnboardingNote}
        </p>
      </section>

      <section style={summaryStyle}>
        <SummaryLine label="Calculated release state" value={evaluation.state} />
        <SummaryLine label="Not checked" value={String(counts["Not checked"])} />
        <SummaryLine label="Pass" value={String(counts.Pass)} />
        <SummaryLine label="Needs work" value={String(counts["Needs work"])} />
        <SummaryLine label="Blocker" value={String(counts.Blocker)} />
      </section>

      <section style={{ marginTop: "16px" }}>
        <h3 style={subheadingStyle}>Why release may be blocked</h3>
        {blockingItems.length === 0 ? (
          <p style={emptyStateStyle}>
            No Needs work or Blocker items are currently marked.
          </p>
        ) : (
          <ul style={listStyle}>
            {blockingItems.map((item) => (
              <li key={item.id}>
                {item.label}: {statuses[item.id]}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section style={{ marginTop: "16px" }}>
        <h3 style={subheadingStyle}>Recommended next actions</h3>
        <ul style={listStyle}>
          {evaluation.recommendedNextActions.map((action) => (
            <li key={action}>{action}</li>
          ))}
        </ul>
      </section>

      <section style={beforePublicStyle}>
        <h3 style={subheadingStyle}>Before making public</h3>
        <p style={{ ...bodyTextStyle, marginBottom: "10px" }}>
          Repository-file checks are manual repository checks in the browser;
          they remain user-set planning statuses.
        </p>
        <ul style={listStyle}>
          {beforePublicReleaseChecklistItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section style={{ marginTop: "16px" }}>
        {categoryOrder.map((category) => (
          <div key={category} style={categoryStyle}>
            <h3 style={subheadingStyle}>{category}</h3>
            <div style={checkGridStyle}>
              {releaseChecklistItems
                .filter((item) => item.category === category)
                .map((item) => (
                  <label key={item.id} style={checkItemStyle}>
                    <span style={checkLabelStyle}>{item.label}</span>
                    <select
                      aria-label={`${item.label} status`}
                      onChange={(event) =>
                        updateStatus(
                          item.id,
                          event.target.value as ReleaseChecklistStatus,
                        )
                      }
                      style={selectStyle}
                      value={statuses[item.id] ?? "Not checked"}
                    >
                      {releaseChecklistStatusValues.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
            </div>
          </div>
        ))}
      </section>
    </section>
  );
}

function SummaryLine({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div style={smallLabelStyle}>{label}</div>
      <p style={bodyTextStyle}>{value}</p>
    </div>
  );
}

const bodyTextStyle: CSSProperties = {
  margin: 0,
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.55,
};

const beforePublicStyle: CSSProperties = {
  border: "1px solid #dbe4ef",
  borderRadius: "8px",
  background: "#f8fafc",
  marginTop: "16px",
  padding: "12px",
};

const categoryStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#ffffff",
  marginTop: "12px",
  padding: "12px",
};

const checkGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
  gap: "10px",
};

const checkItemStyle: CSSProperties = {
  display: "grid",
  gap: "7px",
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
  padding: "10px",
};

const checkLabelStyle: CSSProperties = {
  color: "#1f2937",
  fontSize: "13px",
  fontWeight: 800,
  lineHeight: 1.35,
};

const emptyStateStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.55,
  margin: 0,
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

const privateNoteStyle: CSSProperties = {
  border: "1px solid #bfdbfe",
  borderRadius: "8px",
  background: "#eff6ff",
  marginTop: "12px",
  padding: "12px",
};

const sectionTitleStyle: CSSProperties = {
  margin: "0 0 8px",
  color: "#1f2937",
  fontSize: "18px",
  lineHeight: 1.3,
};

const selectStyle: CSSProperties = {
  border: "1px solid #cbd5e1",
  borderRadius: "8px",
  color: "#1f2937",
  fontSize: "13px",
  padding: "8px 9px",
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

const summaryStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
  gap: "12px",
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
  marginTop: "16px",
  padding: "12px",
};

const warningStyle: CSSProperties = {
  border: "1px solid #fcd34d",
  borderRadius: "8px",
  background: "#fffbeb",
  padding: "12px",
};
