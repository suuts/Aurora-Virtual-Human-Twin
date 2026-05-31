import { LN_2 } from "./units";
import type {
  ConcentrationTimeCurve,
  SimulationPoint,
  ValidationMetricResult,
} from "./pbpkTypes";

function assertHasPoints(curve: ConcentrationTimeCurve): void {
  if (curve.points.length === 0) {
    throw new Error("Concentration-time curve must contain at least one point.");
  }
}

export function getCmax(curve: ConcentrationTimeCurve): number {
  assertHasPoints(curve);

  return curve.points.reduce(
    (maxConcentration, point) =>
      Math.max(maxConcentration, point.plasmaConcentrationMgPerL),
    Number.NEGATIVE_INFINITY,
  );
}

export function getTmax(curve: ConcentrationTimeCurve): number {
  assertHasPoints(curve);

  const cmax = getCmax(curve);
  const firstPeak = curve.points.find(
    (point) => point.plasmaConcentrationMgPerL === cmax,
  );

  return firstPeak?.timeH ?? curve.points[0].timeH;
}

export function getAucTrapezoid(curve: ConcentrationTimeCurve): number {
  assertHasPoints(curve);

  let auc = 0;
  for (let index = 1; index < curve.points.length; index += 1) {
    const previous = curve.points[index - 1];
    const current = curve.points[index];
    const deltaTimeH = current.timeH - previous.timeH;
    auc +=
      (deltaTimeH *
        (previous.plasmaConcentrationMgPerL +
          current.plasmaConcentrationMgPerL)) /
      2;
  }

  return auc;
}

export function estimateTerminalHalfLife(curve: ConcentrationTimeCurve): number | null {
  assertHasPoints(curve);

  const positivePoints = curve.points.filter(
    (point) => point.plasmaConcentrationMgPerL > 0,
  );

  if (positivePoints.length < 3) {
    return null;
  }

  const terminalStartIndex = Math.floor(positivePoints.length / 2);
  const terminalPoints = positivePoints.slice(terminalStartIndex);

  if (terminalPoints.length < 3) {
    return null;
  }

  const n = terminalPoints.length;
  const sumTime = terminalPoints.reduce((sum, point) => sum + point.timeH, 0);
  const sumLogConcentration = terminalPoints.reduce(
    (sum, point) => sum + Math.log(point.plasmaConcentrationMgPerL),
    0,
  );
  const sumTimeSquared = terminalPoints.reduce(
    (sum, point) => sum + point.timeH * point.timeH,
    0,
  );
  const sumTimeLogConcentration = terminalPoints.reduce(
    (sum, point) => sum + point.timeH * Math.log(point.plasmaConcentrationMgPerL),
    0,
  );

  const denominator = n * sumTimeSquared - sumTime * sumTime;
  if (Math.abs(denominator) < Number.EPSILON) {
    return null;
  }

  const slope =
    (n * sumTimeLogConcentration - sumTime * sumLogConcentration) / denominator;

  if (slope >= 0) {
    return null;
  }

  return LN_2 / -slope;
}

export function foldError(predicted: number, observed: number): number {
  const absPredicted = Math.abs(predicted);
  const absObserved = Math.abs(observed);

  if (absPredicted === 0 && absObserved === 0) {
    return 1;
  }
  if (absPredicted === 0 || absObserved === 0) {
    return Number.POSITIVE_INFINITY;
  }

  return Math.max(absPredicted / absObserved, absObserved / absPredicted);
}

export function absoluteAverageFoldError(
  metricResults: readonly ValidationMetricResult[],
): number | null {
  const foldErrors = metricResults
    .map((result) => result.foldError)
    .filter((value): value is number => Number.isFinite(value));

  if (foldErrors.length === 0) {
    return null;
  }

  const meanLog10 = foldErrors.reduce((sum, value) => sum + Math.log10(value), 0) /
    foldErrors.length;

  return 10 ** meanLog10;
}

function interpolateConcentrationAtTime(
  curve: ConcentrationTimeCurve,
  targetTimeH: number,
): number {
  assertHasPoints(curve);

  const first = curve.points[0];
  const last = curve.points[curve.points.length - 1];

  if (targetTimeH <= first.timeH) {
    return first.plasmaConcentrationMgPerL;
  }
  if (targetTimeH >= last.timeH) {
    return last.plasmaConcentrationMgPerL;
  }

  for (let index = 1; index < curve.points.length; index += 1) {
    const previous = curve.points[index - 1];
    const current = curve.points[index];

    if (targetTimeH <= current.timeH) {
      const spanH = current.timeH - previous.timeH;
      const fraction = spanH > 0 ? (targetTimeH - previous.timeH) / spanH : 0;
      return (
        previous.plasmaConcentrationMgPerL +
        fraction *
          (current.plasmaConcentrationMgPerL -
            previous.plasmaConcentrationMgPerL)
      );
    }
  }

  return last.plasmaConcentrationMgPerL;
}

export function normalizedRmse(
  predictedCurve: ConcentrationTimeCurve,
  targetCurve: ConcentrationTimeCurve,
): number {
  assertHasPoints(predictedCurve);
  assertHasPoints(targetCurve);

  const squaredErrors = targetCurve.points.map((targetPoint: SimulationPoint) => {
    const predicted = interpolateConcentrationAtTime(
      predictedCurve,
      targetPoint.timeH,
    );
    const error = predicted - targetPoint.plasmaConcentrationMgPerL;
    return error * error;
  });

  const rmse = Math.sqrt(
    squaredErrors.reduce((sum, value) => sum + value, 0) / squaredErrors.length,
  );
  const meanTarget =
    targetCurve.points.reduce(
      (sum, point) => sum + Math.abs(point.plasmaConcentrationMgPerL),
      0,
    ) / targetCurve.points.length;

  if (meanTarget === 0) {
    return rmse === 0 ? 0 : Number.POSITIVE_INFINITY;
  }

  return rmse / meanTarget;
}
