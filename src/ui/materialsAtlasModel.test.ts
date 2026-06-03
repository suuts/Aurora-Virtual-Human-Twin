import { describe, expect, it } from "vitest";
import {
  getMaterialFamilyById,
  getMaterialFateLedger,
  getVimanaCandidate,
  materialsAtlasFamilies,
} from "./materialsAtlasModel";

describe("materials atlas model", () => {
  it("loads the educational material families safely", () => {
    expect(materialsAtlasFamilies).toHaveLength(10);
    expect(
      materialsAtlasFamilies.every(
        (family) =>
          family.name &&
          family.primaryRole &&
          family.mainStrength &&
          family.mainLimitation &&
          family.gen6Status &&
          family.status,
      ),
    ).toBe(true);
  });

  it("returns expected qualitative fields for the selected SBA-15 / MCM-41 detail", () => {
    const family = getMaterialFamilyById("classical-sba15-mcm41");

    expect(family.primaryRole).toBe("historical ordered-porosity baseline");
    expect(family.mainStrength).toBe("ordered porosity and loading");
    expect(family.mainLimitation).toBe("persistence and incomplete clearance");
    expect(family.caution).toContain("must be tested rather than assumed");
  });

  it("does not make a universal kidney-accumulation claim for SBA-15 / MCM-41", () => {
    const family = getMaterialFamilyById("classical-sba15-mcm41");
    const allText = Object.values(family).join(" ").toLowerCase();

    expect(allText).not.toContain("always accumulates");
    expect(allText).not.toContain("always accumulate");
    expect(allText).not.toContain("always accumulates in kidneys");
  });

  it("labels all conceptual fate-ledger categories without fake quantitative claims", () => {
    const ledger = getMaterialFateLedger();

    expect(ledger.map((entry) => entry.category)).toEqual([
      "blood persistence",
      "urine recovery",
      "fecal recovery",
      "liver / spleen / macrophage-rich retention",
      "kidney / renal-boundary burden",
      "residual tissue burden",
      "unaccounted material",
    ]);
    expect(ledger.every((entry) => entry.note.includes("Qualitative placeholder"))).toBe(
      true,
    );
    expect(ledger.map((entry) => entry.note).join(" ")).not.toMatch(/\d/);
  });

  it("describes the Vimana candidate as theoretical and non-validated", () => {
    const candidate = getVimanaCandidate();

    expect(candidate.name).toBe("BPMO-PEtG-ELH Vimana nanocarrier candidate");
    expect(candidate.layers).toEqual([
      "BPMO core",
      "PEtG gate",
      "ELH hull",
      "payload",
      "degradation/byproduct ledger",
      "material-fate ledger",
    ]);
    expect(candidate.status).toContain("theoretical");
    expect(candidate.nonClaim).toContain("not experimentally validated");
    expect(candidate.nonClaim).toContain("not clinical");
    expect(candidate.gates).toHaveLength(5);
    expect(candidate.finalDecisionOptions).toEqual([
      "Advance",
      "Redesign",
      "Return to Atlas",
    ]);
  });
});
