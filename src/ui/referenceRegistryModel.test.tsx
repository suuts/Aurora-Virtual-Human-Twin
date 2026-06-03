import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ReferenceRegistryPanel } from "./ReferenceRegistryPanel";
import type { ImportedEvidenceEntry } from "./evidenceJsonModel";
import {
  filterReferenceEntries,
  getBlankReferenceExampleJson,
  getEvidenceReferenceLinks,
  getProvenanceSummary,
  getReferenceRegistrySearchText,
  validateReferenceJson,
  type ReferenceEntry,
} from "./referenceRegistryModel";

const evidenceEntry: ImportedEvidenceEntry = {
  assayReadoutType: "DLS / NTA",
  evidenceId: "evidence-assembly-001",
  evidenceStatus: "pending",
  evidenceType: "in vitro assay",
  linkedComparatorControl: "BPMO core alone",
  linkedMaterialLedger: "BPMO core / silicon-containing material",
  linkedValidationGate: "Gate 1: Physicochemical assembly identity",
  limitations: "user supplied placeholder; not interpreted",
  measuredEndpoint: "not supplied",
  resultValue: "not supplied",
  sourceCitationPlaceholder: "ref-assembly-001",
  title: "Assembly evidence placeholder",
  uncertaintyConfidenceNote: "not supplied",
  units: null,
};

const referenceEntry: ReferenceEntry = {
  authorsOrOrganization: "not supplied",
  citationText: "not supplied",
  doi: "not supplied",
  limitationsNotes: "user supplied; source not reviewed",
  linkedComparatorControl: "BPMO core alone",
  linkedEvidenceIds: ["evidence-assembly-001"],
  linkedMaterialFamily: "BPMO / PMO organosilica",
  linkedValidationGate: "Gate 1: Physicochemical assembly identity",
  referenceId: "ref-assembly-001",
  sourceType: "assay report",
  title: "User supplied assembly source placeholder",
  url: "not supplied",
  verificationStatus: "needs review",
  year: "not supplied",
};

describe("reference registry and provenance model", () => {
  it("reference schema accepts empty and not supplied fields", () => {
    const result = validateReferenceJson(
      JSON.stringify({
        referenceEntries: [
          {
            authorsOrOrganization: null,
            citationText: "",
            doi: null,
            limitationsNotes: "not supplied",
            linkedComparatorControl: null,
            linkedEvidenceIds: [],
            linkedMaterialFamily: null,
            linkedValidationGate: null,
            referenceId: "not supplied",
            sourceType: "unknown",
            title: null,
            url: null,
            verificationStatus: "not supplied",
            year: null,
          },
        ],
      }),
    );

    expect(result.ok).toBe(true);
  });

  it("reference schema accepts omitted fields as not supplied planning metadata", () => {
    const result = validateReferenceJson(
      JSON.stringify({
        referenceEntries: [
          {
            referenceId: "ref-minimal-001",
            title: "",
          },
        ],
      }),
    );

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.entries[0].sourceType).toBe("not supplied");
      expect(result.entries[0].verificationStatus).toBe("not supplied");
      expect(result.entries[0].doi).toBeNull();
    }
  });

  it("invalid reference JSON returns an error and does not crash", () => {
    const result = validateReferenceJson("{ nope");

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain("Invalid reference JSON");
    }
  });

  it("blank example schema is labelled placeholder only and not evidence", () => {
    const example = getBlankReferenceExampleJson();

    expect(example).toContain("placeholder only");
    expect(example).toContain("not a real reference");
    expect(example).toContain("no evidence supplied");
    expect(example).toContain("not validation");
    expect(validateReferenceJson(example).ok).toBe(true);
  });

  it("imported references render as user-supplied and unverified by default", () => {
    const html = renderToStaticMarkup(
      <ReferenceRegistryPanel referenceEntries={[referenceEntry]} />,
    );

    expect(html).toContain("Reference Registry / Provenance");
    expect(html).toContain("Provenance Dashboard");
    expect(html).toContain("User supplied assembly source placeholder");
    expect(html).toContain("User-supplied / unverified");
  });

  it("provenance summary counts references and linked gates", () => {
    const summary = getProvenanceSummary([referenceEntry], [evidenceEntry]);

    expect(summary.importedReferenceCount).toBe(1);
    expect(summary.referenceCountLinkedToEvidenceEntries).toBe(1);
    expect(summary.gatesWithLinkedReferences).toEqual([
      "Gate 1: Physicochemical assembly identity",
    ]);
    expect(summary.materialsWithLinkedReferences).toEqual([
      "BPMO / PMO organosilica",
    ]);
    expect(summary.referencesNeedingReview).toEqual(["ref-assembly-001"]);
  });

  it("evidence entries can link to reference IDs", () => {
    const links = getEvidenceReferenceLinks([evidenceEntry], [referenceEntry]);

    expect(links).toEqual([
      {
        evidenceId: "evidence-assembly-001",
        evidenceTitle: "Assembly evidence placeholder",
        referenceId: "ref-assembly-001",
        referenceTitle: "User supplied assembly source placeholder",
      },
    ]);
  });

  it("filters references by gate and review status", () => {
    const rejectedReference = {
      ...referenceEntry,
      referenceId: "ref-rejected",
      verificationStatus: "rejected" as const,
    };

    expect(
      filterReferenceEntries([referenceEntry], "Checkpoint 1 / Assembly"),
    ).toHaveLength(1);
    expect(
      filterReferenceEntries([referenceEntry, rejectedReference], "Needs review"),
    ).toHaveLength(1);
    expect(
      filterReferenceEntries(
        [referenceEntry, rejectedReference],
        "Conflicting / rejected",
      ),
    ).toHaveLength(1);
  });

  it("does not introduce fake DOI or citation values", () => {
    const searchText = [
      getReferenceRegistrySearchText(),
      getBlankReferenceExampleJson(),
    ].join(" ");

    expect(searchText).not.toMatch(/\b10\.\d{4,9}\//);
    expect(searchText.toLowerCase()).not.toContain("pmid");
    expect(searchText.toLowerCase()).not.toContain("journal of");
  });
});
