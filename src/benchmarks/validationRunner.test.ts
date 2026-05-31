import { describe, expect, it } from "vitest";
import type { BenchmarkDefinition } from "../core/pbpkTypes";
import {
  mvp12PanelBenchmarks,
  mvpCompoundDefinitions,
  mvpPanelBenchmarks,
} from "./mvpPanel";
import {
  runBenchmark,
  runMvp12ValidationPanel,
  runMvpValidationPanel,
} from "./validationRunner";

describe("validation runner", () => {
  it("returns structured results for the three starter benchmarks", () => {
    const results = runMvpValidationPanel();

    expect(mvpPanelBenchmarks).toHaveLength(3);
    expect(results).toHaveLength(3);
    expect(results.map((result) => result.compoundName)).toEqual([
      "Acetaminophen",
      "Midazolam",
      "Warfarin",
    ]);

    for (const result of results) {
      expect(["pass", "warn", "fail", "not-evaluated"]).toContain(
        result.overallStatus,
      );
      expect(result.curve?.points.length).toBeGreaterThan(1);
      expect(result.contextOfUse).toContain("Educational");
      expect(result.contextOfUse).toContain("Not medical advice");
      expect(result.warnings.join(" ")).toContain("Educational simulation only");
      expect(result.metrics.cmax.metric).toBe("cmax");
      expect(result.metrics.tmax.metric).toBe("tmax");
      expect(result.metrics.auc.metric).toBe("auc");
      expect(result.metrics.halfLife.metric).toBe("halfLife");
    }
  });

  it("loads and runs the MVP-12 educational benchmark panel", () => {
    const results = runMvp12ValidationPanel();

    expect(mvp12PanelBenchmarks).toHaveLength(12);
    expect(results).toHaveLength(12);
    expect(results.map((result) => result.compoundName)).toEqual([
      "Atenolol",
      "Metformin",
      "Propranolol",
      "Midazolam",
      "Warfarin",
      "Diazepam",
      "Fexofenadine",
      "Digoxin",
      "Acetaminophen",
      "Haloperidol",
      "Escitalopram",
      "Fluoxetine",
    ]);
    expect(results.every((result) => result.curve !== null)).toBe(true);
  });

  it("marks null target metrics as not evaluated", () => {
    const results = runMvp12ValidationPanel();
    const atenolol = results.find((result) => result.compoundId === "atenolol");

    expect(atenolol?.metrics.auc.status).toBe("not-evaluated");
    expect(atenolol?.metrics.auc.observed).toBeNull();
    expect(atenolol?.metrics.auc.message).toContain("not evaluated");
  });

  it("does not crash on partial benchmark targets", () => {
    const baseBenchmark = mvpPanelBenchmarks[0];
    const partialBenchmark: BenchmarkDefinition = {
      ...baseBenchmark,
      id: "test-partial-null-targets",
      targetMetrics: {
        cmaxMgPerL: { ...baseBenchmark.targetMetrics.cmaxMgPerL, value: null },
        tmaxH: { ...baseBenchmark.targetMetrics.tmaxH, value: null },
        aucMgHPerL: { ...baseBenchmark.targetMetrics.aucMgHPerL, value: null },
        terminalHalfLifeH: {
          ...baseBenchmark.targetMetrics.terminalHalfLifeH,
          value: null,
        },
      },
    };

    expect(() =>
      runBenchmark(partialBenchmark, mvpCompoundDefinitions),
    ).not.toThrow();

    const result = runBenchmark(partialBenchmark, mvpCompoundDefinitions);

    expect(result.overallStatus).toBe("not-evaluated");
    expect(result.metrics.cmax.status).toBe("not-evaluated");
    expect(result.metrics.tmax.status).toBe("not-evaluated");
    expect(result.metrics.auc.status).toBe("not-evaluated");
    expect(result.metrics.halfLife.status).toBe("not-evaluated");
  });
});
