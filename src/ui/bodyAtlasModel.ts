import type { ConcentrationTimeCurve } from "../core/pbpkTypes";
import { getNearestSimulationPoint } from "../benchmarks/simulationTimepoints";
import {
  getCompartmentExposures,
  type CompartmentExposure,
} from "./compartmentMapModel";

export type BodyAtlasCompartmentName =
  | "Brain"
  | "Gut"
  | "Kidney"
  | "Liver"
  | "Plasma / central circulation";

export interface BodyAtlasRegion {
  amountMg: number | null;
  concentrationMgPerL: number | null;
  intensity: number;
  label: BodyAtlasCompartmentName;
}

export interface BodyAtlasModel {
  regions: BodyAtlasRegion[];
  selectedTimeH: number | null;
}

export interface BodyAtlasRegionDetail {
  amountLabel: string;
  ariaLabel: string;
  caution: string;
  concentrationLabel: string;
  exposureBand: "low simulated exposure" | "moderate simulated exposure" | "high simulated exposure";
  label: BodyAtlasCompartmentName;
  modelDescription: string;
}

export const BODY_ATLAS_COMPARTMENT_ORDER: BodyAtlasCompartmentName[] = [
  "Gut",
  "Plasma / central circulation",
  "Liver",
  "Kidney",
  "Brain",
];

const ATLAS_LABELS: Record<CompartmentExposure["name"], BodyAtlasCompartmentName> = {
  Brain: "Brain",
  Gut: "Gut",
  Kidney: "Kidney",
  Liver: "Liver",
  Plasma: "Plasma / central circulation",
};

const ATLAS_DESCRIPTIONS: Record<BodyAtlasCompartmentName, string> = {
  Brain:
    "Represents the simplified brain distribution compartment using the model partition coefficient.",
  Gut:
    "Represents the oral absorption compartment before compound enters the central circulation.",
  Kidney:
    "Represents the simplified kidney distribution compartment and renal elimination pathway.",
  Liver:
    "Represents the simplified liver distribution compartment and hepatic clearance pathway.",
  "Plasma / central circulation":
    "Represents the central plasma compartment that exchanges compound with the simplified organs.",
};

const SCHEMATIC_CAUTION = "Schematic compartment view only; not anatomical.";

function formatAtlasNumber(value: number | null): string {
  if (value === null || Number.isNaN(value)) {
    return "Not available";
  }

  return value < 0.01 && value > 0 ? value.toExponential(2) : value.toFixed(2);
}

function emptyRegion(label: BodyAtlasCompartmentName): BodyAtlasRegion {
  return {
    amountMg: null,
    concentrationMgPerL: null,
    intensity: 0,
    label,
  };
}

export function getBodyAtlasExposureBand(
  intensity: number,
): BodyAtlasRegionDetail["exposureBand"] {
  if (!Number.isFinite(intensity) || intensity < 0.34) {
    return "low simulated exposure";
  }

  if (intensity < 0.67) {
    return "moderate simulated exposure";
  }

  return "high simulated exposure";
}

export function getBodyAtlasRegionByLabel(
  regions: BodyAtlasRegion[],
  label: BodyAtlasCompartmentName,
): BodyAtlasRegion {
  return regions.find((region) => region.label === label) ?? emptyRegion(label);
}

export function getBodyAtlasRegionDetail(
  regions: BodyAtlasRegion[],
  label: BodyAtlasCompartmentName,
): BodyAtlasRegionDetail {
  const region = getBodyAtlasRegionByLabel(regions, label);
  const amountLabel =
    region.amountMg === null ? "Not available" : `${formatAtlasNumber(region.amountMg)} mg`;
  const concentrationLabel =
    region.concentrationMgPerL === null
      ? "Not available"
      : `${formatAtlasNumber(region.concentrationMgPerL)} mg/L`;
  const exposureBand = getBodyAtlasExposureBand(region.intensity);

  return {
    amountLabel,
    ariaLabel: `${label}, ${amountLabel}, ${exposureBand}`,
    caution: SCHEMATIC_CAUTION,
    concentrationLabel,
    exposureBand,
    label,
    modelDescription: ATLAS_DESCRIPTIONS[label],
  };
}

export function getBodyAtlasModel(
  curve: ConcentrationTimeCurve | null,
  selectedTimeH: number,
): BodyAtlasModel {
  const nearestPoint = getNearestSimulationPoint(curve, selectedTimeH);
  const exposures = getCompartmentExposures(nearestPoint);

  return {
    regions: exposures.map((exposure) => ({
      amountMg: exposure.amountMg,
      concentrationMgPerL: exposure.concentrationMgPerL ?? null,
      intensity: exposure.intensity,
      label: ATLAS_LABELS[exposure.name],
    })),
    selectedTimeH: nearestPoint?.timeH ?? null,
  };
}
