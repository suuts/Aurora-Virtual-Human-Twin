import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CompoundRegistryPanel } from "./CompoundRegistryPanel";
import type { CompoundRegistryEntry } from "./compoundRegistryModel";

const idOnlyEntry: CompoundRegistryEntry = {
  aliases: [],
  compoundClass: null,
  compoundId: "id-only",
  displayName: "ID Only Compound",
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
  limitations: "metadata only",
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

describe("CompoundRegistryPanel", () => {
  it("renders the compound registry panel", () => {
    const html = renderToStaticMarkup(
      <CompoundRegistryPanel entries={[]} onEntriesChange={() => undefined} />,
    );

    expect(html).toContain("Compound Registry / Data Adapter");
    expect(html).toContain(
      "does not fetch external databases and does not validate pharmacokinetic behavior",
    );
    expect(html).toContain("Validate compound registry JSON");
    expect(html).toContain("Load blank example schema");
  });

  it("blank example schema is labelled placeholder only and not real data", () => {
    const html = renderToStaticMarkup(
      <CompoundRegistryPanel entries={[]} onEntriesChange={() => undefined} />,
    );

    expect(html).toContain("placeholder only");
    expect(html).toContain("not a real compound record");
    expect(html).toContain("no parameters supplied");
    expect(html).toContain("not validated");
    expect(html).toContain("not dosing guidance");
    expect(html).toContain("not clinical evidence");
  });

  it("external IDs alone do not show simulation adapter button", () => {
    const html = renderToStaticMarkup(
      <CompoundRegistryPanel
        entries={[idOnlyEntry]}
        onEntriesChange={() => undefined}
      />,
    );

    expect(html).toContain("ID Only Compound");
    expect(html).toContain("External identifiers are metadata only");
    expect(html).toContain("Insufficient educational parameters supplied");
    expect(html).not.toContain("Use in educational PBPK simulator");
  });

  it("user-supplied compounds are labelled unverified", () => {
    const html = renderToStaticMarkup(
      <CompoundRegistryPanel
        entries={[idOnlyEntry]}
        onEntriesChange={() => undefined}
      />,
    );

    expect(html).toContain("user-supplied / unverified");
    expect(html).toContain("No external database was queried");
  });
});
