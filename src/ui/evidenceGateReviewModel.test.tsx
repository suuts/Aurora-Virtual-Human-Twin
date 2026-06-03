import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { EvidenceToGateReviewPanel } from "./EvidenceToGateReviewPanel";
import {
  buildEvidenceGateReviews,
  getEvidenceGateReviewSearchText,
  getSuggestedGateReviewStatus,
} from "./evidenceGateReviewModel";
import type { ImportedEvidenceEntry } from "./evidenceJsonModel";
import {
  evaluateVimanaDecision,
  getUniformVimanaGateStatuses,
  getVimanaHarness,
} from "./vimanaHarnessModel";

const gate1Evidence: ImportedEvidenceEntry = {
  assayReadoutType: "DLS / NTA",
  evidenceId: "gate-1-entry",
  evidenceStatus: "moderate",
  evidenceType: "in vitro assay",
  linkedComparatorControl: "BPMO core alone",
  linkedMaterialLedger: "BPMO core / silicon-containing material",
  linkedValidationGate: "Gate 1: Physicochemical assembly identity",
  limitations: "user-supplied placeholder; human review pending",
  measuredEndpoint: "not supplied",
  resultValue: "not supplied",
  sourceCitationPlaceholder: "not supplied",
  title: "Gate 1 user supplied evidence placeholder",
  uncertaintyConfidenceNote: "not supplied",
  units: null,
};

function evidenceWithStatus(
  evidenceStatus: ImportedEvidenceEntry["evidenceStatus"],
): ImportedEvidenceEntry {
  return {
    ...gate1Evidence,
    evidenceId: `gate-1-${evidenceStatus ?? "null"}`,
    evidenceStatus,
  };
}

describe("evidence-to-checkpoint review workflow", () => {
  it("builds a no-evidence review for every Vimana checkpoint by default", () => {
    const harness = getVimanaHarness();
    const reviews = buildEvidenceGateReviews([], harness.gates);

    expect(reviews).toHaveLength(5);
    expect(reviews.every((review) => review.suggestedReviewStatus === "No evidence")).toBe(
      true,
    );
    expect(
      reviews.every(
        (review) =>
          review.missingEvidenceWarning ===
          "No evidence supplied for this checkpoint.",
      ),
    ).toBe(true);
  });

  it("renders linked imported evidence as user-supplied and unverified", () => {
    const html = renderToStaticMarkup(
      <EvidenceToGateReviewPanel importedEntries={[gate1Evidence]} />,
    );

    expect(html).toContain("Evidence-to-Checkpoint Review");
    expect(html).toContain("Gate 1 user supplied evidence placeholder");
    expect(html).toContain("User-supplied / unverified.");
    expect(html).toContain(
      "Human review is required before any validation status is changed.",
    );
  });

  it("shows a missing evidence warning for gates without linked entries", () => {
    const html = renderToStaticMarkup(<EvidenceToGateReviewPanel />);

    expect(html).toContain("No evidence supplied for this checkpoint.");
  });

  it("summarizes conflicting, incomplete, and ready-for-review evidence safely", () => {
    expect(getSuggestedGateReviewStatus([evidenceWithStatus("conflicting")])).toBe(
      "Evidence conflicting",
    );
    expect(getSuggestedGateReviewStatus([evidenceWithStatus("weak")])).toBe(
      "Evidence incomplete",
    );
    expect(getSuggestedGateReviewStatus([evidenceWithStatus("pending")])).toBe(
      "Evidence incomplete",
    );
    expect(getSuggestedGateReviewStatus([evidenceWithStatus("not supplied")])).toBe(
      "Evidence incomplete",
    );
    expect(getSuggestedGateReviewStatus([evidenceWithStatus("strong")])).toBe(
      "Evidence ready for human review",
    );
  });

  it("includes each gate required evidence checklist", () => {
    const harness = getVimanaHarness();
    const gate1Review = buildEvidenceGateReviews([], harness.gates)[0];

    expect(gate1Review.requiredEvidenceChecklist).toEqual([
      "DLS",
      "NTA",
      "zeta potential",
      "cryo-TEM / TEM",
      "nitrogen sorption",
      "FTIR / XPS",
      "TGA",
      "payload loading/recovery",
    ]);
  });

  it("does not automatically change manual gate statuses", () => {
    const harness = getVimanaHarness();
    const statuses = getUniformVimanaGateStatuses("Warn", harness.gates);
    const before = evaluateVimanaDecision(statuses, harness.gates);

    buildEvidenceGateReviews([gate1Evidence], harness.gates);

    expect(evaluateVimanaDecision(statuses, harness.gates)).toEqual(before);
  });

  it("does not include clinical validation language", () => {
    const searchText = getEvidenceGateReviewSearchText([gate1Evidence]).toLowerCase();

    expect(searchText).not.toContain("clinically validated");
    expect(searchText).not.toContain("clinical validation");
    expect(searchText).not.toContain("validated for clinical");
    expect(searchText).not.toContain("product claim");
  });
});
