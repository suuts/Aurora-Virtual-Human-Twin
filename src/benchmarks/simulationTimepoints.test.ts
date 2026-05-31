import { describe, expect, it } from "vitest";
import type { ConcentrationTimeCurve, SimulationPoint } from "../core/pbpkTypes";
import { getNearestSimulationPoint } from "./simulationTimepoints";

function point(timeH: number): SimulationPoint {
  return {
    timeH,
    brainAmountMg: 0,
    eliminatedHepaticMg: 0,
    eliminatedOtherMg: 0,
    eliminatedRenalMg: 0,
    gutAmountMg: 0,
    kidneyAmountMg: 0,
    liverAmountMg: 0,
    plasmaAmountMg: 0,
    plasmaConcentrationMgPerL: 0,
    totalTrackedMassMg: 0,
  };
}

function curve(times: number[]): ConcentrationTimeCurve {
  return {
    compoundId: "timepoint-test",
    compoundName: "Timepoint test",
    doseMg: 1,
    points: times.map(point),
    route: "oral",
  };
}

describe("simulation timepoint helpers", () => {
  it("selects the nearest simulated timepoint", () => {
    expect(getNearestSimulationPoint(curve([0, 1, 2, 4]), 2.7)?.timeH).toBe(2);
    expect(getNearestSimulationPoint(curve([0, 1, 2, 4]), 3.6)?.timeH).toBe(4);
  });

  it("handles missing curve data safely", () => {
    expect(getNearestSimulationPoint(null, 1)).toBeNull();
    expect(getNearestSimulationPoint(curve([]), 1)).toBeNull();
  });
});
