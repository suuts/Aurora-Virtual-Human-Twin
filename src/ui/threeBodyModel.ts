import type { ConcentrationTimeCurve } from "../core/pbpkTypes";
import {
  BODY_ATLAS_COMPARTMENT_ORDER,
  getBodyAtlasModel,
  getBodyAtlasExposureBand,
  getBodyAtlasRegionByLabel,
  type BodyAtlasCompartmentName,
  type BodyAtlasRegionDetail,
} from "./bodyAtlasModel";

export interface ThreeBodyModelMetadata {
  anatomicalPrecision: "schematic only";
  attributionNote: string;
  licenseNote: string;
  licenseStatus: "No external asset";
  modelName: string;
  modelSource: "procedural-fallback" | "licensed-glb";
  scientificUseBoundary: string;
}

export interface ThreeBodyMarker {
  amountMg: number | null;
  color: string;
  concentrationMgPerL: number | null;
  exposureBand: BodyAtlasRegionDetail["exposureBand"];
  intensity: number;
  label: BodyAtlasCompartmentName;
  position: readonly [number, number, number];
  radius: number;
}

export interface ThreeBodyPrototypeModel {
  markers: ThreeBodyMarker[];
  metadata: ThreeBodyModelMetadata;
  selectedTimeH: number | null;
}

export const THREE_BODY_FALLBACK_METADATA: ThreeBodyModelMetadata = {
  anatomicalPrecision: "schematic only",
  attributionNote: "No external model asset is used in the procedural fallback.",
  licenseNote: "Generated from local SVG/CSS primitives; no third-party 3D asset license required.",
  licenseStatus: "No external asset",
  modelName: "Aurora procedural synthetic-body fallback",
  modelSource: "procedural-fallback",
  scientificUseBoundary: "Educational visualization only. Visual shell only; not anatomical, diagnostic, clinical, or regulatory evidence.",
};

const MARKER_COLORS: Record<BodyAtlasCompartmentName, string> = {
  Brain: "#9f7aea",
  "Plasma / central circulation": "#fb7185",
  Gut: "#2dd4bf",
  Kidney: "#38bdf8",
  Liver: "#facc15",
};

const MARKER_POSITIONS: Record<BodyAtlasCompartmentName, readonly [number, number, number]> = {
  Brain: [0, 1.42, 0.08],
  "Plasma / central circulation": [0, 0.18, 0.02],
  Gut: [0, -0.76, 0.16],
  Kidney: [0.46, -0.55, 0.12],
  Liver: [-0.34, -0.32, 0.18],
};

function safeIntensity(value: number): number {
  return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
}

export function getThreeBodyPrototypeModel(
  curve: ConcentrationTimeCurve | null,
  selectedTimeH: number,
): ThreeBodyPrototypeModel {
  const atlas = getBodyAtlasModel(curve, selectedTimeH);

  return {
    markers: BODY_ATLAS_COMPARTMENT_ORDER.map((label) => {
      const region = getBodyAtlasRegionByLabel(atlas.regions, label);
      const intensity = safeIntensity(region.intensity);

      return {
        amountMg: region.amountMg,
        color: MARKER_COLORS[label],
        concentrationMgPerL: region.concentrationMgPerL,
        exposureBand: getBodyAtlasExposureBand(intensity),
        intensity,
        label,
        position: MARKER_POSITIONS[label],
        radius: 0.09 + intensity * 0.18,
      };
    }),
    metadata: THREE_BODY_FALLBACK_METADATA,
    selectedTimeH: atlas.selectedTimeH,
  };
}
