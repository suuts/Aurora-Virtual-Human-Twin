# Aurora Virtual Human Twin Project Dossier

## Overall Project Goal

Aurora Virtual Human Twin is a browser-based educational simulator for exploring transparent pharmacokinetic and material-fate modeling ideas. The project has two current teaching tracks:

- Small molecule PBPK mode for simplified concentration-time and compartment behavior.
- Materials Atlas / Nanocarrier Prototype mode for qualitative validation planning around theoretical material architectures.

The long-term direction is to keep scientific logic explicit, deterministic, testable, and separated from the visual interface. Visual layers can help explain model state, but they must not become scientific authority.

## Educational / Non-Clinical Scope

Aurora is educational and hypothesis-generating only. It is not medical software, not dosing guidance, not a clinical decision tool, and not a regulatory-qualified model.

The app is intended to support public education, software validation planning, and structured thinking about evidence requirements. It does not make patient-specific predictions, treatment recommendations, product claims, or regulatory claims.

## Small Molecule PBPK Mode

The small molecule mode uses a simplified PBPK-style model with real units:

- Amount: mg
- Volume: L
- Concentration: mg/L
- Time: h
- Clearance: L/h
- Blood flow: L/h

It includes educational benchmark panels, simulated plasma concentration-time curves, a compartment map, a 2D atlas, and a simple 3D schematic prototype. These outputs are model demonstrations only and are not clinically validated.

## Materials Atlas / Nanocarrier Mode

The Materials Atlas mode is a qualitative planning interface for comparing theoretical material families, evidence needs, comparator controls, failure pathways, and material-ledger questions.

It currently includes:

- Clarus / Limen / Fluxus filter logic.
- Materials family cards.
- Vimana candidate validation-planning panels.
- Gen 7 validation ladder.
- Scenario builder.
- Comparator Control Matrix.
- Evidence input schema and JSON import/export.
- Evidence-to-Gate review workflow.
- Local session save/load and review bundle export.
- Human-readable Markdown review report export.

This mode does not contain experimental evidence and does not imply material success.

## Vimana BPMO-PEtG-ELH Long-Term Target

The BPMO-PEtG-ELH Vimana candidate is a theoretical long-term architecture target used to organize validation-planning questions.

It is framed as:

- BPMO core: theoretical degradable ordered porous core.
- PEtG / self-immolative lysis gate: theoretical trigger-responsive gate layer.
- ELH biomimetic hull: theoretical interface layer.

The candidate is not synthesized, not characterized, not experimentally validated, not clinical, and not product-ready. Its purpose in Aurora is to make evidence requirements, failure modes, controls, and material-fate accounting visible before any future handoff could be considered.
