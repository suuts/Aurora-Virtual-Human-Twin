import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { VimanaTraceabilityMatrixPanel } from "./VimanaTraceabilityMatrixPanel";
import {
  buildVimanaTraceabilityMatrix,
  getVimanaTraceabilitySearchText,
  updateTraceabilityReviewerNote,
} from "./vimanaTraceabilityModel";
import { blankNanocarrierParameterPack } from "./nanocarriers/nanocarrierParameterPackModel";

describe("Vimana traceability matrix", () => {
  it("renders all six architecture layers", () => {
    const matrix = buildVimanaTraceabilityMatrix();
    const html = renderToStaticMarkup(
      <VimanaTraceabilityMatrixPanel
        claimEntries={[]}
        evidenceEntries={[]}
        evidenceQualityReviews={[]}
        onReviewerNotesChange={() => undefined}
        referenceEntries={[]}
        reviewerNotes={{}}
      />,
    );

    expect(matrix.rows).toHaveLength(6);
    for (const row of matrix.rows) {
      expect(html).toContain(row.architectureLayer);
    }
  });

  it("BPMO core row links to Checkpoint 3 and silicon material ledger", () => {
    const row = buildVimanaTraceabilityMatrix().rows.find(
      (entry) => entry.layerId === "bpmo-core",
    );

    expect(row?.linkedGen7Gate).toBe(
      "Checkpoint 3 - Core degradation and terminal-product identity",
    );
    expect(row?.linkedMaterialLedger).toBe(
      "BPMO core / silicon-containing material",
    );
    expect(row?.requiredAssaysReadouts).toContain(
      "ICP-MS / ICP-OES silicon tracking",
    );
  });

  it("PEtG gate row links to Checkpoint 2 and gate-product ledger", () => {
    const row = buildVimanaTraceabilityMatrix().rows.find(
      (entry) => entry.layerId === "petg-gate",
    );

    expect(row?.linkedGen7Gate).toBe(
      "Checkpoint 2 - Gate stability, leakage, and triggered-release fidelity",
    );
    expect(row?.linkedMaterialLedger).toBe(
      "PEtG gate / glyoxylate-oxalate risk class",
    );
    expect(row?.requiredAssaysReadouts).toContain(
      "LC-MS/MS gate-product tracking",
    );
  });

  it("ELH hull row links to Checkpoint 4 and biological-interface evidence needs", () => {
    const row = buildVimanaTraceabilityMatrix().rows.find(
      (entry) => entry.layerId === "elh-hull",
    );

    expect(row?.linkedGen7Gate).toBe(
      "Checkpoint 4 - Biological interface and cellular handling",
    );
    expect(row?.requiredAssaysReadouts).toContain("FRET lipid-mixing");
    expect(row?.requiredAssaysReadouts).toContain("complement activation");
    expect(row?.requiredAssaysReadouts).toContain("macrophage uptake");
  });

  it("clearance ledger row links to Checkpoint 5 and material-fate mass-balance categories", () => {
    const row = buildVimanaTraceabilityMatrix().rows.find(
      (entry) => entry.layerId === "clearance-retention-ledger",
    );

    expect(row?.linkedGen7Gate).toBe(
      "Checkpoint 5 - Material-fate recovery and mass-balance accounting",
    );
    expect(row?.linkedMaterialLedger).toContain("blood persistence");
    expect(row?.linkedMaterialLedger).toContain("urine recovery");
    expect(row?.linkedMaterialLedger).toContain("fecal recovery");
    expect(row?.linkedMaterialLedger).toContain("organ retention");
    expect(row?.linkedMaterialLedger).toContain("residual tissue burden");
    expect(row?.linkedMaterialLedger).toContain("unaccounted material");
  });

  it("missing evidence and reference gaps are reported", () => {
    const matrix = buildVimanaTraceabilityMatrix();

    expect(matrix.gaps.layersWithNoLinkedEvidence).toContain("BPMO core");
    expect(matrix.gaps.layersWithNoLinkedReferences).toContain("BPMO core");
    expect(matrix.gaps.layersWithNoLinkedEvidence).toContain(
      "Clearance / retention ledger",
    );
    expect(matrix.gaps.layersWithNoLinkedReferences).toContain(
      "Clearance / retention ledger",
    );
  });

  it("reports parameter-pack coverage by architecture layer", () => {
    const matrix = buildVimanaTraceabilityMatrix({
      parameterPackEntries: [
        {
          ...blankNanocarrierParameterPack,
          candidateName: "Traceability pack fixture",
          linkedVimanaLayer: "bpmo-core",
          packId: "traceability-pack-fixture",
          sourceStatus: "user-supplied / unverified",
        },
      ],
    });
    const bpmoRow = matrix.rows.find((entry) => entry.layerId === "bpmo-core");

    expect(bpmoRow?.linkedParameterPackIds).toContain(
      "traceability-pack-fixture",
    );
    expect(bpmoRow?.parameterPackCoverageStatus).toBe(
      "Parameter-pack incomplete",
    );
    expect(matrix.gaps.layersWithNoParameterPackSupport).not.toContain(
      "BPMO core",
    );
    expect(matrix.gaps.layersWithNoParameterPackSupport).toContain("PEtG gate");
  });

  it("renders parameter-pack coverage in the traceability panel", () => {
    const html = renderToStaticMarkup(
      <VimanaTraceabilityMatrixPanel
        claimEntries={[]}
        evidenceEntries={[]}
        evidenceQualityReviews={[]}
        onReviewerNotesChange={() => undefined}
        parameterPackEntries={[
          {
            ...blankNanocarrierParameterPack,
            candidateName: "Traceability render pack fixture",
            linkedVimanaLayer: "bpmo-core",
            packId: "traceability-render-pack",
          },
        ]}
        referenceEntries={[]}
        reviewerNotes={{}}
      />,
    );

    expect(html).toContain("Parameter packs");
    expect(html).toContain("traceability-render-pack");
    expect(html).toContain("Layers with no parameter-pack support");
  });

  it("reviewer notes can be updated by layer", () => {
    const notes = updateTraceabilityReviewerNote(
      {},
      "petg-gate",
      "review gate-control mapping before interpretation",
    );
    const matrix = buildVimanaTraceabilityMatrix({ reviewerNotes: notes });
    const row = matrix.rows.find((entry) => entry.layerId === "petg-gate");

    expect(row?.reviewerNote).toBe(
      "review gate-control mapping before interpretation",
    );
  });

  it("does not introduce affirmative clinical validation language", () => {
    const searchText = getVimanaTraceabilitySearchText().toLowerCase();

    expect(searchText).not.toContain("clinically validated");
    expect(searchText).not.toContain("validated for clinical");
    expect(searchText).not.toContain("proves clinical validation");
    expect(searchText).not.toContain("provides dosing guidance");
  });
});
