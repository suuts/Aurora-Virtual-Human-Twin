import { z } from "zod";
import type { ImportedEvidenceEntry } from "./evidenceJsonModel";
import type { ReferenceEntry } from "./referenceRegistryModel";

export const claimCategoryValues = [
  "material property",
  "degradation",
  "clearance",
  "retention",
  "payload release",
  "gate function",
  "hull function",
  "comparator advantage",
  "assay requirement",
  "evidence status",
  "decision logic",
  "safety boundary",
] as const;

export const claimSupportStatusValues = [
  "conceptual only",
  "unsupported",
  "user-supplied / unverified",
  "evidence-linked / unreviewed",
  "reviewed support",
  "conflicting",
  "rejected",
] as const;

export type ClaimCategory = (typeof claimCategoryValues)[number];
export type ClaimSupportStatus = (typeof claimSupportStatusValues)[number];

export type ClaimFilter =
  | "All"
  | "Conceptual only"
  | "Unsupported"
  | "Evidence-linked / unreviewed"
  | "Reviewed"
  | "Conflicting / rejected"
  | "Missing evidence"
  | "Missing references"
  | "Safety boundaries";

export const claimFilterOptions: ClaimFilter[] = [
  "All",
  "Conceptual only",
  "Unsupported",
  "Evidence-linked / unreviewed",
  "Reviewed",
  "Conflicting / rejected",
  "Missing evidence",
  "Missing references",
  "Safety boundaries",
];

const nullableTextSchema = z.string().nullable().optional().default(null);
const textArraySchema = z.array(z.string()).optional().default([]);

export const claimLedgerEntrySchema = z.object({
  cautionNote: nullableTextSchema,
  claimCategory: z
    .enum(claimCategoryValues)
    .optional()
    .default("material property"),
  claimId: nullableTextSchema,
  claimText: nullableTextSchema,
  currentSupportStatus: z
    .enum(claimSupportStatusValues)
    .optional()
    .default("conceptual only"),
  linkedComparatorControl: nullableTextSchema,
  linkedEvidenceIds: textArraySchema,
  linkedMaterialFamily: nullableTextSchema,
  linkedReferenceIds: textArraySchema,
  linkedValidationGate: nullableTextSchema,
  requiredEvidenceType: nullableTextSchema,
  reviewerNote: nullableTextSchema,
});

export type ClaimEntry = z.infer<typeof claimLedgerEntrySchema>;

export interface ClaimLedgerSummary {
  claimsMissingEvidence: string[];
  claimsMissingReferences: string[];
  conceptualOnlyClaims: number;
  conflictingOrRejectedClaims: number;
  evidenceLinkedUnreviewedClaims: number;
  reviewedClaims: number;
  totalClaims: number;
  unsupportedClaims: number;
}

export interface ClaimAuditDetail {
  evidenceCount: number;
  referenceCount: number;
  supportNotice: string;
}

export function getDefaultClaimLedgerEntries(): ClaimEntry[] {
  return [
    {
      claimId: "claim-vimana-theoretical-only",
      claimText: "BPMO-PEtG-ELH is theoretical only.",
      claimCategory: "safety boundary",
      linkedMaterialFamily: "BPMO-PEtG-ELH Vimana candidate",
      linkedValidationGate: "not supplied",
      linkedComparatorControl: "not supplied",
      linkedEvidenceIds: [],
      linkedReferenceIds: [],
      requiredEvidenceType: "Project scope statement, not material evidence",
      currentSupportStatus: "reviewed support",
      cautionNote:
        "Safety-boundary statement; it does not claim material performance.",
      reviewerNote: null,
    },
    {
      claimId: "claim-vimana-not-validated",
      claimText:
        "BPMO-PEtG-ELH is not synthesized, not characterized, not experimentally validated, and not clinical.",
      claimCategory: "safety boundary",
      linkedMaterialFamily: "BPMO-PEtG-ELH Vimana candidate",
      linkedValidationGate: "not supplied",
      linkedComparatorControl: "not supplied",
      linkedEvidenceIds: [],
      linkedReferenceIds: [],
      requiredEvidenceType: "Project scope statement, not material evidence",
      currentSupportStatus: "reviewed support",
      cautionNote:
        "Safety-boundary statement; no material success is implied.",
      reviewerNote: null,
    },
    {
      claimId: "claim-sba15-mcm41-baseline",
      claimText:
        "Classical SBA-15 / MCM-41 is used as a historical ordered-porosity persistence baseline.",
      claimCategory: "comparator advantage",
      linkedMaterialFamily: "Classical SBA-15 / MCM-41",
      linkedValidationGate: "not supplied",
      linkedComparatorControl:
        "Classical SBA-15 / MCM-41 persistence baseline",
      linkedEvidenceIds: [],
      linkedReferenceIds: [],
      requiredEvidenceType:
        "Traceable comparator rationale and persistence readouts",
      currentSupportStatus: "conceptual only",
      cautionNote:
        "Baseline framing is conceptual until supported by reviewed sources and controls.",
      reviewerNote: null,
    },
    {
      claimId: "claim-sba15-mcm41-retention-tested",
      claimText:
        "SBA-15 / MCM-41 organ retention and renal-boundary questions must be tested rather than assumed.",
      claimCategory: "retention",
      linkedMaterialFamily: "Classical SBA-15 / MCM-41",
      linkedValidationGate:
        "Checkpoint 5 - Material-fate recovery and mass-balance accounting",
      linkedComparatorControl:
        "Classical SBA-15 / MCM-41 persistence baseline",
      linkedEvidenceIds: [],
      linkedReferenceIds: [],
      requiredEvidenceType:
        "Organ recovery, renal-boundary burden, and residual tissue accounting",
      currentSupportStatus: "conceptual only",
      cautionNote:
        "Organ retention cannot be inferred from material class labels alone.",
      reviewerNote: null,
    },
    {
      claimId: "claim-bpmo-pmo-degradable-core",
      claimText:
        "BPMO / PMO may offer degradable porous-core logic, but terminal-product identity and mass balance require evidence.",
      claimCategory: "degradation",
      linkedMaterialFamily: "BPMO / PMO organosilica",
      linkedValidationGate:
        "Checkpoint 3 - Core degradation and terminal-product identity",
      linkedComparatorControl: "BPMO core alone",
      linkedEvidenceIds: [],
      linkedReferenceIds: [],
      requiredEvidenceType:
        "Core degradation, silicon tracking, product identity, and recovery mapping",
      currentSupportStatus: "conceptual only",
      cautionNote:
        "Degradable-core logic is a planning hypothesis until product identity and recovery are reviewed.",
      reviewerNote: null,
    },
    {
      claimId: "claim-petg-gate-evidence",
      claimText:
        "PEtG gate logic requires leakage, trigger-release, and gate-product evidence.",
      claimCategory: "gate function",
      linkedMaterialFamily: "PEtG gate",
      linkedValidationGate:
        "Checkpoint 2 - Gate stability, leakage, and triggered-release fidelity",
      linkedComparatorControl: "BPMO plus inactive or non-cleavable gate",
      linkedEvidenceIds: [],
      linkedReferenceIds: [],
      requiredEvidenceType:
        "Leakage assay, trigger-release assay, and LC-MS/MS gate-product tracking",
      currentSupportStatus: "conceptual only",
      cautionNote:
        "Trigger logic is not demonstrated without gate controls and product tracking.",
      reviewerNote: null,
    },
    {
      claimId: "claim-elh-hull-evidence",
      claimText:
        "ELH hull logic requires fusion identity, protein-corona, immune-interface, and comparator evidence.",
      claimCategory: "hull function",
      linkedMaterialFamily: "ELH hybrid vesicle",
      linkedValidationGate:
        "Checkpoint 4 - Biological interface and cellular handling",
      linkedComparatorControl: "BPMO-PEtG without ELH hull",
      linkedEvidenceIds: [],
      linkedReferenceIds: [],
      requiredEvidenceType:
        "FRET lipid-mixing, content-mixing, cryo-TEM, protein-corona, and immune-interface readouts",
      currentSupportStatus: "conceptual only",
      cautionNote:
        "Hull value must be separated from aggregation, coating artifacts, and simpler lipid comparators.",
      reviewerNote: null,
    },
    {
      claimId: "claim-blood-not-clearance",
      claimText: "Disappearance from blood is not the same as clearance.",
      claimCategory: "clearance",
      linkedMaterialFamily: "Comparator Library",
      linkedValidationGate:
        "Checkpoint 5 - Material-fate recovery and mass-balance accounting",
      linkedComparatorControl: "not supplied",
      linkedEvidenceIds: [],
      linkedReferenceIds: [],
      requiredEvidenceType:
        "Blood, excreta, organ retention, and residual tissue mapping",
      currentSupportStatus: "conceptual only",
      cautionNote:
        "Blood disappearance must be distinguished from redistribution or retention.",
      reviewerNote: null,
    },
    {
      claimId: "claim-material-mass-balance",
      claimText:
        "Material mass balance requires blood, urine, feces, organ retention, residual tissue, and unaccounted-material mapping.",
      claimCategory: "assay requirement",
      linkedMaterialFamily: "Comparator Library",
      linkedValidationGate:
        "Checkpoint 5 - Material-fate recovery and mass-balance accounting",
      linkedComparatorControl: "not supplied",
      linkedEvidenceIds: [],
      linkedReferenceIds: [],
      requiredEvidenceType:
        "Fluxus ledger with recovery mapping across compartments and excreta",
      currentSupportStatus: "conceptual only",
      cautionNote:
        "A closed material ledger requires recovery accounting, not disappearance alone.",
      reviewerNote: null,
    },
    {
      claimId: "claim-complexity-earns-place",
      claimText:
        "Complexity must earn its place against simpler comparators.",
      claimCategory: "decision logic",
      linkedMaterialFamily: "BPMO-PEtG-ELH Vimana candidate",
      linkedValidationGate: "not supplied",
      linkedComparatorControl: "Minimum comparator set",
      linkedEvidenceIds: [],
      linkedReferenceIds: [],
      requiredEvidenceType:
        "Comparator-control matrix with traceable advantage and uncertainty review",
      currentSupportStatus: "conceptual only",
      cautionNote:
        "Additional architecture layers should not be treated as evidence of value.",
      reviewerNote: null,
    },
  ];
}

export function getClaimLedgerSummary(entries: ClaimEntry[]): ClaimLedgerSummary {
  const missingEvidence = entries
    .filter((entry) => !isSafetyBoundaryClaim(entry))
    .filter((entry) => entry.linkedEvidenceIds.length === 0)
    .map((entry) => formatClaimValue(entry.claimId));
  const missingReferences = entries
    .filter((entry) => entry.linkedReferenceIds.length === 0)
    .map((entry) => formatClaimValue(entry.claimId));

  return {
    totalClaims: entries.length,
    conceptualOnlyClaims: countBySupportStatus(entries, "conceptual only"),
    unsupportedClaims: countBySupportStatus(entries, "unsupported"),
    evidenceLinkedUnreviewedClaims: countBySupportStatus(
      entries,
      "evidence-linked / unreviewed",
    ),
    reviewedClaims: countBySupportStatus(entries, "reviewed support"),
    conflictingOrRejectedClaims: entries.filter((entry) =>
      ["conflicting", "rejected"].includes(entry.currentSupportStatus),
    ).length,
    claimsMissingReferences: missingReferences,
    claimsMissingEvidence: missingEvidence,
  };
}

export function filterClaimEntries(
  entries: ClaimEntry[],
  filter: ClaimFilter,
): ClaimEntry[] {
  if (filter === "All") {
    return entries;
  }

  if (filter === "Conceptual only") {
    return entries.filter(
      (entry) => entry.currentSupportStatus === "conceptual only",
    );
  }

  if (filter === "Unsupported") {
    return entries.filter(
      (entry) => entry.currentSupportStatus === "unsupported",
    );
  }

  if (filter === "Evidence-linked / unreviewed") {
    return entries.filter(
      (entry) =>
        entry.currentSupportStatus === "evidence-linked / unreviewed",
    );
  }

  if (filter === "Reviewed") {
    return entries.filter(
      (entry) => entry.currentSupportStatus === "reviewed support",
    );
  }

  if (filter === "Conflicting / rejected") {
    return entries.filter((entry) =>
      ["conflicting", "rejected"].includes(entry.currentSupportStatus),
    );
  }

  if (filter === "Missing evidence") {
    return entries.filter(
      (entry) =>
        !isSafetyBoundaryClaim(entry) && entry.linkedEvidenceIds.length === 0,
    );
  }

  if (filter === "Missing references") {
    return entries.filter((entry) => entry.linkedReferenceIds.length === 0);
  }

  return entries.filter(isSafetyBoundaryClaim);
}

export function getClaimAuditDetail(
  entry: ClaimEntry,
  _evidenceEntries: ImportedEvidenceEntry[] = [],
  _referenceEntries: ReferenceEntry[] = [],
): ClaimAuditDetail {
  const evidenceCount = countSuppliedIds(entry.linkedEvidenceIds);
  const referenceCount = countSuppliedIds(entry.linkedReferenceIds);

  return {
    evidenceCount,
    referenceCount,
    supportNotice: getClaimSupportNotice(entry, evidenceCount, referenceCount),
  };
}

export function getClaimSupportNotice(
  entry: ClaimEntry,
  evidenceCount = entry.linkedEvidenceIds.length,
  referenceCount = entry.linkedReferenceIds.length,
): string {
  if (isSafetyBoundaryClaim(entry)) {
    return "Safety-boundary statement; it does not claim material performance.";
  }

  if (evidenceCount === 0 && referenceCount > 0) {
    return "References supplied, but no reviewed evidence linkage yet.";
  }

  if (evidenceCount === 0) {
    return "No supporting evidence supplied.";
  }

  return "Evidence IDs are linked for human review only; claims do not equal validation.";
}

export function updateClaimSupportStatus(
  entries: ClaimEntry[],
  claimId: string,
  status: ClaimSupportStatus,
): ClaimEntry[] {
  return entries.map((entry) =>
    entry.claimId === claimId
      ? { ...entry, currentSupportStatus: status }
      : entry,
  );
}

export function updateClaimReviewerNote(
  entries: ClaimEntry[],
  claimId: string,
  reviewerNote: string,
): ClaimEntry[] {
  return entries.map((entry) =>
    entry.claimId === claimId ? { ...entry, reviewerNote } : entry,
  );
}

export function getClaimsRequiringHumanReview(entries: ClaimEntry[]): ClaimEntry[] {
  return entries.filter((entry) =>
    [
      "unsupported",
      "user-supplied / unverified",
      "evidence-linked / unreviewed",
      "conflicting",
      "rejected",
    ].includes(entry.currentSupportStatus),
  );
}

export function getClaimsWithLinkedEvidence(entries: ClaimEntry[]): ClaimEntry[] {
  return entries.filter((entry) => entry.linkedEvidenceIds.length > 0);
}

export function isSafetyBoundaryClaim(entry: ClaimEntry): boolean {
  return entry.claimCategory === "safety boundary";
}

export function formatClaimValue(value: string | null): string {
  if (value === null || value.trim() === "") {
    return "not supplied";
  }

  return value;
}

export function getClaimsLedgerSearchText(): string {
  return [
    "Claims Ledger / Unsupported-Claim Audit",
    "The claims ledger tracks what the project is saying, what evidence would be required, and whether the statement is currently conceptual, unsupported, user-supplied, evidence-linked, or reviewed.",
    "Claims should not be promoted from conceptual planning to supported status without human review of evidence quality, controls, relevance, and limitations.",
    "No supporting evidence supplied.",
    "References supplied, but no reviewed evidence linkage yet.",
    ...claimCategoryValues,
    ...claimSupportStatusValues,
    ...claimFilterOptions,
    ...getDefaultClaimLedgerEntries().map((entry) => entry.claimText ?? ""),
  ].join(" ");
}

function countBySupportStatus(
  entries: ClaimEntry[],
  status: ClaimSupportStatus,
): number {
  return entries.filter((entry) => entry.currentSupportStatus === status)
    .length;
}

function countSuppliedIds(linkedIds: string[]): number {
  return linkedIds.filter((id) => formatClaimValue(id) !== "not supplied")
    .length;
}
