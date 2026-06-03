import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { EvidenceInputSchemaPanel } from "./EvidenceInputSchemaPanel";
import {
  evaluateVimanaDecision,
  getUniformVimanaGateStatuses,
  getVimanaHarness,
} from "./vimanaHarnessModel";
import {
  assayEvidenceCards,
  createEmptyEvidenceEntry,
  evidenceSchemaFields,
  getAssayEvidenceCards,
  getEvidenceSchemaSearchText,
} from "./evidenceInputModel";

describe("evidence input schema", () => {
  it("supports missing and not supplied evidence fields", () => {
    const empty = createEmptyEvidenceEntry();

    expect(evidenceSchemaFields).toHaveLength(14);
    expect(Object.values(empty).every((value) => value === "not supplied")).toBe(
      true,
    );
    expect(createEmptyEvidenceEntry({ title: "placeholder" }).evidenceId).toBe(
      "not supplied",
    );
  });

  it("renders all assay evidence cards", () => {
    const html = renderToStaticMarkup(<EvidenceInputSchemaPanel />);

    expect(assayEvidenceCards).toHaveLength(15);
    expect(html).toContain("DLS / NTA size distribution");
    expect(html).toContain("cryo-TEM morphology");
    expect(html).toContain("nitrogen sorption / pore structure");
    expect(html).toContain("leakage assay");
    expect(html).toContain("trigger-release assay");
    expect(html).toContain("ICP-MS / ICP-OES silicon tracking");
    expect(html).toContain("LC-MS/MS gate-product tracking");
    expect(html).toContain("oxalate / glyoxylate burden testing");
    expect(html).toContain("complement activation");
    expect(html).toContain("cytokine panel");
    expect(html).toContain("hemolysis");
    expect(html).toContain("macrophage uptake");
    expect(html).toContain("FRET lipid-mixing");
    expect(html).toContain("content-mixing assay");
    expect(html).toContain("blood / urine / feces / organ recovery mapping");
  });

  it("defaults every evidence card to Not supplied", () => {
    expect(
      assayEvidenceCards.every((card) => card.evidenceStatus === "not supplied"),
    ).toBe(true);
    expect(renderToStaticMarkup(<EvidenceInputSchemaPanel />)).toContain(
      "Not supplied",
    );
  });

  it("filters evidence cards by planning category", () => {
    const gateCards = getAssayEvidenceCards("Gate").map((card) => card.assayName);
    const biologicalCards = getAssayEvidenceCards("Biological interface").map(
      (card) => card.assayName,
    );
    const comparatorCards = getAssayEvidenceCards("Comparator controls").map(
      (card) => card.assayName,
    );

    expect(gateCards).toContain("leakage assay");
    expect(gateCards).toContain("trigger-release assay");
    expect(biologicalCards).toContain("FRET lipid-mixing");
    expect(comparatorCards).toContain(
      "blood / urine / feces / organ recovery mapping",
    );
    expect(getAssayEvidenceCards("All")).toHaveLength(15);
  });

  it("shows warning that planning schemas are not evidence", () => {
    const html = renderToStaticMarkup(<EvidenceInputSchemaPanel />);

    expect(html).toContain("Planning schemas are not evidence");
    expect(html).toContain(
      "A validation checkpoint should not be marked Pass unless evidence is supplied, traceable, and interpretable against controls.",
    );
    expect(html).toContain("No evidence supplied");
  });

  it("does not automatically change validation checkpoint statuses", () => {
    const harness = getVimanaHarness();
    const statuses = getUniformVimanaGateStatuses("Warn", harness.gates);
    const before = evaluateVimanaDecision(statuses, harness.gates);

    getAssayEvidenceCards("Gate");

    expect(evaluateVimanaDecision(statuses, harness.gates)).toEqual(before);
  });

  it("does not include clinical validation language", () => {
    const searchText = getEvidenceSchemaSearchText().toLowerCase();

    expect(searchText).not.toContain("clinically validated");
    expect(searchText).not.toContain("clinical validation");
    expect(searchText).not.toContain("validated for clinical");
  });
});
