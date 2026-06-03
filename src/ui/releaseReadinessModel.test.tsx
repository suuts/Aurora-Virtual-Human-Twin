import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ReleaseReadinessPanel } from "./ReleaseReadinessPanel";
import {
  evaluateReleaseReadiness,
  getDefaultReleaseReadinessStatuses,
  getReleaseBlockingItems,
  getReleaseReadinessSearchText,
  releaseChecklistItems,
  updateReleaseReadinessStatus,
} from "./releaseReadinessModel";
import { getDefaultVimanaGateStatuses } from "./vimanaHarnessModel";
import { getDefaultClaimLedgerEntries } from "./claimsLedgerModel";
import { getDefaultEvidenceQualityReview } from "./evidenceQualityRubricModel";
import type { ImportedEvidenceEntry } from "./evidenceJsonModel";

const evidenceEntry: ImportedEvidenceEntry = {
  assayReadoutType: "DLS / NTA",
  evidenceId: "release-evidence-001",
  evidenceStatus: "pending",
  evidenceType: "in vitro assay",
  linkedComparatorControl: "not supplied",
  linkedMaterialLedger: "not supplied",
  linkedValidationGate: "Gate 1: Physicochemical assembly identity",
  limitations: "not supplied",
  measuredEndpoint: "not supplied",
  resultValue: "not supplied",
  sourceCitationPlaceholder: "not supplied",
  title: "Release audit evidence placeholder",
  uncertaintyConfidenceNote: "not supplied",
  units: null,
};

describe("public release readiness and safety audit", () => {
  it("checklist defaults to Not checked and private prototype only", () => {
    const statuses = getDefaultReleaseReadinessStatuses();
    const evaluation = evaluateReleaseReadiness(statuses);

    expect(Object.values(statuses).every((status) => status === "Not checked")).toBe(
      true,
    );
    expect(evaluation.state).toBe("Private prototype only");
  });

  it("blocker status produces Public release blocked", () => {
    const statuses = updateReleaseReadinessStatus(
      getDefaultReleaseReadinessStatuses(),
      "no-fake-evidence",
      "Blocker",
    );

    expect(evaluateReleaseReadiness(statuses).state).toBe(
      "Public release blocked",
    );
  });

  it("needs-work status produces Internal collaborator review", () => {
    const statuses = updateReleaseReadinessStatus(
      getDefaultReleaseReadinessStatuses(),
      "license-selected",
      "Needs work",
    );

    expect(evaluateReleaseReadiness(statuses).state).toBe(
      "Internal collaborator review",
    );
  });

  it("all pass produces Public preview candidate", () => {
    const statuses = Object.fromEntries(
      releaseChecklistItems.map((item) => [item.id, "Pass" as const]),
    );

    expect(evaluateReleaseReadiness(statuses).state).toBe(
      "Public preview candidate",
    );
  });

  it("release blockers are listed in the Why release may be blocked section", () => {
    const statuses = {
      ...getDefaultReleaseReadinessStatuses(),
      "license-selected": "Needs work" as const,
      "no-fake-evidence": "Blocker" as const,
    };
    const html = renderToStaticMarkup(
      <ReleaseReadinessPanel
        onStatusesChange={() => undefined}
        statuses={statuses}
      />,
    );

    expect(getReleaseBlockingItems(statuses)).toHaveLength(2);
    expect(html).toContain("Why release may be blocked");
    expect(html).toContain("license selected: Needs work");
    expect(html).toContain("no fake evidence: Blocker");
  });

  it("private collaborator note is present", () => {
    const html = renderToStaticMarkup(
      <ReleaseReadinessPanel
        onStatusesChange={() => undefined}
        statuses={getDefaultReleaseReadinessStatuses()}
      />,
    );

    expect(html).toContain("Private collaborator onboarding");
    expect(html).toContain(
      "Trusted collaborators may be added privately before public release. They should read README, DISCLAIMER, CONTRIBUTING, AGENTS.md, and the scientific boundaries documentation before contributing.",
    );
  });

  it("repository governance checks include AGENTS and contributor quickstart", () => {
    const html = renderToStaticMarkup(
      <ReleaseReadinessPanel
        onStatusesChange={() => undefined}
        statuses={getDefaultReleaseReadinessStatuses()}
      />,
    );

    expect(html).toContain("AGENTS.md present");
    expect(html).toContain("docs/CONTRIBUTOR_QUICKSTART.md present");
    expect(html).toContain("3D model asset policy present");
    expect(html).toContain("manual repository check");
  });

  it("before-public checklist is visible", () => {
    const html = renderToStaticMarkup(
      <ReleaseReadinessPanel
        onStatusesChange={() => undefined}
        statuses={getDefaultReleaseReadinessStatuses()}
      />,
    );

    expect(html).toContain("Before making public");
    expect(html).toContain("choose final license");
    expect(html).toContain("verify npm.cmd test passes");
    expect(html).toContain("review public safety language");
    expect(html).toContain("review 3D model asset policy");
  });

  it("includes 3D model asset public-release checks", () => {
    const searchText = getReleaseReadinessSearchText();

    expect(searchText).toContain("3D model asset policy present");
    expect(searchText).toContain("no unlicensed 3D assets committed");
    expect(searchText).toContain("no patient-identifiable 3D data present");
    expect(searchText).toContain("model attribution reviewed");
    expect(searchText).toContain("external models approved before public release");
  });

  it("includes local data privacy and reset readiness checks", () => {
    const searchText = getReleaseReadinessSearchText();

    expect(searchText).toContain("local data privacy panel present");
    expect(searchText).toContain("reset controls present");
    expect(searchText).toContain("no private data warning present");
    expect(searchText).toContain("before-sharing checklist present");
  });

  it("release readiness does not change gate, claim, or evidence review statuses", () => {
    const gateStatuses = getDefaultVimanaGateStatuses();
    const claimEntries = getDefaultClaimLedgerEntries();
    const review = getDefaultEvidenceQualityReview(evidenceEntry);

    evaluateReleaseReadiness({
      ...getDefaultReleaseReadinessStatuses(),
      "no-fake-evidence": "Blocker",
    });

    expect(
      Object.values(gateStatuses).every((status) => status === "Not evaluated"),
    ).toBe(true);
    expect(claimEntries[0].currentSupportStatus).toBe("reviewed support");
    expect(review.overallReviewStatus).toBe("not reviewed");
  });

  it("does not introduce invented source or evidence values", () => {
    const searchText = getReleaseReadinessSearchText();

    expect(searchText).not.toMatch(/\b10\.\d{4,9}\//);
    expect(searchText.toLowerCase()).not.toContain("pmid");
    expect(searchText.toLowerCase()).not.toContain("journal of");
    expect(searchText.toLowerCase()).not.toMatch(/doi[.]org[/]/);
  });

  it("does not introduce clinical validation claims", () => {
    const searchText = getReleaseReadinessSearchText().toLowerCase();

    expect(searchText).not.toContain("clinically validated");
    expect(searchText).not.toContain("validated for clinical");
    expect(searchText).not.toContain("proves clinical validation");
  });
});
