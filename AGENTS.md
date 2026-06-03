# AGENTS.md

Instructions for Codex and other AI coding agents working on Aurora Virtual Human Twin.

## Project Purpose

Aurora Virtual Human Twin is a browser-based educational prototype for:

- small-molecule PBPK-style simulation
- deterministic concentration-time and compartment visualizations
- Materials Atlas / Nanocarrier Prototype planning
- BPMO-PEtG-ELH / Vimana validation-planning workflows
- evidence, claims, reference, and release-readiness review workflows

The project is a prototype for teaching, software validation planning, and scientific boundary review. It is not medical software and must not be presented as validated science.

## Repository Layout

- `src/core/`: headless PBPK/PBPD-style scientific core and numeric helpers
- `src/benchmarks/`: benchmark schema, datasets, tolerances, and validation runner
- `src/data/benchmarks/`: educational benchmark JSON files
- `src/ui/`: React UI, visualization, evidence, governance, and materials-atlas panels
- `docs/`: project, scientific-boundary, PBPK, Materials Atlas, Vimana, evidence, and contribution documentation
- `.github/`: issue and pull request templates
- root governance files: `DISCLAIMER.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, `LICENSE_OPTIONS.md`

## Commands

Use these commands from the repository root on Windows:

```powershell
npm.cmd install
npm.cmd run dev
npm.cmd test
npm.cmd run build
```

Windows PowerShell note: use `npm.cmd` if `npm.ps1` is blocked by execution policy.

## Core Architecture Rule

`src/core` must remain headless, deterministic, and UI-independent.

`src/core` must not import React, Three.js, DOM APIs, CSS, browser-only APIs, or UI components.

Do not import any of the following into `src/core`:

- React
- Three.js
- DOM APIs
- CSS
- browser-only APIs
- UI components

UI, visualization, evidence review, claims audit, release readiness, and documentation workflows belong outside `src/core`.

## Scientific Safety Rules

Keep all public-facing language cautious and educational:

- educational only
- not medical advice
- not dosing guidance
- not clinical decision support
- not regulatory qualification
- no fake evidence
- no fake references
- no fake DOI or citation
- imported evidence remains user-supplied / unverified
- evidence does not automatically validate gates
- claims do not equal validation

Do not add fake assay results, fake datasets, fake citations, fake DOIs, clinical claims, dosing guidance, regulatory claims, treatment recommendations, product claims, or therapy claims.

## Coding Expectations

- Preserve existing tests and add focused tests for behavior changes.
- Run `npm.cmd test` and `npm.cmd run build` before reporting completion.
- Keep safety warnings and disclaimers visible.
- Avoid large rewrites unless explicitly requested.
- Keep edits scoped to the current sprint.
- Report changed files, verification results, and limitations.
- Do not remove or overwrite user changes unless explicitly asked.
