import { describe, expect, it } from "vitest";
import {
  getDefaultVimanaParticleAnimationOptions,
  getVimanaParticleAnimationClassName,
  getVimanaParticleAnimationSearchText,
  getVimanaParticleFailureMarkerClassName,
  getVimanaParticleLayerAnimationClassName,
  shouldAnimateVimanaParticleLayer,
  shouldShowVimanaParticleFailureMarker,
  vimanaParticleFailureMarkers,
} from "./vimanaParticleAnimationModel";

describe("Vimana particle animation model", () => {
  it("defaults to planning animations and failure markers enabled", () => {
    const options = getDefaultVimanaParticleAnimationOptions("bpmo-core");

    expect(options.animateParticlePlanningCues).toBe(true);
    expect(options.showFailureMarkers).toBe(true);
    expect(options.highlightSelectedLayerOnly).toBe(true);
    expect(options.reducedMotion).toBe(false);
    expect(options.selectedLayerId).toBe("bpmo-core");
  });

  it("honors reduced-motion defaults when provided", () => {
    const options = getDefaultVimanaParticleAnimationOptions("petg-gate", true);

    expect(options.reducedMotion).toBe(true);
    expect(shouldAnimateVimanaParticleLayer("petg-gate", options)).toBe(false);
    expect(getVimanaParticleAnimationClassName(options)).toContain(
      "aurora-vp-reduced-motion",
    );
  });

  it("limits active layer cues to the selected layer when selected-only is enabled", () => {
    const options = getDefaultVimanaParticleAnimationOptions("petg-gate");

    expect(shouldAnimateVimanaParticleLayer("petg-gate", options)).toBe(true);
    expect(shouldAnimateVimanaParticleLayer("bpmo-core", options)).toBe(false);
    expect(getVimanaParticleLayerAnimationClassName("petg-gate", options)).toBe(
      "aurora-vp-gate-ring-pulse",
    );
    expect(getVimanaParticleLayerAnimationClassName("bpmo-core", options)).toBe(
      "",
    );
  });

  it("keeps failure marker visibility separate from selected-layer highlighting", () => {
    const options = getDefaultVimanaParticleAnimationOptions("bpmo-core");

    for (const marker of vimanaParticleFailureMarkers) {
      expect(shouldShowVimanaParticleFailureMarker(marker, options)).toBe(true);
      expect(getVimanaParticleFailureMarkerClassName(marker, options)).toContain(
        "aurora-vp-failure-marker",
      );
    }
  });

  it("search text includes controls and avoids affirmative validation language", () => {
    const searchText = getVimanaParticleAnimationSearchText().toLowerCase();

    expect(searchText).toContain("animate particle planning cues");
    expect(searchText).toContain("show failure markers");
    expect(searchText).toContain("reduced motion");
    expect(searchText).toContain("release evidence required");
    expect(searchText).not.toContain("clinical validation achieved");
    expect(searchText).not.toContain("validated for clinical");
    expect(searchText).not.toContain("simulated release profile");
    expect(searchText).not.toContain("clearance prediction");
  });
});
