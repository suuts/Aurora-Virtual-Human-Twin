# PBPK Model Notes

## Simplified Five-Compartment Model

Aurora's small molecule mode uses a simplified educational PBPK-style model with five compartments:

- Gut
- Plasma
- Liver
- Kidney
- Brain

The model is designed to teach transparent compartment dynamics, not to reproduce clinical pharmacokinetics.

## Compartments

### Gut

The gut compartment represents oral absorption input for educational simulations. It is simplified and does not model detailed gastrointestinal physiology.

### Plasma

The plasma compartment acts as the central circulating compartment. Plasma concentration-time curves are generated from simulated plasma amount and volume.

### Liver

The liver compartment supports simplified exchange with plasma and hepatic clearance. It does not represent detailed hepatic zonation, enzyme systems, transporter activity, or disease-state physiology.

### Kidney

The kidney compartment supports simplified exchange with plasma and renal clearance. It does not model nephron segments, protein binding, active secretion, or impaired renal function.

### Brain

The brain compartment uses a simplified distribution relationship. It does not represent blood-brain barrier biology, regional brain distribution, active transport, or neuropharmacology.

## RK4 Solver

The model uses a deterministic fixed-step RK4 solver. The solver is a pure numerical helper with no React, DOM, Three.js, CSS, or browser-only dependencies.

The fixed-step design supports repeatable educational demonstrations and testable outputs. It is not a guarantee of clinical fidelity.

## Current Limitations

Current limitations include:

- Simplified five-compartment structure.
- Educational 70 kg adult defaults.
- Broad benchmark ranges.
- Simplified absorption, clearance, and tissue distribution.
- No patient-specific physiology.
- No pediatric, pregnancy, disease-state, renal impairment, or hepatic impairment modeling.
- No validated drug interaction modeling.
- No clinical dosing or treatment guidance.

## Benchmark Panels

Benchmark panels are used for software validation and teaching. They provide broad educational target ranges for selected compounds, including starter MVP-3 and expanded MVP-12 panels.

Benchmark results are not clinical claims. A pass, warn, fail, or not-evaluated result is a software-facing teaching signal, not proof of medical validity.

## Visual Layer Boundary

The visual layer must not be treated as scientific authority. Charts, compartment maps, 2D atlases, and 3D schematic views are read-only educational renderings of existing model output.

Visual intensity, marker size, animations, and layout choices can help users understand simulated state, but they do not add scientific evidence or clinical validity.
