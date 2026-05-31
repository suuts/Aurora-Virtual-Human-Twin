import { describe, expect, it } from "vitest";
import type { ConcentrationTimeCurve, SimulationPoint } from "./pbpkTypes";
import {
  absoluteAverageFoldError,
  estimateTerminalHalfLife,
  foldError,
  getAucTrapezoid,
  getCmax,
  getTmax,
  normalizedRmse,
} from "./pkMetrics";

function point(timeH: number, concentration: number): SimulationPoint {
  return {
    timeH,
    plasmaConcentrationMgPerL: concentration,
    gutAmountMg: 0,
    plasmaAmountMg: concentration,
    liverAmountMg: 0,
    kidneyAmountMg: 0,
    brainAmountMg: 0,
    eliminatedHepaticMg: 0,
    eliminatedRenalMg: 0,
    eliminatedOtherMg: 0,
    totalTrackedMassMg: concentration,
  };
}

function curve(points: SimulationPoint[]): ConcentrationTimeCurve {
  return {
    compoundId: "test",
    compoundName: "Test compound",
    route: "iv",
    doseMg: 1,
    points,
  };
}

describe("PK metric helpers", () => {
  it("computes Cmax and first Tmax on a small artificial curve", () => {
    const testCurve = curve([point(0, 0), point(1, 4), point(2, 4), point(3, 1)]);

    expect(getCmax(testCurve)).toBe(4);
    expect(getTmax(testCurve)).toBe(1);
  });

  it("computes trapezoidal AUC", () => {
    const testCurve = curve([point(0, 0), point(1, 2), point(2, 4)]);

    expect(getAucTrapezoid(testCurve)).toBe(4);
  });

  it("computes symmetric fold error", () => {
    expect(foldError(4, 2)).toBe(2);
    expect(foldError(2, 4)).toBe(2);
    expect(foldError(0, 0)).toBe(1);
    expect(foldError(0, 4)).toBe(Number.POSITIVE_INFINITY);
  });

  it("estimates terminal half-life from log-linear decline", () => {
    const testCurve = curve([
      point(0, 16),
      point(1, 8),
      point(2, 4),
      point(3, 2),
      point(4, 1),
    ]);

    expect(estimateTerminalHalfLife(testCurve)).toBeCloseTo(1, 5);
  });

  it("computes geometric absolute average fold error from metric results", () => {
    expect(
      absoluteAverageFoldError([
        {
          metric: "cmax",
          label: "Cmax",
          predicted: 4,
          observed: 2,
          unit: "mg/L",
          status: "pass",
          foldError: 2,
          message: "test",
        },
        {
          metric: "auc",
          label: "AUC",
          predicted: 9,
          observed: 3,
          unit: "mg*h/L",
          status: "warn",
          foldError: 3,
          message: "test",
        },
      ]),
    ).toBeCloseTo(Math.sqrt(6), 5);
  });

  it("computes normalized RMSE with interpolation", () => {
    const predicted = curve([point(0, 0), point(1, 2), point(2, 4)]);
    const target = curve([point(0, 0), point(0.5, 1), point(1, 2), point(2, 4)]);

    expect(normalizedRmse(predicted, target)).toBe(0);
  });
});
