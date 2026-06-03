import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ClaimsLedgerPanel } from "./ClaimsLedgerPanel";
import type { ImportedEvidenceEntry } from "./evidenceJsonModel";
import type { ReferenceEntry } from "./referenceRegistryModel";
import {
  filterClaimEntries,
  getClaimLedgerSummary,
  getClaimSupportNotice,
  getClaimsLedgerSearchText,
  getDefaultClaimLedgerEntries,
  updateClaimSupportStatus,
  type ClaimEntry,
} from "./claimsLedgerModel";
import { getDefaultVimanaGateStatuses } from "./vimanaHarnessModel";

const evidenceEntry: ImportedEvidenceEntry = {
  assayReadoutType: "DLS / NTA",
  evidenceId: "claim-evidence-001",
  evidenceStatus: "pending",
  evidenceType: "in vitro assay",
  linkedComparatorControl: "BPMO core alone",
  linkedMaterialLedger: "BPMO core / silicon-containing material",
  linkedValidationGate: "Gate 3: Core degradation and product identity",
  limitations: "user supplied placeholder; not interpreted",
  measuredEndpoint: "not supplied",
  resultValue: "not supplied",
  sourceCitationPlaceholder: "ref-claim-001",
  title: "Claim evidence placeholder",
  uncertaintyConfidenceNote: "not supplied",
  units: null,
};

const referenceEntry: ReferenceEntry = {
  authorsOrOrganization: "not supplied",
  citationText: "not supplied",
  doi: "not supplied",
  limitationsNotes: "user supplied; source not reviewed",
  linkedComparatorControl: "BPMO core alone",
  linkedEvidenceIds: ["claim-evidence-001"],
  linkedMaterialFamily: "BPMO / PMO organosilica",
  linkedValidationGate: "Gate 3: Core degradation and product identity",
  referenceId: "ref-claim-001",
  sourceType: "internal note",
  title: "Claim reference placeholder",
  url: "not supplied",
  verificationStatus: "user-supplied / unverified",
  year: "not supplied",
};

function makeClaim(overrides: Partial<ClaimEntry> = {}): ClaimEntry {
  return {
    cautionNote: "planning claim only",
    claimCategory: "degradation",
    claimId: "claim-test-001",
    claimText: "Test claim requires human review",
    currentSupportStatus: "unsupported",
    linkedComparatorControl: "BPMO core alone",
    linkedEvidenceIds: [],
    linkedMaterialFamily: "BPMO / PMO organosilica",
    linkedReferenceIds: [],
    linkedValidationGate: "Gate 3: Core degradation and product identity",
    requiredEvidenceType: "reviewed evidence and controls",
    reviewerNote: null,
    ...overrides,
  };
}

describe("claims ledger and unsupported-claim audit", () => {
  it("renders built-in conceptual claims", () => {
    const html = renderToStaticMarkup(
      <ClaimsLedgerPanel
        claimEntries={getDefaultClaimLedgerEntries()}
        onClaimEntriesChange={() => undefined}
      />,
    );

    expect(html).toContain("Claims Ledger / Unsupported-Claim Audit");
    expect(html).toContain("Unsupported Claims Summary");
    expect(html).toContain("BPMO-PEtG-ELH is theoretical only.");
    expect(html).toContain(
      "Complexity must earn its place against simpler comparators.",
    );
  });

  it("unsupported claims show No supporting evidence supplied", () => {
    const claim = makeClaim();
    const html = renderToStaticMarkup(
      <ClaimsLedgerPanel
        claimEntries={[claim]}
        onClaimEntriesChange={() => undefined}
      />,
    );

    expect(html).toContain("No supporting evidence supplied.");
  });

  it("references alone do not mark claims as supported", () => {
    const claim = makeClaim({
      linkedReferenceIds: ["ref-claim-001"],
    });

    expect(getClaimSupportNotice(claim)).toBe(
      "References supplied, but no reviewed evidence linkage yet.",
    );
    expect(claim.currentSupportStatus).toBe("unsupported");
  });

  it("claim statuses do not change Vimana checkpoint statuses", () => {
    const gateStatuses = getDefaultVimanaGateStatuses();
    const updatedClaims = updateClaimSupportStatus(
      [makeClaim()],
      "claim-test-001",
      "reviewed support",
    );

    expect(updatedClaims[0].currentSupportStatus).toBe("reviewed support");
    expect(
      Object.values(gateStatuses).every((status) => status === "Not evaluated"),
    ).toBe(true);
  });

  it("claims summary counts conceptual, unsupported, evidence-linked, reviewed, and conflicting states", () => {
    const summary = getClaimLedgerSummary([
      makeClaim({ claimId: "claim-concept", currentSupportStatus: "conceptual only" }),
      makeClaim({ claimId: "claim-unsupported", currentSupportStatus: "unsupported" }),
      makeClaim({
        claimId: "claim-linked",
        currentSupportStatus: "evidence-linked / unreviewed",
        linkedEvidenceIds: ["claim-evidence-001"],
      }),
      makeClaim({ claimId: "claim-reviewed", currentSupportStatus: "reviewed support" }),
      makeClaim({ claimId: "claim-conflicting", currentSupportStatus: "conflicting" }),
      makeClaim({ claimId: "claim-rejected", currentSupportStatus: "rejected" }),
    ]);

    expect(summary.totalClaims).toBe(6);
    expect(summary.conceptualOnlyClaims).toBe(1);
    expect(summary.unsupportedClaims).toBe(1);
    expect(summary.evidenceLinkedUnreviewedClaims).toBe(1);
    expect(summary.reviewedClaims).toBe(1);
    expect(summary.conflictingOrRejectedClaims).toBe(2);
    expect(summary.claimsMissingEvidence).toContain("claim-unsupported");
  });

  it("filters missing evidence and reviewed claims safely", () => {
    const entries = [
      makeClaim({ claimId: "claim-missing" }),
      makeClaim({
        claimId: "claim-linked",
        currentSupportStatus: "reviewed support",
        linkedEvidenceIds: ["claim-evidence-001"],
      }),
    ];

    expect(filterClaimEntries(entries, "Missing evidence")).toHaveLength(1);
    expect(filterClaimEntries(entries, "Reviewed")).toHaveLength(1);
  });

  it("linked evidence and reference counts render without implying support", () => {
    const claim = makeClaim({
      currentSupportStatus: "evidence-linked / unreviewed",
      linkedEvidenceIds: ["claim-evidence-001"],
      linkedReferenceIds: ["ref-claim-001"],
    });
    const html = renderToStaticMarkup(
      <ClaimsLedgerPanel
        claimEntries={[claim]}
        evidenceEntries={[evidenceEntry]}
        onClaimEntriesChange={() => undefined}
        referenceEntries={[referenceEntry]}
      />,
    );

    expect(html).toContain("Linked evidence count");
    expect(html).toContain("Linked reference count");
    expect(html).toContain(
      "Evidence IDs are linked for human review only; claims do not equal validation.",
    );
  });

  it("does not introduce fake DOI, citation, or evidence values", () => {
    const searchText = getClaimsLedgerSearchText();

    expect(searchText).not.toMatch(/\b10\.\d{4,9}\//);
    expect(searchText.toLowerCase()).not.toContain("pmid");
    expect(searchText.toLowerCase()).not.toContain("journal of");
    expect(searchText.toLowerCase()).not.toMatch(/doi[.]org[/]/);
  });
});
