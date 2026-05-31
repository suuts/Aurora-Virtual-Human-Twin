import type { CompartmentPhysiology, PhysiologyDefinition } from "./pbpkTypes";

function educationalCompartment(
  name: string,
  volumeL: number,
  bloodFlowLPerH: number,
  note: string,
): CompartmentPhysiology {
  return {
    name,
    volumeL,
    bloodFlowLPerH,
    educationalDefault: true,
    note,
  };
}

export const adult70KgEducationalPhysiology: PhysiologyDefinition = {
  id: "adult-70kg-educational-reference",
  name: "70 kg adult educational reference physiology",
  bodyWeightKg: 70,
  context:
    "Educational default physiology for deterministic PBPK teaching examples; not validated for clinical, dosing, or regulatory use.",
  plasma: educationalCompartment(
    "Plasma",
    3,
    0,
    "Approximate plasma volume used as the central concentration compartment.",
  ),
  gut: educationalCompartment(
    "Gut absorption depot",
    1,
    60,
    "Simplified oral absorption depot; not a detailed intestinal transit model.",
  ),
  liver: educationalCompartment(
    "Liver",
    1.8,
    90,
    "Approximate liver tissue volume and hepatic blood flow for educational exchange calculations.",
  ),
  kidney: educationalCompartment(
    "Kidney",
    0.3,
    66,
    "Approximate kidney tissue volume and renal blood flow for educational exchange calculations.",
  ),
  brain: educationalCompartment(
    "Brain",
    1.4,
    45,
    "Approximate brain tissue volume and blood flow for a simple distribution example.",
  ),
  warnings: [
    "Educational defaults only.",
    "Not medical advice.",
    "Not dosing guidance.",
    "Not a clinical or regulatory decision tool.",
  ],
};
