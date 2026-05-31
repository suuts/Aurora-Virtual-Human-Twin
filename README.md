# Aurora Virtual Human Twin

Educational browser-based PBPK and nanocarrier materials-atlas prototype.

This project is an early open-source-style research tool for exploring:

- small-molecule PBPK-style simulation
- concentration-time curves
- simplified body-compartment exposure
- material-fate reasoning for nanocarriers
- BPMO–PEtG–ELH / Vimana-style validation planning
- Clarus / Limen / Fluxus clearance-explicit decision logic
- evidence import/export schemas for future assay or literature data

## Current status

Prototype only.

The app currently includes:

- Small Molecule PBPK mode
- MVP-3 and MVP-12 educational benchmark panels
- compound detail cards
- concentration-time curve visualization
- synchronized playback
- simplified compartment map
- 2D body atlas
- mass-balance / exposure summary
- Materials Atlas / Nanocarrier Prototype mode
- BPMO–PEtG–ELH candidate test harness
- Gen 7 validation ladder
- Vimana scenario builder
- comparator control matrix
- evidence input schema
- evidence JSON import/export

## Scientific and safety boundaries

This project is **not medical software**.

It is not:

- medical advice
- dosing guidance
- a clinical decision tool
- a regulatory decision tool
- a validated pharmacokinetic model
- a validated nanomedicine model
- evidence that any material or therapy works

All outputs are educational, theoretical, and hypothesis-generating only.

## Vimana / BPMO–PEtG–ELH framing

The BPMO–PEtG–ELH architecture is treated as a theoretical validation-planning candidate only.

It is not synthesized, not characterized, not experimentally validated, and not clinical.

The simulator is intended to help structure the questions:

- What is the payload fate?
- What is the carrier fate?
- What material residues remain?
- What evidence would be required?
- Which controls are needed?
- Does the candidate advance, redesign, defer, or return to the atlas?

## Local development

Install dependencies:

```bash
npm install
