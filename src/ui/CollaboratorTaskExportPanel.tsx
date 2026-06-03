import { useMemo, useState, type CSSProperties } from "react";
import type { ClaimEntry } from "./claimsLedgerModel";
import type { ComparatorStatusMap } from "./comparatorControlMatrixModel";
import {
  collaboratorTaskAcceptanceCriteria,
  collaboratorTaskFilterOptions,
  COLLABORATOR_TASK_DISCLAIMER,
  exportCollaboratorTaskIssueMarkdown,
  exportCollaboratorTasksMarkdown,
  filterCollaboratorTaskDrafts,
  generateCollaboratorTaskDrafts,
  getCollaboratorTaskSummary,
  PRIVATE_COLLABORATOR_NOTE,
  updateCollaboratorTaskReviewerNote,
  type CollaboratorTaskDraft,
  type CollaboratorTaskFilter,
} from "./collaboratorTaskExportModel";
import type { ImportedEvidenceEntry } from "./evidenceJsonModel";
import type { EvidenceQualityReview } from "./evidenceQualityRubricModel";
import type { ReferenceEntry } from "./referenceRegistryModel";
import type { ReleaseReadinessStatusMap } from "./releaseReadinessModel";
import type { VimanaGateStatusMap } from "./vimanaHarnessModel";
import type { VimanaScenarioInputs } from "./vimanaScenarioModel";
import type { WorkplanItemStatus } from "./validationWorkplanModel";

export function CollaboratorTaskExportPanel({
  claimEntries,
  comparatorStatuses,
  evidenceEntries,
  evidenceQualityReviews,
  filter,
  gateStatuses,
  onFilterChange,
  onTaskReviewerNotesChange,
  referenceEntries,
  releaseReadinessStatuses,
  scenarioInputs,
  taskReviewerNotes,
  traceabilityReviewerNotes,
  workplanReviewerNotes,
  workplanStatuses,
}: {
  claimEntries: ClaimEntry[];
  comparatorStatuses: ComparatorStatusMap;
  evidenceEntries: ImportedEvidenceEntry[];
  evidenceQualityReviews: EvidenceQualityReview[];
  filter: CollaboratorTaskFilter;
  gateStatuses: VimanaGateStatusMap;
  onFilterChange: (filter: CollaboratorTaskFilter) => void;
  onTaskReviewerNotesChange: (notes: Record<string, string>) => void;
  referenceEntries: ReferenceEntry[];
  releaseReadinessStatuses: ReleaseReadinessStatusMap;
  scenarioInputs: VimanaScenarioInputs;
  taskReviewerNotes: Record<string, string>;
  traceabilityReviewerNotes: Record<string, string>;
  workplanReviewerNotes: Record<string, string>;
  workplanStatuses: Record<string, WorkplanItemStatus>;
}) {
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [markdownOutput, setMarkdownOutput] = useState("");
  const drafts = useMemo(
    () =>
      generateCollaboratorTaskDrafts({
        claimEntries,
        comparatorStatuses,
        evidenceEntries,
        evidenceQualityReviews,
        gateStatuses,
        referenceEntries,
        releaseReadinessStatuses,
        scenarioInputs,
        taskReviewerNotes,
        traceabilityReviewerNotes,
        workplanReviewerNotes,
        workplanStatuses,
      }),
    [
      claimEntries,
      comparatorStatuses,
      evidenceEntries,
      evidenceQualityReviews,
      gateStatuses,
      referenceEntries,
      releaseReadinessStatuses,
      scenarioInputs,
      taskReviewerNotes,
      traceabilityReviewerNotes,
      workplanReviewerNotes,
      workplanStatuses,
    ],
  );
  const filteredDrafts = filterCollaboratorTaskDrafts(drafts, filter);
  const summary = getCollaboratorTaskSummary(drafts);
  const selectedTask =
    filteredDrafts.find((draft) => draft.id === selectedTaskId) ??
    filteredDrafts[0] ??
    null;

  function updateReviewerNote(taskId: string, note: string) {
    onTaskReviewerNotesChange(
      updateCollaboratorTaskReviewerNote(taskReviewerNotes, taskId, note),
    );
  }

  function copySelectedTaskMarkdown() {
    if (selectedTask === null) {
      setMarkdownOutput("No collaborator task draft is selected.");
      return;
    }

    const markdown = exportCollaboratorTaskIssueMarkdown(selectedTask);
    setMarkdownOutput(markdown);
    void copyToClipboard(markdown);
  }

  function copyAllFilteredMarkdown() {
    const markdown = exportCollaboratorTasksMarkdown(filteredDrafts);
    setMarkdownOutput(markdown);
    void copyToClipboard(markdown);
  }

  return (
    <section aria-labelledby="collaborator-task-export-title" style={panelStyle}>
      <div style={headerStyle}>
        <div>
          <h2 id="collaborator-task-export-title" style={sectionTitleStyle}>
            Collaborator Task Export
          </h2>
          <p style={bodyTextStyle}>
            Generate collaborator-ready planning tasks and GitHub issue drafts
            from the current validation workplan, gaps, claims audit,
            comparators, references, evidence review, and release-readiness
            checks.
          </p>
        </div>
        <span style={statusBadgeStyle}>planning drafts only</span>
      </div>

      <section style={warningStyle}>
        <h3 style={subheadingStyle}>Task export boundary</h3>
        <p style={bodyTextStyle}>{COLLABORATOR_TASK_DISCLAIMER}</p>
        <p style={{ ...bodyTextStyle, marginTop: "8px" }}>
          {PRIVATE_COLLABORATOR_NOTE}
        </p>
      </section>

      <section style={summaryStyle} aria-label="Collaborator task summary">
        <SummaryCell label="Total drafts" value={summary.totalDrafts} />
        <SummaryCell label="Critical" value={summary.criticalTasks} />
        <SummaryCell label="High-priority" value={summary.highPriorityTasks} />
        <SummaryCell label="Needing evidence" value={summary.needingEvidence} />
        <SummaryCell label="Needing references" value={summary.needingReferences} />
        <SummaryCell
          label="Needing human review"
          value={summary.needingHumanReview}
        />
        <SummaryCell
          label="Public-release blockers"
          value={summary.publicReleaseBlockers}
        />
      </section>

      <div aria-label="Collaborator task filters" role="group" style={filterWrapStyle}>
        {collaboratorTaskFilterOptions.map((option) => {
          const selected = filter === option;

          return (
            <button
              key={option}
              aria-pressed={selected}
              onClick={() => onFilterChange(option)}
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
        <button
          onClick={copySelectedTaskMarkdown}
          style={buttonStyle}
          type="button"
        >
          Copy selected task as GitHub issue Markdown
        </button>
        <button onClick={copyAllFilteredMarkdown} style={buttonStyle} type="button">
          Copy all filtered tasks as Markdown
        </button>
      </div>

      <section style={criteriaStyle}>
        <h3 style={subheadingStyle}>Shared safe acceptance criteria</h3>
        <ul style={listStyle}>
          {collaboratorTaskAcceptanceCriteria.map((criterion) => (
            <li key={criterion}>{criterion}</li>
          ))}
        </ul>
      </section>

      {filteredDrafts.length === 0 ? (
        <p style={emptyStateStyle}>
          No collaborator task drafts match the selected filter.
        </p>
      ) : (
        <div style={taskGridStyle}>
          {filteredDrafts.map((draft) => (
            <TaskDraftCard
              key={draft.id}
              draft={draft}
              onReviewerNoteChange={updateReviewerNote}
              onSelect={setSelectedTaskId}
              selected={selectedTask?.id === draft.id}
            />
          ))}
        </div>
      )}

      <section style={{ marginTop: "16px" }}>
        <label htmlFor="collaborator-task-markdown" style={inputLabelStyle}>
          Generated GitHub issue Markdown
        </label>
        <textarea
          id="collaborator-task-markdown"
          placeholder="Generated collaborator task Markdown appears here. Task drafts are not evidence, protocols, or clinical guidance."
          readOnly
          style={textAreaStyle}
          value={markdownOutput}
        />
      </section>
    </section>
  );
}

function TaskDraftCard({
  draft,
  onReviewerNoteChange,
  onSelect,
  selected,
}: {
  draft: CollaboratorTaskDraft;
  onReviewerNoteChange: (taskId: string, note: string) => void;
  onSelect: (taskId: string) => void;
  selected: boolean;
}) {
  return (
    <article
      style={{
        ...taskCardStyle,
        borderColor: selected ? "#2563eb" : "#d8dee6",
        boxShadow: selected
          ? "inset 4px 0 0 #2563eb, 0 8px 18px rgba(37, 99, 235, 0.12)"
          : "0 6px 14px rgba(15, 23, 42, 0.05)",
      }}
    >
      <div style={taskHeaderStyle}>
        <button
          aria-pressed={selected}
          onClick={() => onSelect(draft.id)}
          style={taskSelectButtonStyle}
          type="button"
        >
          {draft.taskTitle}
        </button>
        <span style={priorityBadgeStyle}>{draft.priority}</span>
      </div>
      <DetailLine label="Category" value={draft.category} />
      <DetailLine label="Linked gate / section" value={draft.linkedGateOrSection} />
      <DetailLine label="Linked material layer" value={draft.linkedMaterialLayer} />
      <DetailLine label="Reason" value={draft.reasonTaskExists} />
      <DetailLine label="Expected safe output" value={draft.expectedSafeOutput} />
      <DetailLine label="Blocked status" value={draft.blockedStatus} />
      <DetailLine label="Safety note" value={draft.safetyNote} />
      <div>
        <div style={smallLabelStyle}>Suggested labels</div>
        <p style={bodyTextStyle}>{draft.suggestedLabels.join(", ")}</p>
      </div>
      <label htmlFor={`collaborator-task-note-${draft.id}`} style={inputLabelStyle}>
        Task note
      </label>
      <textarea
        id={`collaborator-task-note-${draft.id}`}
        onChange={(event) => onReviewerNoteChange(draft.id, event.target.value)}
        placeholder="Planning note only. Do not enter fake evidence, private data, or protocol steps."
        style={noteTextAreaStyle}
        value={draft.reviewerNote}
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

async function copyToClipboard(text: string): Promise<void> {
  if (typeof navigator === "undefined" || navigator.clipboard === undefined) {
    return;
  }

  await navigator.clipboard.writeText(text);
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

const criteriaStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
  marginTop: "14px",
  padding: "12px",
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

const listStyle: CSSProperties = {
  margin: 0,
  paddingLeft: "20px",
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.55,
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

const taskCardStyle: CSSProperties = {
  border: "1px solid",
  borderRadius: "8px",
  background: "#ffffff",
  padding: "12px",
};

const taskGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
  gap: "12px",
  marginTop: "16px",
};

const taskHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "10px",
  flexWrap: "wrap",
  marginBottom: "10px",
};

const taskSelectButtonStyle: CSSProperties = {
  border: "0",
  background: "transparent",
  color: "#1f2937",
  cursor: "pointer",
  flex: "1 1 220px",
  fontSize: "15px",
  fontWeight: 850,
  lineHeight: 1.3,
  padding: 0,
  textAlign: "left",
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
