import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CollaboratorTaskExportPanel } from "./CollaboratorTaskExportPanel";
import {
  collaboratorTaskAcceptanceCriteria,
  collaboratorTaskSafeLabels,
  COLLABORATOR_TASK_DISCLAIMER,
  exportCollaboratorTaskIssueMarkdown,
  generateCollaboratorTaskDrafts,
  getCollaboratorTaskSummary,
  PRIVATE_COLLABORATOR_NOTE,
} from "./collaboratorTaskExportModel";
import { getDefaultPlanningSessionState, createReviewBundle } from "./sessionBundleModel";
import { generateMarkdownReviewReport } from "./reviewReportModel";
import {
  getDefaultVimanaGateStatuses,
  type VimanaGateStatusMap,
} from "./vimanaHarnessModel";

function getPanelHtml() {
  const session = getDefaultPlanningSessionState("materials-atlas");

  return renderToStaticMarkup(
    <CollaboratorTaskExportPanel
      claimEntries={session.claimEntries}
      comparatorStatuses={session.comparatorStatuses}
      evidenceEntries={session.evidenceEntries}
      evidenceQualityReviews={session.evidenceQualityReviews}
      filter={session.collaboratorTaskFilter}
      gateStatuses={session.gateStatuses}
      onFilterChange={() => undefined}
      onTaskReviewerNotesChange={() => undefined}
      referenceEntries={session.referenceEntries}
      releaseReadinessStatuses={session.releaseReadinessStatuses}
      scenarioInputs={session.scenarioInputs}
      taskReviewerNotes={session.collaboratorTaskNotes}
      traceabilityReviewerNotes={session.traceabilityReviewerNotes}
      workplanReviewerNotes={session.workplanReviewerNotes}
      workplanStatuses={session.workplanStatuses}
    />,
  );
}

describe("collaborator task export", () => {
  it("renders the collaborator task panel", () => {
    const html = getPanelHtml();

    expect(html).toContain("Collaborator Task Export");
    expect(html).toContain("Copy selected task as GitHub issue Markdown");
    expect(html).toContain("Copy all filtered tasks as Markdown");
    expect(html).toContain(PRIVATE_COLLABORATOR_NOTE);
  });

  it("workplan items generate collaborator task drafts", () => {
    const drafts = generateCollaboratorTaskDrafts(getDefaultPlanningSessionState());
    const summary = getCollaboratorTaskSummary(drafts);

    expect(drafts.length).toBeGreaterThan(0);
    expect(summary.totalDrafts).toBe(drafts.length);
    expect(drafts.some((draft) => draft.taskTitle.includes("Draft collaborator task"))).toBe(true);
  });

  it("critical and high workplan items create matching task priorities", () => {
    const gateStatuses: VimanaGateStatusMap = {
      ...getDefaultVimanaGateStatuses(),
      "Gate 1: Physicochemical assembly identity": "Fail",
      "Gate 2: Gate stability and trigger fidelity": "Not evaluated",
    };
    const drafts = generateCollaboratorTaskDrafts({ gateStatuses });

    expect(drafts.some((draft) => draft.priority === "Critical")).toBe(true);
    expect(drafts.some((draft) => draft.priority === "High")).toBe(true);
  });

  it("generated GitHub issue Markdown includes the required disclaimer", () => {
    const [draft] = generateCollaboratorTaskDrafts(getDefaultPlanningSessionState());

    expect(draft).toBeDefined();
    if (draft !== undefined) {
      const markdown = exportCollaboratorTaskIssueMarkdown(draft);

      expect(markdown).toContain(COLLABORATOR_TASK_DISCLAIMER);
      expect(markdown).toContain("not evidence / not protocol / not clinical guidance");
      expect(markdown).toContain("## Acceptance Criteria");
    }
  });

  it("task labels use only safe project-management labels", () => {
    const safeLabels = new Set(collaboratorTaskSafeLabels);
    const drafts = generateCollaboratorTaskDrafts(getDefaultPlanningSessionState());

    for (const draft of drafts) {
      expect(draft.suggestedLabels.length).toBeGreaterThan(0);
      for (const label of draft.suggestedLabels) {
        expect(safeLabels.has(label)).toBe(true);
      }
    }
  });

  it("safe acceptance criteria include no fake evidence and no clinical claims", () => {
    const criteriaText = collaboratorTaskAcceptanceCriteria.join(" ");

    expect(criteriaText).toContain("No fake evidence");
    expect(criteriaText).toContain("No fake references");
    expect(criteriaText).toContain("No clinical, dosing, or regulatory claims");
    expect(criteriaText).toContain("Imported evidence remains user-supplied / unverified");
  });

  it("review report export includes collaborator task summary", () => {
    const report = generateMarkdownReviewReport(
      getDefaultPlanningSessionState(),
      "2026-06-01T00:00:00.000Z",
    );

    expect(report).toContain("## Collaborator Task Export Summary");
    expect(report).toContain("Collaborator task drafts are not evidence");
    expect(report).toContain("### Critical and High-Priority Collaborator Tasks");
  });

  it("review bundle export includes collaborator task drafts and notes", () => {
    const session = {
      ...getDefaultPlanningSessionState("materials-atlas"),
      collaboratorTaskFilter: "High" as const,
      collaboratorTaskNotes: {
        "collaborator-task-gate-not-evaluated-gate-1-physicochemical-assembly-identity":
          "private planning note for collaborator issue draft",
      },
    };
    const bundle = createReviewBundle(session, "2026-06-01T00:00:00.000Z");

    expect(bundle.collaboratorTaskDrafts?.length).toBeGreaterThan(0);
    expect(bundle.collaboratorTaskFilter).toBe("High");
    expect(bundle.collaboratorTaskNotes).toEqual(session.collaboratorTaskNotes);
  });

  it("does not introduce affirmative clinical validation language", () => {
    const searchText = [
      getPanelHtml(),
      generateMarkdownReviewReport(getDefaultPlanningSessionState()),
    ]
      .join(" ")
      .toLowerCase();

    expect(searchText).not.toContain("clinically validated");
    expect(searchText).not.toContain("validated for clinical");
    expect(searchText).not.toContain("clinical decision support");
    expect(searchText).not.toContain("provides dosing guidance");
  });
});
