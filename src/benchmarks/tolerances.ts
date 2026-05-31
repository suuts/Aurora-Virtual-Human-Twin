import type { BenchmarkTolerances } from "../core/pbpkTypes";

export const broadEducationalTolerances: BenchmarkTolerances = {
  foldErrorPassThreshold: 2,
  foldErrorWarnThreshold: 4,
  absoluteTimePassThresholdH: 1,
  absoluteTimeWarnThresholdH: 3,
};

export function statusFromFoldError(
  foldError: number,
  tolerances: BenchmarkTolerances,
): "pass" | "warn" | "fail" {
  if (foldError <= tolerances.foldErrorPassThreshold) {
    return "pass";
  }
  if (foldError <= tolerances.foldErrorWarnThreshold) {
    return "warn";
  }
  return "fail";
}

export function statusFromAbsoluteTimeError(
  absoluteErrorH: number,
  tolerances: BenchmarkTolerances,
): "pass" | "warn" | "fail" {
  if (absoluteErrorH <= tolerances.absoluteTimePassThresholdH) {
    return "pass";
  }
  if (absoluteErrorH <= tolerances.absoluteTimeWarnThresholdH) {
    return "warn";
  }
  return "fail";
}
