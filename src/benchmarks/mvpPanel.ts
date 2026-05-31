import rawMvp12Benchmarks from "../data/benchmarks/mvp-12.json";
import rawMvpBenchmarks from "../data/benchmarks/mvp-3.json";
import type { CompoundDefinition } from "../core/pbpkTypes";
import { parseBenchmarkPanel } from "./benchmarkSchema";

export const mvpCompoundDefinitions: Record<string, CompoundDefinition> = {
  atenolol: {
    id: "atenolol",
    name: "Atenolol",
    educationalDescription:
      "Starter educational compound for a hydrophilic, renal-clearance-leaning oral benchmark; not a clinically validated parameter set.",
    absorptionRatePerH: 0.75,
    bioavailabilityFraction: 0.5,
    hepaticClearanceLPerH: 0.4,
    renalClearanceLPerH: 8,
    partitionCoefficients: {
      liver: 3,
      kidney: 4,
      brain: 0.8,
    },
  },
  metformin: {
    id: "metformin",
    name: "Metformin",
    educationalDescription:
      "Starter educational compound for low oral bioavailability and strong renal clearance; not a clinically validated parameter set.",
    absorptionRatePerH: 0.6,
    bioavailabilityFraction: 0.55,
    hepaticClearanceLPerH: 0.1,
    renalClearanceLPerH: 22,
    partitionCoefficients: {
      liver: 4,
      kidney: 8,
      brain: 0.7,
    },
  },
  propranolol: {
    id: "propranolol",
    name: "Propranolol",
    educationalDescription:
      "Starter educational compound for oral absorption, high tissue partitioning, and hepatic clearance; not a clinically validated parameter set.",
    absorptionRatePerH: 1.2,
    bioavailabilityFraction: 0.3,
    hepaticClearanceLPerH: 30,
    renalClearanceLPerH: 0.3,
    partitionCoefficients: {
      liver: 35,
      kidney: 15,
      brain: 6,
    },
  },
  acetaminophen: {
    id: "acetaminophen",
    name: "Acetaminophen",
    educationalDescription:
      "Starter educational compound for oral absorption and mixed clearance examples; not a clinically validated parameter set.",
    absorptionRatePerH: 1.4,
    bioavailabilityFraction: 0.88,
    hepaticClearanceLPerH: 18,
    renalClearanceLPerH: 1.2,
    partitionCoefficients: {
      liver: 18,
      kidney: 10,
      brain: 0.8,
    },
  },
  midazolam: {
    id: "midazolam",
    name: "Midazolam",
    educationalDescription:
      "Starter educational compound for IV input, hepatic clearance, and tissue distribution examples; not a clinically validated parameter set.",
    absorptionRatePerH: 1,
    bioavailabilityFraction: 1,
    hepaticClearanceLPerH: 24,
    renalClearanceLPerH: 0.2,
    partitionCoefficients: {
      liver: 28,
      kidney: 9,
      brain: 3,
    },
  },
  diazepam: {
    id: "diazepam",
    name: "Diazepam",
    educationalDescription:
      "Starter educational compound for high tissue partitioning and slower hepatic clearance; not a clinically validated parameter set.",
    absorptionRatePerH: 0.9,
    bioavailabilityFraction: 0.9,
    hepaticClearanceLPerH: 1.1,
    renalClearanceLPerH: 0.05,
    partitionCoefficients: {
      liver: 35,
      kidney: 16,
      brain: 12,
    },
  },
  fexofenadine: {
    id: "fexofenadine",
    name: "Fexofenadine",
    educationalDescription:
      "Starter educational compound for lower brain distribution and mixed elimination; not a clinically validated parameter set.",
    absorptionRatePerH: 0.7,
    bioavailabilityFraction: 0.35,
    hepaticClearanceLPerH: 1.2,
    renalClearanceLPerH: 4,
    partitionCoefficients: {
      liver: 5,
      kidney: 6,
      brain: 0.8,
    },
  },
  digoxin: {
    id: "digoxin",
    name: "Digoxin",
    educationalDescription:
      "Starter educational compound for low-dose oral exposure and renal clearance; not a clinically validated parameter set.",
    absorptionRatePerH: 0.65,
    bioavailabilityFraction: 0.7,
    hepaticClearanceLPerH: 0.5,
    renalClearanceLPerH: 5,
    partitionCoefficients: {
      liver: 15,
      kidney: 22,
      brain: 1.2,
    },
  },
  warfarin: {
    id: "warfarin",
    name: "Warfarin",
    educationalDescription:
      "Starter educational compound for slow clearance and oral absorption examples; not a clinically validated parameter set.",
    absorptionRatePerH: 0.55,
    bioavailabilityFraction: 0.95,
    hepaticClearanceLPerH: 0.18,
    renalClearanceLPerH: 0.02,
    partitionCoefficients: {
      liver: 2,
      kidney: 1,
      brain: 0.5,
    },
  },
  haloperidol: {
    id: "haloperidol",
    name: "Haloperidol",
    educationalDescription:
      "Starter educational compound for high partitioning and slower hepatic clearance; not a clinically validated parameter set.",
    absorptionRatePerH: 0.7,
    bioavailabilityFraction: 0.6,
    hepaticClearanceLPerH: 3,
    renalClearanceLPerH: 0.05,
    partitionCoefficients: {
      liver: 45,
      kidney: 18,
      brain: 18,
    },
  },
  escitalopram: {
    id: "escitalopram",
    name: "Escitalopram",
    educationalDescription:
      "Starter educational compound for oral absorption, tissue partitioning, and moderate clearance; not a clinically validated parameter set.",
    absorptionRatePerH: 0.55,
    bioavailabilityFraction: 0.8,
    hepaticClearanceLPerH: 1.4,
    renalClearanceLPerH: 0.25,
    partitionCoefficients: {
      liver: 20,
      kidney: 10,
      brain: 8,
    },
  },
  fluoxetine: {
    id: "fluoxetine",
    name: "Fluoxetine",
    educationalDescription:
      "Starter educational compound for oral absorption, high tissue partitioning, and slow clearance; not a clinically validated parameter set.",
    absorptionRatePerH: 0.45,
    bioavailabilityFraction: 0.75,
    hepaticClearanceLPerH: 0.45,
    renalClearanceLPerH: 0.04,
    partitionCoefficients: {
      liver: 50,
      kidney: 18,
      brain: 25,
    },
  },
};

export const mvpPanelBenchmarks = parseBenchmarkPanel(rawMvpBenchmarks);
export const mvp12PanelBenchmarks = parseBenchmarkPanel(rawMvp12Benchmarks);

export type BenchmarkPanelId = "mvp-3" | "mvp-12";

export const benchmarkPanelOptions: Array<{
  id: BenchmarkPanelId;
  label: string;
  description: string;
}> = [
  {
    id: "mvp-3",
    label: "Starter MVP-3",
    description: "Three starter educational smoke benchmarks.",
  },
  {
    id: "mvp-12",
    label: "Educational MVP-12",
    description: "Twelve-compound educational benchmark panel.",
  },
];

export function getBenchmarkPanel(panelId: BenchmarkPanelId) {
  return panelId === "mvp-12" ? mvp12PanelBenchmarks : mvpPanelBenchmarks;
}
