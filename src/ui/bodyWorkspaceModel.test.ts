import { describe, expect, it } from "vitest";
import type { ConcentrationTimeCurve } from "../core/pbpkTypes";
import {
  getBodyWorkspaceSearchText,
  getBodyWorkspaceStatusCard,
  getNanocarrierBodyWorkspaceModel,
  getSmallMoleculeBodyWorkspaceModel,
  NANOCARRIER_BODY_WORKSPACE_STATUS,
  SMALL_MOLECULE_BODY_WORKSPACE_STATUS,
} from "./bodyWorkspaceModel";

const artificialCurve: ConcentrationTimeCurve = {
  compoundId: "workspace-test-compound",
  compoundName: "Workspace test compound",
  doseMg: 2,
  points: [
    {
      brainAmountMg: 0.2,
      eliminatedHepaticMg: 0,
      eliminatedOtherMg: 0,
      eliminatedRenalMg: 0,
      gutAmountMg: 1.5,
      kidneyAmountMg: 0.3,
      liverAmountMg: 0.4,
      plasmaAmountMg: 0.6,
      plasmaConcentrationMgPerL: 0.3,
      timeH: 0,
      totalTrackedMassMg: 2,
    },
  ],
  route: "oral",
};

describe("virtual body workspace model", () => {
  it("small molecule workspace uses existing PBPK simulation output", () => {
    const model = getSmallMoleculeBodyWorkspaceModel(artificialCurve, 0);

    expect(model.bodyWorkspaceMode).toBe("small-molecule-pbpk");
    expect(model.modelStatus).toBe(SMALL_MOLECULE_BODY_WORKSPACE_STATUS);
    expect(model.quantitativeSource).toBe("existing PBPK simulation output");
    expect(model.simulatedRegionCount).toBe(5);
  });

  it("nanocarrier workspace uses qualitative material-fate categories only", () => {
    const model = getNanocarrierBodyWorkspaceModel();
    const labels = model.compartments.map((compartment) => compartment.label);

    expect(model.modelStatus).toBe(NANOCARRIER_BODY_WORKSPACE_STATUS);
    expect(model.quantitativeStatus).toBe(
      "no quantitative nanocarrier biodistribution model",
    );
    expect(labels).toContain("Blood / central circulation");
    expect(labels).toContain("Liver / spleen / macrophage-rich retention");
    expect(labels).toContain("Kidney / renal-boundary burden");
    expect(labels).toContain("Fecal / hepatobiliary route");
    expect(labels).toContain("Residual tissue burden");
    expect(labels).toContain("Unaccounted material");
  });

  it("nanocarrier workspace does not expose fake quantitative exposure fields", () => {
    const serialized = JSON.stringify(getNanocarrierBodyWorkspaceModel());

    expect(serialized).not.toContain("amountMg");
    expect(serialized).not.toContain("concentrationMgPerL");
    expect(serialized).not.toContain("clearanceLPerH");
    expect(serialized).not.toContain("retentionPercent");
    expect(serialized).not.toContain("biodistributionPercent");
    expect(serialized).toContain("Not quantified");
    expect(serialized).toContain("Evidence required");
    expect(serialized).toContain("Requires assay");
    expect(serialized).toContain("Boundary concern");
  });

  it("marks imported nanocarrier evidence as user-supplied and unverified", () => {
    const model = getNanocarrierBodyWorkspaceModel({
      hasUserSuppliedEvidence: true,
    });

    expect(model.compartments[0].status).toBe("User-supplied / unverified");
    expect(model.evidenceGapSummary.join(" ")).toContain(
      "Imported evidence remains user-supplied / unverified.",
    );
  });

  it("model status cards are mode specific", () => {
    expect(getBodyWorkspaceStatusCard("small-molecule-pbpk").modelStatus).toBe(
      SMALL_MOLECULE_BODY_WORKSPACE_STATUS,
    );
    expect(
      getBodyWorkspaceStatusCard("nanocarrier-fate-planning").modelStatus,
    ).toBe(NANOCARRIER_BODY_WORKSPACE_STATUS);
  });

  it("does not introduce clinical validation language in workspace search text", () => {
    const searchText = getBodyWorkspaceSearchText().toLowerCase();

    expect(searchText).toContain("virtual body workspace");
    expect(searchText).not.toContain("clinically validated");
    expect(searchText).not.toContain("validated for clinical");
    expect(searchText).not.toContain("treatment recommendation");
  });
});
