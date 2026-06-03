import type { ClaimEntry } from "./claimsLedgerModel";
import type { ComparatorStatusMap } from "./comparatorControlMatrixModel";
import type { ImportedEvidenceEntry } from "./evidenceJsonModel";
import type { EvidenceQualityReview } from "./evidenceQualityRubricModel";
import type { ReferenceEntry } from "./referenceRegistryModel";
import type { ReleaseReadinessStatusMap } from "./releaseReadinessModel";
import type { VimanaGateStatusMap } from "./vimanaHarnessModel";
import type { VimanaScenarioInputs } from "./vimanaScenarioModel";
import {
  generateValidationWorkplan,
  type WorkplanItem,
  type WorkplanItemStatus,
  type WorkplanPriority,
} from "./validationWorkplanModel";

export type CollaboratorTaskLabel =
  | "documentation"
  | "evidence-schema"
  | "PBPK"
  | "materials-atlas"
  | "Vimana"
  | "comparator-controls"
  | "claims-audit"
  | "safety-boundary"
  | "UI"
  | "tests"
  | "needs-review"
  | "no-fake-evidence";

export type CollaboratorTaskCategory =
  | "Documentation"
  | "Evidence"
  | "Claims audit"
  | "Comparator controls"
  | "Fluxus / mass-balance"
  | "Public release"
  | "UI / accessibility"
  | "Validation planning";

export type CollaboratorTaskFilter =
  | "All"
  | "Critical"
  | "High"
  | "Medium"
  | "Low"
  | "Documentation"
  | "Evidence"
  | "Claims audit"
  | "Comparator controls"
  | "Fluxus / mass-balance"
  | "Public release"
  | "UI / accessibility";

export type CollaboratorTaskBlockedStatus = "Blocked" | "Not blocked";

export interface CollaboratorTaskInput {
  claimEntries?: ClaimEntry[];
  comparatorStatuses?: ComparatorStatusMap;
  evidenceEntries?: ImportedEvidenceEntry[];
  evidenceQualityReviews?: EvidenceQualityReview[];
  gateStatuses?: VimanaGateStatusMap;
  referenceEntries?: ReferenceEntry[];
  releaseReadinessStatuses?: ReleaseReadinessStatusMap;
  reviewerNotes?: Record<string, string>;
  scenarioInputs?: VimanaScenarioInputs;
  taskReviewerNotes?: Record<string, string>;
  traceabilityReviewerNotes?: Record<string, string>;
  workplanReviewerNotes?: Record<string, string>;
  workplanStatuses?: Record<string, WorkplanItemStatus>;
}

export interface CollaboratorTaskDraft {
  blockedStatus: CollaboratorTaskBlockedStatus;
  category: CollaboratorTaskCategory;
  expectedSafeOutput: string;
  id: string;
  linkedGateOrSection: string;
  linkedMaterialLayer: string;
  priority: WorkplanPriority;
  reasonTaskExists: string;
  reviewerNote: string;
  safetyNote: string;
  suggestedLabels: CollaboratorTaskLabel[];
  taskTitle: string;
}

export interface CollaboratorTaskSummary {
  criticalTasks: number;
  highPriorityTasks: number;
  needingEvidence: number;
  needingHumanReview: number;
  needingReferences: number;
  publicReleaseBlockers: number;
  totalDrafts: number;
}

export const collaboratorTaskFilterOptions = [
  "All",
  "Critical",
  "High",
  "Medium",
  "Low",
  "Documentation",
  "Evidence",
  "Claims audit",
  "Comparator controls",
  "Fluxus / mass-balance",
  "Public release",
  "UI / accessibility",
] as const satisfies readonly CollaboratorTaskFilter[];

export const collaboratorTaskSafeLabels = [
  "documentation",
  "evidence-schema",
  "PBPK",
  "materials-atlas",
  "Vimana",
  "comparator-controls",
  "claims-audit",
  "safety-boundary",
  "UI",
  "tests",
  "needs-review",
  "no-fake-evidence",
] as const satisfies readonly CollaboratorTaskLabel[];

export const COLLABORATOR_TASK_DISCLAIMER =
  "This task is a planning or software/documentation task only. It is not experimental evidence, a wet-lab protocol, clinical validation, regulatory qualification, or proof of material performance.";

export const PRIVATE_COLLABORATOR_NOTE =
  "This project is currently private. Trusted collaborators can be invited privately before public release. Public release should wait until license, safety review, and repository hygiene are complete.";

export const collaboratorTaskAcceptanceCriteria = [
  "No fake evidence is introduced.",
  "No fake references are introduced.",
  "No clinical, dosing, or regulatory claims are added.",
  "Imported evidence remains user-supplied / unverified.",
  "Tests and build pass if code changes are made.",
  "Documentation is updated if behavior changes.",
  "Safety language is preserved.",
] as const;

const PRIORITY_FILTERS: WorkplanPriority[] = [
  "Critical",
  "High",
  "Medium",
  "Low",
];

export function generateCollaboratorTaskDrafts(
  input: CollaboratorTaskInput = {},
): CollaboratorTaskDraft[] {
  return generateValidationWorkplan({
    claimEntries: input.claimEntries,
    comparatorStatuses: input.comparatorStatuses,
    evidenceEntries: input.evidenceEntries,
    evidenceQualityReviews: input.evidenceQualityReviews,
    gateStatuses: input.gateStatuses,
    referenceEntries: input.referenceEntries,
    releaseReadinessStatuses: input.releaseReadinessStatuses,
    reviewerNotes: input.traceabilityReviewerNotes,
    scenarioInputs: input.scenarioInputs,
    workplanReviewerNotes: input.workplanReviewerNotes,
    workplanStatuses: input.workplanStatuses,
  }).map((item) => workplanItemToTaskDraft(item, input.taskReviewerNotes ?? {}));
}

export function filterCollaboratorTaskDrafts(
  drafts: CollaboratorTaskDraft[],
  filter: CollaboratorTaskFilter,
): CollaboratorTaskDraft[] {
  if (filter === "All") {
    return drafts;
  }

  if (PRIORITY_FILTERS.includes(filter as WorkplanPriority)) {
    return drafts.filter((draft) => draft.priority === filter);
  }

  return drafts.filter((draft) => draft.category === filter);
}

export function getCollaboratorTaskSummary(
  drafts: CollaboratorTaskDraft[],
): CollaboratorTaskSummary {
  return {
    totalDrafts: drafts.length,
    criticalTasks: drafts.filter((draft) => draft.priority === "Critical").length,
    highPriorityTasks: drafts.filter((draft) => draft.priority === "High").length,
    needingEvidence: drafts.filter((draft) =>
      hasAnyText(draft, ["evidence", "assay", "readout", "recovery"]),
    ).length,
    needingReferences: drafts.filter((draft) =>
      hasAnyText(draft, ["reference", "provenance", "citation", "source"]),
    ).length,
    needingHumanReview: drafts.filter((draft) =>
      draft.suggestedLabels.includes("needs-review"),
    ).length,
    publicReleaseBlockers: drafts.filter(
      (draft) =>
        draft.category === "Public release" &&
        (draft.priority === "Critical" || draft.priority === "High"),
    ).length,
  };
}

export function updateCollaboratorTaskReviewerNote(
  notes: Record<string, string>,
  taskId: string,
  note: string,
): Record<string, string> {
  return {
    ...notes,
    [taskId]: note,
  };
}

export function exportCollaboratorTaskIssueMarkdown(
  draft: CollaboratorTaskDraft,
): string {
  return [
    `# ${sanitizeMarkdownText(draft.taskTitle)}`,
    "",
    COLLABORATOR_TASK_DISCLAIMER,
    "",
    "This is not evidence / not protocol / not clinical guidance.",
    "",
    "## Background",
    "",
    sanitizeMarkdownText(draft.reasonTaskExists),
    "",
    "## Linked App Section",
    "",
    `- Category: ${draft.category}`,
    `- Linked gate or section: ${sanitizeMarkdownText(draft.linkedGateOrSection)}`,
    `- Linked material layer: ${sanitizeMarkdownText(draft.linkedMaterialLayer)}`,
    "",
    "## Safe Objective",
    "",
    "Create a collaborator-ready planning, software, or documentation update that preserves the project safety boundaries.",
    "",
    "## Expected Output",
    "",
    sanitizeMarkdownText(draft.expectedSafeOutput),
    "",
    "## Acceptance Criteria",
    "",
    ...collaboratorTaskAcceptanceCriteria.map(
      (criterion) => `- ${criterion}`,
    ),
    "",
    "## Safety Boundaries",
    "",
    `- ${sanitizeMarkdownText(draft.safetyNote)}`,
    "- Do not add fake evidence, fake references, fake quantitative data, or experimental results.",
    "- Do not add clinical, dosing, treatment, product, or regulatory guidance.",
    "- User-supplied evidence must remain labelled user-supplied / unverified.",
    "",
    "## Planning Status",
    "",
    `- Priority: ${draft.priority}`,
    `- Blocked: ${draft.blockedStatus}`,
    `- Reviewer note: ${draft.reviewerNote.trim() || "not supplied"}`,
    "",
    "## Labels",
    "",
    draft.suggestedLabels.map((label) => `\`${label}\``).join(", "),
  ].join("\n");
}

export function exportCollaboratorTasksMarkdown(
  drafts: CollaboratorTaskDraft[],
): string {
  const summary = getCollaboratorTaskSummary(drafts);

  return [
    "# Aurora Collaborator Task Drafts",
    "",
    COLLABORATOR_TASK_DISCLAIMER,
    "",
    PRIVATE_COLLABORATOR_NOTE,
    "",
    "These task drafts are not evidence / not protocol / not clinical guidance.",
    "",
    "## Task Summary",
    "",
    `- Total drafts: ${summary.totalDrafts}`,
    `- Critical: ${summary.criticalTasks}`,
    `- High-priority: ${summary.highPriorityTasks}`,
    `- Needing evidence: ${summary.needingEvidence}`,
    `- Needing references: ${summary.needingReferences}`,
    `- Needing human review: ${summary.needingHumanReview}`,
    `- Public-release blockers: ${summary.publicReleaseBlockers}`,
    "",
    ...drafts.flatMap((draft) => [
      `## ${sanitizeMarkdownText(draft.taskTitle)}`,
      "",
      `- Category: ${draft.category}`,
      `- Priority: ${draft.priority}`,
      `- Linked gate or section: ${sanitizeMarkdownText(draft.linkedGateOrSection)}`,
      `- Linked material layer: ${sanitizeMarkdownText(draft.linkedMaterialLayer)}`,
      `- Blocked: ${draft.blockedStatus}`,
      `- Expected safe output: ${sanitizeMarkdownText(draft.expectedSafeOutput)}`,
      `- Labels: ${draft.suggestedLabels.map((label) => `\`${label}\``).join(", ")}`,
      "",
      "### GitHub Issue Draft",
      "",
      exportCollaboratorTaskIssueMarkdown(draft),
      "",
    ]),
  ].join("\n");
}

export function getCollaboratorTaskExportSearchText(): string {
  const drafts = generateCollaboratorTaskDrafts();

  return [
    "Collaborator Task Export",
    COLLABORATOR_TASK_DISCLAIMER,
    PRIVATE_COLLABORATOR_NOTE,
    ...collaboratorTaskFilterOptions,
    ...collaboratorTaskSafeLabels,
    ...collaboratorTaskAcceptanceCriteria,
    ...drafts.flatMap((draft) => [
      draft.taskTitle,
      draft.category,
      draft.priority,
      draft.linkedGateOrSection,
      draft.linkedMaterialLayer,
      draft.reasonTaskExists,
      draft.expectedSafeOutput,
      draft.blockedStatus,
      draft.safetyNote,
      ...draft.suggestedLabels,
    ]),
  ].join(" ");
}

function workplanItemToTaskDraft(
  item: WorkplanItem,
  taskReviewerNotes: Record<string, string>,
): CollaboratorTaskDraft {
  const category = getTaskCategory(item);
  const id = `collaborator-task-${item.id}`;

  return {
    id,
    taskTitle: getTaskTitle(item),
    category,
    priority: item.priority,
    linkedGateOrSection: item.linkedGateOrSection,
    linkedMaterialLayer: item.linkedMaterialLayer,
    reasonTaskExists: item.reasonNeeded,
    expectedSafeOutput: getExpectedSafeOutput(item, category),
    blockedStatus: getBlockedStatus(item),
    safetyNote: getTaskSafetyNote(item),
    suggestedLabels: getSuggestedLabels(item, category),
    reviewerNote: taskReviewerNotes[id] ?? "",
  };
}

function getTaskTitle(item: WorkplanItem): string {
  if (item.itemTitle.toLowerCase().includes("github issue")) {
    return item.itemTitle;
  }

  return item.itemTitle.startsWith("Draft")
    ? item.itemTitle
    : `Draft collaborator task: ${item.itemTitle}`;
}

function getTaskCategory(item: WorkplanItem): CollaboratorTaskCategory {
  const searchText = getSearchableText(item);

  if (
    item.linkedGateOrSection === "Checkpoint 5: Material-fate / mass-balance recovery" ||
    searchText.includes("fluxus") ||
    searchText.includes("mass-balance") ||
    searchText.includes("recovery mapping")
  ) {
    return "Fluxus / mass-balance";
  }

  if (item.linkedGateOrSection === "Comparator controls") {
    return "Comparator controls";
  }

  if (item.linkedGateOrSection === "Claims audit") {
    return "Claims audit";
  }

  if (item.linkedGateOrSection === "Public release safety") {
    return "Public release";
  }

  if (
    searchText.includes("readme") ||
    searchText.includes("documentation") ||
    searchText.includes("docs/") ||
    searchText.includes("contributing")
  ) {
    return "Documentation";
  }

  if (
    searchText.includes("ui") ||
    searchText.includes("accessibility") ||
    searchText.includes("aria")
  ) {
    return "UI / accessibility";
  }

  if (
    item.linkedGateOrSection === "Evidence / provenance" ||
    searchText.includes("evidence") ||
    searchText.includes("reference") ||
    searchText.includes("provenance")
  ) {
    return "Evidence";
  }

  return "Validation planning";
}

function getExpectedSafeOutput(
  item: WorkplanItem,
  category: CollaboratorTaskCategory,
): string {
  const base =
    "A traceable planning note, issue draft, schema update, UI/documentation update, or test update that stays within educational planning boundaries.";

  if (category === "Evidence") {
    return `${base} Evidence placeholders must remain user-supplied / unverified and must not be presented as results.`;
  }

  if (category === "Comparator controls") {
    return `${base} Comparator work should clarify what a control would isolate, not claim candidate success.`;
  }

  if (category === "Claims audit") {
    return `${base} Claim work should reduce unsupported wording and preserve cautious language.`;
  }

  if (category === "Public release") {
    return `${base} Release work should resolve safety, license, repository hygiene, or public-sharing blockers.`;
  }

  if (item.linkedGateOrSection.includes("Checkpoint")) {
    return `${base} Checkpoint work should define review needs without changing manual checkpoint statuses automatically.`;
  }

  return base;
}

function getBlockedStatus(item: WorkplanItem): CollaboratorTaskBlockedStatus {
  return item.currentStatus === "Blocked" || item.priority === "Critical"
    ? "Blocked"
    : "Not blocked";
}

function getTaskSafetyNote(item: WorkplanItem): string {
  return [
    item.safetyNote,
    "Generated task draft only. It must not be used as experimental evidence, a protocol, clinical guidance, or proof of material performance.",
  ].join(" ");
}

function getSuggestedLabels(
  item: WorkplanItem,
  category: CollaboratorTaskCategory,
): CollaboratorTaskLabel[] {
  const labels = new Set<CollaboratorTaskLabel>([
    "materials-atlas",
    "needs-review",
    "no-fake-evidence",
  ]);
  const searchText = getSearchableText(item);

  if (
    item.linkedGateOrSection.includes("Checkpoint") ||
    searchText.includes("vimana")
  ) {
    labels.add("Vimana");
  }

  if (category === "Documentation" || category === "Public release") {
    labels.add("documentation");
  }

  if (category === "Evidence" || searchText.includes("evidence")) {
    labels.add("evidence-schema");
  }

  if (category === "Comparator controls") {
    labels.add("comparator-controls");
  }

  if (category === "Claims audit") {
    labels.add("claims-audit");
  }

  if (category === "Public release" || searchText.includes("safety")) {
    labels.add("safety-boundary");
  }

  if (category === "UI / accessibility") {
    labels.add("UI");
  }

  if (searchText.includes("test") || searchText.includes("build")) {
    labels.add("tests");
  }

  return collaboratorTaskSafeLabels.filter((label) => labels.has(label));
}

function hasAnyText(draft: CollaboratorTaskDraft, needles: string[]): boolean {
  const haystack = [
    draft.taskTitle,
    draft.category,
    draft.linkedGateOrSection,
    draft.linkedMaterialLayer,
    draft.reasonTaskExists,
    draft.expectedSafeOutput,
    draft.safetyNote,
    ...draft.suggestedLabels,
  ]
    .join(" ")
    .toLowerCase();

  return needles.some((needle) => haystack.includes(needle));
}

function getSearchableText(item: WorkplanItem): string {
  return [
    item.itemTitle,
    item.linkedGateOrSection,
    item.linkedMaterialLayer,
    item.linkedComparatorControl,
    item.reasonNeeded,
    item.safetyNote,
    item.suggestedEvidenceType,
  ]
    .join(" ")
    .toLowerCase();
}

function sanitizeMarkdownText(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}
