import { describe, expect, it } from "vitest";
import { integrateFixedStep } from "./rk4Solver";

describe("RK4 solver", () => {
  it("approximates exponential decay with a fixed deterministic time step", () => {
    const ratePerH = 0.5;
    const initialAmount = 10;
    const durationH = 4;
    const result = integrateFixedStep(
      (_timeH, state) => [-ratePerH * state[0]],
      [initialAmount],
      {
        initialTimeH: 0,
        durationH,
        timeStepH: 0.05,
      },
    );
    const final = result[result.length - 1];
    const expected = initialAmount * Math.exp(-ratePerH * durationH);

    expect(final.timeH).toBeCloseTo(durationH, 12);
    expect(final.state[0]).toBeCloseTo(expected, 5);
  });
});
