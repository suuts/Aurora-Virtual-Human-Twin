import { describe, expect, it } from "vitest";
import {
  mvp12PanelBenchmarks,
  mvpCompoundDefinitions,
  mvpPanelBenchmarks,
} from "../benchmarks/mvpPanel";
import {
  runMvp12ValidationPanel,
  runMvpValidationPanel,
} from "../benchmarks/validationRunner";
import {
  formatRouteDose,
  getDetailMetricRows,
  getMetricGlossaryItems,
  getNotEvaluatedMetricRows,
  getParameterProvenanceLabels,
  getSelectedCompoundContext,
  getTeachingSummary,
  hasPartialBenchmarkCaution,
} from "./compoundDetailModel";

describe("compound detail model", () => {
  it("formats route and dose for the default MVP-3 compound", () => {
    const result = runMvpValidationPanel()[0];

    expect(formatRouteDose(result)).toBe("Oral, 1000 mg");
  });

  it("returns target metric rows with benchmark notes", () => {
    const result = runMvpValidationPanel()[0];
    const benchmark = mvpPanelBenchmarks[0];
    const rows = getDetailMetricRows(result, benchmark);

    expect(rows).toHaveLength(4);
    expect(rows.map((row) => row.label)).toEqual([
      "Cmax",
      "Tmax",
      "AUC",
      "Terminal half-life",
    ]);
    expect(rows[0].targetNote).toContain("Broad educational");
  });

  it("describes not-evaluated metrics for null targets", () => {
    const results = runMvp12ValidationPanel();
    const atenolol = results.find((result) => result.compoundId === "atenolol");
    const benchmark = mvp12PanelBenchmarks.find(
      (item) => item.compoundId === "atenolol",
    );

    expect(atenolol).toBeDefined();
    expect(benchmark).toBeDefined();

    const notEvaluatedRows = getNotEvaluatedMetricRows(atenolol!, benchmark!);

    expect(notEvaluatedRows).toHaveLength(1);
    expect(notEvaluatedRows[0].label).toBe("AUC");
    expect(notEvaluatedRows[0].targetNote).toContain("intentionally not evaluated");
  });

  it("returns provenance labels from compound and benchmark detail data", () => {
    const result = runMvp12ValidationPanel()[0];
    const benchmark = mvp12PanelBenchmarks[0];
    const labels = getParameterProvenanceLabels(
      result,
      benchmark,
      mvpCompoundDefinitions.atenolol,
    );

    expect(labels.map((item) => item.label)).toEqual([
      "educational default",
      "synthetic broad benchmark target",
      "not evaluated",
      "requires literature validation",
    ]);
    expect(labels[0].description).toContain("Atenolol");
    expect(labels[2].description).toContain("1 endpoint");
  });

  it("flags partial benchmark caution when any metric is not evaluated", () => {
    const mvp12Results = runMvp12ValidationPanel();
    const atenolol = mvp12Results.find((result) => result.compoundId === "atenolol");
    const acetaminophen = runMvpValidationPanel()[0];

    expect(hasPartialBenchmarkCaution(atenolol!, mvp12PanelBenchmarks[0])).toBe(
      true,
    );
    expect(hasPartialBenchmarkCaution(acetaminophen, mvpPanelBenchmarks[0])).toBe(
      false,
    );
  });

  it("uses compound educational descriptions for teaching summaries", () => {
    expect(getTeachingSummary(mvpCompoundDefinitions.midazolam)).toContain(
      "IV input",
    );
  });

  it("provides compact helper text for PK metric terms", () => {
    const glossary = getMetricGlossaryItems();

    expect(glossary).toEqual([
      {
        term: "Cmax",
        description: "Maximum simulated plasma concentration.",
      },
      {
        term: "Tmax",
        description: "Time of maximum simulated plasma concentration.",
      },
      {
        term: "AUC",
        description: "Simplified total plasma exposure over time.",
      },
      {
        term: "Terminal half-life",
        description: "Estimated late-phase decline time.",
      },
    ]);
  });

  it("formats selected compound context with dataset, compound, route, and time", () => {
    const result = runMvpValidationPanel()[0];
    const context = getSelectedCompoundContext(result, "Starter MVP-3", 1.234);

    expect(context).toEqual({
      compoundName: "Acetaminophen",
      datasetName: "Starter MVP-3",
      routeDoseLabel: "Oral, 1000 mg",
      selectedTimeLabel: "1.23 h",
    });
  });
});
