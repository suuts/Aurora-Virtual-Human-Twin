import {
  formatEvidenceStatus,
  formatEvidenceValue,
  type ImportedEvidenceEntry,
} from "./evidenceJsonModel";
import {
  getVimanaCheckpointDisplayName,
  getVimanaHarness,
  type VimanaGate,
} from "./vimanaHarnessModel";

export type EvidenceGateReviewStatus =
  | "No evidence"
  | "Evidence incomplete"
  | "Evidence conflicting"
  | "Evidence ready for human review";

export interface EvidenceGateReview {
  evidenceStatusSummary: string[];
  gateName: string;
  linkedEvidenceEntries: ImportedEvidenceEntry[];
  missingEvidenceWarning: string;
  requiredEvidenceChecklist: string[];
  suggestedReviewStatus: EvidenceGateReviewStatus;
}

export function getEvidenceEntriesForGate(
  entries: ImportedEvidenceEntry[],
  gateName: string,
): ImportedEvidenceEntry[] {
  return entries.filter(
    (entry) => formatEvidenceValue(entry.linkedValidationGate) === gateName,
  );
}

export function getSuggestedGateReviewStatus(
  linkedEvidenceEntries: ImportedEvidenceEntry[],
): EvidenceGateReviewStatus {
  if (linkedEvidenceEntries.length === 0) {
    return "No evidence";
  }

  const statuses = linkedEvidenceEntries.map((entry) =>
    formatEvidenceValue(entry.evidenceStatus).toLowerCase(),
  );

  if (statuses.includes("conflicting")) {
    return "Evidence conflicting";
  }

  if (
    statuses.some((status) =>
      ["not supplied", "pending", "weak", "unknown"].includes(status),
    )
  ) {
    return "Evidence incomplete";
  }

  return "Evidence ready for human review";
}

export function getEvidenceStatusSummary(
  linkedEvidenceEntries: ImportedEvidenceEntry[],
): string[] {
  if (linkedEvidenceEntries.length === 0) {
    return ["Not supplied"];
  }

  return Array.from(
    new Set(
      linkedEvidenceEntries.map((entry) =>
        formatEvidenceStatus(entry.evidenceStatus),
      ),
    ),
  );
}

export function getGateEvidenceWarning(
  linkedEvidenceEntries: ImportedEvidenceEntry[],
): string {
  const suggestedStatus = getSuggestedGateReviewStatus(linkedEvidenceEntries);

  if (suggestedStatus === "No evidence") {
    return "No evidence supplied for this checkpoint.";
  }

  if (suggestedStatus === "Evidence conflicting") {
    return "Linked evidence is user-supplied, unverified, and contains conflicting status labels.";
  }

  if (suggestedStatus === "Evidence incomplete") {
    return "Linked evidence is present but incomplete, weak, pending, or not supplied.";
  }

  return "Linked evidence may be ready for human review, but it remains user-supplied and unverified.";
}

export function buildEvidenceGateReviews(
  entries: ImportedEvidenceEntry[],
  gates: VimanaGate[] = getVimanaHarness().gates,
): EvidenceGateReview[] {
  return gates.map((gate) => {
    const linkedEvidenceEntries = getEvidenceEntriesForGate(entries, gate.name);

    return {
      gateName: gate.name,
      linkedEvidenceEntries,
      evidenceStatusSummary: getEvidenceStatusSummary(linkedEvidenceEntries),
      missingEvidenceWarning: getGateEvidenceWarning(linkedEvidenceEntries),
      requiredEvidenceChecklist: gate.requiredEvidence,
      suggestedReviewStatus: getSuggestedGateReviewStatus(linkedEvidenceEntries),
    };
  });
}

export function getEvidenceGateReviewSearchText(
  entries: ImportedEvidenceEntry[] = [],
): string {
  const reviews = buildEvidenceGateReviews(entries);

  return [
    "Evidence-to-Checkpoint Review",
    "Evidence review is not validation.",
    "User-supplied / unverified.",
    "No evidence supplied for this checkpoint.",
    "Human review is required before any validation status is changed.",
    ...reviews.flatMap((review) => [
      review.gateName,
      getVimanaCheckpointDisplayName(review.gateName),
      review.suggestedReviewStatus,
      review.missingEvidenceWarning,
      ...review.evidenceStatusSummary,
      ...review.requiredEvidenceChecklist,
      ...review.linkedEvidenceEntries.flatMap((entry) => [
        formatEvidenceValue(entry.title),
        formatEvidenceValue(entry.evidenceType),
        formatEvidenceStatus(entry.evidenceStatus),
        formatEvidenceValue(entry.sourceCitationPlaceholder),
        formatEvidenceValue(entry.limitations),
      ]),
    ]),
  ].join(" ");
}
