export type OdeState = readonly number[];
export type OdeDerivative = (timeH: number, state: OdeState) => number[];

export interface Rk4StepResult {
  timeH: number;
  state: number[];
}

export interface Rk4IntegrationSettings {
  initialTimeH: number;
  durationH: number;
  timeStepH: number;
}

function addScaled(state: OdeState, delta: OdeState, scale: number): number[] {
  return state.map((value, index) => value + delta[index] * scale);
}

function assertCompatibleLength(reference: OdeState, candidate: OdeState): void {
  if (reference.length !== candidate.length) {
    throw new Error("RK4 derivative returned a state vector with the wrong length.");
  }
}

export function rk4Step(
  derivative: OdeDerivative,
  timeH: number,
  state: OdeState,
  timeStepH: number,
): Rk4StepResult {
  if (timeStepH <= 0) {
    throw new Error("RK4 time step must be greater than zero.");
  }

  const k1 = derivative(timeH, state);
  assertCompatibleLength(state, k1);

  const k2State = addScaled(state, k1, timeStepH / 2);
  const k2 = derivative(timeH + timeStepH / 2, k2State);
  assertCompatibleLength(state, k2);

  const k3State = addScaled(state, k2, timeStepH / 2);
  const k3 = derivative(timeH + timeStepH / 2, k3State);
  assertCompatibleLength(state, k3);

  const k4State = addScaled(state, k3, timeStepH);
  const k4 = derivative(timeH + timeStepH, k4State);
  assertCompatibleLength(state, k4);

  const nextState = state.map(
    (value, index) =>
      value +
      (timeStepH / 6) *
        (k1[index] + 2 * k2[index] + 2 * k3[index] + k4[index]),
  );

  return {
    timeH: timeH + timeStepH,
    state: nextState,
  };
}

export function integrateFixedStep(
  derivative: OdeDerivative,
  initialState: OdeState,
  settings: Rk4IntegrationSettings,
): Rk4StepResult[] {
  if (settings.durationH < 0) {
    throw new Error("RK4 integration duration cannot be negative.");
  }

  const results: Rk4StepResult[] = [
    {
      timeH: settings.initialTimeH,
      state: [...initialState],
    },
  ];

  const steps = Math.ceil(settings.durationH / settings.timeStepH);
  let timeH = settings.initialTimeH;
  let state = [...initialState];

  for (let step = 0; step < steps; step += 1) {
    const remainingH = settings.initialTimeH + settings.durationH - timeH;
    const dt = Math.min(settings.timeStepH, remainingH);

    if (dt <= 0) {
      break;
    }

    const next = rk4Step(derivative, timeH, state, dt);
    timeH = next.timeH;
    state = next.state;
    results.push({
      timeH,
      state: [...state],
    });
  }

  return results;
}
