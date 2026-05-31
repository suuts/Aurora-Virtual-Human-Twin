import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { EvidenceJsonImportExportPanel } from "./EvidenceJsonImportExportPanel";
import {
  evaluateVimanaDecision,
  getUniformVimanaGateStatuses,
  getVimanaHarness,
} from "./vimanaHarnessModel";
import {
  clearImportedEvidence,
  exportEvidenceJson,
  getEvidenceCoverageSummary,
  getEvidenceJsonSearchText,
  getExampleEvidenceSchemaJson,
  validateEvidenceJson,
  type ImportedEvidenceEntry,
} from "./evidenceJsonModel";

const validEntry: ImportedEvidenceEntry = {
  assayReadoutType: "DLS / NTA",
  evidenceId: "user-entry-001",
  evidenceStatus: "pending",
  evidenceType: "in vitro assay",
  linkedComparatorControl: "BPMO core alone",
  linkedMaterialLedger: "BPMO core / silicon-containing material",
  linkedValidationGate: "Gate 1: Physicochemical assembly identity",
  limitations: "user-supplied placeholder; not interpreted",
  measuredEndpoint: null,
  resultValue: "not supplied",
  sourceCitationPlaceholder: "not supplied",
  title: "User supplied assembly evidence placeholder",
  uncertaintyConfidenceNote: "not supplied",
  units: null,
};

describe("evidence JSON import/export model", () => {
  it("valid evidence JSON validates", () => {
    const result = validateEvidenceJson(
      JSON.stringify({ evidenceEntries: [validEntry] }),
    );

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.entries).toHaveLength(1);
      expect(result.entries[0]?.evidenceId).toBe("user-entry-001");
      expect(result.entries[0]?.units).toBeNull();
    }
  });

  it("invalid JSON returns an error and does not crash", () => {
    const result = validateEvidenceJson("{ bad json");

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain("Invalid JSON");
    }
  });

  it("imported evidence renders as user-supplied and unverified", () => {
    const html = renderToStaticMarkup(
      <EvidenceJsonImportExportPanel initialImportedEntries={[validEntry]} />,
    );

    expect(html).toContain("Evidence JSON Import / Export");
    expect(html).toContain("User-supplied / unverified");
    expect(html).toContain("User supplied assembly evidence placeholder");
    expect(html).toContain(
      "Imported evidence is user-supplied and unverified",
    );
  });

  it("imported evidence does not change gate statuses", () => {
    const harness = getVimanaHarness();
    const statuses = getUniformVimanaGateStatuses("Warn", harness.gates);
    const before = evaluateVimanaDecision(statuses, harness.gates);

    validateEvidenceJson(JSON.stringify([validEntry]));

    expect(evaluateVimanaDecision(statuses, harness.gates)).toEqual(before);
  });

  it("evidence coverage summary counts entries and gate coverage", () => {
    const harness = getVimanaHarness();
    const summary = getEvidenceCoverageSummary([validEntry], [
      harness.gates[0].name,
      harness.gates[1].name,
    ]);

    expect(summary.importedEntryCount).toBe(1);
    expect(summary.gatesWithImportedEvidence).toEqual([
      "Gate 1: Physicochemical assembly identity",
    ]);
    expect(summary.gatesWithoutImportedEvidence).toEqual([
      "Gate 2: Gate stability and trigger fidelity",
    ]);
    expect(summary.evidenceStatusesRepresented).toEqual(["Pending"]);
  });

  it("clear imported evidence works", () => {
    expect(clearImportedEvidence()).toEqual([]);
  });

  it("example schema is labelled placeholder only and not evidence", () => {
    const example = getExampleEvidenceSchemaJson();

    expect(example).toContain("placeholder only");
    expect(example).toContain("no experimental data supplied");
    expect(example).toContain("not evidence");
    expect(validateEvidenceJson(example).ok).toBe(true);
  });

  it("exports current evidence JSON", () => {
    const exported = exportEvidenceJson([validEntry]);
    const result = validateEvidenceJson(exported);

    expect(exported).toContain("evidenceEntries");
    expect(result.ok).toBe(true);
  });

  it("does not include clinical validation language", () => {
    const searchText = getEvidenceJsonSearchText().toLowerCase();

    expect(searchText).not.toContain("clinically validated");
    expect(searchText).not.toContain("clinical validation");
    expect(searchText).not.toContain("validated for clinical");
  });
});
