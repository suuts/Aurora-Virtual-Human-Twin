import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ConcentrationTimeCurve, SimulationPoint } from "../core/pbpkTypes";
import {
  getNextSelectedThreeCompartment,
  ThreeSyntheticBodyPanel,
} from "./ThreeSyntheticBodyPanel";

function point(overrides: Partial<SimulationPoint>): SimulationPoint {
  return {
    brainAmountMg: 6,
    eliminatedHepaticMg: 0,
    eliminatedOtherMg: 0,
    eliminatedRenalMg: 0,
    gutAmountMg: 20,
    kidneyAmountMg: 8,
    liverAmountMg: 12,
    plasmaAmountMg: 10,
    plasmaConcentrationMgPerL: 2,
    timeH: 0,
    totalTrackedMassMg: 56,
    ...overrides,
  };
}

function curve(points: SimulationPoint[]): ConcentrationTimeCurve {
  return {
    compoundId: "three-panel-test",
    compoundName: "Three panel test",
    doseMg: 100,
    points,
    route: "oral",
  };
}

describe("ThreeSyntheticBodyPanel", () => {
  it("renders the upgraded 3D prototype panel", () => {
    const html = renderPanel();

    expect(html).toContain("3D Synthetic Body Prototype");
    expect(html).toContain("data-model-source=\"procedural-fallback\"");
    expect(html).toContain("Procedural fallback schematic");
  });

  it("represents all five simplified PBPK compartments", () => {
    const html = renderPanel();

    expect(html).toContain("Gut");
    expect(html).toContain("Plasma / central circulation");
    expect(html).toContain("Liver");
    expect(html).toContain("Kidney");
    expect(html).toContain("Brain");
  });

  it("renders selected compartment detail and schematic disclaimer", () => {
    const html = renderPanel();

    expect(html).toContain("Selected 3D compartment");
    expect(html).toContain("Selected-time amount");
    expect(html).toContain("Schematic 3D compartment view only; not anatomical.");
  });

  it("renders the 3D exposure legend and asset pipeline note", () => {
    const html = renderPanel();

    expect(html).toContain("3D Exposure Legend");
    expect(html).toContain("low simulated exposure");
    expect(html).toContain("moderate simulated exposure");
    expect(html).toContain("high simulated exposure");
    expect(html).toContain("Future GLB/GLTF models may be added only if licensing");
  });

  it("does not require or reference an external model asset", () => {
    const html = renderPanel();

    expect(html).toContain("No external model asset is used");
    expect(html).toContain("License status");
    expect(html).toContain("No external asset");
    expect(html).toContain("Scientific-use boundary");
    expect(html).toContain("External GLB/GLTF loading is not enabled");
    expect(html).not.toContain(".glb");
    expect(html).not.toContain(".gltf");
    expect(html).not.toContain("https://");
    expect(html).not.toContain("esm.sh");
  });

  it("keeps clinical validation wording cautious", () => {
    const html = renderPanel();

    expect(html).toContain("not clinically validated");
    expect(html).not.toContain("clinically validated for");
    expect(html).not.toContain("clinical validation achieved");
    expect(html).not.toContain("diagnostic model");
  });

  it("uses the same selection transition for practical click/keyboard selection", () => {
    expect(getNextSelectedThreeCompartment("Brain", "Gut")).toBe("Gut");
    expect(
      getNextSelectedThreeCompartment("Gut", "Plasma / central circulation"),
    ).toBe("Plasma / central circulation");
  });

  it("passes selected time through to the rendered nearest timepoint safely", () => {
    const html = renderToStaticMarkup(
      <ThreeSyntheticBodyPanel
        compoundName="Three panel test"
        curve={curve([
          point({ timeH: 0 }),
          point({ brainAmountMg: 30, timeH: 2 }),
        ])}
        selectedTimeH={1.9}
      />,
    );

    expect(html).toContain("2.00 hours");
    expect(html).toContain("30.00 mg");
  });
});

function renderPanel() {
  return renderToStaticMarkup(
    <ThreeSyntheticBodyPanel
      compoundName="Three panel test"
      curve={curve([point({})])}
      selectedTimeH={0}
    />,
  );
}
