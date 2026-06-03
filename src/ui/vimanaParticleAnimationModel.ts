import type { VimanaParticleRegionId } from "./vimanaParticleSchematicModel";

export interface VimanaParticleAnimationOptions {
  animateParticlePlanningCues: boolean;
  highlightSelectedLayerOnly: boolean;
  reducedMotion: boolean;
  selectedLayerId: VimanaParticleRegionId;
  showFailureMarkers: boolean;
}

export interface VimanaParticleFailureMarker {
  id: string;
  label: string;
  layerId: VimanaParticleRegionId;
  markerClassName: string;
  shortLabel: string;
  x: number;
  y: number;
}

export const VIMANA_PARTICLE_ANIMATION_EXPLANATION =
  "Particle animations indicate planning attention, architecture layers, and possible failure points only. They are not simulated release, degradation, clearance, efficacy, or validation.";

export const defaultVimanaParticleAnimationOptions: VimanaParticleAnimationOptions =
  {
    animateParticlePlanningCues: true,
    highlightSelectedLayerOnly: true,
    reducedMotion: false,
    selectedLayerId: "bpmo-core",
    showFailureMarkers: true,
  };

export const vimanaParticleFailureMarkers: VimanaParticleFailureMarker[] = [
  {
    id: "premature-leakage",
    label: "premature leakage",
    layerId: "petg-gate",
    markerClassName: "aurora-vp-failure-amber",
    shortLabel: "release evidence required",
    x: 444,
    y: 158,
  },
  {
    id: "trigger-failure",
    label: "trigger failure",
    layerId: "petg-gate",
    markerClassName: "aurora-vp-failure-muted",
    shortLabel: "trigger evidence required",
    x: 184,
    y: 158,
  },
  {
    id: "incomplete-bpmo-degradation",
    label: "incomplete BPMO degradation",
    layerId: "bpmo-core",
    markerClassName: "aurora-vp-failure-dashed",
    shortLabel: "degradation evidence required",
    x: 314,
    y: 292,
  },
  {
    id: "untracked-silicon-residue",
    label: "untracked silicon residue",
    layerId: "degradation-products",
    markerClassName: "aurora-vp-failure-grey",
    shortLabel: "residue tracking required",
    x: 540,
    y: 80,
  },
  {
    id: "oxalate-glyoxylate-burden",
    label: "oxalate/glyoxylate burden concern",
    layerId: "degradation-products",
    markerClassName: "aurora-vp-failure-amber",
    shortLabel: "burden check required",
    x: 666,
    y: 88,
  },
  {
    id: "elh-aggregation-ambiguity",
    label: "ELH aggregation mistaken for fusion",
    layerId: "elh-hull",
    markerClassName: "aurora-vp-failure-purple",
    shortLabel: "fusion identity required",
    x: 174,
    y: 92,
  },
  {
    id: "immune-activation",
    label: "immune activation above controls",
    layerId: "elh-hull",
    markerClassName: "aurora-vp-failure-amber",
    shortLabel: "interface controls required",
    x: 458,
    y: 96,
  },
  {
    id: "organ-retention-not-clearance",
    label: "organ retention mistaken for clearance",
    layerId: "clearance-retention-ledger",
    markerClassName: "aurora-vp-failure-amber",
    shortLabel: "Fluxus evidence required",
    x: 532,
    y: 324,
  },
  {
    id: "poor-mass-balance-recovery",
    label: "poor mass-balance recovery",
    layerId: "clearance-retention-ledger",
    markerClassName: "aurora-vp-failure-grey",
    shortLabel: "unaccounted-material marker",
    x: 666,
    y: 318,
  },
  {
    id: "no-comparator-advantage",
    label: "no advantage versus simpler comparator",
    layerId: "payload",
    markerClassName: "aurora-vp-failure-muted",
    shortLabel: "comparator caution",
    x: 314,
    y: 136,
  },
];

export function getDefaultVimanaParticleAnimationOptions(
  selectedLayerId: VimanaParticleRegionId = "bpmo-core",
  reducedMotion = false,
): VimanaParticleAnimationOptions {
  return {
    ...defaultVimanaParticleAnimationOptions,
    reducedMotion,
    selectedLayerId,
  };
}

export function shouldAnimateVimanaParticleLayer(
  layerId: VimanaParticleRegionId,
  options: VimanaParticleAnimationOptions,
): boolean {
  return (
    options.animateParticlePlanningCues &&
    !options.reducedMotion &&
    (!options.highlightSelectedLayerOnly || layerId === options.selectedLayerId)
  );
}

export function shouldShowVimanaParticleFailureMarker(
  marker: VimanaParticleFailureMarker,
  options: VimanaParticleAnimationOptions,
): boolean {
  void marker;
  return options.showFailureMarkers;
}

export function getVimanaParticleAnimationClassName(
  options: VimanaParticleAnimationOptions,
): string {
  return [
    "aurora-vp-visualization",
    options.animateParticlePlanningCues && !options.reducedMotion
      ? "aurora-vp-animate"
      : "",
    options.reducedMotion ? "aurora-vp-reduced-motion" : "",
    options.highlightSelectedLayerOnly ? "aurora-vp-selected-layer-only" : "",
  ]
    .filter(Boolean)
    .join(" ");
}

export function getVimanaParticleLayerAnimationClassName(
  layerId: VimanaParticleRegionId,
  options: VimanaParticleAnimationOptions,
): string {
  if (!shouldAnimateVimanaParticleLayer(layerId, options)) {
    return "";
  }

  const classByLayer: Record<VimanaParticleRegionId, string> = {
    "bpmo-core": "aurora-vp-core-pulse",
    payload: "aurora-vp-payload-shimmer",
    "petg-gate": "aurora-vp-gate-ring-pulse",
    "elh-hull": "aurora-vp-hull-shield-pulse",
    "degradation-products": "aurora-vp-degradation-caution",
    "clearance-retention-ledger": "aurora-vp-fluxus-pathway",
  };

  return classByLayer[layerId];
}

export function getVimanaParticleFailureMarkerClassName(
  marker: VimanaParticleFailureMarker,
  options: VimanaParticleAnimationOptions,
): string {
  return [
    "aurora-vp-failure-marker",
    marker.markerClassName,
    shouldAnimateVimanaParticleLayer(marker.layerId, options)
      ? "aurora-vp-marker-attention"
      : "",
  ]
    .filter(Boolean)
    .join(" ");
}

export function getVimanaParticleAnimationSearchText(): string {
  return [
    "Qualitative Vimana Particle Animation Layer",
    VIMANA_PARTICLE_ANIMATION_EXPLANATION,
    "Animate particle planning cues",
    "Show failure markers",
    "Highlight selected layer only",
    "Reduced motion",
    ...vimanaParticleFailureMarkers.flatMap((marker) => [
      marker.label,
      marker.shortLabel,
      marker.layerId,
    ]),
  ].join(" ");
}
