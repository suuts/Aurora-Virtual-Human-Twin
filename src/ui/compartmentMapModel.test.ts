import { describe, expect, it } from "vitest";
import { getCompartmentExposures } from "./compartmentMapModel";

describe("compartment map model", () => {
  it("maps available compartment values to relative intensities", () => {
    const exposures = getCompartmentExposures({
      brainAmountMg: 5,
      gutAmountMg: 20,
      kidneyAmountMg: 10,
      liverAmountMg: 15,
      plasmaAmountMg: 4,
      plasmaConcentrationMgPerL: 1.5,
      timeH: 1,
    });

    expect(exposures.map((exposure) => exposure.name)).toEqual([
      "Gut",
      "Plasma",
      "Liver",
      "Kidney",
      "Brain",
    ]);
    expect(exposures[0].intensity).toBe(1);
    expect(exposures[1].concentrationMgPerL).toBe(1.5);
  });

  it("handles missing compartment values safely", () => {
    const exposures = getCompartmentExposures({
      gutAmountMg: undefined,
      plasmaAmountMg: Number.NaN,
      timeH: 0,
    });

    expect(exposures).toHaveLength(5);
    expect(exposures.every((exposure) => exposure.intensity === 0)).toBe(true);
    expect(exposures[0].amountMg).toBeNull();
    expect(exposures[1].amountMg).toBeNull();
  });
});
