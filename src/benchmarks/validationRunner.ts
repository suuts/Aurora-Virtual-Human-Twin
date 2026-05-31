import type {
  BenchmarkDefinition,
  BenchmarkMetricTarget,
  BenchmarkRunResult,
  CompoundDefinition,
  PKMetricSummary,
  ValidationMetricName,
  ValidationMetricResult,
  ValidationStatus,
} from "../core/pbpkTypes";
import { simulatePBPK } from "../core/pbpkModel";
import {
  estimateTerminalHalfLife,
  foldError,
  getAucTrapezoid,
  getCmax,
  getTmax,
} from "../core/pkMetrics";
import { adult70KgEducationalPhysiology } from "../core/physiology";
import {
  type BenchmarkPanelId,
  getBenchmarkPanel,
  mvp12PanelBenchmarks,
  mvpCompoundDefinitions,
  mvpPanelBenchmarks,
} from "./mvpPanel";
import {
  statusFromAbsoluteTimeError,
  statusFromFoldError,
} from "./tolerances";

function metricLabel(metric: ValidationMetricName): string {
  switch (metric) {
    case "cmax":
      return "Cmax";
    case "tmax":
      return "Tmax";
    case "auc":
      return "AUC";
    case "halfLife":
      return "Terminal half-life";
  }
}

function summarizeOverallStatus(
  metrics: readonly ValidationMetricResult[],
): ValidationStatus {
  if (metrics.some((metric) => metric.status === "fail")) {
    return "fail";
  }
  if (metrics.some((metric) => metric.status === "warn")) {
    return "warn";
  }
  if (metrics.some((metric) => metric.status === "pass")) {
    return "pass";
  }

  return "not-evaluated";
}

function notEvaluatedMetricResult(
  metric: ValidationMetricName,
  target: BenchmarkMetricTarget,
  predicted: number | null,
): ValidationMetricResult {
  return {
    metric,
    label: metricLabel(metric),
    predicted,
    observed: null,
    unit: target.unit,
    status: "not-evaluated",
    message:
      "No educational target was supplied for this metric; it is reported as not evaluated.",
  };
}

function unavailableMetricResult(
  metric: ValidationMetricName,
  target: BenchmarkMetricTarget,
  message: string,
): ValidationMetricResult {
  if (target.value === null) {
    return notEvaluatedMetricResult(metric, target, null);
  }

  return {
    metric,
    label: metricLabel(metric),
    predicted: null,
    observed: target.value,
    unit: target.unit,
    status: "warn",
    message,
  };
}

function failedMetricResult(
  metric: ValidationMetricName,
  target: BenchmarkMetricTarget,
  message: string,
): ValidationMetricResult {
  return {
    metric,
    label: metricLabel(metric),
    predicted: null,
    observed: target.value,
    unit: target.unit,
    status: "fail",
    message,
  };
}

function compareFoldBasedMetric(
  metric: ValidationMetricName,
  predicted: number | null,
  target: BenchmarkMetricTarget,
  benchmark: BenchmarkDefinition,
): ValidationMetricResult {
  if (target.value === null) {
    return notEvaluatedMetricResult(metric, target, predicted);
  }

  if (predicted === null) {
    return unavailableMetricResult(metric, target, "Predicted metric was unavailable.");
  }

  const metricFoldError = foldError(predicted, target.value);
  const status = statusFromFoldError(metricFoldError, benchmark.tolerances);

  return {
    metric,
    label: metricLabel(metric),
    predicted,
    observed: target.value,
    unit: target.unit,
    status,
    foldError: metricFoldError,
    message: `${metricLabel(metric)} fold error ${metricFoldError.toFixed(2)} against broad educational target.`,
  };
}

function compareTmaxMetric(
  predicted: number,
  target: BenchmarkMetricTarget,
  benchmark: BenchmarkDefinition,
): ValidationMetricResult {
  if (target.value === null) {
    return notEvaluatedMetricResult("tmax", target, predicted);
  }

  const absoluteError = Math.abs(predicted - target.value);
  const status = statusFromAbsoluteTimeError(absoluteError, benchmark.tolerances);

  return {
    metric: "tmax",
    label: metricLabel("tmax"),
    predicted,
    observed: target.value,
    unit: target.unit,
    status,
    absoluteError,
    message: `Tmax absolute error ${absoluteError.toFixed(2)} h against broad educational target.`,
  };
}

function buildErrorResult(
  benchmark: BenchmarkDefinition,
  error: string,
): BenchmarkRunResult {
  return {
    benchmarkId: benchmark.id,
    compoundId: benchmark.compoundId,
    compoundName: benchmark.compoundName,
    route: benchmark.route,
    doseMg: benchmark.doseMg,
    overallStatus: "fail",
    metrics: {
      cmax: failedMetricResult("cmax", benchmark.targetMetrics.cmaxMgPerL, error),
      tmax: failedMetricResult("tmax", benchmark.targetMetrics.tmaxH, error),
      auc: failedMetricResult("auc", benchmark.targetMetrics.aucMgHPerL, error),
      halfLife: failedMetricResult(
        "halfLife",
        benchmark.targetMetrics.terminalHalfLifeH,
        error,
      ),
    },
    curve: null,
    mechanismsTested: benchmark.mechanismsTested,
    contextOfUse: benchmark.contextOfUse,
    sourceQuality: benchmark.sourceQuality,
    warnings: benchmark.warnings,
    error,
  };
}

export function computePKMetricSummary(
  curve: NonNullable<BenchmarkRunResult["curve"]>,
): PKMetricSummary {
  return {
    cmaxMgPerL: getCmax(curve),
    tmaxH: getTmax(curve),
    aucMgHPerL: getAucTrapezoid(curve),
    terminalHalfLifeH: estimateTerminalHalfLife(curve),
  };
}

export function runBenchmark(
  benchmark: BenchmarkDefinition,
  compoundDefinitions: Record<string, CompoundDefinition> = mvpCompoundDefinitions,
): BenchmarkRunResult {
  const compound = compoundDefinitions[benchmark.compoundId];

  if (!compound) {
    return buildErrorResult(
      benchmark,
      `No compound definition found for '${benchmark.compoundId}'.`,
    );
  }

  try {
    const curve = simulatePBPK(
      compound,
      benchmark.simulationSettings,
      adult70KgEducationalPhysiology,
    );
    const metricSummary = computePKMetricSummary(curve);

    const cmax = compareFoldBasedMetric(
      "cmax",
      metricSummary.cmaxMgPerL,
      benchmark.targetMetrics.cmaxMgPerL,
      benchmark,
    );
    const tmax = compareTmaxMetric(
      metricSummary.tmaxH,
      benchmark.targetMetrics.tmaxH,
      benchmark,
    );
    const auc = compareFoldBasedMetric(
      "auc",
      metricSummary.aucMgHPerL,
      benchmark.targetMetrics.aucMgHPerL,
      benchmark,
    );
    const halfLife = compareFoldBasedMetric(
      "halfLife",
      metricSummary.terminalHalfLifeH,
      benchmark.targetMetrics.terminalHalfLifeH,
      benchmark,
    );
    const metrics = { cmax, tmax, auc, halfLife };

    return {
      benchmarkId: benchmark.id,
      compoundId: benchmark.compoundId,
      compoundName: benchmark.compoundName,
      route: benchmark.route,
      doseMg: benchmark.doseMg,
      overallStatus: summarizeOverallStatus(Object.values(metrics)),
      metrics,
      curve,
      mechanismsTested: benchmark.mechanismsTested,
      contextOfUse: benchmark.contextOfUse,
      sourceQuality: benchmark.sourceQuality,
      warnings: benchmark.warnings,
    };
  } catch (error) {
    return buildErrorResult(
      benchmark,
      error instanceof Error ? error.message : "Unknown benchmark run failure.",
    );
  }
}

export function runValidationPanel(
  benchmarks: readonly BenchmarkDefinition[] = mvpPanelBenchmarks,
  compoundDefinitions: Record<string, CompoundDefinition> = mvpCompoundDefinitions,
): BenchmarkRunResult[] {
  return benchmarks.map((benchmark) => runBenchmark(benchmark, compoundDefinitions));
}

export function runBenchmarkPanel(panelId: BenchmarkPanelId): BenchmarkRunResult[] {
  return runValidationPanel(getBenchmarkPanel(panelId), mvpCompoundDefinitions);
}

export function runMvpValidationPanel(): BenchmarkRunResult[] {
  return runValidationPanel(mvpPanelBenchmarks, mvpCompoundDefinitions);
}

export function runMvp12ValidationPanel(): BenchmarkRunResult[] {
  return runValidationPanel(mvp12PanelBenchmarks, mvpCompoundDefinitions);
}
