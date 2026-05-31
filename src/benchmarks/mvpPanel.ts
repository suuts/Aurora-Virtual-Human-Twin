import rawMvpBenchmarks from "../data/benchmarks/mvp-3.json";
import type { CompoundDefinition } from "../core/pbpkTypes";
import { parseBenchmarkPanel } from "./benchmarkSchema";

export const mvpCompoundDefinitions: Record<string, CompoundDefinition> = {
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
};

export const mvpPanelBenchmarks = parseBenchmarkPanel(rawMvpBenchmarks);
