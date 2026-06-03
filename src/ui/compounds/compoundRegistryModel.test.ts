import { describe, expect, it } from "vitest";
import {
  compoundRegistryDoesNotFetchExternalApis,
  exportCompoundRegistryJson,
  getBlankCompoundRegistryExampleJson,
  getCompoundReadiness,
  getCompoundRegistrySearchText,
  getCompoundRegistrySummary,
  validateCompoundRegistryJson,
  type CompoundRegistryEntry,
} from "./compoundRegistryModel";

const externalIdsOnlyEntry: CompoundRegistryEntry = {
  aliases: ["example alias"],
  compoundClass: null,
  compoundId: "external-id-only",
  displayName: "External ID only",
  educationalModelParameters: {
    absorptionRate: "not supplied",
    bioavailability: "not supplied",
    clearance: "not supplied",
    fractionUnbound: "not supplied",
    halfLife: "not supplied",
    logP: "not supplied",
    molecularWeight: "not supplied",
    notes: null,
    pKa: "not supplied",
    volumeOfDistribution: "not supplied",
  },
  externalIds: {
    casNumber: null,
    chemblId: "CHEMBL-placeholder",
    drugbankId: null,
    pubchemCid: "CID-placeholder",
    unii: null,
  },
  limitations: "user-supplied identifiers only",
  linkedEvidence: [],
  linkedReferences: [],
  parameterProvenance: "not supplied",
  routeSupport: {
    IV: null,
    oral: null,
    other: null,
  },
  verificationStatus: "user-supplied / unverified",
};

const missingParameterEntry: CompoundRegistryEntry = {
  ...externalIdsOnlyEntry,
  compoundId: "missing-parameters-placeholder",
  displayName: "Missing parameters placeholder",
  externalIds: {
    casNumber: null,
    chemblId: null,
    drugbankId: null,
    pubchemCid: null,
    unii: null,
  },
  parameterProvenance: "not supplied",
  verificationStatus: "not supplied",
};

describe("compound registry model", () => {
  it("blank example schema is labelled placeholder only and not real data", () => {
    const example = getBlankCompoundRegistryExampleJson();

    expect(example).toContain("placeholder only");
    expect(example).toContain("not a real compound record");
    expect(example).toContain("no parameters supplied");
    expect(example).toContain("not validated");
    expect(example).toContain("not dosing guidance");
    expect(example).toContain("not clinical evidence");
  });

  it("invalid compound JSON returns an error and does not crash", () => {
    const result = validateCompoundRegistryJson("{ nope");

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain("Invalid compound registry JSON");
    }
  });

  it("external IDs alone do not make a compound simulation-ready", () => {
    const readiness = getCompoundReadiness(externalIdsOnlyEntry);

    expect(readiness.externalIdsOnly).toBe(true);
    expect(readiness.canAttemptEducationalSimulation).toBe(false);
    expect(readiness.message).toContain("External identifiers are metadata only");
  });

  it("missing parameters block educational simulation", () => {
    const readiness = getCompoundReadiness({
      ...externalIdsOnlyEntry,
      externalIds: {
        casNumber: null,
        chemblId: null,
        drugbankId: null,
        pubchemCid: null,
        unii: null,
      },
    });

    expect(readiness.canAttemptEducationalSimulation).toBe(false);
    expect(readiness.missingRequiredParameters).toContain("clearance");
    expect(readiness.message).toContain("Insufficient educational parameters");
  });

  it("compound readiness summary counts ready and not-ready entries", () => {
    const summary = getCompoundRegistrySummary([
      externalIdsOnlyEntry,
      missingParameterEntry,
    ]);

    expect(summary.totalImportedCompounds).toBe(2);
    expect(summary.compoundsReadyForEducationalSimulation).toBe(0);
    expect(summary.compoundsMissingRequiredParameters).toBe(2);
    expect(summary.compoundsWithExternalIdentifiersOnly).toBe(1);
    expect(summary.compoundsNeedingReview).toBe(1);
  });

  it("valid compound JSON validates and exports without fetching APIs", () => {
    const result = validateCompoundRegistryJson(
      JSON.stringify({ compounds: [externalIdsOnlyEntry] }),
    );

    expect(result.ok).toBe(true);
    expect(compoundRegistryDoesNotFetchExternalApis()).toBe(true);
    expect(exportCompoundRegistryJson([externalIdsOnlyEntry])).toContain(
      "not evidence, validation, dosing guidance, or a database fetch",
    );
  });

  it("does not introduce fake parameters or clinical/dosing claims", () => {
    const searchText = getCompoundRegistrySearchText().toLowerCase();

    expect(searchText).toContain("no fake compound parameters");
    expect(searchText).not.toContain("clinically validated for");
    expect(searchText).not.toContain("validated dosing");
    expect(searchText).not.toContain("treatment recommendation");
  });
});
