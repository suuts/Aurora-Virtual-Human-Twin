# Aurora Virtual Human Twin

Educational browser-based PBPK and nanocarrier materials-atlas prototype.

Aurora is an early research and teaching tool for exploring:

- small-molecule PBPK-style simulation
- concentration-time curves
- simplified body-compartment exposure
- material-fate reasoning for nanocarriers
- BPMO-PEtG-ELH / Vimana-style validation planning
- Clarus / Limen / Fluxus clearance-explicit decision logic
- evidence import/export schemas for future assay or literature data
- human-review planning workflows for claims, evidence quality, references, and release readiness

## Current Status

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
- BPMO-PEtG-ELH candidate test harness
- Gen 7 validation ladder
- Vimana scenario builder
- comparator control matrix
- evidence input schema
- evidence JSON import/export
- reference registry / provenance
- claims ledger / unsupported-claim audit
- evidence quality rubric
- public release readiness / safety audit

## Scientific and Safety Boundaries

This project is not medical software.

It is not:

- medical advice
- dosing guidance
- clinical decision support
- regulatory qualification
- validated PBPK software
- validated nanomedicine software
- evidence that any material, product, treatment, or therapy works

All outputs are educational, theoretical, and hypothesis-generating only.

Read the full [Disclaimer](./DISCLAIMER.md) and [Scientific Boundaries](./docs/SCIENTIFIC_BOUNDARIES.md) before using or contributing.

## Vimana / BPMO-PEtG-ELH Framing

The BPMO-PEtG-ELH architecture is treated as a theoretical validation-planning candidate only.

It is not synthesized, not characterized, not experimentally validated, and not clinical.

The simulator is intended to help structure questions such as:

- What is the payload fate?
- What is the carrier fate?
- What material residues remain?
- What evidence would be required?
- Which controls are needed?
- Does the candidate advance, redesign, defer, or return to the atlas?

## Repository Governance

- [AI coding agent instructions](./AGENTS.md)
- [Disclaimer](./DISCLAIMER.md)
- [Contributing](./CONTRIBUTING.md)
- [Code of Conduct](./CODE_OF_CONDUCT.md)
- [Security and sensitive data policy](./SECURITY.md)
- [License options](./LICENSE_OPTIONS.md)
- [Documentation folder](./docs)
- [Contributor quickstart](./docs/CONTRIBUTOR_QUICKSTART.md)
- [Contribution roadmap](./docs/CONTRIBUTION_ROADMAP.md)

License selection is pending and should be reviewed before public release.

## Documentation

- [Project dossier](./docs/PROJECT_DOSSIER.md)
- [Scientific boundaries](./docs/SCIENTIFIC_BOUNDARIES.md)
- [PBPK model notes](./docs/PBPK_MODEL_NOTES.md)
- [Materials Atlas framework](./docs/MATERIALS_ATLAS_FRAMEWORK.md)
- [Vimana validation framework](./docs/VIMANA_VALIDATION_FRAMEWORK.md)
- [Evidence schema](./docs/EVIDENCE_SCHEMA.md)
- [Contributor quickstart](./docs/CONTRIBUTOR_QUICKSTART.md)
- [Contribution roadmap](./docs/CONTRIBUTION_ROADMAP.md)

## Local Development

Install dependencies:

```bash
npm.cmd install
```

Run tests:

```bash
npm.cmd test
```

Run a production build:

```bash
npm.cmd run build
```

Run the local Vite app:

```bash
npm.cmd run dev
```

On Windows PowerShell, use `npm.cmd` if `npm.ps1` is blocked by execution policy.

## Core Architecture Boundary

The scientific core in `src/core` should remain headless and deterministic. It must not import React, Three.js, DOM APIs, CSS, or browser-only UI code.

UI, visualization, evidence review, claims audit, release readiness, and documentation workflows belong outside `src/core`.
