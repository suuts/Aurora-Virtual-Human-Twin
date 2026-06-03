import { describe, expect, it } from "vitest";
import type { ConcentrationTimeCurve, SimulationPoint } from "../core/pbpkTypes";
import {
  getThreeBodyPrototypeModel,
  THREE_BODY_FALLBACK_METADATA,
} from "./threeBodyModel";

function point(overrides: Partial<SimulationPoint>): SimulationPoint {
  return {
    brainAmountMg: 0,
    eliminatedHepaticMg: 0,
    eliminatedOtherMg: 0,
    eliminatedRenalMg: 0,
    gutAmountMg: 0,
    kidneyAmountMg: 0,
    liverAmountMg: 0,
    plasmaAmountMg: 0,
    plasmaConcentrationMgPerL: 0,
    timeH: 0,
    totalTrackedMassMg: 0,
    ...overrides,
  };
}

function curve(points: SimulationPoint[]): ConcentrationTimeCurve {
  return {
    compoundId: "three-test",
    compoundName: "Three test",
    doseMg: 100,
    points,
    route: "oral",
  };
}

describe("three body prototype model", () => {
  it("maps compartment values safely into 3D markers", () => {
    const model = getThreeBodyPrototypeModel(
      curve([
        point({
          brainAmountMg: 2,
          gutAmountMg: 20,
          kidneyAmountMg: 4,
          liverAmountMg: 10,
          plasmaAmountMg: 5,
          plasmaConcentrationMgPerL: 1.25,
        }),
      ]),
      0,
    );

    expect(model.markers.map((marker) => marker.label)).toEqual([
      "Gut",
      "Plasma / central circulation",
      "Liver",
      "Kidney",
      "Brain",
    ]);
    expect(model.markers.find((marker) => marker.label === "Gut")?.intensity).toBe(1);
    expect(model.markers.find((marker) => marker.label === "Gut")?.exposureBand).toBe(
      "high simulated exposure",
    );
    expect(
      model.markers.find((marker) => marker.label === "Plasma / central circulation")
        ?.concentrationMgPerL,
    ).toBe(1.25);
  });

  it("handles missing and zero compartment values without positive exposure", () => {
    const zeroModel = getThreeBodyPrototypeModel(curve([point({})]), 0);
    const missingModel = getThreeBodyPrototypeModel(null, 4);

    expect(zeroModel.markers.every((marker) => marker.intensity === 0)).toBe(true);
    expect(zeroModel.markers.every((marker) => marker.amountMg === 0)).toBe(true);
    expect(missingModel.selectedTimeH).toBeNull();
    expect(missingModel.markers.every((marker) => marker.intensity === 0)).toBe(true);
    expect(missingModel.markers.every((marker) => marker.amountMg === null)).toBe(true);
  });

  it("uses selected time to choose the nearest marker model output", () => {
    const modelAtStart = getThreeBodyPrototypeModel(
      curve([
        point({ gutAmountMg: 30, timeH: 0 }),
        point({ brainAmountMg: 12, timeH: 3 }),
      ]),
      0.4,
    );
    const laterModel = getThreeBodyPrototypeModel(
      curve([
        point({ gutAmountMg: 30, timeH: 0 }),
        point({ brainAmountMg: 12, timeH: 3 }),
      ]),
      2.8,
    );

    expect(modelAtStart.selectedTimeH).toBe(0);
    expect(modelAtStart.markers.find((marker) => marker.label === "Gut")?.amountMg).toBe(30);
    expect(laterModel.selectedTimeH).toBe(3);
    expect(laterModel.markers.find((marker) => marker.label === "Brain")?.amountMg).toBe(12);
  });

  it("declares the asset-safe procedural fallback metadata", () => {
    const model = getThreeBodyPrototypeModel(curve([point({})]), 0);

    expect(model.metadata).toEqual(THREE_BODY_FALLBACK_METADATA);
    expect(model.metadata.modelSource).toBe("procedural-fallback");
    expect(model.metadata.anatomicalPrecision).toBe("schematic only");
    expect(model.metadata.licenseNote).toContain("no third-party 3D asset");
  });
});
