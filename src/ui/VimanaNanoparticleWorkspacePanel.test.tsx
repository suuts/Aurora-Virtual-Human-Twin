import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { getDefaultClaimLedgerEntries } from "./claimsLedgerModel";
import { VimanaNanoparticleWorkspacePanel } from "./VimanaNanoparticleWorkspacePanel";

function renderPanel() {
  return renderToStaticMarkup(
    <VimanaNanoparticleWorkspacePanel
      claimEntries={getDefaultClaimLedgerEntries()}
      evidenceEntries={[]}
      evidenceQualityReviews={[]}
      importedModelAssets={[]}
      onImportedModelAssetsChange={() => undefined}
      onTraceabilityReviewerNotesChange={() => undefined}
      referenceEntries={[]}
      traceabilityReviewerNotes={{}}
    />,
  );
}

describe("VimanaNanoparticleWorkspacePanel", () => {
  it("renders workspace tabs and defaults Particle Overview as selected", () => {
    const html = renderPanel();

    expect(html).toContain("Vimana Particle Workspace");
    expect(html).toContain("Particle Overview");
    expect(html).toContain("2D Particle Schematic");
    expect(html).toContain("3D Particle Prototype");
    expect(html).toContain("Architecture Map");
    expect(html).toContain("Traceability Matrix");
    expect(html).toContain("Model Asset Registry");
    expect(html).toContain('aria-selected="true"');
    expect(html).toContain('vimana-workspace-tab-particle-overview');
  });

  it("places reused visual and registry components under tab panels", () => {
    const html = renderPanel();

    expect(html).toContain("2D Vimana Particle Schematic");
    expect(html).toContain("3D Vimana Particle Prototype");
    expect(html).toContain("Vimana Architecture Interaction Map");
    expect(html).toContain("Vimana Traceability Matrix");
    expect(html).toContain("3D Model Asset Registry");
  });

  it("renders the Vimana status strip with cautious language", () => {
    const html = renderPanel();

    expect(html).toContain("theoretical only");
    expect(html).toContain("not synthesized");
    expect(html).toContain("not characterized");
    expect(html).toContain("not experimentally validated");
    expect(html).toContain("not clinical");
    expect(html).toContain("procedural visual fallback only");
  });

  it("renders qualitative particle animation controls with planning-only language", () => {
    const html = renderPanel();

    expect(html).toContain("Qualitative particle animation controls");
    expect(html).toContain("Animate particle planning cues");
    expect(html).toContain("Show failure markers");
    expect(html).toContain("Highlight selected layer only");
    expect(html).toContain("Reduced motion");
    expect(html).toContain(
      "Particle animations indicate planning attention, architecture layers, and possible failure points only.",
    );
    expect(html).toContain(
      "They are not simulated release, degradation, clearance, efficacy, or validation.",
    );
  });

  it("does not introduce affirmative clinical validation language", () => {
    const html = renderPanel().toLowerCase();

    expect(html).not.toContain("clinically validated for");
    expect(html).not.toContain("clinical validation achieved");
    expect(html).not.toContain("validated for clinical");
  });
});
