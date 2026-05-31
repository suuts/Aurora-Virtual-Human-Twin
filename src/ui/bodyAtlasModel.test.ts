import { describe, expect, it } from "vitest";
import {
  runMvp12ValidationPanel,
  runMvpValidationPanel,
} from "../benchmarks/validationRunner";
import type { ConcentrationTimeCurve, SimulationPoint } from "../core/pbpkTypes";
import {
  getBodyAtlasExposureBand,
  getBodyAtlasModel,
  getBodyAtlasRegionDetail,
} from "./bodyAtlasModel";
import { getDatasetResetState } from "./selectionModel";

function point(overrides: Partial<SimulationPoint>): SimulationPoint {
  return {
    brainAmountMg: 0,
    eliminatedHepaticMg: 0,
    eliminatedOtherMg: 0,
    eliminatedRenalMg: 0,
    gutAmountMg: 0,
    kidneyAmountMg: 0,
    liverAmountMg: 0,
    plasmaAmountMg: 0,
    plasmaConcentrationMgPerL: 0,
    timeH: 0,
    totalTrackedMassMg: 0,
    ...overrides,
  };
}

function curve(points: SimulationPoint[]): ConcentrationTimeCurve {
  return {
    compoundId: "atlas-test",
    compoundName: "Atlas test",
    doseMg: 100,
    points,
    route: "oral",
  };
}

describe("body atlas model", () => {
  it("maps compartment values safely into atlas regions", () => {
    const atlas = getBodyAtlasModel(
      curve([
        point({
          brainAmountMg: 5,
          gutAmountMg: 20,
          kidneyAmountMg: 4,
          liverAmountMg: 10,
          plasmaAmountMg: 15,
        }),
      ]),
      0,
    );

    expect(atlas.regions.map((region) => region.label)).toEqual([
      "Gut",
      "Plasma / central circulation",
      "Liver",
      "Kidney",
      "Brain",
    ]);
    expect(atlas.regions.find((region) => region.label === "Gut")?.intensity).toBe(1);
    expect(
      atlas.regions.find((region) => region.label === "Plasma / central circulation")?.intensity,
    ).toBe(0.75);
  });

  it("handles zero and missing compartment values without positive exposure", () => {
    const zeroAtlas = getBodyAtlasModel(curve([point({})]), 0);
    const missingAtlas = getBodyAtlasModel(null, 2);

    expect(zeroAtlas.regions.every((region) => region.intensity === 0)).toBe(true);
    expect(zeroAtlas.regions.every((region) => region.amountMg === 0)).toBe(true);
    expect(missingAtlas.selectedTimeH).toBeNull();
    expect(missingAtlas.regions.every((region) => region.intensity === 0)).toBe(true);
    expect(missingAtlas.regions.every((region) => region.amountMg === null)).toBe(true);
  });

  it("uses selected time to choose the nearest atlas timepoint", () => {
    const atlasAtStart = getBodyAtlasModel(
      curve([
        point({ gutAmountMg: 50, timeH: 0 }),
        point({ brainAmountMg: 25, timeH: 2 }),
      ]),
      0.2,
    );
    const atlasLater = getBodyAtlasModel(
      curve([
        point({ gutAmountMg: 50, timeH: 0 }),
        point({ brainAmountMg: 25, timeH: 2 }),
      ]),
      1.8,
    );

    expect(atlasAtStart.selectedTimeH).toBe(0);
    expect(atlasAtStart.regions.find((region) => region.label === "Gut")?.amountMg).toBe(50);
    expect(atlasLater.selectedTimeH).toBe(2);
    expect(atlasLater.regions.find((region) => region.label === "Brain")?.amountMg).toBe(25);
  });

  it("stays synchronized with dataset and compound reset state", () => {
    const mvp3Reset = getDatasetResetState("mvp-3");
    const mvp12Reset = getDatasetResetState("mvp-12");
    const mvp3Result = runMvpValidationPanel()[0];
    const mvp12Result = runMvp12ValidationPanel()[0];
    const mvp3Atlas = getBodyAtlasModel(mvp3Result.curve, mvp3Reset.simulationTimeH);
    const mvp12Atlas = getBodyAtlasModel(mvp12Result.curve, mvp12Reset.simulationTimeH);

    expect(mvp3Reset.selectedBenchmarkId).toBe(mvp3Result.benchmarkId);
    expect(mvp12Reset.selectedBenchmarkId).toBe(mvp12Result.benchmarkId);
    expect(mvp3Reset.simulationTimeH).toBe(0);
    expect(mvp12Reset.simulationTimeH).toBe(0);
    expect(mvp3Atlas.selectedTimeH).toBe(0);
    expect(mvp12Atlas.selectedTimeH).toBe(0);
  });

  it("returns safe compartment detail values and explanations", () => {
    const atlas = getBodyAtlasModel(
      curve([
        point({
          plasmaAmountMg: 12,
          plasmaConcentrationMgPerL: 3.5,
        }),
      ]),
      0,
    );
    const plasmaDetail = getBodyAtlasRegionDetail(
      atlas.regions,
      "Plasma / central circulation",
    );
    const gutDetail = getBodyAtlasRegionDetail(atlas.regions, "Gut");

    expect(plasmaDetail.amountLabel).toBe("12.00 mg");
    expect(plasmaDetail.concentrationLabel).toBe("3.50 mg/L");
    expect(plasmaDetail.modelDescription).toContain("central plasma compartment");
    expect(plasmaDetail.caution).toContain("not anatomical");
    expect(gutDetail.concentrationLabel).toBe("Not available");
  });

  it("generates selected or hovered compartment labels safely", () => {
    const emptyDetail = getBodyAtlasRegionDetail([], "Brain");

    expect(emptyDetail.ariaLabel).toBe("Brain, Not available, low simulated exposure");
    expect(getBodyAtlasExposureBand(0)).toBe("low simulated exposure");
    expect(getBodyAtlasExposureBand(0.5)).toBe("moderate simulated exposure");
    expect(getBodyAtlasExposureBand(1)).toBe("high simulated exposure");
  });
});
