import { z } from "zod";
import {
  formatEvidenceValue,
  type ImportedEvidenceEntry,
} from "./evidenceJsonModel";
import type { ReferenceEntry } from "./referenceRegistryModel";
import type { ClaimEntry } from "./claimsLedgerModel";
import { getVimanaHarness } from "./vimanaHarnessModel";

export const relevanceRatingValues = [
  "not assessed",
  "low",
  "moderate",
  "high",
] as const;

export const qualityRatingValues = [
  "not assessed",
  "weak",
  "partial",
  "adequate",
] as const;

export const reportingRatingValues = [
  "not assessed",
  "absent",
  "partial",
  "adequate",
] as const;

export const translationCautionValues = [
  "not assessed",
  "low concern",
  "moderate concern",
  "high concern",
] as const;

export const evidenceQualityReviewStatusValues = [
  "not reviewed",
  "insufficient",
  "needs follow-up",
  "usable for planning",
  "strong but still non-validating",
  "conflicting",
  "rejected",
] as const;

export type RelevanceRating = (typeof relevanceRatingValues)[number];
export type QualityRating = (typeof qualityRatingValues)[number];
export type ReportingRating = (typeof reportingRatingValues)[number];
export type TranslationCaution = (typeof translationCautionValues)[number];
export type EvidenceQualityReviewStatus =
  (typeof evidenceQualityReviewStatusValues)[number];

const nullableTextSchema = z.string().nullable().optional().default(null);

export const evidenceQualityReviewSchema = z.object({
  assaySuitability: z.enum(qualityRatingValues).optional().default("not assessed"),
  comparatorSupport: z
    .enum(reportingRatingValues)
    .optional()
    .default("not assessed"),
  controlQuality: z.enum(qualityRatingValues).optional().default("not assessed"),
  linkedClaimId: nullableTextSchema,
  linkedEvidenceId: nullableTextSchema,
  linkedReferenceId: nullableTextSchema,
  linkedValidationGate: nullableTextSchema,
  materialFateRelevance: z
    .enum(relevanceRatingValues)
    .optional()
    .default("not assessed"),
  overallReviewStatus: z
    .enum(evidenceQualityReviewStatusValues)
    .optional()
    .default("not reviewed"),
  relevanceRating: z
    .enum(relevanceRatingValues)
    .optional()
    .default("not assessed"),
  reproducibilitySupport: z
    .enum(reportingRatingValues)
    .optional()
    .default("not assessed"),
  reviewId: nullableTextSchema,
  reviewerNote: nullableTextSchema,
  translationCaution: z
    .enum(translationCautionValues)
    .optional()
    .default("not assessed"),
  uncertaintyReporting: z
    .enum(reportingRatingValues)
    .optional()
    .default("not assessed"),
});

export type EvidenceQualityReview = z.infer<
  typeof evidenceQualityReviewSchema
>;

export interface EvidenceQualitySummary {
  conflictingOrRejectedEntries: number;
  entriesMissingComparatorSupport: number;
  entriesMissingReferences: number;
  entriesMissingUncertaintyReporting: number;
  insufficientEntries: number;
  notReviewedEntries: number;
  reviewedEntries: number;
  totalEvidenceEntries: number;
  usableForPlanningEntries: number;
}

export interface GateEvidenceQualitySummary {
  gateName: string;
  insufficientConflictingRejected: number;
  linkedEvidenceCount: number;
  missingQualityReviewWarning: string;
  reviewedCount: number;
  usableForPlanningCount: number;
}

export interface ClaimEvidenceQualitySummary {
  linkedEvidenceCount: number;
  qualityStatusSummary: string[];
  reviewedEvidenceCount: number;
  unreviewedEvidenceCount: number;
  warning: string;
}

export function getDefaultEvidenceQualityReview(
  evidence: ImportedEvidenceEntry,
  index = 0,
): EvidenceQualityReview {
  const evidenceId = formatEvidenceValue(evidence.evidenceId);

  return {
    reviewId: `quality-review-${evidenceId === "not supplied" ? index + 1 : evidenceId}`,
    linkedEvidenceId: evidenceId,
    linkedReferenceId: formatEvidenceValue(evidence.sourceCitationPlaceholder),
    linkedValidationGate: formatEvidenceValue(evidence.linkedValidationGate),
    linkedClaimId: "not supplied",
    reviewerNote: null,
    relevanceRating: "not assessed",
    controlQuality: "not assessed",
    assaySuitability: "not assessed",
    uncertaintyReporting: "not assessed",
    reproducibilitySupport: "not assessed",
    comparatorSupport: "not assessed",
    materialFateRelevance: "not assessed",
    translationCaution: "not assessed",
    overallReviewStatus: "not reviewed",
  };
}

export function normalizeEvidenceQualityReviews(
  evidenceEntries: ImportedEvidenceEntry[],
  reviews: EvidenceQualityReview[] = [],
): EvidenceQualityReview[] {
  const reviewsByEvidenceId = new Map(
    reviews.map((review) => [
      formatEvidenceQualityValue(review.linkedEvidenceId),
      review,
    ]),
  );

  return evidenceEntries.map((evidence, index) => {
    const evidenceId = formatEvidenceValue(evidence.evidenceId);
    const savedReview = reviewsByEvidenceId.get(evidenceId);

    return savedReview ?? getDefaultEvidenceQualityReview(evidence, index);
  });
}

export function updateEvidenceQualityReview(
  reviews: EvidenceQualityReview[],
  updatedReview: EvidenceQualityReview,
): EvidenceQualityReview[] {
  const updatedEvidenceId = formatEvidenceQualityValue(
    updatedReview.linkedEvidenceId,
  );
  const nextReviews = reviews.filter(
    (review) =>
      formatEvidenceQualityValue(review.linkedEvidenceId) !== updatedEvidenceId,
  );

  return [...nextReviews, updatedReview];
}

export function getEvidenceQualitySummary(
  evidenceEntries: ImportedEvidenceEntry[],
  reviews: EvidenceQualityReview[] = [],
): EvidenceQualitySummary {
  const normalizedReviews = normalizeEvidenceQualityReviews(
    evidenceEntries,
    reviews,
  );

  return {
    totalEvidenceEntries: evidenceEntries.length,
    reviewedEntries: normalizedReviews.filter(isReviewedQualityStatus).length,
    notReviewedEntries: normalizedReviews.filter(
      (review) => review.overallReviewStatus === "not reviewed",
    ).length,
    insufficientEntries: normalizedReviews.filter(
      (review) => review.overallReviewStatus === "insufficient",
    ).length,
    usableForPlanningEntries: normalizedReviews.filter(
      (review) => review.overallReviewStatus === "usable for planning",
    ).length,
    conflictingOrRejectedEntries: normalizedReviews.filter((review) =>
      ["conflicting", "rejected"].includes(review.overallReviewStatus),
    ).length,
    entriesMissingReferences: normalizedReviews.filter((review) =>
      isNotSupplied(review.linkedReferenceId),
    ).length,
    entriesMissingComparatorSupport: normalizedReviews.filter((review) =>
      ["not assessed", "absent"].includes(review.comparatorSupport),
    ).length,
    entriesMissingUncertaintyReporting: normalizedReviews.filter((review) =>
      ["not assessed", "absent"].includes(review.uncertaintyReporting),
    ).length,
  };
}

export function getEvidenceQualityWarnings(
  evidence: ImportedEvidenceEntry,
  review: EvidenceQualityReview,
): string[] {
  const warnings: string[] = [];

  if (isNotSupplied(review.linkedReferenceId)) {
    warnings.push("No linked reference.");
  }

  if (isNotSupplied(evidence.linkedComparatorControl)) {
    warnings.push("No comparator/control.");
  }

  if (
    isNotSupplied(evidence.uncertaintyConfidenceNote) ||
    ["not assessed", "absent"].includes(review.uncertaintyReporting)
  ) {
    warnings.push("No uncertainty note.");
  }

  if (
    isNotSupplied(evidence.linkedValidationGate) ||
    review.relevanceRating === "not assessed" ||
    review.relevanceRating === "low"
  ) {
    warnings.push("No relevance to selected gate.");
  }

  if (formatEvidenceValue(evidence.evidenceType) === "animal legacy data") {
    warnings.push(
      "Animal-only or legacy evidence cannot alone validate human relevance.",
    );
  }

  if (formatEvidenceValue(evidence.evidenceType) === "computational estimate") {
    warnings.push(
      "Computational estimate requires experimental or literature grounding.",
    );
  }

  warnings.push("User-supplied evidence requires human verification.");

  return warnings;
}

export function buildGateEvidenceQualitySummaries(
  evidenceEntries: ImportedEvidenceEntry[],
  reviews: EvidenceQualityReview[] = [],
): GateEvidenceQualitySummary[] {
  const normalizedReviews = normalizeEvidenceQualityReviews(
    evidenceEntries,
    reviews,
  );

  return getVimanaHarness().gates.map((gate) => {
    const linkedEvidence = evidenceEntries.filter(
      (entry) => formatEvidenceValue(entry.linkedValidationGate) === gate.name,
    );
    const linkedReviews = normalizedReviews.filter((review) =>
      linkedEvidence.some(
        (entry) =>
          formatEvidenceValue(entry.evidenceId) ===
          formatEvidenceQualityValue(review.linkedEvidenceId),
      ),
    );
    const missingReviews = linkedReviews.filter(
      (review) => review.overallReviewStatus === "not reviewed",
    ).length;
    const insufficientConflictingRejected = linkedReviews.filter((review) =>
      ["insufficient", "conflicting", "rejected"].includes(
        review.overallReviewStatus,
      ),
    ).length;

    return {
      gateName: gate.name,
      linkedEvidenceCount: linkedEvidence.length,
      reviewedCount: linkedReviews.filter(isReviewedQualityStatus).length,
      usableForPlanningCount: linkedReviews.filter(
        (review) => review.overallReviewStatus === "usable for planning",
      ).length,
      insufficientConflictingRejected,
      missingQualityReviewWarning:
        linkedEvidence.length === 0
          ? "No linked evidence quality review needed until evidence is supplied."
          : missingReviews > 0
            ? "Missing quality review for one or more linked evidence entries."
            : "Quality review annotations are present, but they do not validate this gate.",
    };
  });
}

export function getClaimEvidenceQualitySummary(
  claim: ClaimEntry,
  reviews: EvidenceQualityReview[] = [],
): ClaimEvidenceQualitySummary {
  const linkedReviews = reviews.filter((review) =>
    claim.linkedEvidenceIds.includes(
      formatEvidenceQualityValue(review.linkedEvidenceId),
    ),
  );
  const reviewedEvidence = linkedReviews.filter(isReviewedQualityStatus);
  const unreviewedEvidence = linkedReviews.filter(
    (review) => review.overallReviewStatus === "not reviewed",
  );
  const statuses = Array.from(
    new Set(linkedReviews.map((review) => review.overallReviewStatus)),
  );

  return {
    linkedEvidenceCount: claim.linkedEvidenceIds.length,
    reviewedEvidenceCount: reviewedEvidence.length,
    unreviewedEvidenceCount: unreviewedEvidence.length,
    qualityStatusSummary: statuses.length > 0 ? statuses : ["not reviewed"],
    warning:
      claim.linkedEvidenceIds.length > 0 &&
      reviewedEvidence.length === 0
        ? "Linked evidence is unreviewed; claim support must not be promoted."
        : "Evidence quality annotations do not automatically support this claim.",
  };
}

export function isReviewedQualityStatus(review: EvidenceQualityReview): boolean {
  return review.overallReviewStatus !== "not reviewed";
}

export function formatEvidenceQualityValue(value: string | null): string {
  if (value === null || value.trim() === "") {
    return "not supplied";
  }

  return value;
}

export function getEvidenceQualityRubricSearchText(): string {
  return [
    "Evidence Quality Rubric",
    "This rubric helps reviewers assess whether supplied evidence is relevant, controlled, reproducible, and interpretable. It does not validate the candidate or automatically change validation checkpoint status.",
    "Rubric scores are reviewer annotations only. They do not create validation, regulatory qualification, or clinical evidence.",
    "No imported evidence available for review.",
    "No linked reference.",
    "No comparator/control.",
    "No uncertainty note.",
    "User-supplied evidence requires human verification.",
    ...relevanceRatingValues,
    ...qualityRatingValues,
    ...reportingRatingValues,
    ...translationCautionValues,
    ...evidenceQualityReviewStatusValues,
  ].join(" ");
}

function isNotSupplied(value: string | null): boolean {
  return formatEvidenceQualityValue(value) === "not supplied";
}
