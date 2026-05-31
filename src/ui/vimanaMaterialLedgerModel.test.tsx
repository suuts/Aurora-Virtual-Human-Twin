import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { VimanaMaterialLedgerPanel } from "./VimanaMaterialLedgerPanel";
import {
  getVimanaMaterialLedgerSearchText,
  getVimanaMaterialLedgerShell,
} from "./vimanaMaterialLedgerModel";

describe("Vimana material-ledger simulator shell", () => {
  it("renders all conceptual material classes", () => {
    const html = renderToStaticMarkup(<VimanaMaterialLedgerPanel />);

    expect(html).toContain("Vimana Material-Ledger Simulator Shell");
    expect(html).toContain("Payload");
    expect(html).toContain("BPMO core / silicon-containing material");
    expect(html).toContain("PEtG gate / glyoxylate-oxalate risk class");
    expect(html).toContain("ELH hull / lipid-vesicle interface material");
    expect(html).toContain("Cleared fraction");
    expect(html).toContain("Retained fraction");
    expect(html).toContain("Unaccounted material");
  });

  it("renders all material fate route categories", () => {
    const html = renderToStaticMarkup(<VimanaMaterialLedgerPanel />);

    expect(html).toContain("blood persistence");
    expect(html).toContain("urine recovery");
    expect(html).toContain("fecal recovery");
    expect(html).toContain("liver / spleen / macrophage-rich retention");
    expect(html).toContain("kidney / renal-boundary burden");
    expect(html).toContain("residual tissue burden");
    expect(html).toContain("unaccounted material");
  });

  it("keeps every ledger unevaluated or assay-gated by default", () => {
    const shell = getVimanaMaterialLedgerShell();

    expect(shell.statusChips).toEqual([
      "Not evaluated",
      "Requires assay",
      "Boundary concern",
      "Comparator needed",
      "Candidate strength",
    ]);
    expect(
      shell.ledgers.every((ledger) =>
        ["Not evaluated", "Requires assay"].includes(ledger.currentEvidenceStatus),
      ),
    ).toBe(true);
  });

  it("labels the stacked ledger as placeholder data only", () => {
    const html = renderToStaticMarkup(<VimanaMaterialLedgerPanel />);

    expect(html).toContain(
      "Conceptual placeholder: no experimental mass-balance data supplied.",
    );
  });

  it("warns that disappearance from blood is not clearance", () => {
    const searchText = getVimanaMaterialLedgerSearchText().toLowerCase();

    expect(searchText).toContain(
      "disappearance from blood is not the same as clearance",
    );
    expect(searchText).toContain("redistribution to liver, spleen, kidney");
  });

  it("does not introduce fake quantitative fate claims", () => {
    const searchText = getVimanaMaterialLedgerSearchText();

    expect(searchText).not.toMatch(
      /\b\d+(?:\.\d+)?\s*(?:%|mg|g|ml|l|h|hour|hours|day|days)\b/i,
    );
    expect(searchText.toLowerCase()).not.toContain("clearance rate");
    expect(searchText.toLowerCase()).not.toContain("validated material model");
  });
});
