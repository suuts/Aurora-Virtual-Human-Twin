import type { SimulationPoint } from "../core/pbpkTypes";

export interface CompartmentExposure {
  amountMg: number | null;
  concentrationMgPerL?: number | null;
  intensity: number;
  name: "Gut" | "Plasma" | "Liver" | "Kidney" | "Brain";
}

function safeAmount(value: number | null | undefined): number | null {
  return typeof value === "number" && Number.isFinite(value) ? Math.max(0, value) : null;
}

function safeIntensity(amount: number | null, maxAmount: number): number {
  if (amount === null || maxAmount <= 0) {
    return 0;
  }

  return Math.min(1, amount / maxAmount);
}

export function getCompartmentExposures(
  point: Partial<SimulationPoint> | null,
): CompartmentExposure[] {
  const compartments: Array<Omit<CompartmentExposure, "intensity">> = [
    {
      amountMg: safeAmount(point?.gutAmountMg),
      name: "Gut",
    },
    {
      amountMg: safeAmount(point?.plasmaAmountMg),
      concentrationMgPerL: safeAmount(point?.plasmaConcentrationMgPerL),
      name: "Plasma",
    },
    {
      amountMg: safeAmount(point?.liverAmountMg),
      name: "Liver",
    },
    {
      amountMg: safeAmount(point?.kidneyAmountMg),
      name: "Kidney",
    },
    {
      amountMg: safeAmount(point?.brainAmountMg),
      name: "Brain",
    },
  ];
  const maxAmount = Math.max(
    0,
    ...compartments.map((compartment) => compartment.amountMg ?? 0),
  );

  return compartments.map((compartment) => ({
    ...compartment,
    intensity: safeIntensity(compartment.amountMg, maxAmount),
  }));
}
