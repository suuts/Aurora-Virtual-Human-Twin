import type { ConcentrationTimeCurve } from "../core/pbpkTypes";

export interface ChartCoordinate {
  concentrationMgPerL: number;
  timeH: number;
  x: number;
  y: number;
}

export interface ChartTick {
  label: string;
  value: number;
  x?: number;
  y?: number;
}

export interface ConcentrationCurveChartModel {
  cmax: ChartCoordinate;
  height: number;
  linePath: string;
  points: ChartCoordinate[];
  selectedPoint: ChartCoordinate;
  selectedTimeMarkerX: number;
  width: number;
  xAxisLabel: string;
  xTicks: ChartTick[];
  yAxisLabel: string;
  yTicks: ChartTick[];
}

const DEFAULT_WIDTH = 720;
const DEFAULT_HEIGHT = 280;
const PADDING = {
  bottom: 46,
  left: 62,
  right: 26,
  top: 38,
};

function formatTick(value: number): string {
  if (value === 0) {
    return "0";
  }

  return value < 0.01 ? value.toExponential(1) : value.toFixed(value < 10 ? 1 : 0);
}

function scaleValue(
  value: number,
  inputMax: number,
  outputMin: number,
  outputMax: number,
): number {
  if (inputMax <= 0) {
    return outputMin;
  }

  return outputMin + (value / inputMax) * (outputMax - outputMin);
}

export function buildConcentrationCurveChartModel(
  curve: ConcentrationTimeCurve | null,
  selectedTimeH = 0,
  width = DEFAULT_WIDTH,
  height = DEFAULT_HEIGHT,
): ConcentrationCurveChartModel | null {
  if (!curve || curve.points.length < 2) {
    return null;
  }

  const maxTimeH = curve.points.reduce(
    (max, point) => Math.max(max, point.timeH),
    0,
  );
  const maxConcentrationMgPerL = curve.points.reduce(
    (max, point) => Math.max(max, point.plasmaConcentrationMgPerL),
    0,
  );
  const yDomainMax = maxConcentrationMgPerL > 0 ? maxConcentrationMgPerL * 1.12 : 1;
  const plotWidth = width - PADDING.left - PADDING.right;
  const plotHeight = height - PADDING.top - PADDING.bottom;
  const plotBottom = height - PADDING.bottom;
  const points = curve.points.map((point) => {
    const x = scaleValue(point.timeH, maxTimeH, PADDING.left, PADDING.left + plotWidth);
    const y =
      plotBottom -
      scaleValue(point.plasmaConcentrationMgPerL, yDomainMax, 0, plotHeight);

    return {
      concentrationMgPerL: point.plasmaConcentrationMgPerL,
      timeH: point.timeH,
      x,
      y,
    };
  });
  const cmax = points.reduce((peak, point) =>
    point.concentrationMgPerL > peak.concentrationMgPerL ? point : peak,
  );
  const selectedPoint = points.reduce((nearest, point) =>
    Math.abs(point.timeH - selectedTimeH) < Math.abs(nearest.timeH - selectedTimeH)
      ? point
      : nearest,
  );
  const selectedTimeMarkerX = scaleValue(
    Math.min(Math.max(0, selectedTimeH), maxTimeH),
    maxTimeH,
    PADDING.left,
    PADDING.left + plotWidth,
  );
  const linePath = points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`)
    .join(" ");
  const xTickValues = [0, maxTimeH / 2, maxTimeH];
  const yTickValues = [0, yDomainMax / 2, yDomainMax];

  return {
    cmax,
    height,
    linePath,
    points,
    selectedPoint,
    selectedTimeMarkerX,
    width,
    xAxisLabel: "time, h",
    xTicks: xTickValues.map((value) => ({
      label: formatTick(value),
      value,
      x: scaleValue(value, maxTimeH, PADDING.left, PADDING.left + plotWidth),
    })),
    yAxisLabel: "plasma concentration, mg/L",
    yTicks: yTickValues.map((value) => ({
      label: formatTick(value),
      value,
      y: plotBottom - scaleValue(value, yDomainMax, 0, plotHeight),
    })),
  };
}
