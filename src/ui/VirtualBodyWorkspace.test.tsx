import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { App } from "../App";
import { MaterialsAtlasView } from "./MaterialsAtlasView";
import {
  NanocarrierFateBodyWorkspace,
  VirtualBodyWorkspaceFrame,
} from "./VirtualBodyWorkspace";
import {
  NANOCARRIER_BODY_WORKSPACE_STATUS,
  SMALL_MOLECULE_BODY_WORKSPACE_STATUS,
  getBodyWorkspaceSearchText,
} from "./bodyWorkspaceModel";

describe("Virtual Body Workspace", () => {
  it("appears in Small Molecule PBPK mode with PBPK model status and registry", () => {
    const html = renderToStaticMarkup(<App />);

    expect(html).toContain("Virtual Body Workspace");
    expect(html).toContain(SMALL_MOLECULE_BODY_WORKSPACE_STATUS);
    expect(html).toContain("Compound Registry / Data Adapter");
    expect(html).toContain("2D Synthetic Body Atlas");
    expect(html).toContain("3D Synthetic Body Prototype");
    expect(html).toContain("Mass Balance / Exposure Summary");
    expect(html).toContain("Simulated educational concentration-time curve");
  });

  it("appears in Vimana Nanocarrier Candidate mode with qualitative status", () => {
    const html = renderToStaticMarkup(<MaterialsAtlasView />);

    expect(html).toContain("Virtual Body Workspace");
    expect(html).toContain(NANOCARRIER_BODY_WORKSPACE_STATUS);
    expect(html).toContain("Nanocarrier Material-Fate Body View");
    expect(html).toContain("Vimana Particle Workspace");
    expect(html).toContain("Comparator Fate Ledger");
  });

  it("nanocarrier body view shows material-fate categories without fake quantitative exposure values", () => {
    const html = renderToStaticMarkup(
      <VirtualBodyWorkspaceFrame bodyWorkspaceMode="nanocarrier-fate-planning">
        <NanocarrierFateBodyWorkspace
          hasUserSuppliedEvidence
          selectedMaterialName="BPMO / PMO organosilica"
        />
      </VirtualBodyWorkspaceFrame>,
    );

    expect(html).toContain("Blood / central circulation");
    expect(html).toContain("Liver / spleen / macrophage-rich retention");
    expect(html).toContain("Kidney / renal-boundary burden");
    expect(html).toContain("Fecal / hepatobiliary route");
    expect(html).toContain("Residual tissue burden");
    expect(html).toContain("Unaccounted material");
    expect(html).toContain("Parameter-pack readiness state");
    expect(html).toContain("Not ready: no usable parameter pack");
    expect(html).toContain("User-supplied / unverified");
    expect(html).toContain("Not quantified");
    expect(html).toContain("Requires assay");
    expect(html).toContain("Boundary concern");
    expect(html).not.toContain("mg/L");
    expect(html).not.toContain("mg*h/L");
    expect(html).not.toContain("L/h");
  });

  it("nanocarrier body view renders qualitative animation controls and caution text", () => {
    const html = renderToStaticMarkup(
      <NanocarrierFateBodyWorkspace selectedMaterialName="BPMO / PMO organosilica" />,
    );

    expect(html).toContain("Qualitative Animation Controls");
    expect(html).toContain("Animate qualitative attention");
    expect(html).toContain("Highlight selected category only");
    expect(html).toContain("Reduced motion");
    expect(html).toContain(
      "Animations indicate planning attention and evidence status only.",
    );
    expect(html).toContain("not simulated nanocarrier movement");
    expect(html).toContain("soft blue pulse");
    expect(html).toContain("soft purple pulse");
    expect(html).toContain("soft amber pulse");
  });

  it("nanocarrier labels remain qualitative when no imported evidence is present", () => {
    const html = renderToStaticMarkup(
      <NanocarrierFateBodyWorkspace selectedMaterialName="BPMO / PMO organosilica" />,
    );

    expect(html).toContain("Evidence required");
    expect(html).toContain("Requires assay");
    expect(html).toContain("Boundary concern");
    expect(html).toContain("Not quantified");
    expect(html).not.toContain("mg/L");
    expect(html).not.toContain("mg*h/L");
    expect(html).not.toContain("L/h");
  });

  it("shows supplied mathematical readiness and missing critical categories", () => {
    const html = renderToStaticMarkup(
      <NanocarrierFateBodyWorkspace
        mathematicalReadinessState="Incomplete: critical parameters missing"
        missingCriticalCategories={[
          "Fluxus mass-balance recovery",
          "comparator availability",
        ]}
        selectedMaterialName="BPMO / PMO organosilica"
      />,
    );

    expect(html).toContain("Incomplete: critical parameters missing");
    expect(html).toContain("Fluxus mass-balance recovery; comparator availability");
  });

  it("does not introduce affirmative clinical validation language", () => {
    const searchText = getBodyWorkspaceSearchText().toLowerCase();

    expect(searchText).not.toContain("clinically validated");
    expect(searchText).not.toContain("validated for clinical");
    expect(searchText).not.toContain("proves clinical validation");
    expect(searchText).not.toContain("provides dosing guidance");
  });
});
