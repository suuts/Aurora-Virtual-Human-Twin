import { describe, expect, it } from "vitest";
import type { ConcentrationTimeCurve, SimulationPoint } from "../core/pbpkTypes";
import { runMvpValidationPanel } from "../benchmarks/validationRunner";
import { buildConcentrationCurveChartModel } from "./concentrationCurveChartModel";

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
    compoundId: "chart-test",
    compoundName: "Chart test",
    doseMg: 1,
    points,
    route: "iv",
  };
}

describe("concentration curve chart model", () => {
  it("builds a chart model from validation runner curve output", () => {
    const result = runMvpValidationPanel()[0];
    const model = buildConcentrationCurveChartModel(result.curve);

    expect(model).not.toBeNull();
    expect(model?.points.length).toBe(result.curve?.points.length);
    expect(model?.linePath.startsWith("M ")).toBe(true);
    expect(model?.xAxisLabel).toBe("time, h");
    expect(model?.yAxisLabel).toBe("plasma concentration, mg/L");
  });

  it("finds and scales the Cmax marker", () => {
    const model = buildConcentrationCurveChartModel(
      curve([point(0, 0), point(1, 4), point(2, 2)]),
    );

    expect(model?.cmax.timeH).toBe(1);
    expect(model?.cmax.concentrationMgPerL).toBe(4);
    expect(model?.cmax.x).toBeGreaterThan(62);
    expect(model?.cmax.y).toBeGreaterThan(0);
  });

  it("finds the nearest selected chart point and time marker", () => {
    const model = buildConcentrationCurveChartModel(
      curve([point(0, 0), point(1, 4), point(2, 2)]),
      1.6,
    );

    expect(model?.selectedPoint.timeH).toBe(2);
    expect(model?.selectedPoint.concentrationMgPerL).toBe(2);
    expect(model?.selectedTimeMarkerX).toBeGreaterThan(62);
  });

  it("returns null when curve data is unavailable", () => {
    expect(buildConcentrationCurveChartModel(null)).toBeNull();
    expect(buildConcentrationCurveChartModel(curve([point(0, 0)]))).toBeNull();
  });
});
