import { describe, expect, it } from "vitest";
import { mvpPanelBenchmarks } from "./mvpPanel";
import { runMvpValidationPanel } from "./validationRunner";

describe("validation runner", () => {
  it("returns structured pass/warn/fail results for the three starter benchmarks", () => {
    const results = runMvpValidationPanel();

    expect(mvpPanelBenchmarks).toHaveLength(3);
    expect(results).toHaveLength(3);
    expect(results.map((result) => result.compoundName)).toEqual([
      "Acetaminophen",
      "Midazolam",
      "Warfarin",
    ]);

    for (const result of results) {
      expect(["pass", "warn", "fail"]).toContain(result.overallStatus);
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
});
