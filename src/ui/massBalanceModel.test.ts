import { describe, expect, it } from "vitest";
import type {
  BenchmarkRunResult,
  ConcentrationTimeCurve,
  SimulationPoint,
} from "../core/pbpkTypes";
import {
  runMvp12ValidationPanel,
  runMvpValidationPanel,
} from "../benchmarks/validationRunner";
import { getDatasetResetState } from "./selectionModel";
import { getMassBalanceDiagnostics } from "./massBalanceModel";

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

function resultWithCurve(doseMg: number, curvePoints: SimulationPoint[]): BenchmarkRunResult {
  const curve: ConcentrationTimeCurve = {
    compoundId: "diagnostic-test",
    compoundName: "Diagnostic test",
    doseMg,
    points: curvePoints,
    route: "oral",
  };

  return {
    benchmarkId: "diagnostic-test",
    compoundId: "diagnostic-test",
    compoundName: "Diagnostic test",
    contextOfUse: "Educational simulation only. Not medical advice.",
    curve,
    doseMg,
    mechanismsTested: ["test"],
    metrics: {
      auc: {
        label: "AUC",
        message: "test",
        metric: "auc",
        observed: null,
        predicted: 12,
        status: "pass",
        unit: "mg*h/L",
      },
      cmax: {
        label: "Cmax",
        message: "test",
        metric: "cmax",
        observed: null,
        predicted: 4,
        status: "pass",
        unit: "mg/L",
      },
      halfLife: {
        label: "Terminal half-life",
        message: "test",
        metric: "halfLife",
        observed: null,
        predicted: 2,
        status: "pass",
        unit: "h",
      },
      tmax: {
        label: "Tmax",
        message: "test",
        metric: "tmax",
        observed: null,
        predicted: 1,
        status: "pass",
        unit: "h",
      },
    },
    overallStatus: "pass",
    route: "oral",
    sourceQuality: "Synthetic educational test data.",
    warnings: ["Educational simulation only."],
  };
}

describe("mass balance diagnostics", () => {
  it("sums visible compartments and eliminated amounts correctly", () => {
    const diagnostics = getMassBalanceDiagnostics(
      resultWithCurve(100, [
        point({
          brainAmountMg: 2,
          eliminatedHepaticMg: 40,
          eliminatedOtherMg: 5,
          eliminatedRenalMg: 15,
          gutAmountMg: 10,
          kidneyAmountMg: 3,
          liverAmountMg: 5,
          plasmaAmountMg: 20,
        }),
      ]),
      0,
    );

    expect(diagnostics.visibleCompartments.map((entry) => entry.amountMg)).toEqual([
      10,
      20,
      5,
      3,
      2,
    ]);
    expect(diagnostics.clearedLabel).toBe("cleared/eliminated amount");
    expect(diagnostics.clearedAmountMg).toBe(60);
    expect(diagnostics.totalAccountedMg).toBe(100);
    expect(diagnostics.accountedPercent).toBe(100);
  });

  it("keeps cleared/unaccounted estimate from going below zero", () => {
    const diagnostics = getMassBalanceDiagnostics(
      resultWithCurve(20, [
        point({
          eliminatedHepaticMg: undefined as unknown as number,
          eliminatedOtherMg: undefined as unknown as number,
          eliminatedRenalMg: undefined as unknown as number,
          gutAmountMg: 15,
          plasmaAmountMg: 15,
        }),
      ]),
      0,
    );

    expect(diagnostics.clearedLabel).toBe("cleared/unaccounted estimate");
    expect(diagnostics.clearedAmountMg).toBe(0);
  });

  it("handles selected-time exposure values with missing curve data safely", () => {
    const diagnostics = getMassBalanceDiagnostics(
      {
        ...resultWithCurve(10, []),
        curve: null,
        metrics: {
          ...resultWithCurve(10, []).metrics,
          auc: {
            ...resultWithCurve(10, []).metrics.auc,
            predicted: null,
            status: "not-evaluated",
          },
        },
      },
      4,
    );

    expect(diagnostics.nearestPoint).toBeNull();
    expect(
      diagnostics.exposureSummary.find(
        (item) => item.label === "Selected-time plasma concentration",
      )?.value,
    ).toBeNull();
    expect(diagnostics.exposureSummary.find((item) => item.label === "AUC")?.value).toBeNull();
  });

  it("keeps diagnostics in sync with selected dataset and compound reset state", () => {
    const mvp3Reset = getDatasetResetState("mvp-3");
    const mvp12Reset = getDatasetResetState("mvp-12");
    const mvp3Result = runMvpValidationPanel()[0];
    const mvp12Result = runMvp12ValidationPanel()[0];
    const mvp3Diagnostics = getMassBalanceDiagnostics(
      mvp3Result,
      mvp3Reset.simulationTimeH,
    );
    const mvp12Diagnostics = getMassBalanceDiagnostics(
      mvp12Result,
      mvp12Reset.simulationTimeH,
    );

    expect(mvp3Reset.selectedBenchmarkId).toBe(mvp3Result.benchmarkId);
    expect(mvp12Reset.selectedBenchmarkId).toBe(mvp12Result.benchmarkId);
    expect(mvp3Diagnostics.initialDoseMg).toBe(1000);
    expect(mvp12Diagnostics.initialDoseMg).toBe(50);
    expect(mvp3Diagnostics.selectedTimeH).toBe(0);
    expect(mvp12Diagnostics.selectedTimeH).toBe(0);
  });
});
