import type {
  BenchmarkDefinition,
  BenchmarkMetricTarget,
  BenchmarkRunResult,
  CompoundDefinition,
  ValidationMetricResult,
} from "../core/pbpkTypes";

export interface DetailMetricRow {
  label: string;
  predicted: number | null;
  observed: number | null;
  unit: BenchmarkMetricTarget["unit"];
  status: ValidationMetricResult["status"];
  targetNote: string;
  message: string;
}

export interface ProvenanceLabel {
  description: string;
  label:
    | "educational default"
    | "synthetic broad benchmark target"
    | "not evaluated"
    | "requires literature validation";
}

export interface MetricGlossaryItem {
  description: string;
  term: "Cmax" | "Tmax" | "AUC" | "Terminal half-life";
}

export interface SelectedCompoundContext {
  compoundName: string;
  datasetName: string;
  routeDoseLabel: string;
  selectedTimeLabel: string;
}

const METRIC_TARGET_KEYS = {
  cmax: "cmaxMgPerL",
  tmax: "tmaxH",
  auc: "aucMgHPerL",
  halfLife: "terminalHalfLifeH",
} as const;

const METRIC_GLOSSARY_ITEMS: MetricGlossaryItem[] = [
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
];

export function formatRouteDose(result: BenchmarkRunResult): string {
  const route = result.route === "iv" ? "IV" : "Oral";
  return `${route}, ${result.doseMg} mg`;
}

export function getMetricGlossaryItems(): MetricGlossaryItem[] {
  return METRIC_GLOSSARY_ITEMS;
}

export function getSelectedCompoundContext(
  result: BenchmarkRunResult,
  datasetName: string,
  selectedTimeH: number,
): SelectedCompoundContext {
  return {
    compoundName: result.compoundName,
    datasetName,
    routeDoseLabel: formatRouteDose(result),
    selectedTimeLabel: `${Math.max(0, selectedTimeH).toFixed(2)} h`,
  };
}

export function getDetailMetricRows(
  result: BenchmarkRunResult,
  benchmark: BenchmarkDefinition,
): DetailMetricRow[] {
  return (Object.keys(METRIC_TARGET_KEYS) as Array<keyof typeof METRIC_TARGET_KEYS>).map(
    (metricKey) => {
      const metric = result.metrics[metricKey];
      const target = benchmark.targetMetrics[METRIC_TARGET_KEYS[metricKey]];

      return {
        label: metric.label,
        predicted: metric.predicted,
        observed: metric.observed,
        unit: metric.unit,
        status: metric.status,
        targetNote: target.note,
        message: metric.message,
      };
    },
  );
}

export function getNotEvaluatedMetricRows(
  result: BenchmarkRunResult,
  benchmark: BenchmarkDefinition,
): DetailMetricRow[] {
  return getDetailMetricRows(result, benchmark).filter(
    (metric) => metric.status === "not-evaluated",
  );
}

export function hasPartialBenchmarkCaution(
  result: BenchmarkRunResult,
  benchmark: BenchmarkDefinition,
): boolean {
  return getNotEvaluatedMetricRows(result, benchmark).length > 0;
}

export function getParameterProvenanceLabels(
  result: BenchmarkRunResult,
  benchmark: BenchmarkDefinition,
  compound: CompoundDefinition | undefined,
): ProvenanceLabel[] {
  const metricRows = getDetailMetricRows(result, benchmark);
  const evaluatedMetricCount = metricRows.filter(
    (metric) => metric.status !== "not-evaluated",
  ).length;
  const notEvaluatedMetricCount = metricRows.length - evaluatedMetricCount;
  const compoundName = compound?.name ?? result.compoundName;

  return [
    {
      label: "educational default",
      description: `${compoundName} parameters and the reference physiology are educational defaults.`,
    },
    {
      label: "synthetic broad benchmark target",
      description: `${evaluatedMetricCount} endpoint${
        evaluatedMetricCount === 1 ? " uses" : "s use"
      } synthetic broad targets for software validation and teaching.`,
    },
    {
      label: "not evaluated",
      description:
        notEvaluatedMetricCount > 0
          ? `${notEvaluatedMetricCount} endpoint${
              notEvaluatedMetricCount === 1 ? " is" : "s are"
            } intentionally not evaluated.`
          : "No endpoints in this selected benchmark are marked not evaluated.",
    },
    {
      label: "requires literature validation",
      description:
        "Parameters and benchmark targets require literature validation before any scientific translation.",
    },
  ];
}

export function getTeachingSummary(compound: CompoundDefinition | undefined): string {
  return (
    compound?.educationalDescription ??
    "Starter educational benchmark for deterministic software validation; not a clinically validated parameter set."
  );
}
