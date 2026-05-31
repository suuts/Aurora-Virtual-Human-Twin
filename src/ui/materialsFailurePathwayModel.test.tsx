import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { getMaterialFamilyById } from "./materialsAtlasModel";
import { MaterialsFailurePathwayPanel } from "./MaterialsFailurePathwayPanel";
import {
  failureCriteriaNames,
  getDecisionExplanation,
  getMaterialsFailurePathway,
  getMaterialsFailurePathwaySearchText,
} from "./materialsFailurePathwayModel";

describe("materials failure pathway explorer", () => {
  it("renders all failure-pathway criteria for the selected material", () => {
    const material = getMaterialFamilyById("classical-sba15-mcm41");
    const html = renderToStaticMarkup(
      <MaterialsFailurePathwayPanel material={material} />,
    );

    expect(html).toContain("Materials Failure Pathway Explorer");
    for (const criterion of failureCriteriaNames) {
      expect(html).toContain(criterion);
    }
  });

  it("does not make universal kidney-accumulation claims for SBA-15 / MCM-41", () => {
    const searchText = getMaterialsFailurePathwaySearchText(
      "classical-sba15-mcm41",
    ).toLowerCase();

    expect(searchText).toContain("organ-retention uncertainty");
    expect(searchText).not.toContain("always accumulates");
    expect(searchText).not.toContain("always accumulate");
    expect(searchText).not.toContain("always accumulates in kidneys");
  });

  it("shows BPMO / PMO degradation and mass-balance uncertainty", () => {
    const pathway = getMaterialsFailurePathway("bpmo-pmo");
    const searchText = getMaterialsFailurePathwaySearchText("bpmo-pmo");

    expect(pathway.whyItMayFail).toContain("incomplete degradation");
    expect(searchText).toContain("mass-balance recovery");
    expect(searchText).toContain("terminal silicon products");
  });

  it("shows PEtG / SIP glyoxylate and oxalate concern", () => {
    const searchText = getMaterialsFailurePathwaySearchText("petg-gate");

    expect(searchText).toContain("glyoxylate / oxalate burden");
    expect(searchText).toContain("oxalate / glyoxylate burden testing");
  });

  it("shows ELH fusion and immune-interface uncertainty", () => {
    const pathway = getMaterialsFailurePathway("elh-hybrid-vesicle");
    const searchText = getMaterialsFailurePathwaySearchText("elh-hybrid-vesicle");

    expect(pathway.whyItMayFail).toContain("fusion uncertainty");
    expect(pathway.whyItMayFail).toContain("immune activation");
    expect(searchText).toContain("protein-corona ambiguity");
  });

  it("changes suggested assays with selected material", () => {
    const sbaAssays = getMaterialsFailurePathway(
      "classical-sba15-mcm41",
    ).suggestedNextAssays;
    const petgAssays = getMaterialsFailurePathway("petg-gate").suggestedNextAssays;

    expect(sbaAssays).toContain("silicon tracking");
    expect(sbaAssays).toContain("persistence comparator study");
    expect(petgAssays).toContain("leakage assay");
    expect(petgAssays).toContain("LC-MS/MS gate-product tracking");
    expect(sbaAssays).not.toEqual(petgAssays);
  });

  it("matches decision explanation to selected material decision status", () => {
    const bpmo = getMaterialFamilyById("bpmo-pmo");
    const sba = getMaterialFamilyById("classical-sba15-mcm41");

    expect(getDecisionExplanation(bpmo.status)).toEqual({
      status: "Advance",
      detail: "Evidence path is coherent but still not validated.",
    });
    expect(getDecisionExplanation(sba.status)).toEqual({
      status: "Return to Atlas",
      detail: "Failure modes dominate current usefulness.",
    });
  });
});
