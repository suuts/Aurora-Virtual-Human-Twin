export interface PlaybackStepResult {
  isComplete: boolean;
  nextTimeH: number;
}

export interface PlaybackResetState {
  isPlaying: false;
  selectedTimeH: 0;
}

const DEFAULT_PLAYBACK_DURATION_SECONDS = 12;

export function getPlaybackStep(
  currentTimeH: number,
  deltaSeconds: number,
  simulationDurationH: number,
  playbackDurationSeconds = DEFAULT_PLAYBACK_DURATION_SECONDS,
): PlaybackStepResult {
  const durationH = Math.max(0, simulationDurationH);

  if (durationH === 0 || currentTimeH >= durationH) {
    return {
      isComplete: true,
      nextTimeH: durationH,
    };
  }

  const safeDeltaSeconds = Math.max(0, deltaSeconds);
  const safePlaybackDurationSeconds = Math.max(1, playbackDurationSeconds);
  const nextTimeH =
    currentTimeH + (safeDeltaSeconds * durationH) / safePlaybackDurationSeconds;
  const clampedTimeH = Math.min(durationH, nextTimeH);

  return {
    isComplete: clampedTimeH >= durationH,
    nextTimeH: clampedTimeH,
  };
}

export function getPlaybackResetState(): PlaybackResetState {
  return {
    isPlaying: false,
    selectedTimeH: 0,
  };
}
