import type { ConcentrationTimeCurve, SimulationPoint } from "../core/pbpkTypes";

export function getNearestSimulationPoint(
  curve: ConcentrationTimeCurve | null,
  requestedTimeH: number,
): SimulationPoint | null {
  if (!curve || curve.points.length === 0) {
    return null;
  }

  return curve.points.reduce((nearest, point) => {
    const nearestDistance = Math.abs(nearest.timeH - requestedTimeH);
    const pointDistance = Math.abs(point.timeH - requestedTimeH);

    return pointDistance < nearestDistance ? point : nearest;
  });
}
