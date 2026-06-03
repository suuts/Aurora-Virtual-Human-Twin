import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { EvidenceQualityRubricPanel } from "./EvidenceQualityRubricPanel";
import type { ClaimEntry } from "./claimsLedgerModel";
import type { ImportedEvidenceEntry } from "./evidenceJsonModel";
import {
  buildGateEvidenceQualitySummaries,
  evidenceQualityReviewSchema,
  getClaimEvidenceQualitySummary,
  getDefaultEvidenceQualityReview,
  getEvidenceQualityRubricSearchText,
  getEvidenceQualitySummary,
  getEvidenceQualityWarnings,
  normalizeEvidenceQualityReviews,
  type EvidenceQualityReview,
} from "./evidenceQualityRubricModel";
import { getDefaultVimanaGateStatuses } from "./vimanaHarnessModel";

const evidenceEntry: ImportedEvidenceEntry = {
  assayReadoutType: "DLS / NTA",
  evidenceId: "quality-evidence-001",
  evidenceStatus: "pending",
  evidenceType: "in vitro assay",
  linkedComparatorControl: "not supplied",
  linkedMaterialLedger: "BPMO core / silicon-containing material",
  linkedValidationGate: "Gate 1: Physicochemical assembly identity",
  limitations: "user supplied placeholder; not interpreted",
  measuredEndpoint: "not supplied",
  resultValue: "not supplied",
  sourceCitationPlaceholder: "not supplied",
  title: "Quality evidence placeholder",
  uncertaintyConfidenceNote: "not supplied",
  units: null,
};

const reviewedQuality: EvidenceQualityReview = {
  ...getDefaultEvidenceQualityReview(evidenceEntry),
  comparatorSupport: "partial",
  linkedReferenceId: "ref-quality-001",
  overallReviewStatus: "usable for planning",
  reviewerNote: "reviewed for planning only",
  uncertaintyReporting: "partial",
};

const linkedClaim: ClaimEntry = {
  cautionNote: "planning claim only",
  claimCategory: "degradation",
  claimId: "claim-quality-001",
  claimText: "Quality-linked claim placeholder",
  currentSupportStatus: "unsupported",
  linkedComparatorControl: "BPMO core alone",
  linkedEvidenceIds: ["quality-evidence-001"],
  linkedMaterialFamily: "BPMO / PMO organosilica",
  linkedReferenceIds: [],
  linkedValidationGate: "Gate 1: Physicochemical assembly identity",
  requiredEvidenceType: "reviewed evidence and controls",
  reviewerNote: null,
};

describe("evidence quality rubric model", () => {
  it("rubric fields default to not assessed and not reviewed", () => {
    const review = getDefaultEvidenceQualityReview(evidenceEntry);
    const parsed = evidenceQualityReviewSchema.parse({
      linkedEvidenceId: "quality-evidence-001",
    });

    expect(review.relevanceRating).toBe("not assessed");
    expect(review.controlQuality).toBe("not assessed");
    expect(review.assaySuitability).toBe("not assessed");
    expect(review.uncertaintyReporting).toBe("not assessed");
    expect(review.reproducibilitySupport).toBe("not assessed");
    expect(review.comparatorSupport).toBe("not assessed");
    expect(review.materialFateRelevance).toBe("not assessed");
    expect(review.translationCaution).toBe("not assessed");
    expect(review.overallReviewStatus).toBe("not reviewed");
    expect(parsed.overallReviewStatus).toBe("not reviewed");
  });

  it("no evidence state renders safely", () => {
    const html = renderToStaticMarkup(
      <EvidenceQualityRubricPanel
        importedEntries={[]}
        onQualityReviewsChange={() => undefined}
      />,
    );

    expect(html).toContain("Evidence Quality Rubric");
    expect(html).toContain("No imported evidence available for review.");
  });

  it("imported evidence receives review cards", () => {
    const html = renderToStaticMarkup(
      <EvidenceQualityRubricPanel
        importedEntries={[evidenceEntry]}
        onQualityReviewsChange={() => undefined}
      />,
    );

    expect(html).toContain("Quality evidence placeholder");
    expect(html).toContain("Relevance rating");
    expect(html).toContain("Overall review status");
  });

  it("rubric summary counts reviewed and unreviewed entries", () => {
    const summary = getEvidenceQualitySummary(
      [evidenceEntry, { ...evidenceEntry, evidenceId: "quality-evidence-002" }],
      [reviewedQuality],
    );

    expect(summary.totalEvidenceEntries).toBe(2);
    expect(summary.reviewedEntries).toBe(1);
    expect(summary.notReviewedEntries).toBe(1);
    expect(summary.usableForPlanningEntries).toBe(1);
  });

  it("missing reference and comparator warnings appear", () => {
    const review = getDefaultEvidenceQualityReview(evidenceEntry);
    const warnings = getEvidenceQualityWarnings(evidenceEntry, review);

    expect(warnings).toContain("No linked reference.");
    expect(warnings).toContain("No comparator/control.");
    expect(warnings).toContain("No uncertainty note.");
  });

  it("rubric scoring does not change Vimana checkpoint statuses", () => {
    const statuses = getDefaultVimanaGateStatuses();

    normalizeEvidenceQualityReviews([evidenceEntry], [reviewedQuality]);

    expect(
      Object.values(statuses).every((status) => status === "Not evaluated"),
    ).toBe(true);
  });

  it("rubric scoring does not mark claims as reviewed support automatically", () => {
    const summary = getClaimEvidenceQualitySummary(linkedClaim, [
      reviewedQuality,
    ]);

    expect(summary.reviewedEvidenceCount).toBe(1);
    expect(linkedClaim.currentSupportStatus).toBe("unsupported");
  });

  it("gate summaries include review counts and missing quality warning", () => {
    const summaries = buildGateEvidenceQualitySummaries([evidenceEntry], []);
    const gateOne = summaries.find(
      (summary) =>
        summary.gateName === "Gate 1: Physicochemical assembly identity",
    );

    expect(gateOne?.linkedEvidenceCount).toBe(1);
    expect(gateOne?.reviewedCount).toBe(0);
    expect(gateOne?.missingQualityReviewWarning).toContain(
      "Missing quality review",
    );
  });

  it("does not introduce invented source or evidence values", () => {
    const searchText = getEvidenceQualityRubricSearchText();

    expect(searchText).not.toMatch(/\b10\.\d{4,9}\//);
    expect(searchText.toLowerCase()).not.toContain("pmid");
    expect(searchText.toLowerCase()).not.toContain("journal of");
    expect(searchText.toLowerCase()).not.toMatch(/doi[.]org[/]/);
  });
});
