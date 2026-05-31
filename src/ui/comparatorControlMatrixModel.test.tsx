import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ComparatorControlMatrixPanel } from "./ComparatorControlMatrixPanel";
import {
  getComparatorControlMatrix,
  getComparatorMatrixSearchText,
  getDefaultComparatorStatusMap,
} from "./comparatorControlMatrixModel";

describe("comparator control matrix", () => {
  it("renders all required comparator controls", () => {
    const html = renderToStaticMarkup(<ComparatorControlMatrixPanel />);

    expect(html).toContain("Comparator Control Matrix");
    expect(html).toContain("Classical SBA-15 / MCM-41 persistence baseline");
    expect(html).toContain("BPMO core alone");
    expect(html).toContain("BPMO plus payload without gate");
    expect(html).toContain("BPMO plus inactive or non-cleavable gate");
    expect(html).toContain("BPMO–PEtG without ELH hull");
    expect(html).toContain("ELH hull alone");
    expect(html).toContain("Pure liposome-coated comparator");
    expect(html).toContain("PLGA / lipid-polymer fallback comparator");
    expect(html).toContain("Free payload");
    expect(html).toContain("Empty complete vehicle");
  });

  it("frames SBA-15 / MCM-41 as persistence baseline without universal kidney claims", () => {
    const searchText = getComparatorMatrixSearchText().toLowerCase();

    expect(searchText).toContain("classical sba-15 / mcm-41 persistence baseline");
    expect(searchText).toContain("persistence baseline");
    expect(searchText).not.toContain("always accumulates");
    expect(searchText).not.toContain("always accumulate");
    expect(searchText).not.toContain("always accumulates in kidneys");
  });

  it("maps no-gate comparator to trigger-specific release challenge", () => {
    const matrix = getComparatorControlMatrix();
    const noGate = matrix.controls.find(
      (control) => control.id === "bpmo-payload-no-gate",
    );
    const triggerClaim = matrix.claimControlMap.find(
      (entry) => entry.claim === "trigger-specific release",
    );

    expect(noGate?.claimChallenged).toBe("trigger-specific release");
    expect(triggerClaim?.requiredControlIds).toContain("bpmo-payload-no-gate");
  });

  it("maps no-hull comparator to ELH value challenge", () => {
    const matrix = getComparatorControlMatrix();
    const noHull = matrix.controls.find(
      (control) => control.id === "bpmo-petg-no-elh",
    );
    const hullClaim = matrix.claimControlMap.find((entry) =>
      entry.claim.startsWith("ELH hull improves"),
    );

    expect(noHull?.claimChallenged).toBe(
      "ELH hull improves interface behaviour versus simpler lipid systems",
    );
    expect(hullClaim?.requiredControlIds).toContain("bpmo-petg-no-elh");
  });

  it("renders free payload and empty vehicle controls", () => {
    const matrix = getComparatorControlMatrix();

    expect(matrix.controls.map((control) => control.name)).toContain("Free payload");
    expect(matrix.controls.map((control) => control.name)).toContain(
      "Empty complete vehicle",
    );
    expect(matrix.minimumComparatorSet).toContain("free payload");
    expect(matrix.minimumComparatorSet).toContain("empty vehicle");
  });

  it("includes the complexity warning", () => {
    const html = renderToStaticMarkup(<ComparatorControlMatrixPanel />);

    expect(html).toContain("Complexity Must Earn Its Place");
    expect(html).toContain(
      "Each additional layer must demonstrate measurable value beyond simpler comparators. Complexity alone is not evidence of translation.",
    );
  });

  it("defaults comparator planning statuses to Not evaluated or Required only", () => {
    const statusMap = getDefaultComparatorStatusMap();

    expect(
      Object.values(statusMap).every((status) =>
        ["Not evaluated", "Required"].includes(status),
      ),
    ).toBe(true);
  });

  it("does not include clinical validation language", () => {
    const searchText = getComparatorMatrixSearchText().toLowerCase();

    expect(searchText).not.toContain("clinically validated");
    expect(searchText).not.toContain("clinical validation");
    expect(searchText).not.toContain("validated for clinical");
    expect(searchText).not.toContain("proves therapy");
  });
});
