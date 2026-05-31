import type { ConcentrationTimeCurve } from "../core/pbpkTypes";
import {
  BODY_ATLAS_COMPARTMENT_ORDER,
  getBodyAtlasModel,
  getBodyAtlasRegionByLabel,
  type BodyAtlasCompartmentName,
} from "./bodyAtlasModel";

export interface ThreeBodyMarker {
  amountMg: number | null;
  color: string;
  concentrationMgPerL: number | null;
  intensity: number;
  label: BodyAtlasCompartmentName;
  position: readonly [number, number, number];
  radius: number;
}

export interface ThreeBodyPrototypeModel {
  markers: ThreeBodyMarker[];
  selectedTimeH: number | null;
}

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
        intensity,
        label,
        position: MARKER_POSITIONS[label],
        radius: 0.09 + intensity * 0.18,
      };
    }),
    selectedTimeH: atlas.selectedTimeH,
  };
}
