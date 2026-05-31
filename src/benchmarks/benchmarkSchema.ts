import { z } from "zod";
import type { BenchmarkDefinition } from "../core/pbpkTypes";

const routeSchema = z.enum(["oral", "iv"]);

const metricTargetSchema = z
  .object({
    value: z.number().nonnegative().nullable(),
    unit: z.enum(["mg/L", "h", "mg*h/L"]),
    educationalRange: z.tuple([z.number().nonnegative(), z.number().nonnegative()]).optional(),
    note: z.string().min(1),
  })
  .strict()
  .superRefine((target, context) => {
    if (target.educationalRange && target.educationalRange[0] > target.educationalRange[1]) {
      context.addIssue({
        code: "custom",
        message: "educationalRange must be ordered from low to high.",
        path: ["educationalRange"],
      });
    }
  });

const simulationSettingsSchema = z
  .object({
    route: routeSchema,
    doseMg: z.number().nonnegative(),
    durationH: z.number().positive(),
    timeStepH: z.number().positive(),
    outputIntervalH: z.number().positive(),
  })
  .strict();

export const benchmarkDefinitionSchema = z
  .object({
    id: z.string().min(1),
    compoundId: z.string().min(1),
    compoundName: z.string().min(1),
    route: routeSchema,
    doseMg: z.number().nonnegative(),
    simulationSettings: simulationSettingsSchema,
    targetMetrics: z
      .object({
        cmaxMgPerL: metricTargetSchema,
        tmaxH: metricTargetSchema,
        aucMgHPerL: metricTargetSchema,
        terminalHalfLifeH: metricTargetSchema,
      })
      .strict(),
    tolerances: z
      .object({
        foldErrorPassThreshold: z.number().gte(1),
        foldErrorWarnThreshold: z.number().gte(1),
        absoluteTimePassThresholdH: z.number().nonnegative(),
        absoluteTimeWarnThresholdH: z.number().nonnegative(),
      })
      .strict(),
    mechanismsTested: z.array(z.string().min(1)).min(1),
    contextOfUse: z.string().min(1),
    sourceQuality: z.string().min(1),
    warnings: z.array(z.string().min(1)).min(1),
  })
  .strict()
  .superRefine((benchmark, context) => {
    if (benchmark.route !== benchmark.simulationSettings.route) {
      context.addIssue({
        code: "custom",
        message: "Benchmark route must match simulationSettings.route.",
        path: ["simulationSettings", "route"],
      });
    }

    if (benchmark.doseMg !== benchmark.simulationSettings.doseMg) {
      context.addIssue({
        code: "custom",
        message: "Benchmark doseMg must match simulationSettings.doseMg.",
        path: ["simulationSettings", "doseMg"],
      });
    }

    if (
      benchmark.tolerances.foldErrorPassThreshold >
      benchmark.tolerances.foldErrorWarnThreshold
    ) {
      context.addIssue({
        code: "custom",
        message: "Pass fold-error threshold must not exceed warn threshold.",
        path: ["tolerances", "foldErrorPassThreshold"],
      });
    }

    if (
      benchmark.tolerances.absoluteTimePassThresholdH >
      benchmark.tolerances.absoluteTimeWarnThresholdH
    ) {
      context.addIssue({
        code: "custom",
        message: "Pass time-error threshold must not exceed warn threshold.",
        path: ["tolerances", "absoluteTimePassThresholdH"],
      });
    }
  });

export const benchmarkPanelSchema = z.array(benchmarkDefinitionSchema).min(1);

export function parseBenchmarkDefinition(input: unknown): BenchmarkDefinition {
  return benchmarkDefinitionSchema.parse(input) as BenchmarkDefinition;
}

export function parseBenchmarkPanel(input: unknown): BenchmarkDefinition[] {
  return benchmarkPanelSchema.parse(input) as BenchmarkDefinition[];
}
