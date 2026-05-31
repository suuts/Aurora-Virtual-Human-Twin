import { getNearestSimulationPoint } from "../benchmarks/simulationTimepoints";
import type {
  BenchmarkRunResult,
  SimulationPoint,
  ValidationMetricResult,
} from "../core/pbpkTypes";

export interface MassBalanceEntry {
  amountMg: number;
  label: string;
}

export interface MassBalanceSegment extends MassBalanceEntry {
  fraction: number;
}

export interface ExposureSummaryValue {
  label: string;
  unit: "mg" | "mg/L" | "h" | "mg*h/L";
  value: number | null;
}

export interface MassBalanceDiagnostics {
  accountedPercent: number | null;
  clearedAmountMg: number;
  clearedLabel: "cleared/eliminated amount" | "cleared/unaccounted estimate";
  exposureSummary: ExposureSummaryValue[];
  initialDoseMg: number;
  nearestPoint: SimulationPoint | null;
  selectedTimeH: number;
  segments: MassBalanceSegment[];
  totalAccountedMg: number;
  visibleCompartments: MassBalanceEntry[];
}

const VISIBLE_COMPARTMENT_KEYS: Array<{
  key:
    | "gutAmountMg"
    | "plasmaAmountMg"
    | "liverAmountMg"
    | "kidneyAmountMg"
    | "brainAmountMg";
  label: string;
}> = [
  { key: "gutAmountMg", label: "Gut" },
  { key: "plasmaAmountMg", label: "Plasma" },
  { key: "liverAmountMg", label: "Liver" },
  { key: "kidneyAmountMg", label: "Kidney" },
  { key: "brainAmountMg", label: "Brain" },
];

function safeAmount(value: number | null | undefined): number {
  return typeof value === "number" && Number.isFinite(value) ? Math.max(0, value) : 0;
}

function metricValue(metric: ValidationMetricResult): number | null {
  return typeof metric.predicted === "number" && Number.isFinite(metric.predicted)
    ? metric.predicted
    : null;
}

function getVisibleCompartments(point: SimulationPoint | null): MassBalanceEntry[] {
  return VISIBLE_COMPARTMENT_KEYS.map((compartment) => ({
    amountMg: safeAmount(point?.[compartment.key]),
    label: compartment.label,
  }));
}

function getClearedAmount(
  point: SimulationPoint | null,
  initialDoseMg: number,
  visibleCompartmentTotalMg: number,
): Pick<MassBalanceDiagnostics, "clearedAmountMg" | "clearedLabel"> {
  const eliminatedValues = [
    point?.eliminatedHepaticMg,
    point?.eliminatedRenalMg,
    point?.eliminatedOtherMg,
  ];
  const hasEliminatedValues = eliminatedValues.some(
    (value) => typeof value === "number" && Number.isFinite(value),
  );

  if (hasEliminatedValues) {
    return {
      clearedAmountMg: eliminatedValues.reduce<number>(
        (sum, value) => sum + safeAmount(value),
        0,
      ),
      clearedLabel: "cleared/eliminated amount",
    };
  }

  return {
    clearedAmountMg: Math.max(0, initialDoseMg - visibleCompartmentTotalMg),
    clearedLabel: "cleared/unaccounted estimate",
  };
}

function getSegments(entries: MassBalanceEntry[], totalMg: number): MassBalanceSegment[] {
  return entries.map((entry) => ({
    ...entry,
    fraction: totalMg > 0 ? entry.amountMg / totalMg : 0,
  }));
}

export function getMassBalanceDiagnostics(
  result: BenchmarkRunResult,
  selectedTimeH: number,
): MassBalanceDiagnostics {
  const nearestPoint = getNearestSimulationPoint(result.curve, selectedTimeH);
  const initialDoseMg = safeAmount(result.doseMg);
  const visibleCompartments = getVisibleCompartments(nearestPoint);
  const visibleCompartmentTotalMg = visibleCompartments.reduce(
    (sum, compartment) => sum + compartment.amountMg,
    0,
  );
  const cleared = getClearedAmount(
    nearestPoint,
    initialDoseMg,
    visibleCompartmentTotalMg,
  );
  const totalAccountedMg = visibleCompartmentTotalMg + cleared.clearedAmountMg;
  const accountedPercent =
    initialDoseMg > 0 ? (totalAccountedMg / initialDoseMg) * 100 : null;
  const selectedTimepointH = nearestPoint?.timeH ?? selectedTimeH;
  const segmentEntries = [
    ...visibleCompartments,
    {
      amountMg: cleared.clearedAmountMg,
      label:
        cleared.clearedLabel === "cleared/eliminated amount"
          ? "Cleared"
          : "Cleared/unaccounted estimate",
    },
  ];

  return {
    accountedPercent,
    clearedAmountMg: cleared.clearedAmountMg,
    clearedLabel: cleared.clearedLabel,
    exposureSummary: [
      {
        label: "Cmax",
        unit: "mg/L",
        value: metricValue(result.metrics.cmax),
      },
      {
        label: "Tmax",
        unit: "h",
        value: metricValue(result.metrics.tmax),
      },
      {
        label: "AUC",
        unit: "mg*h/L",
        value: metricValue(result.metrics.auc),
      },
      {
        label: "Terminal half-life",
        unit: "h",
        value: metricValue(result.metrics.halfLife),
      },
      {
        label: "Selected-time plasma concentration",
        unit: "mg/L",
        value:
          typeof nearestPoint?.plasmaConcentrationMgPerL === "number"
            ? nearestPoint.plasmaConcentrationMgPerL
            : null,
      },
      {
        label: "Selected-time brain amount",
        unit: "mg",
        value:
          typeof nearestPoint?.brainAmountMg === "number"
            ? nearestPoint.brainAmountMg
            : null,
      },
    ],
    initialDoseMg,
    nearestPoint,
    selectedTimeH: selectedTimepointH,
    segments: getSegments(segmentEntries, totalAccountedMg),
    totalAccountedMg,
    visibleCompartments,
  };
}
