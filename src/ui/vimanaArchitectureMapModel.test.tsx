import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { VimanaArchitectureMapPanel } from "./VimanaArchitectureMapPanel";
import {
  getDefaultVimanaArchitectureElementId,
  getVimanaArchitectureMap,
  getVimanaArchitectureSearchText,
} from "./vimanaArchitectureMapModel";

describe("Vimana architecture interaction map", () => {
  it("renders all six selectable architecture elements", () => {
    const map = getVimanaArchitectureMap();
    const html = renderToStaticMarkup(<VimanaArchitectureMapPanel />);

    expect(map.elements).toHaveLength(6);
    for (const element of map.elements) {
      expect(html).toContain(element.label);
      expect(html).toContain(`Select ${element.label}`);
    }
  });

  it("defaults selected element to BPMO core", () => {
    const html = renderToStaticMarkup(<VimanaArchitectureMapPanel />);

    expect(getDefaultVimanaArchitectureElementId()).toBe("bpmo-core");
    expect(html).toContain("Degradable ordered organosilica core");
    expect(html).toContain(
      "Checkpoint 3 - Core degradation and terminal-product identity",
    );
    expect(html).toContain("BPMO core / silicon-containing material");
  });

  it("selecting PEtG gate shows leakage, trigger-release, and oxalate-glyoxylate readouts", () => {
    const html = renderToStaticMarkup(
      <VimanaArchitectureMapPanel initialSelectedElementId="petg-gate" />,
    );

    expect(html).toContain("PEtG gate");
    expect(html).toContain("leakage assay");
    expect(html).toContain("trigger-release assay");
    expect(html).toContain("LC-MS/MS gate-product tracking");
    expect(html).toContain("oxalate / glyoxylate burden check");
  });

  it("selecting ELH hull shows fusion identity and immune-interface readouts", () => {
    const html = renderToStaticMarkup(
      <VimanaArchitectureMapPanel initialSelectedElementId="elh-hull" />,
    );

    expect(html).toContain("ELH hull");
    expect(html).toContain("FRET lipid-mixing");
    expect(html).toContain("content-mixing assay");
    expect(html).toContain("protein-corona assessment");
    expect(html).toContain("complement activation");
    expect(html).toContain("cytokine panel");
    expect(html).toContain("hemolysis");
    expect(html).toContain("macrophage uptake");
  });

  it("selecting clearance ledger shows blood, urine, feces, organ retention, residual tissue, and unaccounted material", () => {
    const html = renderToStaticMarkup(
      <VimanaArchitectureMapPanel initialSelectedElementId="clearance-retention-ledger" />,
    );

    expect(html).toContain("blood persistence");
    expect(html).toContain("urine recovery");
    expect(html).toContain("fecal recovery");
    expect(html).toContain("organ retention");
    expect(html).toContain("residual tissue burden");
    expect(html).toContain("unaccounted material");
  });

  it("warning says the schematic is theoretical and not evidence", () => {
    const html = renderToStaticMarkup(<VimanaArchitectureMapPanel />);

    expect(html).toContain(
      "This architecture map is a theoretical planning schematic.",
    );
    expect(html).toContain("It is not experimental evidence");
    expect(html).toContain("regulatory qualification");
  });

  it("does not introduce affirmative clinical validation language", () => {
    const searchText = getVimanaArchitectureSearchText().toLowerCase();

    expect(searchText).not.toContain("clinically validated");
    expect(searchText).not.toContain("validated for clinical");
    expect(searchText).not.toContain("proves clinical validation");
    expect(searchText).not.toContain("provides dosing guidance");
  });
});
