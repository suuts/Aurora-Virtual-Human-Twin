import { useMemo, useState, type CSSProperties } from "react";
import type { ClaimEntry } from "./claimsLedgerModel";
import type { ComparatorStatusMap } from "./comparatorControlMatrixModel";
import type { ImportedEvidenceEntry } from "./evidenceJsonModel";
import type { EvidenceQualityReview } from "./evidenceQualityRubricModel";
import type { NanocarrierParameterPack } from "./nanocarriers/nanocarrierParameterPackModel";
import type { ReferenceEntry } from "./referenceRegistryModel";
import type { ReleaseReadinessStatusMap } from "./releaseReadinessModel";
import type { VimanaGateStatusMap } from "./vimanaHarnessModel";
import type { VimanaScenarioInputs } from "./vimanaScenarioModel";
import {
  exportWorkplanMarkdown,
  filterWorkplanItems,
  generateValidationWorkplan,
  getWorkplanSummary,
  groupWorkplanItems,
  updateWorkplanItemStatus,
  updateWorkplanReviewerNote,
  workplanFilterOptions,
  workplanStatusValues,
  type WorkplanFilter,
  type WorkplanItem,
  type WorkplanItemStatus,
} from "./validationWorkplanModel";

export function ValidationWorkplanPanel({
  claimEntries,
  comparatorStatuses,
  evidenceEntries,
  evidenceQualityReviews,
  gateStatuses,
  onReviewerNotesChange,
  onStatusesChange,
  parameterPackEntries,
  referenceEntries,
  releaseReadinessStatuses,
  reviewerNotes,
  scenarioInputs,
  traceabilityReviewerNotes,
  workplanStatuses,
}: {
  claimEntries: ClaimEntry[];
  comparatorStatuses: ComparatorStatusMap;
  evidenceEntries: ImportedEvidenceEntry[];
  evidenceQualityReviews: EvidenceQualityReview[];
  gateStatuses: VimanaGateStatusMap;
  onReviewerNotesChange: (notes: Record<string, string>) => void;
  onStatusesChange: (statuses: Record<string, WorkplanItemStatus>) => void;
  parameterPackEntries?: NanocarrierParameterPack[];
  referenceEntries: ReferenceEntry[];
  releaseReadinessStatuses: ReleaseReadinessStatusMap;
  reviewerNotes: Record<string, string>;
  scenarioInputs: VimanaScenarioInputs;
  traceabilityReviewerNotes: Record<string, string>;
  workplanStatuses: Record<string, WorkplanItemStatus>;
}) {
  const [filter, setFilter] = useState<WorkplanFilter>("All");
  const [markdownOutput, setMarkdownOutput] = useState("");
  const workplanItems = useMemo(
    () =>
      generateValidationWorkplan({
        claimEntries,
        comparatorStatuses,
        evidenceEntries,
        evidenceQualityReviews,
        gateStatuses,
        parameterPackEntries,
        referenceEntries,
        releaseReadinessStatuses,
        reviewerNotes: traceabilityReviewerNotes,
        scenarioInputs,
        workplanReviewerNotes: reviewerNotes,
        workplanStatuses,
      }),
    [
      claimEntries,
      comparatorStatuses,
      evidenceEntries,
      evidenceQualityReviews,
      gateStatuses,
      parameterPackEntries,
      referenceEntries,
      releaseReadinessStatuses,
      reviewerNotes,
      scenarioInputs,
      traceabilityReviewerNotes,
      workplanStatuses,
    ],
  );
  const filteredItems = filterWorkplanItems(workplanItems, filter);
  const summary = getWorkplanSummary(workplanItems);
  const groupedItems = groupWorkplanItems(filteredItems);

  function updateStatus(itemId: string, status: WorkplanItemStatus) {
    onStatusesChange(updateWorkplanItemStatus(workplanStatuses, itemId, status));
  }

  function updateReviewerNote(itemId: string, note: string) {
    onReviewerNotesChange(updateWorkplanReviewerNote(reviewerNotes, itemId, note));
  }

  function exportMarkdown() {
    setMarkdownOutput(exportWorkplanMarkdown(workplanItems));
  }

  return (
    <section aria-labelledby="validation-workplan-title" style={panelStyle}>
      <div style={headerStyle}>
        <div>
          <h2 id="validation-workplan-title" style={sectionTitleStyle}>
            Vimana Validation Workplan
          </h2>
          <p style={bodyTextStyle}>
            Generate a planning worklist from current gaps, unresolved claims,
            evidence state, comparator status, checkpoint status, traceability, and
            release-readiness checks.
          </p>
        </div>
        <span style={statusBadgeStyle}>planning aid only</span>
      </div>

      <section style={warningStyle}>
        <h3 style={subheadingStyle}>Workplan boundary</h3>
        <p style={bodyTextStyle}>
          This is a planning tool only. It is not an experimental protocol, not
          evidence, not regulatory qualification, and not proof of material
          performance.
        </p>
      </section>

      <section style={summaryStyle}>
        <SummaryCell label="Total workplan items" value={summary.totalWorkplanItems} />
        <SummaryCell label="Critical items" value={summary.criticalItems} />
        <SummaryCell label="High-priority items" value={summary.highPriorityItems} />
        <SummaryCell label="Needs evidence" value={summary.itemsNeedingEvidence} />
        <SummaryCell
          label="Needs human review"
          value={summary.itemsNeedingHumanReview}
        />
        <SummaryCell label="Blocked items" value={summary.blockedItems} />
        <SummaryCell label="Done items" value={summary.doneItems} />
      </section>

      <div aria-label="Workplan filters" role="group" style={filterWrapStyle}>
        {workplanFilterOptions.map((option) => {
          const selected = filter === option;

          return (
            <button
              key={option}
              aria-pressed={selected}
              onClick={() => setFilter(option)}
              style={{
                ...filterButtonStyle,
                background: selected ? "#eff6ff" : "#ffffff",
                borderColor: selected ? "#2563eb" : "#cbd5e1",
                color: selected ? "#1d4ed8" : "#334155",
              }}
              type="button"
            >
              {option}
            </button>
          );
        })}
      </div>

      <div style={buttonWrapStyle}>
        <button onClick={exportMarkdown} style={buttonStyle} type="button">
          Export Workplan Markdown
        </button>
      </div>

      {groupedItems.length === 0 ? (
        <p style={emptyStateStyle}>No workplan items match the selected filter.</p>
      ) : (
        groupedItems.map(([group, items]) => (
          <section key={group} style={groupStyle}>
            <h3 style={subheadingStyle}>{group}</h3>
            <div style={itemGridStyle}>
              {items.map((item) => (
                <WorkplanItemCard
                  key={item.id}
                  item={item}
                  onReviewerNoteChange={updateReviewerNote}
                  onStatusChange={updateStatus}
                />
              ))}
            </div>
          </section>
        ))
      )}

      {markdownOutput.length > 0 ? (
        <section style={{ marginTop: "16px" }}>
          <label htmlFor="workplan-markdown-output" style={inputLabelStyle}>
            Workplan Markdown export
          </label>
          <textarea
            id="workplan-markdown-output"
            readOnly
            style={textAreaStyle}
            value={markdownOutput}
          />
        </section>
      ) : null}
    </section>
  );
}

function WorkplanItemCard({
  item,
  onReviewerNoteChange,
  onStatusChange,
}: {
  item: WorkplanItem;
  onReviewerNoteChange: (itemId: string, note: string) => void;
  onStatusChange: (itemId: string, status: WorkplanItemStatus) => void;
}) {
  return (
    <article style={itemCardStyle}>
      <div style={itemHeaderStyle}>
        <h4 style={itemTitleStyle}>{item.itemTitle}</h4>
        <span style={priorityBadgeStyle}>{item.priority}</span>
      </div>
      <DetailLine label="Linked gate or section" value={item.linkedGateOrSection} />
      <DetailLine label="Reason needed" value={item.reasonNeeded} />
      <DetailLine
        label="Suggested evidence type"
        value={item.suggestedEvidenceType}
      />
      <DetailLine label="Linked material layer" value={item.linkedMaterialLayer} />
      <DetailLine
        label="Linked comparator/control"
        value={item.linkedComparatorControl}
      />
      <DetailLine label="Safety note" value={item.safetyNote} />
      <label htmlFor={`workplan-status-${item.id}`} style={inputLabelStyle}>
        Current status
      </label>
      <select
        id={`workplan-status-${item.id}`}
        onChange={(event) =>
          onStatusChange(item.id, event.target.value as WorkplanItemStatus)
        }
        style={selectStyle}
        value={item.currentStatus}
      >
        {workplanStatusValues.map((status) => (
          <option key={status} value={status}>
            {status}
          </option>
        ))}
      </select>
      <label htmlFor={`workplan-note-${item.id}`} style={inputLabelStyle}>
        Reviewer note
      </label>
      <textarea
        id={`workplan-note-${item.id}`}
        onChange={(event) => onReviewerNoteChange(item.id, event.target.value)}
        placeholder="Planning note only. Do not enter private data, fake evidence, or protocol steps."
        style={noteTextAreaStyle}
        value={item.reviewerNote}
      />
    </article>
  );
}

function DetailLine({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ marginBottom: "9px" }}>
      <div style={smallLabelStyle}>{label}</div>
      <p style={bodyTextStyle}>{value}</p>
    </div>
  );
}

function SummaryCell({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div style={smallLabelStyle}>{label}</div>
      <p style={summaryValueStyle}>{value}</p>
    </div>
  );
}

const bodyTextStyle: CSSProperties = {
  margin: 0,
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.55,
};

const buttonStyle: CSSProperties = {
  border: "1px solid #cbd5e1",
  borderRadius: "6px",
  background: "#ffffff",
  color: "#334155",
  cursor: "pointer",
  fontSize: "13px",
  fontWeight: 850,
  padding: "8px 10px",
};

const buttonWrapStyle: CSSProperties = {
  display: "flex",
  gap: "8px",
  flexWrap: "wrap",
  marginTop: "14px",
};

const emptyStateStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.55,
  margin: "14px 0 0",
  padding: "10px",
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
  marginTop: "14px",
};

const groupStyle: CSSProperties = {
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
  marginBottom: "14px",
};

const inputLabelStyle: CSSProperties = {
  display: "block",
  color: "#1f2937",
  fontSize: "13px",
  fontWeight: 850,
  lineHeight: 1.3,
  margin: "8px 0 6px",
};

const itemCardStyle: CSSProperties = {
  border: "1px solid #d8dee6",
  borderRadius: "8px",
  background: "#ffffff",
  boxShadow: "0 6px 14px rgba(15, 23, 42, 0.05)",
  padding: "12px",
};

const itemGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
  gap: "12px",
};

const itemHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "10px",
  flexWrap: "wrap",
  marginBottom: "10px",
};

const itemTitleStyle: CSSProperties = {
  margin: 0,
  color: "#1f2937",
  fontSize: "15px",
  lineHeight: 1.3,
};

const noteTextAreaStyle: CSSProperties = {
  border: "1px solid #cbd5e1",
  borderRadius: "8px",
  color: "#1f2937",
  fontSize: "13px",
  lineHeight: 1.45,
  minHeight: "72px",
  padding: "9px",
  resize: "vertical",
  width: "100%",
};

const panelStyle: CSSProperties = {
  display: "grid",
  gap: "14px",
};

const priorityBadgeStyle: CSSProperties = {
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
  width: "100%",
};

const smallLabelStyle: CSSProperties = {
  color: "#64748b",
  fontSize: "11px",
  fontWeight: 850,
  letterSpacing: 0,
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
  gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
  gap: "12px",
  border: "1px solid #dbe4ef",
  borderRadius: "8px",
  background: "#f8fafc",
  padding: "12px",
};

const summaryValueStyle: CSSProperties = {
  margin: 0,
  color: "#1f2937",
  fontSize: "18px",
  fontWeight: 850,
  lineHeight: 1.2,
};

const textAreaStyle: CSSProperties = {
  border: "1px solid #cbd5e1",
  borderRadius: "8px",
  color: "#1f2937",
  fontFamily: "ui-monospace, SFMono-Regular, Consolas, monospace",
  fontSize: "13px",
  lineHeight: 1.45,
  minHeight: "220px",
  padding: "10px",
  resize: "vertical",
  width: "100%",
};

const warningStyle: CSSProperties = {
  border: "1px solid #fcd34d",
  borderRadius: "8px",
  background: "#fffbeb",
  padding: "12px",
};
