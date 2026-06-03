import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ReviewReportExportPanel } from "./ReviewReportExportPanel";
import type { ImportedEvidenceEntry } from "./evidenceJsonModel";
import type { ReferenceEntry } from "./referenceRegistryModel";
import type { ClaimEntry } from "./claimsLedgerModel";
import type { EvidenceQualityReview } from "./evidenceQualityRubricModel";
import type { ModelAssetMetadata } from "./models/modelAssetRegistryModel";
import type { CompoundRegistryEntry } from "./compounds/compoundRegistryModel";
import { blankNanocarrierParameterPack } from "./nanocarriers/nanocarrierParameterPackModel";
import { getDefaultReleaseReadinessStatuses } from "./releaseReadinessModel";
import {
  generateMarkdownReviewReport,
  normalizeReportSession,
  REVIEW_REPORT_DISCLAIMER,
  reviewReportContentChecklist,
} from "./reviewReportModel";
import {
  getDefaultPlanningSessionState,
  type PlanningSessionState,
} from "./sessionBundleModel";
import {
  evaluateVimanaDecision,
  getVimanaHarness,
} from "./vimanaHarnessModel";

const evidenceEntry: ImportedEvidenceEntry = {
  assayReadoutType: "DLS / NTA",
  evidenceId: "report-entry-001",
  evidenceStatus: "moderate",
  evidenceType: "in vitro assay",
  linkedComparatorControl: "BPMO core alone",
  linkedMaterialLedger: "BPMO core / silicon-containing material",
  linkedValidationGate: "Gate 1: Physicochemical assembly identity",
  limitations: "user supplied; not interpreted",
  measuredEndpoint: "not supplied",
  resultValue: "not supplied",
  sourceCitationPlaceholder: "ref-report-001",
  title: "Report evidence placeholder",
  uncertaintyConfidenceNote: "not supplied",
  units: null,
};

const referenceEntry: ReferenceEntry = {
  authorsOrOrganization: "not supplied",
  citationText: "not supplied",
  doi: "not supplied",
  limitationsNotes: "user supplied; source not reviewed",
  linkedComparatorControl: "BPMO core alone",
  linkedEvidenceIds: ["report-entry-001"],
  linkedMaterialFamily: "BPMO / PMO organosilica",
  linkedValidationGate: "Gate 1: Physicochemical assembly identity",
  referenceId: "ref-report-001",
  sourceType: "internal note",
  title: "Report reference placeholder",
  url: "not supplied",
  verificationStatus: "needs review",
  year: "not supplied",
};

const claimEntry: ClaimEntry = {
  cautionNote: "planning claim; not validation",
  claimCategory: "degradation",
  claimId: "claim-report-001",
  claimText: "Report claim placeholder requires human review",
  currentSupportStatus: "unsupported",
  linkedComparatorControl: "BPMO core alone",
  linkedEvidenceIds: [],
  linkedMaterialFamily: "BPMO / PMO organosilica",
  linkedReferenceIds: [],
  linkedValidationGate: "Gate 3: Core degradation and product identity",
  requiredEvidenceType: "reviewed evidence and controls",
  reviewerNote: "claim reviewer note",
};

const qualityReview: EvidenceQualityReview = {
  assaySuitability: "partial",
  comparatorSupport: "partial",
  controlQuality: "partial",
  linkedClaimId: "claim-report-001",
  linkedEvidenceId: "report-entry-001",
  linkedReferenceId: "ref-report-001",
  linkedValidationGate: "Gate 1: Physicochemical assembly identity",
  materialFateRelevance: "moderate",
  overallReviewStatus: "usable for planning",
  relevanceRating: "moderate",
  reproducibilitySupport: "partial",
  reviewId: "quality-report-001",
  reviewerNote: "quality reviewer note for report",
  translationCaution: "moderate concern",
  uncertaintyReporting: "partial",
};

const compoundRegistryEntry: CompoundRegistryEntry = {
  aliases: ["Report registry alias"],
  compoundClass: "user-supplied planning metadata",
  compoundId: "compound-report-001",
  displayName: "Report compound placeholder",
  educationalModelParameters: {
    absorptionRate: "not supplied",
    bioavailability: "not supplied",
    clearance: "not supplied",
    fractionUnbound: "not supplied",
    halfLife: "not supplied",
    logP: "not supplied",
    molecularWeight: "not supplied",
    notes: "external identifiers only; no educational model parameters supplied",
    pKa: "not supplied",
    volumeOfDistribution: "not supplied",
  },
  externalIds: {
    casNumber: null,
    chemblId: "CHEMBL-placeholder-report",
    drugbankId: null,
    pubchemCid: null,
    unii: null,
  },
  limitations: "user-supplied placeholder only; not validated",
  linkedEvidence: [],
  linkedReferences: [],
  parameterProvenance: "user-supplied / unverified",
  routeSupport: {
    IV: null,
    oral: null,
    other: null,
  },
  verificationStatus: "user-supplied / unverified",
};

const modelAssetEntry: ModelAssetMetadata = {
  anatomicalPrecision: "unknown",
  assetId: "future-report-model-asset",
  assetType: "organ-compartment",
  attributionText: null,
  authorOrSource: "not supplied",
  displayName: "Future report model metadata",
  filePath: "assets/models/report-organ.glb",
  licenseName: null,
  licenseUrl: null,
  notes: "metadata only; not reviewed",
  reviewStatus: "not-reviewed",
  scientificUseBoundary:
    "Report planning metadata only; visual shell status requires asset review.",
  sourceType: "local-glb",
};

function getReportSession(): PlanningSessionState {
  const session = getDefaultPlanningSessionState("materials-atlas");

  return {
    ...session,
    comparatorStatuses: {
      ...session.comparatorStatuses,
      "free-payload": "Evidence needed",
    },
    gateStatuses: {
      ...session.gateStatuses,
      "Gate 1: Physicochemical assembly identity": "Pass",
      "Gate 2: Gate stability and trigger fidelity": "Warn",
    },
    reviewerNotes: {
      "Gate 1: Physicochemical assembly identity": "trace source before review",
    },
    scenarioInputs: {
      ...session.scenarioInputs,
      gateLeakageRisk: "High",
      triggerFidelity: "Weak",
    },
    selectedMaterial: "bpmo-pmo",
    selectedRuleFilter: "fluxus",
  };
}

describe("human-readable review report export", () => {
  it("generated Markdown includes the required disclaimer", () => {
    const report = generateMarkdownReviewReport(
      getDefaultPlanningSessionState(),
      "2026-05-31T00:00:00.000Z",
    );

    expect(report).toContain(REVIEW_REPORT_DISCLAIMER);
    expect(report).toContain("# Aurora Virtual Human Twin Review Report");
    expect(report).toContain(
      "This report was generated from a prototype that may not be public-release ready.",
    );
  });

  it("no evidence state says No evidence supplied", () => {
    const report = generateMarkdownReviewReport(
      getDefaultPlanningSessionState(),
      "2026-05-31T00:00:00.000Z",
    );

    expect(report).toContain("No evidence supplied.");
    expect(report).toContain("No references supplied.");
  });

  it("imported evidence is labelled user-supplied and unverified", () => {
    const report = generateMarkdownReviewReport(
      {
        ...getDefaultPlanningSessionState(),
        evidenceEntries: [evidenceEntry],
      },
      "2026-05-31T00:00:00.000Z",
    );

    expect(report).toContain("Report evidence placeholder");
    expect(report).toContain("User-supplied / unverified.");
  });

  it("report includes all five checkpoint statuses and final decision state", () => {
    const report = generateMarkdownReviewReport(
      getReportSession(),
      "2026-05-31T00:00:00.000Z",
    );

    expect(report).toContain(
      "Checkpoint 1 - Assembly identity and colloidal definition: Pass",
    );
    expect(report).toContain(
      "Checkpoint 2 - Gate stability, leakage, and triggered-release fidelity: Warn",
    );
    expect(report).toContain(
      "Checkpoint 3 - Core degradation and terminal-product identity: Not evaluated",
    );
    expect(report).toContain(
      "Checkpoint 4 - Biological interface and cellular handling: Not evaluated",
    );
    expect(report).toContain(
      "Checkpoint 5 - Material-fate recovery and mass-balance accounting: Not evaluated",
    );
    expect(report).toContain("Final decision state: Redesign");
  });

  it("report includes scenario inputs and suggested validation focus", () => {
    const report = generateMarkdownReviewReport(
      getReportSession(),
      "2026-05-31T00:00:00.000Z",
    );

    expect(report).toContain("Gate leakage risk: High");
    expect(report).toContain("Trigger fidelity: Weak");
    expect(report).toContain("Gate stability / trigger-release assays");
  });

  it("report includes comparator-control and evidence coverage summaries", () => {
    const report = generateMarkdownReviewReport(
      {
        ...getReportSession(),
        evidenceEntries: [evidenceEntry],
      },
      "2026-05-31T00:00:00.000Z",
    );

    expect(report).toContain("## Comparator Library / Control Matrix Summary");
    expect(report).toContain("Free payload: Evidence needed");
    expect(report).toContain("## Evidence Coverage Summary");
    expect(report).toContain("Imported evidence entries: 1");
    expect(report).toContain(
      "Checkpoint 1 - Assembly identity and colloidal definition: Evidence ready for human review",
    );
  });

  it("report export includes 3D model asset status summary", () => {
    const report = generateMarkdownReviewReport(
      {
        ...getReportSession(),
        modelAssetEntries: [modelAssetEntry],
      },
      "2026-05-31T00:00:00.000Z",
    );

    expect(report).toContain("## 3D Model Asset Status Summary");
    expect(report).toContain("3D models are visual shells only.");
    expect(report).toContain("Model visuals do not validate scientific claims.");
    expect(report).toContain("External GLB/GLTF loading is not enabled");
    expect(report).toContain("Procedural synthetic body fallback");
    expect(report).toContain("Procedural Vimana particle fallback");
    expect(report).toContain("Future report model metadata");
  });

  it("report export includes compound registry summary without treating metadata as validation", () => {
    const report = generateMarkdownReviewReport(
      {
        ...getReportSession(),
        compoundRegistryEntries: [compoundRegistryEntry],
      },
      "2026-05-31T00:00:00.000Z",
    );

    expect(report).toContain("## Compound Registry Summary");
    expect(report).toContain("Compound metadata is not validation");
    expect(report).toContain("Imported compound registry entries: 1");
    expect(report).toContain("External identifiers only: 1");
    expect(report).toContain("Report compound placeholder");
    expect(report).toContain("external identifiers only");
    expect(report).toContain("user-supplied / unverified");
  });

  it("report export includes nanocarrier parameter-pack readiness without treating it as validation", () => {
    const report = generateMarkdownReviewReport(
      {
        ...getReportSession(),
        nanocarrierParameterPacks: [
          {
            ...blankNanocarrierParameterPack,
            candidateName: "Report parameter-pack placeholder",
            linkedGate: "Gate 5: Fluxus mass-balance recovery",
            linkedVimanaLayer: "clearance-retention-ledger",
            packId: "report-parameter-pack-001",
            sourceStatus: "user-supplied / unverified",
          },
        ],
      },
      "2026-05-31T00:00:00.000Z",
    );

    expect(report).toContain("## Nanocarrier Parameter-Pack Summary");
    expect(report).toContain(
      "Readiness for model-design review is not validation",
    );
    expect(report).toContain("Imported parameter packs: 1");
    expect(report).toContain("Report parameter-pack placeholder");
    expect(report).toContain("Missing critical categories:");
  });

  it("report includes traceability matrix summary and reviewer notes", () => {
    const report = generateMarkdownReviewReport(
      {
        ...getReportSession(),
        traceabilityReviewerNotes: {
          "bpmo-core": "trace silicon evidence before review",
        },
      },
      "2026-05-31T00:00:00.000Z",
    );

    expect(report).toContain("## Vimana Traceability Matrix Summary");
    expect(report).toContain("Traceability does not equal validation");
    expect(report).toContain("BPMO core");
    expect(report).toContain(
      "Checkpoint 3 - Core degradation and terminal-product identity",
    );
    expect(report).toContain("### Traceability Gaps");
    expect(report).toContain("Layers with no linked evidence");
    expect(report).toContain("trace silicon evidence before review");
  });

  it("report includes validation workplan summary and critical or high-priority items", () => {
    const report = generateMarkdownReviewReport(
      getReportSession(),
      "2026-05-31T00:00:00.000Z",
    );

    expect(report).toContain("## Validation Workplan Summary");
    expect(report).toContain("Workplan items do not equal evidence");
    expect(report).toContain("Critical items:");
    expect(report).toContain("High-priority items:");
    expect(report).toContain("### Critical and High-Priority Workplan Items");
  });

  it("report export includes reference coverage summary", () => {
    const report = generateMarkdownReviewReport(
      {
        ...getReportSession(),
        evidenceEntries: [evidenceEntry],
        referenceEntries: [referenceEntry],
      },
      "2026-05-31T00:00:00.000Z",
    );

    expect(report).toContain("## Reference Coverage Summary");
    expect(report).toContain("Imported references: 1");
    expect(report).toContain("References linked to evidence entries: 1");
    expect(report).toContain("Report reference placeholder");
    expect(report).toContain("ref-report-001");
    expect(report).toContain("report-entry-001 (Report evidence placeholder) -> ref-report-001");
  });

  it("report export includes claims summary and unsupported claims", () => {
    const report = generateMarkdownReviewReport(
      {
        ...getReportSession(),
        claimEntries: [claimEntry],
      },
      "2026-05-31T00:00:00.000Z",
    );

    expect(report).toContain("## Claims Ledger Summary");
    expect(report).toContain("Claims do not equal validation.");
    expect(report).toContain("Unsupported claims: 1");
    expect(report).toContain("## Unsupported Claims");
    expect(report).toContain("Report claim placeholder requires human review");
    expect(report).toContain("## Conceptual-Only Claims");
    expect(report).toContain("## Claims Requiring Human Review");
  });

  it("report export includes evidence quality summary", () => {
    const report = generateMarkdownReviewReport(
      {
        ...getReportSession(),
        evidenceEntries: [evidenceEntry],
        evidenceQualityReviews: [qualityReview],
      },
      "2026-05-31T00:00:00.000Z",
    );

    expect(report).toContain("## Evidence Quality Rubric Summary");
    expect(report).toContain("Rubric scoring does not equal validation");
    expect(report).toContain("Reviewed entries: 1");
    expect(report).toContain("Usable-for-planning entries: 1");
    expect(report).toContain("quality reviewer note for report");
  });

  it("report export includes release readiness safety note", () => {
    const report = generateMarkdownReviewReport(
      {
        ...getReportSession(),
        releaseReadinessStatuses: {
          ...getDefaultReleaseReadinessStatuses(),
          "license-selected": "Needs work",
        },
      },
      "2026-05-31T00:00:00.000Z",
    );

    expect(report).toContain("## Public Release Readiness / Safety Audit");
    expect(report).toContain(
      "Release-readiness status is a planning aid only",
    );
    expect(report).toContain("Calculated release state: Internal collaborator review");
    expect(report).toContain("license selected: Needs work");
  });

  it("report generation does not mutate validation checkpoint statuses", () => {
    const harness = getVimanaHarness();
    const session = getReportSession();
    const before = evaluateVimanaDecision(session.gateStatuses, harness.gates);

    generateMarkdownReviewReport(
      {
        ...session,
        evidenceEntries: [evidenceEntry],
      },
      "2026-05-31T00:00:00.000Z",
    );

    expect(evaluateVimanaDecision(session.gateStatuses, harness.gates)).toEqual(
      before,
    );
  });

  it("report generation handles missing optional session fields safely", () => {
    const normalized = normalizeReportSession({ evidenceEntries: [evidenceEntry] });
    const report = generateMarkdownReviewReport(
      { evidenceEntries: [evidenceEntry] },
      "2026-05-31T00:00:00.000Z",
    );

    expect(normalized.selectedMaterial).toBe("classical-sba15-mcm41");
    expect(report).toContain("Selected comparator family:");
    expect(report).toContain("Report evidence placeholder");
    expect(report).toContain("No references supplied.");
  });

  it("renders the report export panel checklist and warning", () => {
    const html = renderToStaticMarkup(
      <ReviewReportExportPanel session={getDefaultPlanningSessionState()} />,
    );

    expect(html).toContain("Review Report Export");
    expect(html).toContain("Markdown report is not evidence");
    expect(html).toContain("Generate Markdown report");
    for (const item of reviewReportContentChecklist) {
      expect(html).toContain(item);
    }
  });
});
