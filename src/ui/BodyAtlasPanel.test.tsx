import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ConcentrationTimeCurve, SimulationPoint } from "../core/pbpkTypes";
import {
  BodyAtlasPanel,
  getNextSelectedAtlasCompartment,
} from "./BodyAtlasPanel";

function point(overrides: Partial<SimulationPoint>): SimulationPoint {
  return {
    brainAmountMg: 4,
    eliminatedHepaticMg: 0,
    eliminatedOtherMg: 0,
    eliminatedRenalMg: 0,
    gutAmountMg: 20,
    kidneyAmountMg: 6,
    liverAmountMg: 10,
    plasmaAmountMg: 12,
    plasmaConcentrationMgPerL: 3,
    timeH: 0,
    totalTrackedMassMg: 52,
    ...overrides,
  };
}

function curve(points: SimulationPoint[]): ConcentrationTimeCurve {
  return {
    compoundId: "body-atlas-panel-test",
    compoundName: "Body atlas test",
    doseMg: 100,
    points,
    route: "oral",
  };
}

describe("BodyAtlasPanel", () => {
  it("renders all five PBPK compartments in the professional schematic", () => {
    const html = renderToStaticMarkup(
      <BodyAtlasPanel
        compoundName="Body atlas test"
        curve={curve([point({})])}
        selectedTimeH={0}
      />,
    );

    expect(html).toContain("data-atlas-schematic=\"professional-light\"");
    expect(html).toContain("Gut");
    expect(html).toContain("Plasma / central circulation");
    expect(html).toContain("Liver");
    expect(html).toContain("Kidney");
    expect(html).toContain("Brain");
  });

  it("uses the same selection transition for click and keyboard selection", () => {
    expect(getNextSelectedAtlasCompartment("Brain", "Gut")).toBe("Gut");
    expect(
      getNextSelectedAtlasCompartment("Gut", "Plasma / central circulation"),
    ).toBe("Plasma / central circulation");
  });

  it("renders the selected compartment detail disclaimer", () => {
    const html = renderToStaticMarkup(
      <BodyAtlasPanel
        compoundName="Body atlas test"
        curve={curve([point({})])}
        selectedTimeH={0}
      />,
    );

    expect(html).toContain("Selected compartment");
    expect(html).toContain("Schematic compartment view only; not anatomical.");
  });

  it("renders the exposure legend", () => {
    const html = renderToStaticMarkup(
      <BodyAtlasPanel
        compoundName="Body atlas test"
        curve={curve([point({})])}
        selectedTimeH={0}
      />,
    );

    expect(html).toContain("Exposure Legend");
    expect(html).toContain("low simulated exposure");
    expect(html).toContain("moderate simulated exposure");
    expect(html).toContain("high simulated exposure");
  });

  it("keeps the schematic free of dark-theme body backgrounds", () => {
    const html = renderToStaticMarkup(
      <BodyAtlasPanel
        compoundName="Body atlas test"
        curve={curve([point({})])}
        selectedTimeH={0}
      />,
    );

    expect(html).not.toContain("#0b1118");
    expect(html).not.toContain("rgba(18, 27, 36");
    expect(html).not.toContain("aurora-bg");
  });

  it("passes selected time through to the rendered nearest timepoint safely", () => {
    const html = renderToStaticMarkup(
      <BodyAtlasPanel
        compoundName="Body atlas test"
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
