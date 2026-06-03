import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SessionSaveReviewBundlePanel } from "./SessionSaveReviewBundlePanel";
import type { ImportedEvidenceEntry } from "./evidenceJsonModel";
import type { ReferenceEntry } from "./referenceRegistryModel";
import type { ClaimEntry } from "./claimsLedgerModel";
import type { EvidenceQualityReview } from "./evidenceQualityRubricModel";
import type { ModelAssetMetadata } from "./models/modelAssetRegistryModel";
import type { CompoundRegistryEntry } from "./compounds/compoundRegistryModel";
import {
  blankNanocarrierParameterPack,
  type NanocarrierParameterPack,
} from "./nanocarriers/nanocarrierParameterPackModel";
import {
  getDefaultReleaseReadinessStatuses,
  type ReleaseReadinessStatusMap,
} from "./releaseReadinessModel";
import {
  REVIEW_BUNDLE_DATA_HANDLING_DISCLAIMER,
} from "./localDataPrivacyModel";
import {
  createReviewBundle,
  exportReviewBundleJson,
  getDefaultPlanningSessionState,
  getSessionBundleSearchText,
  getSessionSummary,
  loadPlanningSessionFromStorage,
  restorePlanningSessionFromBundle,
  REVIEW_BUNDLE_DISCLAIMER,
  savePlanningSessionToStorage,
  validateReviewBundleJson,
  type PlanningSessionState,
  type StorageLike,
} from "./sessionBundleModel";

const evidenceEntry: ImportedEvidenceEntry = {
  assayReadoutType: "DLS / NTA",
  evidenceId: "saved-entry-001",
  evidenceStatus: "strong",
  evidenceType: "in vitro assay",
  linkedComparatorControl: "BPMO core alone",
  linkedMaterialLedger: "BPMO core / silicon-containing material",
  linkedValidationGate: "Gate 1: Physicochemical assembly identity",
  limitations: "user-supplied placeholder; not interpreted",
  measuredEndpoint: "not supplied",
  resultValue: "not supplied",
  sourceCitationPlaceholder: "not supplied",
  title: "Saved evidence placeholder",
  uncertaintyConfidenceNote: "not supplied",
  units: null,
};

const referenceEntry: ReferenceEntry = {
  authorsOrOrganization: "not supplied",
  citationText: "not supplied",
  doi: "not supplied",
  limitationsNotes: "user supplied; source not reviewed",
  linkedComparatorControl: "BPMO core alone",
  linkedEvidenceIds: ["saved-entry-001"],
  linkedMaterialFamily: "BPMO / PMO organosilica",
  linkedValidationGate: "Gate 1: Physicochemical assembly identity",
  referenceId: "ref-saved-001",
  sourceType: "internal note",
  title: "Saved reference placeholder",
  url: "not supplied",
  verificationStatus: "user-supplied / unverified",
  year: "not supplied",
};

const claimEntry: ClaimEntry = {
  cautionNote: "user-saved planning note; not validation",
  claimCategory: "degradation",
  claimId: "claim-saved-001",
  claimText: "Saved claim placeholder for planning audit",
  currentSupportStatus: "unsupported",
  linkedComparatorControl: "BPMO core alone",
  linkedEvidenceIds: ["saved-entry-001"],
  linkedMaterialFamily: "BPMO / PMO organosilica",
  linkedReferenceIds: ["ref-saved-001"],
  linkedValidationGate: "Gate 3: Core degradation and product identity",
  requiredEvidenceType: "human-reviewed evidence and controls",
  reviewerNote: "claim needs human review",
};

const qualityReview: EvidenceQualityReview = {
  assaySuitability: "partial",
  comparatorSupport: "partial",
  controlQuality: "partial",
  linkedClaimId: "claim-saved-001",
  linkedEvidenceId: "saved-entry-001",
  linkedReferenceId: "ref-saved-001",
  linkedValidationGate: "Gate 1: Physicochemical assembly identity",
  materialFateRelevance: "moderate",
  overallReviewStatus: "usable for planning",
  relevanceRating: "moderate",
  reproducibilitySupport: "partial",
  reviewId: "quality-saved-001",
  reviewerNote: "quality review planning note",
  translationCaution: "moderate concern",
  uncertaintyReporting: "partial",
};

const compoundRegistryEntry: CompoundRegistryEntry = {
  aliases: ["Registry planning alias"],
  compoundClass: "user-supplied planning metadata",
  compoundId: "compound-session-001",
  displayName: "Session compound placeholder",
  educationalModelParameters: {
    absorptionRate: "not supplied",
    bioavailability: "not supplied",
    clearance: "not supplied",
    fractionUnbound: "not supplied",
    halfLife: "not supplied",
    logP: "not supplied",
    molecularWeight: "not supplied",
    notes: "no educational model parameters supplied",
    pKa: "not supplied",
    volumeOfDistribution: "not supplied",
  },
  externalIds: {
    casNumber: null,
    chemblId: "CHEMBL-placeholder-session",
    drugbankId: null,
    pubchemCid: null,
    unii: null,
  },
  limitations:
    "user-supplied placeholder only; not a validated compound record",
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
  anatomicalPrecision: "approximate-educational",
  assetId: "future-session-model-asset",
  assetType: "synthetic-body",
  attributionText: null,
  authorOrSource: "not supplied",
  displayName: "Future session model metadata",
  filePath: "assets/models/session-body.glb",
  licenseName: null,
  licenseUrl: null,
  notes: "metadata only; no model file supplied in session",
  reviewStatus: "needs-license-review",
  scientificUseBoundary:
    "User-supplied planning metadata only; visual shell status requires review.",
  sourceType: "local-glb",
};

const parameterPackEntry: NanocarrierParameterPack = {
  ...blankNanocarrierParameterPack,
  candidateName: "Session parameter-pack placeholder",
  linkedGate: "Gate 5: Fluxus mass-balance recovery",
  linkedVimanaLayer: "clearance-retention-ledger",
  packId: "session-parameter-pack-001",
  sourceStatus: "user-supplied / unverified",
};

const releaseReadinessStatuses: ReleaseReadinessStatusMap = {
  ...getDefaultReleaseReadinessStatuses(),
  "license-selected": "Needs work",
  "no-fake-evidence": "Pass",
};

class MemoryStorage implements StorageLike {
  private readonly values = new Map<string, string>();

  getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }

  removeItem(key: string): void {
    this.values.delete(key);
  }

  setItem(key: string, value: string): void {
    this.values.set(key, value);
  }
}

describe("session save and review bundle model", () => {
  it("validates complete review bundles", () => {
    const session: PlanningSessionState = {
      ...getDefaultPlanningSessionState("materials-atlas"),
      claimEntries: [claimEntry],
      compoundRegistryEntries: [compoundRegistryEntry],
      evidenceEntries: [evidenceEntry],
      evidenceQualityReviews: [qualityReview],
      nanocarrierParameterPacks: [parameterPackEntry],
      referenceEntries: [referenceEntry],
      releaseReadinessStatuses,
      reviewerNotes: {
        "Gate 1: Physicochemical assembly identity": "human review pending",
      },
      selectedMaterial: "bpmo-pmo" as const,
      traceabilityReviewerNotes: {
        "bpmo-core": "trace core evidence chain before any review decision",
      },
    };
    const bundle = createReviewBundle(session, "2026-05-31T00:00:00.000Z");
    const result = validateReviewBundleJson(JSON.stringify(bundle));

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.bundle.schemaVersion).toBe("aurora-vimana-review-bundle-v1");
      expect(result.bundle.selectedMaterial).toBe("bpmo-pmo");
      expect(result.bundle.evidenceEntries).toHaveLength(1);
      expect(result.bundle.evidenceQualityReviews).toHaveLength(1);
      expect(result.bundle.referenceEntries).toHaveLength(1);
      expect(result.bundle.claimEntries).toHaveLength(1);
      expect(result.bundle.compoundRegistryEntries).toHaveLength(1);
      expect(result.bundle.nanocarrierParameterPacks).toHaveLength(1);
      expect(result.bundle.nanocarrierParameterPackReadinessState).toBe(
        "Incomplete: critical parameters missing",
      );
      expect(result.bundle.releaseReadinessStatuses?.["license-selected"]).toBe(
        "Needs work",
      );
      expect(result.bundle.modelAssetRegistry).toHaveLength(2);
      expect(result.bundle.traceabilityReviewerNotes?.["bpmo-core"]).toBe(
        "trace core evidence chain before any review decision",
      );
    }
  });

  it("invalid review bundle JSON returns an error and does not crash", () => {
    const result = validateReviewBundleJson("{ nope");

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain("Invalid review bundle JSON");
    }
  });

  it("exports the required disclaimer", () => {
    const exported = exportReviewBundleJson(getDefaultPlanningSessionState());

    expect(exported).toContain(REVIEW_BUNDLE_DISCLAIMER);
    expect(exported).toContain(REVIEW_BUNDLE_DATA_HANDLING_DISCLAIMER);
    expect(exported).toContain("referenceEntries");
    expect(exported).toContain("claimEntries");
    expect(exported).toContain("compoundRegistryEntries");
    expect(exported).toContain("evidenceQualityReviews");
    expect(exported).toContain("releaseReadinessStatuses");
    expect(exported).toContain("traceabilityReviewerNotes");
    expect(exported).toContain("workplanReviewerNotes");
    expect(exported).toContain("workplanStatuses");
    expect(exported).toContain("collaboratorTaskDrafts");
    expect(exported).toContain("collaboratorTaskNotes");
    expect(exported).toContain("collaboratorTaskFilter");
    expect(exported).toContain("modelAssetRegistry");
    expect(exported).toContain("nanocarrierParameterPacks");
    expect(exported).toContain("procedural-synthetic-body-fallback");
  });

  it("counts local session summary gate statuses correctly", () => {
    const session = getDefaultPlanningSessionState();
    const gateStatuses = {
      ...session.gateStatuses,
      "Gate 1: Physicochemical assembly identity": "Pass",
      "Gate 2: Gate stability and trigger fidelity": "Warn",
      "Gate 3: Core degradation and product identity": "Fail",
    } as const;
    const summary = getSessionSummary(
      {
        ...session,
        compoundRegistryEntries: [compoundRegistryEntry],
        gateStatuses,
      },
      true,
    );

    expect(summary.gateStatusCounts.Pass).toBe(1);
    expect(summary.gateStatusCounts.Warn).toBe(1);
    expect(summary.gateStatusCounts.Fail).toBe(1);
    expect(summary.gateStatusCounts["Not evaluated"]).toBe(2);
    expect(summary.claimEntryCount).toBe(session.claimEntries.length);
    expect(summary.compoundRegistryEntryCount).toBe(1);
    expect(summary.evidenceQualityReviewCount).toBe(
      session.evidenceQualityReviews.length,
    );
    expect(summary.releaseReadinessBlockerCount).toBe(0);
    expect(summary.releaseReadinessNeedsWorkCount).toBe(0);
    expect(summary.modelAssetEntryCount).toBe(2);
    expect(summary.modelAssetMissingLicenseCount).toBe(0);
    expect(summary.nanocarrierParameterPackCount).toBe(0);
    expect(summary.nanocarrierParameterPackReadinessState).toBe(
      "Not ready: no usable parameter pack",
    );
    expect(summary.hasLocalSavedSession).toBe(true);
  });

  it("save and load helpers preserve planning states", () => {
    const storage = new MemoryStorage();
    const session: PlanningSessionState = {
      ...getDefaultPlanningSessionState("materials-atlas"),
      comparatorStatuses: {
        ...getDefaultPlanningSessionState().comparatorStatuses,
        "free-payload": "Evidence needed",
      },
      claimEntries: [claimEntry],
      compoundRegistryEntries: [compoundRegistryEntry],
      evidenceEntries: [evidenceEntry],
      evidenceQualityReviews: [qualityReview],
      nanocarrierParameterPacks: [parameterPackEntry],
      referenceEntries: [referenceEntry],
      releaseReadinessStatuses,
      gateStatuses: {
        ...getDefaultPlanningSessionState().gateStatuses,
        "Gate 1: Physicochemical assembly identity": "Warn",
      },
      reviewerNotes: {
        "Gate 1: Physicochemical assembly identity": "needs source trace",
      },
      traceabilityReviewerNotes: {
        "petg-gate": "needs gate-control traceability review",
      },
      collaboratorTaskFilter: "High",
      collaboratorTaskNotes: {
        "collaborator-task-gate-not-evaluated-gate-1-physicochemical-assembly-identity":
          "task draft note survives save and load",
      },
      modelAssetEntries: [modelAssetEntry],
      scenarioInputs: {
        ...getDefaultPlanningSessionState().scenarioInputs,
        gateLeakageRisk: "High",
      },
    };

    savePlanningSessionToStorage(storage, session);
    const loaded = loadPlanningSessionFromStorage(storage);

    expect(loaded.ok).toBe(true);
    if (loaded.ok) {
      const restored = restorePlanningSessionFromBundle(loaded.bundle);

      expect(restored.gateStatuses["Gate 1: Physicochemical assembly identity"]).toBe(
        "Warn",
      );
      expect(restored.scenarioInputs.gateLeakageRisk).toBe("High");
      expect(restored.comparatorStatuses["free-payload"]).toBe("Evidence needed");
      expect(restored.evidenceEntries).toHaveLength(1);
      expect(restored.evidenceQualityReviews[0].overallReviewStatus).toBe(
        "usable for planning",
      );
      expect(restored.nanocarrierParameterPacks).toHaveLength(1);
      expect(restored.nanocarrierParameterPacks[0].packId).toBe(
        "session-parameter-pack-001",
      );
      expect(restored.referenceEntries).toHaveLength(1);
      expect(restored.claimEntries[0].currentSupportStatus).toBe("unsupported");
      expect(restored.claimEntries[0].reviewerNote).toBe(
        "claim needs human review",
      );
      expect(restored.compoundRegistryEntries).toHaveLength(1);
      expect(restored.compoundRegistryEntries[0].displayName).toBe(
        "Session compound placeholder",
      );
      expect(restored.releaseReadinessStatuses["license-selected"]).toBe(
        "Needs work",
      );
      expect(
        restored.reviewerNotes["Gate 1: Physicochemical assembly identity"],
      ).toBe("needs source trace");
      expect(restored.traceabilityReviewerNotes["petg-gate"]).toBe(
        "needs gate-control traceability review",
      );
      expect(restored.collaboratorTaskFilter).toBe("High");
      expect(restored.modelAssetEntries).toHaveLength(1);
      expect(restored.modelAssetEntries[0].assetId).toBe(
        "future-session-model-asset",
      );
      expect(
        restored.collaboratorTaskNotes[
          "collaborator-task-gate-not-evaluated-gate-1-physicochemical-assembly-identity"
        ],
      ).toBe("task draft note survives save and load");
    }
  });

  it("review bundle export includes model asset registry metadata", () => {
    const session: PlanningSessionState = {
      ...getDefaultPlanningSessionState("materials-atlas"),
      modelAssetEntries: [modelAssetEntry],
    };
    const exported = exportReviewBundleJson(session);
    const result = validateReviewBundleJson(exported);

    expect(exported).toContain("modelAssetRegistry");
    expect(exported).toContain("procedural-vimana-particle-fallback");
    expect(exported).toContain("future-session-model-asset");
    expect(result.ok).toBe(true);
    if (result.ok) {
      const restored = restorePlanningSessionFromBundle(result.bundle);

      expect(restored.modelAssetEntries).toHaveLength(1);
      expect(restored.modelAssetEntries[0].reviewStatus).toBe(
        "needs-license-review",
      );
    }
  });

  it("renders imported bundles as user-saved planning state only", () => {
    const html = renderToStaticMarkup(
      <SessionSaveReviewBundlePanel
        onRestoreSession={() => undefined}
        session={getDefaultPlanningSessionState()}
      />,
    );

    expect(html).toContain("Session Save / Review Bundle");
    expect(html).toContain("User-saved / planning state only");
    expect(html).toContain(
      "Saving a session preserves planning choices only. It does not create or verify evidence.",
    );
  });

  it("does not convert evidence into validation without saved gate statuses", () => {
    const fallback = getDefaultPlanningSessionState();
    const result = validateReviewBundleJson(
      JSON.stringify({
        schemaVersion: "aurora-vimana-review-bundle-v1",
        evidenceEntries: [evidenceEntry],
      }),
    );

    expect(result.ok).toBe(true);
    if (result.ok) {
      const restored = restorePlanningSessionFromBundle(result.bundle, fallback);

      expect(
        Object.values(restored.gateStatuses).every(
          (status) => status === "Not evaluated",
        ),
      ).toBe(true);
    }
  });

  it("review bundle export includes references without changing gates", () => {
    const session: PlanningSessionState = {
      ...getDefaultPlanningSessionState("materials-atlas"),
      evidenceEntries: [evidenceEntry],
      referenceEntries: [referenceEntry],
    };
    const exported = exportReviewBundleJson(session);
    const result = validateReviewBundleJson(exported);

    expect(exported).toContain("Saved reference placeholder");
    expect(result.ok).toBe(true);
    if (result.ok) {
      const restored = restorePlanningSessionFromBundle(result.bundle);

      expect(restored.referenceEntries).toHaveLength(1);
      expect(
        Object.values(restored.gateStatuses).every(
          (status) => status === "Not evaluated",
        ),
      ).toBe(true);
    }
  });

  it("review bundle export includes claim ledger entries without changing gates", () => {
    const session: PlanningSessionState = {
      ...getDefaultPlanningSessionState("materials-atlas"),
      claimEntries: [claimEntry],
      evidenceEntries: [evidenceEntry],
      referenceEntries: [referenceEntry],
    };
    const exported = exportReviewBundleJson(session);
    const result = validateReviewBundleJson(exported);

    expect(exported).toContain("Saved claim placeholder for planning audit");
    expect(result.ok).toBe(true);
    if (result.ok) {
      const restored = restorePlanningSessionFromBundle(result.bundle);

      expect(restored.claimEntries).toHaveLength(1);
      expect(restored.claimEntries[0].currentSupportStatus).toBe("unsupported");
      expect(
        Object.values(restored.gateStatuses).every(
          (status) => status === "Not evaluated",
        ),
      ).toBe(true);
    }
  });

  it("review bundle export includes evidence quality reviews without changing gates", () => {
    const session: PlanningSessionState = {
      ...getDefaultPlanningSessionState("materials-atlas"),
      evidenceEntries: [evidenceEntry],
      evidenceQualityReviews: [qualityReview],
    };
    const exported = exportReviewBundleJson(session);
    const result = validateReviewBundleJson(exported);

    expect(exported).toContain("quality-saved-001");
    expect(result.ok).toBe(true);
    if (result.ok) {
      const restored = restorePlanningSessionFromBundle(result.bundle);

      expect(restored.evidenceQualityReviews).toHaveLength(1);
      expect(restored.evidenceQualityReviews[0].reviewerNote).toBe(
        "quality review planning note",
      );
      expect(
        Object.values(restored.gateStatuses).every(
          (status) => status === "Not evaluated",
        ),
      ).toBe(true);
    }
  });

  it("review bundle export includes release-readiness checklist statuses", () => {
    const session: PlanningSessionState = {
      ...getDefaultPlanningSessionState("materials-atlas"),
      releaseReadinessStatuses,
    };
    const exported = exportReviewBundleJson(session);
    const result = validateReviewBundleJson(exported);

    expect(exported).toContain("releaseReadinessStatuses");
    expect(exported).toContain("license-selected");
    expect(result.ok).toBe(true);
    if (result.ok) {
      const restored = restorePlanningSessionFromBundle(result.bundle);

      expect(restored.releaseReadinessStatuses["license-selected"]).toBe(
        "Needs work",
      );
      expect(
        Object.values(restored.gateStatuses).every(
          (status) => status === "Not evaluated",
        ),
      ).toBe(true);
    }
  });

  it("review bundle export includes nanocarrier parameter packs without changing gates", () => {
    const session: PlanningSessionState = {
      ...getDefaultPlanningSessionState("materials-atlas"),
      nanocarrierParameterPacks: [parameterPackEntry],
    };
    const exported = exportReviewBundleJson(session);
    const result = validateReviewBundleJson(exported);

    expect(exported).toContain("session-parameter-pack-001");
    expect(exported).toContain("nanocarrierParameterPackReadinessState");
    expect(result.ok).toBe(true);
    if (result.ok) {
      const restored = restorePlanningSessionFromBundle(result.bundle);

      expect(restored.nanocarrierParameterPacks).toHaveLength(1);
      expect(
        Object.values(restored.gateStatuses).every(
          (status) => status === "Not evaluated",
        ),
      ).toBe(true);
    }
  });

  it("review bundle export includes traceability reviewer notes", () => {
    const session: PlanningSessionState = {
      ...getDefaultPlanningSessionState("materials-atlas"),
      traceabilityReviewerNotes: {
        "clearance-retention-ledger": "mass-balance traceability still missing",
      },
    };
    const exported = exportReviewBundleJson(session);
    const result = validateReviewBundleJson(exported);

    expect(exported).toContain("traceabilityReviewerNotes");
    expect(exported).toContain("mass-balance traceability still missing");
    expect(result.ok).toBe(true);
    if (result.ok) {
      const restored = restorePlanningSessionFromBundle(result.bundle);

      expect(
        restored.traceabilityReviewerNotes["clearance-retention-ledger"],
      ).toBe("mass-balance traceability still missing");
      expect(
        Object.values(restored.gateStatuses).every(
          (status) => status === "Not evaluated",
        ),
      ).toBe(true);
    }
  });

  it("restores explicit saved gate statuses as planning choices only", () => {
    const fallback = getDefaultPlanningSessionState();
    const result = validateReviewBundleJson(
      JSON.stringify({
        schemaVersion: "aurora-vimana-review-bundle-v1",
        gateStatuses: {
          "Gate 1: Physicochemical assembly identity": "Pass",
        },
      }),
    );

    expect(result.ok).toBe(true);
    if (result.ok) {
      const restored = restorePlanningSessionFromBundle(result.bundle, fallback);

      expect(restored.gateStatuses["Gate 1: Physicochemical assembly identity"]).toBe(
        "Pass",
      );
    }
  });

  it("does not include product or clinical validation claims", () => {
    const searchText = getSessionBundleSearchText().toLowerCase();

    expect(searchText).not.toContain("clinically validated");
    expect(searchText).not.toContain("validated for clinical");
    expect(searchText).not.toContain("product claim");
    expect(searchText).not.toContain("proof of therapy");
  });
});
