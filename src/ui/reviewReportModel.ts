import {
  getComparatorControlMatrix,
  getDefaultComparatorStatusMap,
} from "./comparatorControlMatrixModel";
import {
  formatEvidenceStatus,
  formatEvidenceValue,
  getEvidenceCoverageSummary,
} from "./evidenceJsonModel";
import { buildEvidenceGateReviews } from "./evidenceGateReviewModel";
import {
  clarusLimenFluxusRules,
  getDefaultSelectedMaterialId,
  getMaterialFamilyById,
  getMaterialFateLedger,
  getVimanaCandidate,
} from "./materialsAtlasModel";
import {
  getDefaultVimanaScenarioInputs,
  evaluateVimanaScenario,
} from "./vimanaScenarioModel";
import {
  evaluateVimanaDecision,
  getDefaultVimanaGateStatuses,
  getVimanaHarness,
} from "./vimanaHarnessModel";
import {
  getVimanaMaterialLedgerShell,
} from "./vimanaMaterialLedgerModel";
import {
  getEvidenceGateReviewSummaries,
  getReviewBundleLimitations,
  type PlanningSessionState,
} from "./sessionBundleModel";

export const REVIEW_REPORT_DISCLAIMER =
  "This report is a user-generated validation-planning document only. It is not experimental evidence, clinical validation, regulatory qualification, or proof of material performance.";

export const reviewReportContentChecklist = [
  "Project title and generation timestamp",
  "Selected material family and Clarus / Limen / Fluxus filter",
  "Current Vimana candidate framing and scientific disclaimer",
  "Gen 7 gate statuses, final decision, trace, and dependency warnings",
  "Scenario inputs and suggested validation focus",
  "Material-ledger and comparator-control summaries",
  "Evidence coverage, Evidence-to-Gate review, and reviewer notes",
  "Limitations and not evidence / not validated statement",
] as const;

export type ReviewReportSessionInput = Partial<PlanningSessionState>;

export function generateMarkdownReviewReport(
  sessionInput: ReviewReportSessionInput = {},
  generatedAt: string = new Date().toISOString(),
): string {
  const session = normalizeReportSession(sessionInput);
  const harness = getVimanaHarness();
  const candidate = getVimanaCandidate();
  const selectedMaterial = getMaterialFamilyById(session.selectedMaterial);
  const selectedRule =
    clarusLimenFluxusRules.find(
      (rule) => rule.id === session.selectedRuleFilter,
    ) ?? clarusLimenFluxusRules[0];
  const decisionResult = evaluateVimanaDecision(
    session.gateStatuses,
    harness.gates,
  );
  const scenarioResult = evaluateVimanaScenario(session.scenarioInputs);
  const fateLedger = getMaterialFateLedger();
  const vimanaMaterialLedger = getVimanaMaterialLedgerShell();
  const comparatorMatrix = getComparatorControlMatrix();
  const evidenceCoverage = getEvidenceCoverageSummary(session.evidenceEntries);
  const evidenceGateReviews = buildEvidenceGateReviews(session.evidenceEntries);
  const reviewerNotes = Object.entries(session.reviewerNotes).filter(([, note]) =>
    note.trim(),
  );

  return [
    "# Aurora Virtual Human Twin Review Report",
    "",
    `Generated at: ${sanitizeReportText(generatedAt)}`,
    "",
    "## Scientific Disclaimer",
    "",
    REVIEW_REPORT_DISCLAIMER,
    "",
    "This Markdown report is not evidence / not validated. Imported evidence remains user-supplied and unverified, and manual gate statuses are preserved only as user-selected planning state.",
    "",
    "## Session Context",
    "",
    `- Selected simulator mode: ${session.selectedSimulatorMode}`,
    `- Selected material family: ${selectedMaterial.name} (${selectedMaterial.id})`,
    `- Selected Clarus / Limen / Fluxus filter: ${selectedRule.title}`,
    `- Filter items: ${selectedRule.items.map(sanitizeReportText).join("; ")}`,
    "",
    "## Current Vimana Candidate Framing",
    "",
    `- Candidate: ${candidate.name}`,
    `- Status: ${candidate.status}`,
    `- Non-claim: ${candidate.nonClaim}`,
    `- Harness framing: ${harness.nonClaim}`,
    `- Layers: ${candidate.layers.map(sanitizeReportText).join("; ")}`,
    "",
    "## Gen 7 Validation Gate Statuses",
    "",
    ...harness.gates.flatMap((gate) => [
      `- ${gate.name}: ${session.gateStatuses[gate.name] ?? "Not evaluated"}`,
      `  - What it tests: ${sanitizeReportText(gate.tests)}`,
    ]),
    "",
    "## Final Decision State",
    "",
    `- Final decision state: ${decisionResult.decision}`,
    `- Explanation: ${decisionResult.explanation}`,
    "",
    "## Decision Trace",
    "",
    ...decisionResult.trace.map(
      (item) =>
        `- ${item.gateName}: ${item.status}. ${sanitizeReportText(item.whyItMatters)}`,
    ),
    "",
    "## Gate Dependency Warnings",
    "",
    ...(decisionResult.dependencyWarnings.length > 0
      ? decisionResult.dependencyWarnings.map(
          (warning) => `- ${sanitizeReportText(warning)}`,
        )
      : ["- No active dependency warnings for the current planning statuses."]),
    "",
    "## Vimana Scenario Builder Inputs",
    "",
    `- Scenario summary: ${scenarioResult.summary}`,
    ...scenarioResult.trace.map(
      (item) =>
        `- ${sanitizeReportText(item.inputLabel)}: ${sanitizeReportText(item.selectedValue)}. ${sanitizeReportText(item.whyItMatters)}`,
    ),
    "",
    "## Suggested Validation Focus",
    "",
    ...scenarioResult.suggestedValidationFocus.map(
      (focus) => `- ${sanitizeReportText(focus)}`,
    ),
    "",
    "## Material-Ledger Summary",
    "",
    ...fateLedger.map(
      (entry) =>
        `- ${sanitizeReportText(entry.category)}: ${sanitizeReportText(entry.note)}`,
    ),
    "",
    "### Vimana Material-Ledger Shell",
    "",
    `- ${sanitizeReportText(vimanaMaterialLedger.conceptualBarLabel)}`,
    `- ${sanitizeReportText(vimanaMaterialLedger.whyThisMatters)}`,
    ...vimanaMaterialLedger.ledgers.map(
      (ledger) =>
        `- ${sanitizeReportText(ledger.materialClassName)}: ${sanitizeReportText(ledger.currentEvidenceStatus)}; ${sanitizeReportText(ledger.represents)}`,
    ),
    "",
    "## Comparator-Control Matrix Summary",
    "",
    ...comparatorMatrix.controls.map((control) => {
      const status =
        session.comparatorStatuses[control.id] ??
        control.defaultPlanningStatus;

      return `- ${control.name}: ${status}. Challenges: ${sanitizeReportText(control.claimChallenged)}`;
    }),
    "",
    "## Evidence Coverage Summary",
    "",
    `- Imported evidence entries: ${evidenceCoverage.importedEntryCount}`,
    `- Gates with imported evidence: ${formatListOrNone(evidenceCoverage.gatesWithImportedEvidence)}`,
    `- Gates with no imported evidence: ${formatListOrNone(evidenceCoverage.gatesWithoutImportedEvidence)}`,
    `- Evidence statuses represented: ${formatListOrNone(evidenceCoverage.evidenceStatusesRepresented)}`,
    session.evidenceEntries.length === 0
      ? "No evidence supplied."
      : "User-supplied / unverified.",
    "",
    "## Imported Evidence Entries",
    "",
    ...(session.evidenceEntries.length === 0
      ? ["- No evidence supplied."]
      : session.evidenceEntries.map(
          (entry) =>
            `- ${formatEvidenceValue(entry.title)}: ${formatEvidenceStatus(entry.evidenceStatus)}; ${formatEvidenceValue(entry.evidenceType)}; User-supplied / unverified.`,
        )),
    "",
    "## Evidence-to-Gate Review Summary",
    "",
    ...evidenceGateReviews.map(
      (review) =>
        `- ${review.gateName}: ${review.suggestedReviewStatus}; linked evidence entries: ${review.linkedEvidenceEntries.length}; statuses: ${review.evidenceStatusSummary.join(", ")}; ${sanitizeReportText(review.missingEvidenceWarning)}`,
    ),
    "",
    "## Reviewer Notes",
    "",
    ...(reviewerNotes.length > 0
      ? reviewerNotes.map(
          ([gateName, note]) =>
            `- ${sanitizeReportText(gateName)}: ${sanitizeReportText(note)}`,
        )
      : ["- No reviewer notes supplied."]),
    "",
    "## Limitations",
    "",
    ...getReviewBundleLimitations().map((limitation) => `- ${limitation}`),
    "- The exported report is a planning document only.",
    "- It does not create fake evidence, fake results, or fake references.",
    "- Evidence entries do not automatically convert into gate Pass / Warn / Fail statuses.",
    "",
    "## Not Evidence / Not Validated Statement",
    "",
    "This report is a planning document only. It is not evidence / not validated and does not prove BPMO-PEtG-ELH works.",
  ].join("\n");
}

export function normalizeReportSession(
  sessionInput: ReviewReportSessionInput = {},
): PlanningSessionState {
  const defaults = getDefaultReportSession();
  const evidenceEntries =
    sessionInput.evidenceEntries ?? defaults.evidenceEntries;

  return {
    selectedSimulatorMode:
      sessionInput.selectedSimulatorMode ?? defaults.selectedSimulatorMode,
    selectedMaterial:
      sessionInput.selectedMaterial ?? defaults.selectedMaterial,
    selectedRuleFilter:
      sessionInput.selectedRuleFilter ?? defaults.selectedRuleFilter,
    gateStatuses: {
      ...defaults.gateStatuses,
      ...(sessionInput.gateStatuses ?? {}),
    },
    scenarioInputs: {
      ...defaults.scenarioInputs,
      ...(sessionInput.scenarioInputs ?? {}),
    },
    comparatorStatuses: {
      ...defaults.comparatorStatuses,
      ...(sessionInput.comparatorStatuses ?? {}),
    },
    evidenceEntries,
    reviewerNotes: sessionInput.reviewerNotes ?? defaults.reviewerNotes,
    suggestedReviewSummaries:
      sessionInput.suggestedReviewSummaries ??
      getEvidenceGateReviewSummaries(evidenceEntries),
  };
}

export function getReviewReportSearchText(): string {
  return [
    "Review Report Export",
    "Generate Markdown report",
    "Copy report to clipboard",
    "Clear generated report",
    "Markdown report is not evidence",
    REVIEW_REPORT_DISCLAIMER,
    ...reviewReportContentChecklist,
  ].join(" ");
}

function getDefaultReportSession(): PlanningSessionState {
  const evidenceEntries: PlanningSessionState["evidenceEntries"] = [];

  return {
    selectedSimulatorMode: "materials-atlas",
    selectedMaterial: getDefaultSelectedMaterialId(),
    selectedRuleFilter: "clarus",
    gateStatuses: getDefaultVimanaGateStatuses(),
    scenarioInputs: getDefaultVimanaScenarioInputs(),
    comparatorStatuses: getDefaultComparatorStatusMap(),
    evidenceEntries,
    reviewerNotes: {},
    suggestedReviewSummaries: getEvidenceGateReviewSummaries(evidenceEntries),
  };
}

function formatListOrNone(values: string[]): string {
  return values.length > 0 ? values.map(sanitizeReportText).join("; ") : "None";
}

function sanitizeReportText(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}
