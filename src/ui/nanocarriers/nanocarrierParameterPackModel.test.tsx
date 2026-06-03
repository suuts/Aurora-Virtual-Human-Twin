import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { NanocarrierParameterPackPanel } from "./NanocarrierParameterPackPanel";
import {
  blankNanocarrierParameterPack,
  exportNanocarrierParameterPackJson,
  getBlankNanocarrierParameterPackJson,
  getParameterPackReadiness,
  getParameterPackSummary,
  PARAMETER_PACK_READINESS_WARNING,
  validateNanocarrierParameterPackJson,
  type NanocarrierParameterPack,
} from "./nanocarrierParameterPackModel";

const completeReviewedPack: NanocarrierParameterPack = {
  ...blankNanocarrierParameterPack,
  aggregationState: "test fixture supplied aggregation state",
  architectureType: "test fixture architecture",
  baselineLeakagePercent: 0,
  bloodPersistenceAssessed: true,
  bpmoCoreAloneComparatorAvailable: true,
  candidateName: "Test fixture parameter pack",
  complementActivationAssessed: true,
  coreMaterial: "test fixture BPMO core",
  cytokinePanelAssessed: true,
  degradationHalfTimeHours: 0,
  emptyVehicleComparatorAvailable: true,
  encapsulationEfficiencyPercent: 0,
  fecalRecoveryAssessed: true,
  freePayloadComparatorAvailable: true,
  fusionIdentityAssessed: true,
  gateChemistry: "test fixture gate chemistry",
  hemolysisAssessed: true,
  hydrodynamicDiameterNm: 0,
  kidneyBurdenAssessed: true,
  liposomeComparatorAvailable: true,
  linkedEvidenceIds: ["evidence-test-fixture"],
  linkedGate: "Gate 5: Fluxus mass-balance recovery",
  linkedMaterial: "blood persistence / urine recovery / fecal recovery / organ retention / residual tissue burden / unaccounted material",
  linkedVimanaLayer: "clearance-retention-ledger",
  liverSpleenRetentionAssessed: true,
  macrophageUptakeAssessed: true,
  massBalanceRecoveryPercent: 0,
  materialFamily: "test fixture family",
  noGateComparatorAvailable: true,
  noHullComparatorAvailable: true,
  oxalateGlyoxylateRiskAssessed: true,
  packId: "test-fixture-pack",
  payloadLoadingPercent: 0,
  payloadName: "test fixture payload",
  plgaComparatorAvailable: true,
  proteinCoronaAssessed: true,
  residualMaterialAssessed: true,
  residualTissueBurdenAssessed: true,
  sba15Mcm41ComparatorAvailable: true,
  siliconSpeciesTracked: true,
  sizeDistributionPdi: 0,
  sourceStatus: "reviewed",
  surfaceChemistry: "test fixture surface chemistry",
  terminalProductsIdentified: true,
  triggerReleasePercent: 0,
  triggerReleaseTimeHours: 0,
  triggerType: "test fixture trigger",
  unaccountedMaterialPercent: 0,
  urineRecoveryAssessed: true,
  zetaPotentialMv: 0,
};

describe("nanocarrier parameter pack model", () => {
  it("loads a blank schema labelled as placeholder only and not evidence", () => {
    const result = validateNanocarrierParameterPackJson(
      getBlankNanocarrierParameterPackJson(),
    );

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.entries).toHaveLength(1);
      expect(result.entries[0].limitations).toContain("placeholder only");
      expect(result.entries[0].limitations).toContain("no evidence supplied");
    }
  });

  it("allows null and not supplied fields without estimating missing values", () => {
    const readiness = getParameterPackReadiness(blankNanocarrierParameterPack);

    expect(readiness.readinessState).toBe("Not ready: no usable parameter pack");
    expect(readiness.missingCriticalCategories).toContain("size / distribution");
    expect(readiness.missingCriticalCategories).toContain(
      "Fluxus mass-balance recovery",
    );
    expect(readiness.suppliedParameterCount).toBe(0);
  });

  it("distinguishes zero numeric values from missing values", () => {
    const readiness = getParameterPackReadiness(completeReviewedPack);

    expect(readiness.readinessState).toBe("Ready for model-design review");
    expect(readiness.missingCriticalCategories).toHaveLength(0);
    expect(readiness.suppliedParameterCount).toBeGreaterThan(0);
  });

  it("marks complete user-supplied packs as evidence-linked but unreviewed", () => {
    const readiness = getParameterPackReadiness({
      ...completeReviewedPack,
      sourceStatus: "user-supplied / unverified",
    });

    expect(readiness.readinessState).toBe("Evidence-linked but unreviewed");
  });

  it("allows a reviewer to mark a pack rejected / unsuitable", () => {
    const summary = getParameterPackSummary([
      {
        ...completeReviewedPack,
        reviewerDecision: "rejected / unsuitable",
      },
    ]);

    expect(summary.readinessState).toBe("Rejected / unsuitable");
    expect(summary.rejectedPackCount).toBe(1);
  });

  it("exports current packs as planning data only", () => {
    const exported = exportNanocarrierParameterPackJson([completeReviewedPack]);

    expect(exported).toContain("not validation");
    expect(exported).toContain("does not run a quantitative fate model");
    expect(exported).toContain("test-fixture-pack");
  });

  it("renders the parameter-pack panel with readiness warning and controls", () => {
    const html = renderToStaticMarkup(
      <NanocarrierParameterPackPanel
        entries={[completeReviewedPack]}
        onEntriesChange={() => undefined}
      />,
    );

    expect(html).toContain("Nanocarrier Fate Parameter Pack");
    expect(html).toContain("Mathematical Readiness Gate");
    expect(html).toContain(PARAMETER_PACK_READINESS_WARNING);
    expect(html).toContain("Validate parameter pack JSON");
    expect(html).toContain("Load blank example schema");
    expect(html).toContain("Test fixture parameter pack");
  });
});
