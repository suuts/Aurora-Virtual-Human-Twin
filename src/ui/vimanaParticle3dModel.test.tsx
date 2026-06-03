import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { VimanaParticle3dPrototypePanel } from "./VimanaParticle3dPrototypePanel";
import {
  vimanaParticleFailureMarkers,
  type VimanaParticleAnimationOptions,
} from "./vimanaParticleAnimationModel";
import {
  getDefaultVimanaParticle3dLayerId,
  getVimanaParticle3dModel,
  getVimanaParticle3dSearchText,
} from "./vimanaParticle3dModel";

describe("3D Vimana particle prototype", () => {
  it("renders the 3D Vimana Particle Prototype panel", () => {
    const html = renderToStaticMarkup(<VimanaParticle3dPrototypePanel />);

    expect(html).toContain("3D Vimana Particle Prototype");
    expect(html).toContain("Procedural layered particle fallback");
  });

  it("represents all six selectable layers", () => {
    const model = getVimanaParticle3dModel();
    const html = renderToStaticMarkup(<VimanaParticle3dPrototypePanel />);

    expect(model.layers).toHaveLength(6);
    for (const layer of model.layers) {
      expect(html).toContain(layer.label);
      expect(html).toContain(`Select ${layer.label}`);
    }
  });

  it("defaults selected layer to BPMO core", () => {
    const html = renderToStaticMarkup(<VimanaParticle3dPrototypePanel />);

    expect(getDefaultVimanaParticle3dLayerId()).toBe("bpmo-core");
    expect(html).toContain("Degradable porous core for loading");
    expect(html).toContain(
      "Checkpoint 3 - Core degradation and terminal-product identity",
    );
    expect(html).toContain("BPMO core / silicon-containing material");
  });

  it("selecting PEtG gate shows leakage, trigger-release, and oxalate-glyoxylate readouts", () => {
    const html = renderToStaticMarkup(
      <VimanaParticle3dPrototypePanel initialSelectedLayerId="petg-gate" />,
    );

    expect(html).toContain("PEtG gate");
    expect(html).toContain("leakage assay");
    expect(html).toContain("trigger-release assay");
    expect(html).toContain("LC-MS/MS gate-product tracking");
    expect(html).toContain("oxalate / glyoxylate burden check");
  });

  it("selecting ELH hull shows fusion identity, protein-corona, and immune-interface readouts", () => {
    const html = renderToStaticMarkup(
      <VimanaParticle3dPrototypePanel initialSelectedLayerId="elh-hull" />,
    );

    expect(html).toContain("ELH hull");
    expect(html).toContain("FRET lipid-mixing");
    expect(html).toContain("content-mixing assay");
    expect(html).toContain("immune-interface behavior");
    expect(html).toContain("protein-corona assessment");
    expect(html).toContain("complement activation");
    expect(html).toContain("cytokine panel");
    expect(html).toContain("hemolysis");
    expect(html).toContain("macrophage uptake");
  });

  it("selecting Fluxus ledger shows blood, urine, feces, organ retention, residual tissue, and unaccounted material", () => {
    const html = renderToStaticMarkup(
      <VimanaParticle3dPrototypePanel initialSelectedLayerId="clearance-retention-ledger" />,
    );

    expect(html).toContain("Fluxus ledger");
    expect(html).toContain("blood persistence");
    expect(html).toContain("urine recovery");
    expect(html).toContain("fecal recovery");
    expect(html).toContain("organ retention");
    expect(html).toContain("residual tissue burden");
    expect(html).toContain("unaccounted material");
  });

  it("warning says the 3D particle is theoretical and not evidence", () => {
    const html = renderToStaticMarkup(<VimanaParticle3dPrototypePanel />);

    expect(html).toContain(
      "This 3D particle is a theoretical planning schematic.",
    );
    expect(html).toContain("It is not experimental evidence");
    expect(html).toContain("proof of material performance");
  });

  it("renders the asset policy note and does not require an external model asset", () => {
    const html = renderToStaticMarkup(<VimanaParticle3dPrototypePanel />);

    expect(html).toContain("This prototype uses procedural geometry only.");
    expect(html).toContain("Future external 3D assets may be added only if");
    expect(html).toContain('data-model-source="procedural-fallback"');
    expect(html).toContain('data-requires-external-model-asset="false"');
    expect(html).toContain("License status");
    expect(html).toContain("No external asset");
    expect(html).toContain("Scientific-use boundary");
    expect(html).toContain("External GLB/GLTF loading is not enabled");
    expect(getVimanaParticle3dModel().metadata.requiresExternalModelAsset).toBe(
      false,
    );
  });

  it("renders qualitative failure attention markers in the procedural fallback", () => {
    const html = renderToStaticMarkup(<VimanaParticle3dPrototypePanel />);

    for (const marker of vimanaParticleFailureMarkers) {
      expect(html).toContain(marker.label);
      expect(html).toContain(marker.shortLabel);
    }
    expect(html).toContain("release evidence required");
    expect(html).toContain("degradation evidence required");
    expect(html).toContain("Fluxus evidence required");
  });

  it("can render all six layer animation cues when selected-only highlighting is disabled", () => {
    const animationOptions: VimanaParticleAnimationOptions = {
      animateParticlePlanningCues: true,
      highlightSelectedLayerOnly: false,
      reducedMotion: false,
      selectedLayerId: "bpmo-core",
      showFailureMarkers: true,
    };
    const html = renderToStaticMarkup(
      <VimanaParticle3dPrototypePanel animationOptions={animationOptions} />,
    );

    expect(html).toContain("aurora-vp-core-pulse");
    expect(html).toContain("aurora-vp-payload-shimmer");
    expect(html).toContain("aurora-vp-gate-ring-pulse");
    expect(html).toContain("aurora-vp-hull-shield-pulse");
    expect(html).toContain("aurora-vp-degradation-caution");
    expect(html).toContain("aurora-vp-fluxus-pathway");
  });

  it("does not introduce affirmative clinical validation language", () => {
    const searchText = getVimanaParticle3dSearchText().toLowerCase();

    expect(searchText).not.toContain("clinically validated");
    expect(searchText).not.toContain("validated for clinical");
    expect(searchText).not.toContain("proves clinical validation");
    expect(searchText).not.toContain("provides dosing guidance");
    expect(searchText).not.toContain("simulated release profile");
    expect(searchText).not.toContain("validated degradation");
    expect(searchText).not.toContain("clearance prediction");
  });
});
