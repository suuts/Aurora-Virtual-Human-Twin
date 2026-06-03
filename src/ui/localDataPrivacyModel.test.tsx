import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LocalDataPrivacyPanel } from "./LocalDataPrivacyPanel";
import type { ClaimEntry } from "./claimsLedgerModel";
import type { ImportedEvidenceEntry } from "./evidenceJsonModel";
import type { EvidenceQualityReview } from "./evidenceQualityRubricModel";
import type { ReferenceEntry } from "./referenceRegistryModel";
import type { CompoundRegistryEntry } from "./compounds/compoundRegistryModel";
import { blankNanocarrierParameterPack } from "./nanocarriers/nanocarrierParameterPackModel";
import {
  beforeSharingChecklist,
  clearImportedEvidenceOnly,
  clearImportedReferencesOnly,
  getFullLocalPrototypeResetDefaults,
  getLocalDataInventory,
  getMaterialsAtlasWorkspaceDefaults,
  LOCAL_DATA_NO_PRIVATE_DATA_WARNING,
  localResetActions,
  REVIEW_BUNDLE_DATA_HANDLING_DISCLAIMER,
  REVIEW_REPORT_LOCAL_DATA_WARNING,
} from "./localDataPrivacyModel";
import { getDefaultPlanningSessionState } from "./sessionBundleModel";
import { getDefaultVimanaGateStatuses } from "./vimanaHarnessModel";
import { getDefaultVimanaScenarioInputs } from "./vimanaScenarioModel";
import { generateMarkdownReviewReport } from "./reviewReportModel";
import { exportReviewBundleJson } from "./sessionBundleModel";

const evidenceEntry: ImportedEvidenceEntry = {
  assayReadoutType: "DLS / NTA",
  evidenceId: "privacy-evidence-001",
  evidenceStatus: "pending",
  evidenceType: "in vitro assay",
  linkedComparatorControl: "BPMO core alone",
  linkedMaterialLedger: "BPMO core / silicon-containing material",
  linkedValidationGate: "Gate 1: Physicochemical assembly identity",
  limitations: "user supplied",
  measuredEndpoint: "not supplied",
  resultValue: "not supplied",
  sourceCitationPlaceholder: "privacy-ref-001",
  title: "Privacy evidence placeholder",
  uncertaintyConfidenceNote: "not supplied",
  units: null,
};

const referenceEntry: ReferenceEntry = {
  authorsOrOrganization: "not supplied",
  citationText: "not supplied",
  doi: "not supplied",
  limitationsNotes: "user supplied",
  linkedComparatorControl: "BPMO core alone",
  linkedEvidenceIds: ["privacy-evidence-001"],
  linkedMaterialFamily: "BPMO / PMO organosilica",
  linkedValidationGate: "Gate 1: Physicochemical assembly identity",
  referenceId: "privacy-ref-001",
  sourceType: "internal note",
  title: "Privacy reference placeholder",
  url: "not supplied",
  verificationStatus: "user-supplied / unverified",
  year: "not supplied",
};

const claimEntry: ClaimEntry = {
  cautionNote: "planning claim",
  claimCategory: "degradation",
  claimId: "claim-privacy-001",
  claimText: "Privacy claim placeholder",
  currentSupportStatus: "unsupported",
  linkedComparatorControl: "BPMO core alone",
  linkedEvidenceIds: [],
  linkedMaterialFamily: "BPMO / PMO organosilica",
  linkedReferenceIds: [],
  linkedValidationGate: "Gate 3: Core degradation and product identity",
  requiredEvidenceType: "reviewed evidence",
  reviewerNote: "private claim note",
};

const qualityReview: EvidenceQualityReview = {
  assaySuitability: "partial",
  comparatorSupport: "partial",
  controlQuality: "partial",
  linkedClaimId: "claim-privacy-001",
  linkedEvidenceId: "privacy-evidence-001",
  linkedReferenceId: "privacy-ref-001",
  linkedValidationGate: "Gate 1: Physicochemical assembly identity",
  materialFateRelevance: "moderate",
  overallReviewStatus: "usable for planning",
  relevanceRating: "moderate",
  reproducibilitySupport: "partial",
  reviewId: "quality-privacy-001",
  reviewerNote: "private quality note",
  translationCaution: "moderate concern",
  uncertaintyReporting: "partial",
};

const compoundRegistryEntry: CompoundRegistryEntry = {
  aliases: [],
  compoundClass: "metadata-only planning entry",
  compoundId: "privacy-compound-001",
  displayName: "Privacy compound placeholder",
  educationalModelParameters: {
    absorptionRate: "not supplied",
    bioavailability: "not supplied",
    clearance: "not supplied",
    fractionUnbound: "not supplied",
    halfLife: "not supplied",
    logP: "not supplied",
    molecularWeight: "not supplied",
    notes: "no model parameters supplied",
    pKa: "not supplied",
    volumeOfDistribution: "not supplied",
  },
  externalIds: {
    casNumber: null,
    chemblId: "CHEMBL-placeholder-privacy",
    drugbankId: null,
    pubchemCid: null,
    unii: null,
  },
  limitations: "user-supplied placeholder only",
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

function getInventoryInput() {
  return {
    claimEntries: [claimEntry],
    collaboratorTaskNotes: { task: "private task note" },
    compoundRegistryEntries: [compoundRegistryEntry],
    evidenceEntries: [evidenceEntry],
    evidenceQualityReviews: [qualityReview],
    generatedReportText: "generated report text",
    hasLocalSavedSession: true,
    nanocarrierParameterPacks: [blankNanocarrierParameterPack],
    referenceEntries: [referenceEntry],
    reviewerNotes: { gate: "private gate note" },
    traceabilityReviewerNotes: { trace: "private trace note" },
    workplanReviewerNotes: { workplan: "private workplan note" },
  };
}

describe("local data privacy and reset controls", () => {
  it("local data inventory counts imported evidence and references", () => {
    const inventory = getLocalDataInventory(getInventoryInput());

    expect(inventory.importedEvidenceEntries).toBe(1);
    expect(inventory.compoundRegistryEntries).toBe(1);
    expect(inventory.importedReferences).toBe(1);
    expect(inventory.nanocarrierParameterPacks).toBe(1);
    expect(inventory.claimReviewerNotes).toBe(1);
    expect(inventory.evidenceQualityReviews).toBe(1);
    expect(inventory.generatedReportPresent).toBe(true);
    expect(inventory.localSavedSessionPresent).toBe(true);
  });

  it("clear imported evidence only does not clear references", () => {
    const cleared = clearImportedEvidenceOnly({
      evidenceEntries: [evidenceEntry],
      referenceEntries: [referenceEntry],
    });

    expect(cleared.evidenceEntries).toHaveLength(0);
    expect(cleared.referenceEntries).toHaveLength(1);
  });

  it("clear imported references only does not clear evidence", () => {
    const cleared = clearImportedReferencesOnly({
      evidenceEntries: [evidenceEntry],
      referenceEntries: [referenceEntry],
    });

    expect(cleared.evidenceEntries).toHaveLength(1);
    expect(cleared.referenceEntries).toHaveLength(0);
  });

  it("reset workspace returns gate statuses and scenario inputs to defaults", () => {
    const defaults = getMaterialsAtlasWorkspaceDefaults();

    expect(defaults.gateStatuses).toEqual(getDefaultVimanaGateStatuses());
    expect(defaults.scenarioInputs).toEqual(getDefaultVimanaScenarioInputs());
    expect(defaults.generatedReportText).toBe("");
    expect(defaults.collaboratorTaskNotes).toEqual({});
  });

  it("full local reset clears imported evidence, references, notes, reports, and session state", () => {
    const defaults = getFullLocalPrototypeResetDefaults();

    expect(defaults.evidenceEntries).toHaveLength(0);
    expect(defaults.compoundRegistryEntries).toHaveLength(0);
    expect(defaults.nanocarrierParameterPacks).toHaveLength(0);
    expect(defaults.referenceEntries).toHaveLength(0);
    expect(defaults.evidenceQualityReviews).toHaveLength(0);
    expect(defaults.generatedReportText).toBe("");
    expect(defaults.reviewBundleText).toBe("");
    expect(defaults.hasLocalSavedSession).toBe(false);
  });

  it("destructive reset actions require confirmation", () => {
    expect(localResetActions.length).toBeGreaterThan(0);
    expect(
      localResetActions.every((action) => action.requiresConfirmation),
    ).toBe(true);
  });

  it("before-sharing checklist and no-private-data warning are present", () => {
    const html = renderToStaticMarkup(
      <LocalDataPrivacyPanel
        inventoryInput={getInventoryInput()}
        onClearGeneratedReportsOnly={() => undefined}
        onClearImportedCompoundsOnly={() => undefined}
        onClearImportedEvidenceOnly={() => undefined}
        onClearImportedReferencesOnly={() => undefined}
        onClearReviewerNotesOnly={() => undefined}
        onClearSavedLocalSessionOnly={() => undefined}
        onFullLocalPrototypeReset={() => undefined}
        onResetMaterialsAtlasWorkspace={() => undefined}
      />,
    );

    expect(html).toContain("Local Data Privacy / Workspace Reset");
    expect(html).toContain(LOCAL_DATA_NO_PRIVATE_DATA_WARNING);
    expect(html).toContain("Compound registry entries");
    expect(html).toContain("Nanocarrier parameter packs");
    expect(html).toContain("Clear imported compound registry entries only");
    expect(html).toContain("Clear imported parameter packs only");
    for (const item of beforeSharingChecklist) {
      expect(html).toContain(item);
    }
  });

  it("report export includes local-data warning", () => {
    const report = generateMarkdownReviewReport(
      getDefaultPlanningSessionState(),
      "2026-06-01T00:00:00.000Z",
    );

    expect(report).toContain(REVIEW_REPORT_LOCAL_DATA_WARNING);
    expect(report).toContain("Remove private notes");
  });

  it("review bundle export includes data handling disclaimer", () => {
    const exported = exportReviewBundleJson(getDefaultPlanningSessionState());

    expect(exported).toContain(REVIEW_BUNDLE_DATA_HANDLING_DISCLAIMER);
    expect(exported).toContain("user-supplied / unverified");
  });
});
