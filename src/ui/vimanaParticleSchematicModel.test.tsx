import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { VimanaParticleSchematicPanel } from "./VimanaParticleSchematicPanel";
import {
  vimanaParticleFailureMarkers,
  type VimanaParticleAnimationOptions,
} from "./vimanaParticleAnimationModel";
import {
  getDefaultVimanaParticleRegionId,
  getVimanaParticleSchematicModel,
  getVimanaParticleSchematicSearchText,
} from "./vimanaParticleSchematicModel";

describe("2D Vimana particle schematic", () => {
  it("renders the particle schematic panel", () => {
    const html = renderToStaticMarkup(<VimanaParticleSchematicPanel />);

    expect(html).toContain("2D Vimana Particle Schematic");
    expect(html).toContain("Layered candidate planning view");
  });

  it("renders all six selectable regions", () => {
    const model = getVimanaParticleSchematicModel();
    const html = renderToStaticMarkup(<VimanaParticleSchematicPanel />);

    expect(model.regions).toHaveLength(6);
    for (const region of model.regions) {
      expect(html).toContain(region.label);
      expect(html).toContain(`Select ${region.label}`);
    }
  });

  it("defaults selected layer to BPMO core", () => {
    const html = renderToStaticMarkup(<VimanaParticleSchematicPanel />);

    expect(getDefaultVimanaParticleRegionId()).toBe("bpmo-core");
    expect(html).toContain("Degradable porous core for loading");
    expect(html).toContain(
      "Checkpoint 3 - Core degradation and terminal-product identity",
    );
    expect(html).toContain("BPMO core / silicon-containing material");
  });

  it("selecting PEtG gate shows leakage, trigger-release, and oxalate-glyoxylate readouts", () => {
    const html = renderToStaticMarkup(
      <VimanaParticleSchematicPanel initialSelectedRegionId="petg-gate" />,
    );

    expect(html).toContain("PEtG gate");
    expect(html).toContain("leakage assay");
    expect(html).toContain("trigger-release assay");
    expect(html).toContain("LC-MS/MS gate-product tracking");
    expect(html).toContain("oxalate / glyoxylate burden check");
  });

  it("selecting ELH hull shows fusion identity and immune-interface readouts", () => {
    const html = renderToStaticMarkup(
      <VimanaParticleSchematicPanel initialSelectedRegionId="elh-hull" />,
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
      <VimanaParticleSchematicPanel initialSelectedRegionId="clearance-retention-ledger" />,
    );

    expect(html).toContain("Fluxus ledger");
    expect(html).toContain("blood persistence");
    expect(html).toContain("urine recovery");
    expect(html).toContain("fecal recovery");
    expect(html).toContain("organ retention");
    expect(html).toContain("residual tissue burden");
    expect(html).toContain("unaccounted material");
  });

  it("renders the failure pathway overlay", () => {
    const model = getVimanaParticleSchematicModel();
    const html = renderToStaticMarkup(<VimanaParticleSchematicPanel />);

    expect(html).toContain("Failure Pathway Overlay");
    for (const failurePathway of model.failurePathways) {
      expect(html).toContain(failurePathway);
    }
  });

  it("renders qualitative failure attention markers as evidence-required planning cues", () => {
    const html = renderToStaticMarkup(<VimanaParticleSchematicPanel />);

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
      <VimanaParticleSchematicPanel animationOptions={animationOptions} />,
    );

    expect(html).toContain("aurora-vp-core-pulse");
    expect(html).toContain("aurora-vp-payload-shimmer");
    expect(html).toContain("aurora-vp-gate-ring-pulse");
    expect(html).toContain("aurora-vp-hull-shield-pulse");
    expect(html).toContain("aurora-vp-degradation-caution");
    expect(html).toContain("aurora-vp-fluxus-pathway");
  });

  it("warning says the particle schematic is theoretical and not evidence", () => {
    const html = renderToStaticMarkup(<VimanaParticleSchematicPanel />);

    expect(html).toContain(
      "This particle schematic is a theoretical planning diagram only.",
    );
    expect(html).toContain("It is not experimental evidence");
    expect(html).toContain("proof of material performance");
  });

  it("does not introduce affirmative clinical validation language", () => {
    const searchText = getVimanaParticleSchematicSearchText().toLowerCase();

    expect(searchText).not.toContain("clinically validated");
    expect(searchText).not.toContain("validated for clinical");
    expect(searchText).not.toContain("proves clinical validation");
    expect(searchText).not.toContain("provides dosing guidance");
    expect(searchText).not.toContain("simulated release profile");
    expect(searchText).not.toContain("validated degradation");
    expect(searchText).not.toContain("clearance prediction");
  });
});
