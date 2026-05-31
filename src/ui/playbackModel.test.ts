import { describe, expect, it } from "vitest";
import { getPlaybackResetState, getPlaybackStep } from "./playbackModel";

describe("playback model", () => {
  it("advances simulation time proportionally to duration", () => {
    expect(getPlaybackStep(0, 1, 12)).toEqual({
      isComplete: false,
      nextTimeH: 1,
    });
  });

  it("clamps playback at the final simulation time", () => {
    expect(getPlaybackStep(11.5, 2, 12)).toEqual({
      isComplete: true,
      nextTimeH: 12,
    });
  });

  it("returns a reset state for compound or dataset changes", () => {
    expect(getPlaybackResetState()).toEqual({
      isPlaying: false,
      selectedTimeH: 0,
    });
  });
});
