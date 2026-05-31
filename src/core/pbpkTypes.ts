import type {
  Fraction,
  Hour,
  Kilogram,
  Liter,
  LiterPerHour,
  Milligram,
  MilligramHourPerLiter,
  MilligramPerLiter,
  PerHour,
} from "./units";

export type AdministrationRoute = "oral" | "iv";
export type ValidationStatus = "pass" | "warn" | "fail" | "not-evaluated";
export type ValidationMetricName = "cmax" | "tmax" | "auc" | "halfLife";

export interface TissuePartitionCoefficients {
  liver: number;
  kidney: number;
  brain: number;
}

export interface CompoundDefinition {
  id: string;
  name: string;
  educationalDescription: string;
  absorptionRatePerH: PerHour;
  bioavailabilityFraction: Fraction;
  hepaticClearanceLPerH: LiterPerHour;
  renalClearanceLPerH: LiterPerHour;
  partitionCoefficients: TissuePartitionCoefficients;
}

export interface CompartmentPhysiology {
  name: string;
  volumeL: Liter;
  bloodFlowLPerH: LiterPerHour;
  educationalDefault: true;
  note: string;
}

export interface PhysiologyDefinition {
  id: string;
  name: string;
  bodyWeightKg: Kilogram;
  context: string;
  plasma: CompartmentPhysiology;
  gut: CompartmentPhysiology;
  liver: CompartmentPhysiology;
  kidney: CompartmentPhysiology;
  brain: CompartmentPhysiology;
  warnings: string[];
}

export interface PBPKState {
  timeH: Hour;
  gutAmountMg: Milligram;
  plasmaAmountMg: Milligram;
  liverAmountMg: Milligram;
  kidneyAmountMg: Milligram;
  brainAmountMg: Milligram;
  eliminatedHepaticMg: Milligram;
  eliminatedRenalMg: Milligram;
  eliminatedOtherMg: Milligram;
}

export interface SimulationSettings {
  route: AdministrationRoute;
  doseMg: Milligram;
  durationH: Hour;
  timeStepH: Hour;
  outputIntervalH: Hour;
}

export interface SimulationPoint {
  timeH: Hour;
  plasmaConcentrationMgPerL: MilligramPerLiter;
  gutAmountMg: Milligram;
  plasmaAmountMg: Milligram;
  liverAmountMg: Milligram;
  kidneyAmountMg: Milligram;
  brainAmountMg: Milligram;
  eliminatedHepaticMg: Milligram;
  eliminatedRenalMg: Milligram;
  eliminatedOtherMg: Milligram;
  totalTrackedMassMg: Milligram;
}

export interface ConcentrationTimeCurve {
  compoundId: string;
  compoundName: string;
  route: AdministrationRoute;
  doseMg: Milligram;
  points: SimulationPoint[];
}

export interface BenchmarkMetricTarget {
  value: number | null;
  unit: "mg/L" | "h" | "mg*h/L";
  educationalRange?: [number, number];
  note: string;
}

export interface BenchmarkTargetMetrics {
  cmaxMgPerL: BenchmarkMetricTarget;
  tmaxH: BenchmarkMetricTarget;
  aucMgHPerL: BenchmarkMetricTarget;
  terminalHalfLifeH: BenchmarkMetricTarget;
}

export interface BenchmarkTolerances {
  foldErrorPassThreshold: number;
  foldErrorWarnThreshold: number;
  absoluteTimePassThresholdH: Hour;
  absoluteTimeWarnThresholdH: Hour;
}

export interface BenchmarkDefinition {
  id: string;
  compoundId: string;
  compoundName: string;
  route: AdministrationRoute;
  doseMg: Milligram;
  simulationSettings: SimulationSettings;
  targetMetrics: BenchmarkTargetMetrics;
  tolerances: BenchmarkTolerances;
  mechanismsTested: string[];
  contextOfUse: string;
  sourceQuality: string;
  warnings: string[];
}

export interface ValidationMetricResult {
  metric: ValidationMetricName;
  label: string;
  predicted: number | null;
  observed: number | null;
  unit: BenchmarkMetricTarget["unit"];
  status: ValidationStatus;
  foldError?: number;
  absoluteError?: number;
  message: string;
}

export interface BenchmarkRunResult {
  benchmarkId: string;
  compoundId: string;
  compoundName: string;
  route: AdministrationRoute;
  doseMg: Milligram;
  overallStatus: ValidationStatus;
  metrics: {
    cmax: ValidationMetricResult;
    tmax: ValidationMetricResult;
    auc: ValidationMetricResult;
    halfLife: ValidationMetricResult;
  };
  curve: ConcentrationTimeCurve | null;
  mechanismsTested: string[];
  contextOfUse: string;
  sourceQuality: string;
  warnings: string[];
  error?: string;
}

export interface PKMetricSummary {
  cmaxMgPerL: MilligramPerLiter;
  tmaxH: Hour;
  aucMgHPerL: MilligramHourPerLiter;
  terminalHalfLifeH: Hour | null;
}
