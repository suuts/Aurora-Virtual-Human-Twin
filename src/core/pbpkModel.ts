import { adult70KgEducationalPhysiology } from "./physiology";
import type {
  CompoundDefinition,
  ConcentrationTimeCurve,
  PBPKState,
  PhysiologyDefinition,
  SimulationPoint,
  SimulationSettings,
} from "./pbpkTypes";
import { rk4Step, type OdeState } from "./rk4Solver";

const STATE_INDEX = {
  gut: 0,
  plasma: 1,
  liver: 2,
  kidney: 3,
  brain: 4,
  hepaticEliminated: 5,
  renalEliminated: 6,
  otherEliminated: 7,
} as const;

function nonNegative(value: number): number {
  return Math.max(0, value);
}

function concentration(amountMg: number, volumeL: number): number {
  return volumeL > 0 ? nonNegative(amountMg) / volumeL : 0;
}

function initialState(settings: SimulationSettings): number[] {
  return [
    settings.route === "oral" ? settings.doseMg : 0,
    settings.route === "iv" ? settings.doseMg : 0,
    0,
    0,
    0,
    0,
    0,
    0,
  ];
}

function toPBPKState(timeH: number, state: OdeState): PBPKState {
  return {
    timeH,
    gutAmountMg: nonNegative(state[STATE_INDEX.gut]),
    plasmaAmountMg: nonNegative(state[STATE_INDEX.plasma]),
    liverAmountMg: nonNegative(state[STATE_INDEX.liver]),
    kidneyAmountMg: nonNegative(state[STATE_INDEX.kidney]),
    brainAmountMg: nonNegative(state[STATE_INDEX.brain]),
    eliminatedHepaticMg: nonNegative(state[STATE_INDEX.hepaticEliminated]),
    eliminatedRenalMg: nonNegative(state[STATE_INDEX.renalEliminated]),
    eliminatedOtherMg: nonNegative(state[STATE_INDEX.otherEliminated]),
  };
}

function toSimulationPoint(
  pbpkState: PBPKState,
  physiology: PhysiologyDefinition,
): SimulationPoint {
  const totalTrackedMassMg =
    pbpkState.gutAmountMg +
    pbpkState.plasmaAmountMg +
    pbpkState.liverAmountMg +
    pbpkState.kidneyAmountMg +
    pbpkState.brainAmountMg +
    pbpkState.eliminatedHepaticMg +
    pbpkState.eliminatedRenalMg +
    pbpkState.eliminatedOtherMg;

  return {
    ...pbpkState,
    plasmaConcentrationMgPerL: concentration(
      pbpkState.plasmaAmountMg,
      physiology.plasma.volumeL,
    ),
    totalTrackedMassMg,
  };
}

function createDerivative(
  compound: CompoundDefinition,
  physiology: PhysiologyDefinition,
) {
  return (_timeH: number, state: OdeState): number[] => {
    const gutAmountMg = nonNegative(state[STATE_INDEX.gut]);
    const plasmaAmountMg = nonNegative(state[STATE_INDEX.plasma]);
    const liverAmountMg = nonNegative(state[STATE_INDEX.liver]);
    const kidneyAmountMg = nonNegative(state[STATE_INDEX.kidney]);
    const brainAmountMg = nonNegative(state[STATE_INDEX.brain]);

    const plasmaConcentrationMgPerL = concentration(
      plasmaAmountMg,
      physiology.plasma.volumeL,
    );
    const liverConcentrationMgPerL = concentration(
      liverAmountMg,
      physiology.liver.volumeL,
    );
    const kidneyConcentrationMgPerL = concentration(
      kidneyAmountMg,
      physiology.kidney.volumeL,
    );
    const brainConcentrationMgPerL = concentration(
      brainAmountMg,
      physiology.brain.volumeL,
    );

    const liverExchangeMgPerH =
      physiology.liver.bloodFlowLPerH *
      (plasmaConcentrationMgPerL -
        liverConcentrationMgPerL / compound.partitionCoefficients.liver);
    const kidneyExchangeMgPerH =
      physiology.kidney.bloodFlowLPerH *
      (plasmaConcentrationMgPerL -
        kidneyConcentrationMgPerL / compound.partitionCoefficients.kidney);
    const brainExchangeMgPerH =
      physiology.brain.bloodFlowLPerH *
      (plasmaConcentrationMgPerL -
        brainConcentrationMgPerL / compound.partitionCoefficients.brain);

    const oralDepotLossMgPerH = compound.absorptionRatePerH * gutAmountMg;
    const absorbedMgPerH = oralDepotLossMgPerH * compound.bioavailabilityFraction;
    const presystemicLossMgPerH = oralDepotLossMgPerH - absorbedMgPerH;

    // Educational simplification: hepatic clearance is represented as removal
    // from the liver's perfusion-equilibrated concentration, while renal
    // clearance is represented as removal from central plasma concentration.
    // This keeps the model transparent without claiming clinical fidelity.
    const hepaticClearanceMgPerH =
      compound.hepaticClearanceLPerH *
      (liverConcentrationMgPerL / compound.partitionCoefficients.liver);
    const renalClearanceMgPerH =
      compound.renalClearanceLPerH * plasmaConcentrationMgPerL;

    const dGut = -oralDepotLossMgPerH;
    const dPlasma =
      absorbedMgPerH -
      liverExchangeMgPerH -
      kidneyExchangeMgPerH -
      brainExchangeMgPerH -
      renalClearanceMgPerH;
    const dLiver = liverExchangeMgPerH - hepaticClearanceMgPerH;
    const dKidney = kidneyExchangeMgPerH;
    const dBrain = brainExchangeMgPerH;

    return [
      dGut,
      dPlasma,
      dLiver,
      dKidney,
      dBrain,
      hepaticClearanceMgPerH,
      renalClearanceMgPerH,
      presystemicLossMgPerH,
    ];
  };
}

export function simulatePBPK(
  compound: CompoundDefinition,
  settings: SimulationSettings,
  physiology: PhysiologyDefinition = adult70KgEducationalPhysiology,
): ConcentrationTimeCurve {
  if (settings.doseMg < 0) {
    throw new Error("Dose must be non-negative.");
  }
  if (settings.durationH < 0) {
    throw new Error("Simulation duration must be non-negative.");
  }
  if (settings.timeStepH <= 0 || settings.outputIntervalH <= 0) {
    throw new Error("Simulation time step and output interval must be greater than zero.");
  }

  const derivative = createDerivative(compound, physiology);
  const points: SimulationPoint[] = [];
  const outputEverySteps = Math.max(
    1,
    Math.round(settings.outputIntervalH / settings.timeStepH),
  );
  const totalSteps = Math.ceil(settings.durationH / settings.timeStepH);
  let timeH = 0;
  let state = initialState(settings);

  points.push(toSimulationPoint(toPBPKState(timeH, state), physiology));

  for (let step = 1; step <= totalSteps; step += 1) {
    const remainingH = settings.durationH - timeH;
    const dt = Math.min(settings.timeStepH, remainingH);

    if (dt <= 0) {
      break;
    }

    const next = rk4Step(derivative, timeH, state, dt);
    timeH = next.timeH;
    state = next.state.map(nonNegative);

    const shouldRecord =
      step % outputEverySteps === 0 || Math.abs(settings.durationH - timeH) < 1e-9;

    if (shouldRecord) {
      points.push(toSimulationPoint(toPBPKState(timeH, state), physiology));
    }
  }

  return {
    compoundId: compound.id,
    compoundName: compound.name,
    route: settings.route,
    doseMg: settings.doseMg,
    points,
  };
}
