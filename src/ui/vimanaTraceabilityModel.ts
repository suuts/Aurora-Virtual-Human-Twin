import {
  formatEvidenceStatus,
  formatEvidenceValue,
  type ImportedEvidenceEntry,
} from "./evidenceJsonModel";
import {
  formatClaimValue,
  type ClaimEntry,
} from "./claimsLedgerModel";
import {
  formatReferenceValue,
  type ReferenceEntry,
} from "./referenceRegistryModel";
import {
  formatEvidenceQualityValue,
  isReviewedQualityStatus,
  normalizeEvidenceQualityReviews,
  type EvidenceQualityReview,
} from "./evidenceQualityRubricModel";
import {
  getVimanaArchitectureMap,
  type VimanaArchitectureElement,
  type VimanaArchitectureElementId,
} from "./vimanaArchitectureMapModel";
import {
  getParameterPackReadiness,
  type NanocarrierParameterPack,
} from "./nanocarriers/nanocarrierParameterPackModel";

export type VimanaTraceabilityFilter =
  | "All"
  | "Missing evidence"
  | "Missing references"
  | "Needs human review"
  | "Boundary concern"
  | "Fluxus / mass-balance"
  | "Comparator dependent";

export const vimanaTraceabilityFilterOptions: VimanaTraceabilityFilter[] = [
  "All",
  "Missing evidence",
  "Missing references",
  "Needs human review",
  "Boundary concern",
  "Fluxus / mass-balance",
  "Comparator dependent",
];

export type VimanaTraceabilityEvidenceStatus =
  | "No linked evidence"
  | "Linked evidence supplied"
  | "Conflicting evidence supplied";

export type VimanaTraceabilityReviewStatus =
  | "No evidence for review"
  | "Needs human review"
  | "Reviewed for planning"
  | "Boundary concern";

export type VimanaTraceabilityRiskStatus =
  | "Boundary concern"
  | "Comparator dependent"
  | "Fluxus / mass-balance gap"
  | "Needs human review"
  | "Traceability structure present";

export type VimanaTraceabilityParameterPackCoverageStatus =
  | "No parameter-pack support"
  | "Parameter-pack linked / unreviewed"
  | "Parameter-pack incomplete"
  | "Parameter-pack ready for model-design review"
  | "Parameter-pack rejected / unsuitable";

export interface VimanaTraceabilityRow {
  architectureLayer: string;
  currentEvidenceStatus: VimanaTraceabilityEvidenceStatus;
  currentReviewStatus: VimanaTraceabilityReviewStatus;
  currentRiskStatus: VimanaTraceabilityRiskStatus;
  intendedRole: string;
  layerId: VimanaArchitectureElementId;
  linkedClaimIds: string[];
  linkedEvidenceIds: string[];
  linkedGen7Gate: string;
  linkedMaterialLedger: string;
  linkedParameterPackIds: string[];
  linkedReferenceIds: string[];
  majorFailureModes: string[];
  missingEvidenceWarnings: string[];
  missingReferenceWarnings: string[];
  parameterPackCoverageStatus: VimanaTraceabilityParameterPackCoverageStatus;
  requiredAssaysReadouts: string[];
  requiredControls: string[];
  reviewerNote: string;
}

export interface VimanaTraceabilityGaps {
  claimsButNoEvidence: string[];
  evidenceButNoHumanReview: string[];
  layersLinkedToGate5MissingMassBalanceEvidence: string[];
  layersWithNoParameterPackSupport: string[];
  layersWithNoLinkedEvidence: string[];
  layersWithNoLinkedReferences: string[];
  layersWithNoRequiredControlsMapped: string[];
}

export interface VimanaTraceabilityMatrix {
  gaps: VimanaTraceabilityGaps;
  rows: VimanaTraceabilityRow[];
  warning: string;
}

export interface VimanaTraceabilityInput {
  claimEntries?: ClaimEntry[];
  evidenceEntries?: ImportedEvidenceEntry[];
  evidenceQualityReviews?: EvidenceQualityReview[];
  parameterPackEntries?: NanocarrierParameterPack[];
  referenceEntries?: ReferenceEntry[];
  reviewerNotes?: Record<string, string>;
}

export const VIMANA_TRACEABILITY_WARNING =
  "A material architecture should not advance unless each major layer can be traced to evidence, controls, assays, and a material-fate ledger. Traceability is not validation; it is the minimum structure needed before validation can be reviewed.";

export function buildVimanaTraceabilityMatrix({
  claimEntries = [],
  evidenceEntries = [],
  evidenceQualityReviews = [],
  parameterPackEntries = [],
  referenceEntries = [],
  reviewerNotes = {},
}: VimanaTraceabilityInput = {}): VimanaTraceabilityMatrix {
  const normalizedReviews = normalizeEvidenceQualityReviews(
    evidenceEntries,
    evidenceQualityReviews,
  );
  const rows = getVimanaArchitectureMap().elements.map((element) => {
    const linkedClaims = getLinkedClaims(element, claimEntries);
    const linkedEvidence = getLinkedEvidence(element, evidenceEntries, linkedClaims);
    const linkedReferences = getLinkedReferences(
      element,
      referenceEntries,
      linkedEvidence,
      linkedClaims,
    );
    const linkedReviews = getLinkedReviews(linkedEvidence, normalizedReviews);
    const linkedParameterPacks = getLinkedParameterPacks(
      element,
      parameterPackEntries,
      linkedEvidence,
    );
    const currentEvidenceStatus = getCurrentEvidenceStatus(linkedEvidence);
    const currentReviewStatus = getCurrentReviewStatus(
      linkedEvidence,
      linkedReviews,
    );
    const parameterPackCoverageStatus =
      getParameterPackCoverageStatus(linkedParameterPacks);
    const currentRiskStatus = getCurrentRiskStatus(
      element,
      linkedClaims,
      linkedEvidence,
      linkedReferences,
      currentReviewStatus,
    );

    return {
      layerId: element.id,
      architectureLayer: element.label,
      intendedRole: element.role,
      linkedGen7Gate: element.linkedGate,
      linkedMaterialLedger: element.ledger,
      linkedClaimIds: linkedClaims.map((claim) => formatClaimValue(claim.claimId)),
      linkedEvidenceIds: linkedEvidence.map((entry) =>
        formatEvidenceValue(entry.evidenceId),
      ),
      linkedParameterPackIds: linkedParameterPacks.map((pack) => pack.packId),
      linkedReferenceIds: linkedReferences.map((entry) =>
        formatReferenceValue(entry.referenceId),
      ),
      requiredControls: element.controls,
      requiredAssaysReadouts: element.assaysReadouts,
      currentEvidenceStatus,
      currentReviewStatus,
      currentRiskStatus,
      parameterPackCoverageStatus,
      majorFailureModes: [element.failureMode],
      missingEvidenceWarnings:
        [
          ...(linkedEvidence.length === 0
            ? [`No linked evidence supplied for ${element.label}.`]
            : []),
          ...(linkedParameterPacks.length === 0
            ? [`No parameter-pack support supplied for ${element.label}.`]
            : []),
        ],
      missingReferenceWarnings:
        linkedReferences.length === 0
          ? [`No linked reference supplied for ${element.label}.`]
          : [],
      reviewerNote: reviewerNotes[element.id] ?? "",
    } satisfies VimanaTraceabilityRow;
  });

  return {
    rows,
    gaps: getVimanaTraceabilityGaps(rows),
    warning: VIMANA_TRACEABILITY_WARNING,
  };
}

export function filterVimanaTraceabilityRows(
  rows: VimanaTraceabilityRow[],
  filter: VimanaTraceabilityFilter,
): VimanaTraceabilityRow[] {
  if (filter === "All") {
    return rows;
  }

  if (filter === "Missing evidence") {
    return rows.filter((row) => row.linkedEvidenceIds.length === 0);
  }

  if (filter === "Missing references") {
    return rows.filter((row) => row.linkedReferenceIds.length === 0);
  }

  if (filter === "Needs human review") {
    return rows.filter((row) => row.currentReviewStatus === "Needs human review");
  }

  if (filter === "Boundary concern") {
    return rows.filter((row) => row.currentRiskStatus === "Boundary concern");
  }

  if (filter === "Fluxus / mass-balance") {
    return rows.filter(
      (row) =>
        isMaterialFateCheckpoint(row.linkedGen7Gate) ||
        row.linkedMaterialLedger.toLowerCase().includes("mass-balance") ||
        row.linkedMaterialLedger.toLowerCase().includes("blood persistence"),
    );
  }

  return rows.filter(
    (row) =>
      row.currentRiskStatus === "Comparator dependent" ||
      row.requiredControls.length > 0,
  );
}

export function updateTraceabilityReviewerNote(
  notes: Record<string, string>,
  layerId: VimanaArchitectureElementId,
  note: string,
): Record<string, string> {
  return {
    ...notes,
    [layerId]: note,
  };
}

export function getVimanaTraceabilityGaps(
  rows: VimanaTraceabilityRow[],
): VimanaTraceabilityGaps {
  return {
    layersWithNoLinkedEvidence: rows
      .filter((row) => row.linkedEvidenceIds.length === 0)
      .map((row) => row.architectureLayer),
    layersWithNoLinkedReferences: rows
      .filter((row) => row.linkedReferenceIds.length === 0)
      .map((row) => row.architectureLayer),
    layersWithNoRequiredControlsMapped: rows
      .filter((row) => row.requiredControls.length === 0)
      .map((row) => row.architectureLayer),
    claimsButNoEvidence: rows
      .filter(
        (row) =>
          row.linkedClaimIds.length > 0 && row.linkedEvidenceIds.length === 0,
      )
      .map((row) => row.architectureLayer),
    evidenceButNoHumanReview: rows
      .filter(
        (row) =>
          row.linkedEvidenceIds.length > 0 &&
          row.currentReviewStatus === "Needs human review",
      )
      .map((row) => row.architectureLayer),
    layersLinkedToGate5MissingMassBalanceEvidence: rows
      .filter((row) => isMaterialFateCheckpoint(row.linkedGen7Gate))
      .filter((row) => !hasMassBalanceEvidence(row))
      .map((row) => row.architectureLayer),
    layersWithNoParameterPackSupport: rows
      .filter((row) => row.linkedParameterPackIds.length === 0)
      .map((row) => row.architectureLayer),
  };
}

export function getVimanaTraceabilitySearchText(): string {
  const matrix = buildVimanaTraceabilityMatrix();

  return [
    "Vimana Traceability Matrix",
    matrix.warning,
    "Traceability does not equal validation.",
    ...vimanaTraceabilityFilterOptions,
    ...matrix.rows.flatMap((row) => [
      row.architectureLayer,
      row.intendedRole,
      row.linkedGen7Gate,
      row.linkedMaterialLedger,
      row.currentEvidenceStatus,
      row.currentReviewStatus,
      row.currentRiskStatus,
      row.parameterPackCoverageStatus,
      ...row.linkedParameterPackIds,
      ...row.requiredControls,
      ...row.requiredAssaysReadouts,
      ...row.majorFailureModes,
    ]),
  ].join(" ");
}

function getLinkedClaims(
  element: VimanaArchitectureElement,
  claimEntries: ClaimEntry[],
): ClaimEntry[] {
  return claimEntries.filter((claim) => {
    const gate = formatClaimValue(claim.linkedValidationGate);
    const material = formatClaimValue(claim.linkedMaterialFamily).toLowerCase();
    const comparator = formatClaimValue(claim.linkedComparatorControl);

    return (
      gateMatches(element.linkedGate, gate) ||
      materialMatchesElement(element, material) ||
      element.controls.includes(comparator)
    );
  });
}

function getLinkedEvidence(
  element: VimanaArchitectureElement,
  evidenceEntries: ImportedEvidenceEntry[],
  linkedClaims: ClaimEntry[],
): ImportedEvidenceEntry[] {
  const linkedEvidenceIds = new Set(
    linkedClaims.flatMap((claim) => claim.linkedEvidenceIds),
  );

  return evidenceEntries.filter((entry) => {
    const evidenceId = formatEvidenceValue(entry.evidenceId);
    const gate = formatEvidenceValue(entry.linkedValidationGate);
    const ledger = formatEvidenceValue(entry.linkedMaterialLedger);
    const comparator = formatEvidenceValue(entry.linkedComparatorControl);

    return (
      linkedEvidenceIds.has(evidenceId) ||
      gateMatches(element.linkedGate, gate) ||
      softIncludes(ledger, element.ledger) ||
      element.controls.includes(comparator)
    );
  });
}

function getLinkedParameterPacks(
  element: VimanaArchitectureElement,
  parameterPackEntries: NanocarrierParameterPack[],
  linkedEvidence: ImportedEvidenceEntry[],
): NanocarrierParameterPack[] {
  const linkedEvidenceIds = new Set(
    linkedEvidence.map((entry) => formatEvidenceValue(entry.evidenceId)),
  );

  return parameterPackEntries.filter((pack) => {
    const layer = pack.linkedVimanaLayer?.trim().toLowerCase() ?? "";
    const gate = pack.linkedGate ?? "not supplied";
    const material = pack.linkedMaterial?.trim().toLowerCase() ?? "";
    const family = pack.materialFamily?.trim().toLowerCase() ?? "";

    return (
      layer === element.id ||
      softIncludes(layer, element.label) ||
      gateMatches(element.linkedGate, gate) ||
      softIncludes(material, element.ledger) ||
      softIncludes(family, element.ledger) ||
      materialMatchesElement(element, material) ||
      materialMatchesElement(element, family) ||
      pack.linkedEvidenceIds.some((evidenceId) => linkedEvidenceIds.has(evidenceId))
    );
  });
}

function getLinkedReferences(
  element: VimanaArchitectureElement,
  referenceEntries: ReferenceEntry[],
  linkedEvidence: ImportedEvidenceEntry[],
  linkedClaims: ClaimEntry[],
): ReferenceEntry[] {
  const linkedEvidenceIds = new Set(
    linkedEvidence.map((entry) => formatEvidenceValue(entry.evidenceId)),
  );
  const linkedReferenceIds = new Set(
    linkedClaims.flatMap((claim) => claim.linkedReferenceIds),
  );

  return referenceEntries.filter((entry) => {
    const referenceId = formatReferenceValue(entry.referenceId);
    const gate = formatReferenceValue(entry.linkedValidationGate);
    const material = formatReferenceValue(entry.linkedMaterialFamily);
    const comparator = formatReferenceValue(entry.linkedComparatorControl);
    const evidenceIds = entry.linkedEvidenceIds ?? [];

    return (
      linkedReferenceIds.has(referenceId) ||
      gateMatches(element.linkedGate, gate) ||
      softIncludes(material, element.ledger) ||
      element.controls.includes(comparator) ||
      evidenceIds.some((evidenceId) => linkedEvidenceIds.has(evidenceId))
    );
  });
}

function getLinkedReviews(
  linkedEvidence: ImportedEvidenceEntry[],
  reviews: EvidenceQualityReview[],
): EvidenceQualityReview[] {
  const linkedEvidenceIds = new Set(
    linkedEvidence.map((entry) => formatEvidenceValue(entry.evidenceId)),
  );

  return reviews.filter((review) =>
    linkedEvidenceIds.has(formatEvidenceQualityValue(review.linkedEvidenceId)),
  );
}

function getCurrentEvidenceStatus(
  linkedEvidence: ImportedEvidenceEntry[],
): VimanaTraceabilityEvidenceStatus {
  if (linkedEvidence.length === 0) {
    return "No linked evidence";
  }

  if (
    linkedEvidence.some(
      (entry) => formatEvidenceStatus(entry.evidenceStatus) === "Conflicting",
    )
  ) {
    return "Conflicting evidence supplied";
  }

  return "Linked evidence supplied";
}

function getCurrentReviewStatus(
  linkedEvidence: ImportedEvidenceEntry[],
  linkedReviews: EvidenceQualityReview[],
): VimanaTraceabilityReviewStatus {
  if (linkedEvidence.length === 0) {
    return "No evidence for review";
  }

  if (
    linkedReviews.some((review) =>
      ["insufficient", "conflicting", "rejected"].includes(
        review.overallReviewStatus,
      ),
    )
  ) {
    return "Boundary concern";
  }

  if (
    linkedReviews.length === 0 ||
    linkedReviews.some((review) => !isReviewedQualityStatus(review))
  ) {
    return "Needs human review";
  }

  return "Reviewed for planning";
}

function getParameterPackCoverageStatus(
  linkedParameterPacks: NanocarrierParameterPack[],
): VimanaTraceabilityParameterPackCoverageStatus {
  if (linkedParameterPacks.length === 0) {
    return "No parameter-pack support";
  }

  const readinessStates = linkedParameterPacks.map(
    (pack) => getParameterPackReadiness(pack).readinessState,
  );

  if (readinessStates.includes("Ready for model-design review")) {
    return "Parameter-pack ready for model-design review";
  }

  if (readinessStates.includes("Evidence-linked but unreviewed")) {
    return "Parameter-pack linked / unreviewed";
  }

  if (readinessStates.includes("Incomplete: critical parameters missing")) {
    return "Parameter-pack incomplete";
  }

  return "Parameter-pack rejected / unsuitable";
}

function getCurrentRiskStatus(
  element: VimanaArchitectureElement,
  linkedClaims: ClaimEntry[],
  linkedEvidence: ImportedEvidenceEntry[],
  linkedReferences: ReferenceEntry[],
  reviewStatus: VimanaTraceabilityReviewStatus,
): VimanaTraceabilityRiskStatus {
  if (linkedEvidence.length === 0 || linkedReferences.length === 0) {
    return "Boundary concern";
  }

  if (isMaterialFateCheckpoint(element.linkedGate) && !hasMassBalanceEvidenceForElement(element, linkedEvidence)) {
    return "Fluxus / mass-balance gap";
  }

  if (
    linkedClaims.length > 0 &&
    linkedClaims.some((claim) => claim.linkedEvidenceIds.length === 0)
  ) {
    return "Comparator dependent";
  }

  if (reviewStatus !== "Reviewed for planning") {
    return "Needs human review";
  }

  return "Traceability structure present";
}

function gateMatches(elementGate: string, linkedGate: string): boolean {
  if (linkedGate === "not supplied") {
    return false;
  }

  if (elementGate === linkedGate) {
    return true;
  }

  const elementGateNumbers = extractCheckpointNumbers(elementGate);
  const linkedGateNumbers = extractCheckpointNumbers(linkedGate);

  return elementGateNumbers.some((gateNumber) =>
    linkedGateNumbers.includes(gateNumber),
  );
}

function extractCheckpointNumbers(label: string): string[] {
  return Array.from(
    label.matchAll(/(?:Gate|Checkpoint)\s*(\d)/gi),
    (match) => match[1],
  );
}

function isMaterialFateCheckpoint(label: string): boolean {
  const normalized = label.toLowerCase();

  return (
    normalized.includes("gate 5") ||
    normalized.includes("checkpoint 5") ||
    normalized.includes("material-fate") ||
    normalized.includes("mass-balance")
  );
}

function materialMatchesElement(
  element: VimanaArchitectureElement,
  material: string,
): boolean {
  const label = element.label.toLowerCase();

  return (
    (label.includes("bpmo") && material.includes("bpmo")) ||
    (label.includes("petg") && material.includes("petg")) ||
    (label.includes("elh") && material.includes("elh")) ||
    (label.includes("payload") && material.includes("payload")) ||
    (label.includes("clearance") && material.includes("materials atlas")) ||
    (label.includes("degradation") && material.includes("bpmo"))
  );
}

function softIncludes(left: string, right: string): boolean {
  const normalizedLeft = left.toLowerCase();
  const normalizedRight = right.toLowerCase();

  return (
    normalizedLeft !== "" &&
    normalizedRight !== "" &&
    normalizedLeft !== "not supplied" &&
    (normalizedLeft.includes(normalizedRight) ||
      normalizedRight.includes(normalizedLeft))
  );
}

function hasMassBalanceEvidence(row: VimanaTraceabilityRow): boolean {
  const haystack = [
    row.linkedMaterialLedger,
    ...row.requiredAssaysReadouts,
  ]
    .join(" ")
    .toLowerCase();

  return (
    row.linkedEvidenceIds.length > 0 &&
    (haystack.includes("mass-balance") ||
      haystack.includes("blood") ||
      haystack.includes("urine") ||
      haystack.includes("feces") ||
      haystack.includes("organ") ||
      haystack.includes("recovery"))
  );
}

function hasMassBalanceEvidenceForElement(
  element: VimanaArchitectureElement,
  linkedEvidence: ImportedEvidenceEntry[],
): boolean {
  return linkedEvidence.some((entry) => {
    const text = [
      formatEvidenceValue(entry.assayReadoutType),
      formatEvidenceValue(entry.measuredEndpoint),
      formatEvidenceValue(entry.linkedMaterialLedger),
    ]
      .join(" ")
      .toLowerCase();

    return (
      text.includes("mass-balance") ||
      text.includes("blood") ||
      text.includes("urine") ||
      text.includes("feces") ||
      text.includes("organ") ||
      text.includes("recovery") ||
      softIncludes(text, element.ledger)
    );
  });
}
