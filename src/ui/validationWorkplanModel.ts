import {
  getComparatorControlMatrix,
  type ComparatorStatusMap,
} from "./comparatorControlMatrixModel";
import { buildEvidenceGateReviews } from "./evidenceGateReviewModel";
import type { ImportedEvidenceEntry } from "./evidenceJsonModel";
import {
  getClaimsRequiringHumanReview,
  getDefaultClaimLedgerEntries,
  type ClaimEntry,
} from "./claimsLedgerModel";
import {
  getEvidenceQualitySummary,
  type EvidenceQualityReview,
} from "./evidenceQualityRubricModel";
import {
  getProvenanceSummary,
  type ReferenceEntry,
} from "./referenceRegistryModel";
import {
  evaluateReleaseReadiness,
  type ReleaseReadinessStatusMap,
} from "./releaseReadinessModel";
import {
  evaluateVimanaScenario,
  getDefaultVimanaScenarioInputs,
  type VimanaScenarioInputs,
} from "./vimanaScenarioModel";
import {
  getVimanaCheckpointDisplayName,
  getDefaultVimanaGateStatuses,
  getVimanaHarness,
  type VimanaGateStatusMap,
} from "./vimanaHarnessModel";
import {
  buildVimanaTraceabilityMatrix,
  type VimanaTraceabilityInput,
} from "./vimanaTraceabilityModel";
import {
  getVimanaMaterialLedgerShell,
} from "./vimanaMaterialLedgerModel";
import {
  criticalParameterCategories,
  getParameterPackReadiness,
  getParameterPackSummary,
  type CriticalParameterCategory,
  type NanocarrierParameterPack,
} from "./nanocarriers/nanocarrierParameterPackModel";

export type WorkplanPriority = "Low" | "Medium" | "High" | "Critical";
export type WorkplanItemStatus =
  | "Not started"
  | "Needs evidence"
  | "Needs review"
  | "Blocked"
  | "Done";

export type WorkplanGroup =
  | "Checkpoint 1: Assembly identity / colloidal definition"
  | "Checkpoint 2: Gate stability / triggered-release fidelity"
  | "Checkpoint 3: Core degradation / terminal-product identity"
  | "Checkpoint 4: Biological interface / cellular handling"
  | "Checkpoint 5: Material-fate / mass-balance recovery"
  | "Comparator controls"
  | "Evidence / provenance"
  | "Claims audit"
  | "Public release safety";

export type WorkplanFilter =
  | "All"
  | "Critical"
  | "High"
  | "Medium"
  | "Low"
  | "Needs evidence"
  | "Needs review"
  | "Blocked"
  | "Done"
  | "Checkpoint 1"
  | "Checkpoint 2"
  | "Checkpoint 3"
  | "Checkpoint 4"
  | "Checkpoint 5"
  | "Comparator controls"
  | "Claims audit";

export const workplanPriorityValues = [
  "Low",
  "Medium",
  "High",
  "Critical",
] as const satisfies readonly WorkplanPriority[];

export const workplanStatusValues = [
  "Not started",
  "Needs evidence",
  "Needs review",
  "Blocked",
  "Done",
] as const satisfies readonly WorkplanItemStatus[];

export const workplanFilterOptions: WorkplanFilter[] = [
  "All",
  "Critical",
  "High",
  "Medium",
  "Low",
  "Needs evidence",
  "Needs review",
  "Blocked",
  "Done",
  "Checkpoint 1",
  "Checkpoint 2",
  "Checkpoint 3",
  "Checkpoint 4",
  "Checkpoint 5",
  "Comparator controls",
  "Claims audit",
];

export interface WorkplanItem {
  currentStatus: WorkplanItemStatus;
  id: string;
  itemTitle: string;
  linkedComparatorControl: string;
  linkedGateOrSection: WorkplanGroup;
  linkedMaterialLayer: string;
  priority: WorkplanPriority;
  reasonNeeded: string;
  reviewerNote: string;
  safetyNote: string;
  suggestedEvidenceType: string;
}

export interface WorkplanSummary {
  blockedItems: number;
  criticalItems: number;
  doneItems: number;
  highPriorityItems: number;
  itemsNeedingEvidence: number;
  itemsNeedingHumanReview: number;
  totalWorkplanItems: number;
}

export interface ValidationWorkplanInput extends VimanaTraceabilityInput {
  comparatorStatuses?: ComparatorStatusMap;
  gateStatuses?: VimanaGateStatusMap;
  parameterPackEntries?: NanocarrierParameterPack[];
  releaseReadinessStatuses?: ReleaseReadinessStatusMap;
  scenarioInputs?: VimanaScenarioInputs;
  workplanReviewerNotes?: Record<string, string>;
  workplanStatuses?: Record<string, WorkplanItemStatus>;
}

export const VALIDATION_WORKPLAN_DISCLAIMER =
  "This workplan is a user-generated validation-planning aid only. It is not experimental evidence, a wet-lab protocol, clinical validation, regulatory qualification, or proof of material performance.";

const WORKPLAN_SAFETY_NOTE =
  "Planning item only. Do not treat as evidence, protocol, dosing guidance, clinical guidance, regulatory qualification, or proof of material performance.";

const GROUP_BY_GATE_NAME: Record<string, WorkplanGroup> = {
  "Gate 1: Physicochemical assembly identity":
    "Checkpoint 1: Assembly identity / colloidal definition",
  "Gate 2: Gate stability and trigger fidelity":
    "Checkpoint 2: Gate stability / triggered-release fidelity",
  "Gate 3: Core degradation and product identity":
    "Checkpoint 3: Core degradation / terminal-product identity",
  "Gate 4: Biological interface and cellular handling":
    "Checkpoint 4: Biological interface / cellular handling",
  "Gate 5: Fluxus mass-balance recovery":
    "Checkpoint 5: Material-fate / mass-balance recovery",
};

export function generateValidationWorkplan(
  input: ValidationWorkplanInput = {},
): WorkplanItem[] {
  const gateStatuses = input.gateStatuses ?? getDefaultVimanaGateStatuses();
  const scenarioInputs =
    input.scenarioInputs ?? getDefaultVimanaScenarioInputs();
  const comparatorStatuses: Partial<ComparatorStatusMap> =
    input.comparatorStatuses ?? {};
  const claimEntries = input.claimEntries ?? getDefaultClaimLedgerEntries();
  const evidenceEntries = input.evidenceEntries ?? [];
  const referenceEntries = input.referenceEntries ?? [];
  const evidenceQualityReviews = input.evidenceQualityReviews ?? [];
  const parameterPackEntries = input.parameterPackEntries ?? [];
  const workplanStatuses = input.workplanStatuses ?? {};
  const workplanReviewerNotes = input.workplanReviewerNotes ?? {};
  const items = new Map<string, WorkplanItem>();

  function addItem(item: Omit<WorkplanItem, "currentStatus" | "reviewerNote">) {
    const existing = items.get(item.id);
    const merged = existing
      ? {
          ...existing,
          priority: maxPriority(existing.priority, item.priority),
          reasonNeeded: joinUnique(existing.reasonNeeded, item.reasonNeeded),
        }
      : {
          ...item,
          currentStatus: getDefaultWorkplanStatus(item.priority),
          reviewerNote: "",
        };

    items.set(item.id, {
      ...merged,
      currentStatus: workplanStatuses[item.id] ?? merged.currentStatus,
      reviewerNote: workplanReviewerNotes[item.id] ?? merged.reviewerNote,
    });
  }

  for (const gate of getVimanaHarness().gates) {
    const status = gateStatuses[gate.name] ?? "Not evaluated";
    const group = GROUP_BY_GATE_NAME[gate.name];

    if (status === "Fail") {
      addItem({
        id: `gate-fail-${slugify(gate.name)}`,
        itemTitle: `Resolve failed validation checkpoint: ${getVimanaCheckpointDisplayName(gate.name)}`,
        linkedGateOrSection: group,
        reasonNeeded:
          "A failed checkpoint is a critical blocker for any handoff or advance decision.",
        suggestedEvidenceType: gate.requiredEvidence.join("; "),
        linkedMaterialLayer: getLayerForGate(gate.name),
        linkedComparatorControl: "as mapped in comparator-control matrix",
        priority: "Critical",
        safetyNote: WORKPLAN_SAFETY_NOTE,
      });
    }

    if (status === "Not evaluated") {
      addItem({
        id: `gate-not-evaluated-${slugify(gate.name)}`,
        itemTitle: `Define evidence needed for ${getVimanaCheckpointDisplayName(gate.name)}`,
        linkedGateOrSection: group,
        reasonNeeded:
          "The checkpoint remains not evaluated and needs a traceable evidence plan before review.",
        suggestedEvidenceType: gate.requiredEvidence.join("; "),
        linkedMaterialLayer: getLayerForGate(gate.name),
        linkedComparatorControl: "as mapped in comparator-control matrix",
        priority: "High",
        safetyNote: WORKPLAN_SAFETY_NOTE,
      });
    }
  }

  const scenarioResult = evaluateVimanaScenario(scenarioInputs);

  for (const focus of scenarioResult.suggestedValidationFocus) {
    addItem({
      id: `scenario-focus-${slugify(focus)}`,
      itemTitle: focus,
      linkedGateOrSection: getGroupForScenarioFocus(focus),
      reasonNeeded:
        "Scenario Builder flagged this as a hypothetical validation focus. It is not experimental evidence.",
      suggestedEvidenceType: focus,
      linkedMaterialLayer: getLayerForScenarioFocus(focus),
      linkedComparatorControl:
        focus.includes("Compare") ? "PLGA / liposome / simple BPMO controls" : "None",
      priority: focus.includes("Fluxus") ? "Critical" : "High",
      safetyNote: WORKPLAN_SAFETY_NOTE,
    });
  }

  const parameterPackSummary = getParameterPackSummary(parameterPackEntries);

  if (parameterPackEntries.length === 0) {
    addItem({
      id: "parameter-pack-not-supplied",
      itemTitle: "Create a nanocarrier fate parameter pack before model design",
      linkedGateOrSection: "Evidence / provenance",
      reasonNeeded:
        "No usable parameter pack is supplied. Missing values are not estimated, so mathematical model design cannot proceed.",
      suggestedEvidenceType: criticalParameterCategories.join("; "),
      linkedMaterialLayer: "nanocarrier fate parameter pack",
      linkedComparatorControl: "minimum comparator set",
      priority: "High",
      safetyNote: WORKPLAN_SAFETY_NOTE,
    });
  }

  for (const category of parameterPackSummary.missingCriticalCategories) {
    addItem({
      id: `parameter-pack-missing-${slugify(category)}`,
      itemTitle: `Supply reviewed parameter-pack inputs for ${category}`,
      linkedGateOrSection: getGroupForParameterPackCategory(category),
      reasonNeeded:
        category === "Fluxus mass-balance recovery"
          ? "Checkpoint 5 material-fate readiness is missing material recovery and residual-burden inputs. This is a critical accounting gap before model-design review."
          : "The nanocarrier parameter pack is missing a critical category. Missing values remain missing and are not estimated.",
      suggestedEvidenceType: getSuggestedEvidenceForParameterPackCategory(category),
      linkedMaterialLayer: getLayerForParameterPackCategory(category),
      linkedComparatorControl:
        category === "comparator availability"
          ? "minimum comparator set"
          : "as mapped in comparator-control matrix",
      priority: category === "Fluxus mass-balance recovery" ? "Critical" : "High",
      safetyNote: WORKPLAN_SAFETY_NOTE,
    });
  }

  for (const pack of parameterPackEntries) {
    const readiness = getParameterPackReadiness(pack);

    if (readiness.readinessState === "Rejected / unsuitable") {
      addItem({
        id: `parameter-pack-rejected-${slugify(pack.packId)}`,
        itemTitle: `Resolve rejected parameter pack: ${pack.packId}`,
        linkedGateOrSection: "Evidence / provenance",
        reasonNeeded:
          "A reviewer marked this parameter pack as rejected / unsuitable. It cannot support model-design review as planning input.",
        suggestedEvidenceType: pack.limitations ?? "reviewer limitations and replacement parameter pack",
        linkedMaterialLayer: pack.linkedMaterial ?? "nanocarrier fate parameter pack",
        linkedComparatorControl: "minimum comparator set",
        priority: "Critical",
        safetyNote: WORKPLAN_SAFETY_NOTE,
      });
    }
  }

  for (const ledger of getVimanaMaterialLedgerShell().ledgers) {
    if (ledger.currentEvidenceStatus !== "Not evaluated") {
      addItem({
        id: `ledger-gap-${slugify(ledger.materialClassName)}`,
        itemTitle: `Define assay coverage for ${ledger.materialClassName}`,
        linkedGateOrSection: ledger.materialClassName.includes("Unaccounted")
          ? "Checkpoint 5: Material-fate / mass-balance recovery"
          : "Evidence / provenance",
        reasonNeeded:
          "The material-ledger shell marks this class as requiring assay coverage before material-fate interpretation.",
        suggestedEvidenceType: ledger.possibleReadouts.join("; "),
        linkedMaterialLayer: ledger.materialClassName,
        linkedComparatorControl: "None",
        priority: ledger.materialClassName.includes("Unaccounted")
          ? "Critical"
          : "Medium",
        safetyNote: WORKPLAN_SAFETY_NOTE,
      });
    }
  }

  for (const control of getComparatorControlMatrix().controls) {
    const status =
      comparatorStatuses[control.id] ?? control.defaultPlanningStatus;

    if (["Required", "Evidence needed", "Boundary concern"].includes(status)) {
      addItem({
        id: `comparator-${control.id}`,
        itemTitle: `Map comparator evidence for ${control.name}`,
        linkedGateOrSection: "Comparator controls",
        reasonNeeded:
          "Comparator-control status indicates this control is needed before the associated claim can be treated as testable.",
        suggestedEvidenceType: control.readouts.join("; "),
        linkedMaterialLayer: control.isolates,
        linkedComparatorControl: control.name,
        priority:
          status === "Boundary concern" || status === "Evidence needed"
            ? "High"
            : "Medium",
        safetyNote: WORKPLAN_SAFETY_NOTE,
      });
    }
  }

  for (const review of buildEvidenceGateReviews(evidenceEntries)) {
    if (review.suggestedReviewStatus === "No evidence") {
      addItem({
        id: `evidence-gap-${slugify(review.gateName)}`,
        itemTitle: `Add evidence plan for ${shortGateLabel(review.gateName)}`,
        linkedGateOrSection: GROUP_BY_GATE_NAME[review.gateName],
        reasonNeeded: review.missingEvidenceWarning,
        suggestedEvidenceType: review.requiredEvidenceChecklist.join("; "),
        linkedMaterialLayer: getLayerForGate(review.gateName),
        linkedComparatorControl: "as mapped in comparator-control matrix",
        priority: review.gateName.includes("Gate 5") ? "Critical" : "High",
        safetyNote: WORKPLAN_SAFETY_NOTE,
      });
    } else if (review.suggestedReviewStatus !== "Evidence ready for human review") {
      addItem({
        id: `evidence-review-${slugify(review.gateName)}`,
        itemTitle: `Review incomplete evidence for ${shortGateLabel(review.gateName)}`,
        linkedGateOrSection: GROUP_BY_GATE_NAME[review.gateName],
        reasonNeeded: review.missingEvidenceWarning,
        suggestedEvidenceType: review.requiredEvidenceChecklist.join("; "),
        linkedMaterialLayer: getLayerForGate(review.gateName),
        linkedComparatorControl: "as mapped in comparator-control matrix",
        priority: "High",
        safetyNote: WORKPLAN_SAFETY_NOTE,
      });
    }
  }

  const provenanceSummary = getProvenanceSummary(referenceEntries, evidenceEntries);

  for (const gateName of provenanceSummary.gatesWithoutLinkedReferences) {
    addItem({
      id: `reference-gap-${slugify(gateName)}`,
      itemTitle: `Add reference provenance for ${shortGateLabel(gateName)}`,
      linkedGateOrSection: GROUP_BY_GATE_NAME[gateName],
      reasonNeeded:
        "No linked reference provenance is available for this gate. Missing references are planning gaps, not negative evidence.",
      suggestedEvidenceType: "traceable source metadata or literature-review note",
      linkedMaterialLayer: getLayerForGate(gateName),
      linkedComparatorControl: "None",
      priority: "Medium",
      safetyNote: WORKPLAN_SAFETY_NOTE,
    });
  }

  for (const claim of getClaimsRequiringHumanReview(claimEntries)) {
    const claimId = formatClaimId(claim.claimId);
    const isClearanceOrDegradation =
      claim.claimCategory === "clearance" || claim.claimCategory === "degradation";

    addItem({
      id: `claim-review-${slugify(claimId)}`,
      itemTitle: `Review unsupported claim: ${claimId}`,
      linkedGateOrSection: "Claims audit",
      reasonNeeded:
        claim.cautionNote ??
        "Claim requires human review before it can be treated as supported planning language.",
      suggestedEvidenceType:
        claim.requiredEvidenceType ?? "human-reviewed evidence and controls",
      linkedMaterialLayer: claim.linkedMaterialFamily ?? "not supplied",
      linkedComparatorControl: claim.linkedComparatorControl ?? "not supplied",
      priority: isClearanceOrDegradation ? "High" : "Medium",
      safetyNote: WORKPLAN_SAFETY_NOTE,
    });
  }

  const defaultClaims = claimEntries.filter(
    (claim) =>
      ["clearance", "degradation"].includes(claim.claimCategory) &&
      claim.linkedEvidenceIds.length === 0,
  );

  for (const claim of defaultClaims) {
    const claimId = formatClaimId(claim.claimId);

    addItem({
      id: `claim-evidence-gap-${slugify(claimId)}`,
      itemTitle:
        claim.claimCategory === "clearance"
          ? "Review unsupported claims about clearance versus redistribution"
          : "Add reference provenance for BPMO degradation assumptions",
      linkedGateOrSection: "Claims audit",
      reasonNeeded:
        "Unsupported clearance or degradation language should be reviewed before being interpreted as supported.",
      suggestedEvidenceType:
        claim.requiredEvidenceType ?? "reviewed evidence and comparator controls",
      linkedMaterialLayer: claim.linkedMaterialFamily ?? "not supplied",
      linkedComparatorControl: claim.linkedComparatorControl ?? "not supplied",
      priority: "High",
      safetyNote: WORKPLAN_SAFETY_NOTE,
    });
  }

  const qualitySummary = getEvidenceQualitySummary(
    evidenceEntries,
    evidenceQualityReviews,
  );

  if (qualitySummary.entriesMissingComparatorSupport > 0) {
    addItem({
      id: "quality-missing-comparator-support",
      itemTitle: "Add comparator evidence before claiming architecture advantage",
      linkedGateOrSection: "Comparator controls",
      reasonNeeded:
        "Evidence Quality Rubric indicates one or more entries are missing comparator support.",
      suggestedEvidenceType: "comparator controls and uncertainty notes",
      linkedMaterialLayer: "BPMO-PEtG-ELH Vimana candidate",
      linkedComparatorControl: "minimum comparator set",
      priority: "High",
      safetyNote: WORKPLAN_SAFETY_NOTE,
    });
  }

  const traceabilityMatrix = buildVimanaTraceabilityMatrix(input);

  for (const layer of traceabilityMatrix.gaps.layersLinkedToGate5MissingMassBalanceEvidence) {
    addItem({
      id: `traceability-fluxus-gap-${slugify(layer)}`,
      itemTitle: "Resolve Fluxus mass-balance gaps before handoff decision",
      linkedGateOrSection: "Checkpoint 5: Material-fate / mass-balance recovery",
      reasonNeeded:
        "Traceability Matrix links this layer to Checkpoint 5 material-fate recovery, but no mass-balance evidence is supplied.",
      suggestedEvidenceType:
        "blood / urine / feces / organ recovery mapping and residual tissue accounting",
      linkedMaterialLayer: layer,
      linkedComparatorControl: "complete vehicle and simpler comparator systems",
      priority: "Critical",
      safetyNote: WORKPLAN_SAFETY_NOTE,
    });
  }

  for (const layer of traceabilityMatrix.gaps.claimsButNoEvidence) {
    addItem({
      id: `traceability-claim-gap-${slugify(layer)}`,
      itemTitle: `Resolve claim-to-evidence gap for ${layer}`,
      linkedGateOrSection: "Claims audit",
      reasonNeeded:
        "Traceability Matrix reports linked claims without linked evidence for this layer.",
      suggestedEvidenceType: "claim-specific evidence, controls, and provenance",
      linkedMaterialLayer: layer,
      linkedComparatorControl: "as mapped in comparator-control matrix",
      priority: "High",
      safetyNote: WORKPLAN_SAFETY_NOTE,
    });
  }

  const releaseEvaluation =
    input.releaseReadinessStatuses === undefined
      ? undefined
      : evaluateReleaseReadiness(input.releaseReadinessStatuses);

  for (const item of [
    ...(releaseEvaluation?.needsWork ?? []),
    ...(releaseEvaluation?.blockers ?? []),
  ]) {
    addItem({
      id: `release-safety-${item.id}`,
      itemTitle: `Resolve public release safety check: ${item.label}`,
      linkedGateOrSection: "Public release safety",
      reasonNeeded:
        "Public release readiness checklist marks this repository or safety item as unresolved.",
      suggestedEvidenceType: "repository review and safety-language review",
      linkedMaterialLayer: "project governance",
      linkedComparatorControl: "None",
      priority:
        input.releaseReadinessStatuses?.[item.id] === "Blocker"
          ? "High"
          : "Medium",
      safetyNote: WORKPLAN_SAFETY_NOTE,
    });
  }

  return sortWorkplanItems(Array.from(items.values()));
}

export function updateWorkplanItemStatus(
  statuses: Record<string, WorkplanItemStatus>,
  itemId: string,
  status: WorkplanItemStatus,
): Record<string, WorkplanItemStatus> {
  return {
    ...statuses,
    [itemId]: status,
  };
}

export function updateWorkplanReviewerNote(
  notes: Record<string, string>,
  itemId: string,
  note: string,
): Record<string, string> {
  return {
    ...notes,
    [itemId]: note,
  };
}

export function getWorkplanSummary(items: WorkplanItem[]): WorkplanSummary {
  return {
    totalWorkplanItems: items.length,
    criticalItems: items.filter((item) => item.priority === "Critical").length,
    highPriorityItems: items.filter((item) => item.priority === "High").length,
    itemsNeedingEvidence: items.filter(
      (item) => item.currentStatus === "Needs evidence",
    ).length,
    itemsNeedingHumanReview: items.filter(
      (item) => item.currentStatus === "Needs review",
    ).length,
    blockedItems: items.filter((item) => item.currentStatus === "Blocked").length,
    doneItems: items.filter((item) => item.currentStatus === "Done").length,
  };
}

export function filterWorkplanItems(
  items: WorkplanItem[],
  filter: WorkplanFilter,
): WorkplanItem[] {
  if (filter === "All") {
    return items;
  }

  if (workplanPriorityValues.includes(filter as WorkplanPriority)) {
    return items.filter((item) => item.priority === filter);
  }

  if (workplanStatusValues.includes(filter as WorkplanItemStatus)) {
    return items.filter((item) => item.currentStatus === filter);
  }

  if (filter === "Comparator controls" || filter === "Claims audit") {
    return items.filter((item) => item.linkedGateOrSection === filter);
  }

  return items.filter((item) =>
    item.linkedGateOrSection.startsWith(`${filter}:`),
  );
}

export function groupWorkplanItems(
  items: WorkplanItem[],
): Array<[WorkplanGroup, WorkplanItem[]]> {
  const groups: WorkplanGroup[] = [
    "Checkpoint 1: Assembly identity / colloidal definition",
    "Checkpoint 2: Gate stability / triggered-release fidelity",
    "Checkpoint 3: Core degradation / terminal-product identity",
    "Checkpoint 4: Biological interface / cellular handling",
    "Checkpoint 5: Material-fate / mass-balance recovery",
    "Comparator controls",
    "Evidence / provenance",
    "Claims audit",
    "Public release safety",
  ];

  return groups
    .map((group) => [
      group,
      items.filter((item) => item.linkedGateOrSection === group),
    ] as [WorkplanGroup, WorkplanItem[]])
    .filter(([, groupItems]) => groupItems.length > 0);
}

export function exportWorkplanMarkdown(items: WorkplanItem[]): string {
  const summary = getWorkplanSummary(items);

  return [
    "# Aurora Vimana Validation Workplan",
    "",
    VALIDATION_WORKPLAN_DISCLAIMER,
    "",
    "This workplan is not evidence or protocol. It is a planning list for human review only.",
    "",
    "## Workplan Summary",
    "",
    `- Total workplan items: ${summary.totalWorkplanItems}`,
    `- Critical items: ${summary.criticalItems}`,
    `- High-priority items: ${summary.highPriorityItems}`,
    `- Items needing evidence: ${summary.itemsNeedingEvidence}`,
    `- Items needing human review: ${summary.itemsNeedingHumanReview}`,
    `- Blocked items: ${summary.blockedItems}`,
    `- Done items: ${summary.doneItems}`,
    "",
    ...groupWorkplanItems(items).flatMap(([group, groupItems]) => [
      `## ${group}`,
      "",
      ...groupItems.flatMap((item) => [
        `### ${item.itemTitle}`,
        "",
        `- Linked checkpoint or section: ${item.linkedGateOrSection}`,
        `- Priority: ${item.priority}`,
        `- Current status: ${item.currentStatus}`,
        `- Suggested evidence type: ${item.suggestedEvidenceType}`,
        `- Linked material layer: ${item.linkedMaterialLayer}`,
        `- Linked comparator/control: ${item.linkedComparatorControl}`,
        `- Reason needed: ${item.reasonNeeded}`,
        `- Reviewer note: ${item.reviewerNote.trim() || "not supplied"}`,
        `- Safety note: ${item.safetyNote}`,
        "",
      ]),
    ]),
  ].join("\n");
}

export function getValidationWorkplanSearchText(): string {
  const items = generateValidationWorkplan();

  return [
    "Validation Workplan Generator",
    VALIDATION_WORKPLAN_DISCLAIMER,
    "This workplan is not evidence or protocol.",
    ...workplanFilterOptions,
    ...workplanPriorityValues,
    ...workplanStatusValues,
    ...items.flatMap((item) => [
      item.itemTitle,
      item.linkedGateOrSection,
      item.reasonNeeded,
      item.suggestedEvidenceType,
      item.linkedMaterialLayer,
      item.linkedComparatorControl,
      item.currentStatus,
      item.priority,
      item.safetyNote,
    ]),
  ].join(" ");
}

function getDefaultWorkplanStatus(priority: WorkplanPriority): WorkplanItemStatus {
  return priority === "Critical" || priority === "High"
    ? "Needs evidence"
    : "Not started";
}

function getLayerForGate(gateName: string): string {
  if (gateName.includes("Gate 1")) {
    return "complete BPMO-PEtG-ELH architecture";
  }

  if (gateName.includes("Gate 2")) {
    return "PEtG gate / payload";
  }

  if (gateName.includes("Gate 3")) {
    return "BPMO core / degradation products";
  }

  if (gateName.includes("Gate 4")) {
    return "ELH hull / biological interface";
  }

  if (gateName.includes("Gate 5")) {
    return "clearance / retention ledger";
  }

  return "Vimana candidate";
}

function getGroupForScenarioFocus(focus: string): WorkplanGroup {
  if (focus.includes("Gate stability")) {
    return "Checkpoint 2: Gate stability / triggered-release fidelity";
  }

  if (focus.includes("Core degradation") || focus.includes("Glyoxylate")) {
    return "Checkpoint 3: Core degradation / terminal-product identity";
  }

  if (focus.includes("FRET") || focus.includes("Complement")) {
    return "Checkpoint 4: Biological interface / cellular handling";
  }

  if (focus.includes("Fluxus")) {
    return "Checkpoint 5: Material-fate / mass-balance recovery";
  }

  if (focus.includes("Compare")) {
    return "Comparator controls";
  }

  return "Evidence / provenance";
}

function getLayerForScenarioFocus(focus: string): string {
  if (focus.includes("Gate stability")) {
    return "PEtG gate";
  }

  if (focus.includes("Core degradation") || focus.includes("Glyoxylate")) {
    return "BPMO core / degradation products";
  }

  if (focus.includes("FRET") || focus.includes("Complement")) {
    return "ELH hull";
  }

  if (focus.includes("Fluxus")) {
    return "Clearance / retention ledger";
  }

  return "Vimana candidate";
}

function getGroupForParameterPackCategory(
  category: CriticalParameterCategory,
): WorkplanGroup {
  if (category === "gate leakage / trigger release") {
    return "Checkpoint 2: Gate stability / triggered-release fidelity";
  }

  if (category === "core degradation / terminal products") {
    return "Checkpoint 3: Core degradation / terminal-product identity";
  }

  if (category === "biological-interface safety screens") {
    return "Checkpoint 4: Biological interface / cellular handling";
  }

  if (category === "Fluxus mass-balance recovery") {
    return "Checkpoint 5: Material-fate / mass-balance recovery";
  }

  if (category === "comparator availability") {
    return "Comparator controls";
  }

  return "Checkpoint 1: Assembly identity / colloidal definition";
}

function getLayerForParameterPackCategory(
  category: CriticalParameterCategory,
): string {
  if (category === "gate leakage / trigger release") {
    return "PEtG gate / payload";
  }

  if (category === "core degradation / terminal products") {
    return "BPMO core / degradation products";
  }

  if (category === "biological-interface safety screens") {
    return "ELH hull / biological interface";
  }

  if (category === "Fluxus mass-balance recovery") {
    return "clearance / retention ledger";
  }

  if (category === "payload loading / recovery") {
    return "payload ledger";
  }

  return "complete BPMO-PEtG-ELH architecture";
}

function getSuggestedEvidenceForParameterPackCategory(
  category: CriticalParameterCategory,
): string {
  const evidenceByCategory: Record<CriticalParameterCategory, string> = {
    "size / distribution": "DLS / NTA size distribution and morphology review",
    "surface chemistry": "surface chemistry, zeta potential, and aggregation-state characterization",
    "payload loading / recovery": "payload assay, loading recovery, release controls, and free-payload comparator",
    "gate leakage / trigger release": "leakage assay and trigger-release assay with controls",
    "core degradation / terminal products":
      "core degradation tracking, terminal product identity, silicon species tracking, and residual material assessment",
    "biological-interface safety screens":
      "protein corona, complement, cytokine, hemolysis, macrophage uptake, and fusion-identity screens",
    "Fluxus mass-balance recovery":
      "blood / urine / feces / organ recovery mapping, residual tissue burden accounting, and mass-balance recovery",
    "comparator availability":
      "SBA-15 / MCM-41, core-only, no-gate, no-hull, liposome, PLGA, free payload, and empty-vehicle comparators",
  };

  return evidenceByCategory[category];
}

function shortGateLabel(gateName: string): string {
  return gateName.replace(": Physicochemical", ": assembly").replace(
    " and ",
    " / ",
  );
}

function formatClaimId(value: string | null): string {
  return value === null || value.trim() === "" ? "not supplied" : value;
}

function joinUnique(left: string, right: string): string {
  return left.includes(right) ? left : `${left} ${right}`;
}

function maxPriority(
  left: WorkplanPriority,
  right: WorkplanPriority,
): WorkplanPriority {
  const rank: Record<WorkplanPriority, number> = {
    Low: 0,
    Medium: 1,
    High: 2,
    Critical: 3,
  };

  return rank[right] > rank[left] ? right : left;
}

function sortWorkplanItems(items: WorkplanItem[]): WorkplanItem[] {
  const priorityRank: Record<WorkplanPriority, number> = {
    Critical: 0,
    High: 1,
    Medium: 2,
    Low: 3,
  };

  return [...items].sort(
    (a, b) =>
      priorityRank[a.priority] - priorityRank[b.priority] ||
      a.linkedGateOrSection.localeCompare(b.linkedGateOrSection) ||
      a.itemTitle.localeCompare(b.itemTitle),
  );
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
