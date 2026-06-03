# Contributing

Aurora Virtual Human Twin is an educational prototype for transparent PBPK-style simulation, materials-atlas reasoning, and validation-planning workflows.

Contributions are welcome when they keep the project cautious, testable, and clearly separated from medical, dosing, clinical, regulatory, treatment, product, or therapy claims.

## Wanted Contributions

- TypeScript / React implementation
- PBPK / pharmacometrics review
- Nanomedicine materials science review
- Toxicology review
- Organ-on-chip / NAMs framing
- Evidence schema design
- Documentation
- Accessibility and UI improvements

## Safe Contribution Practices

- Keep `src/core` separate from React, Three.js, DOM APIs, CSS, and browser-only code.
- Add or update tests for model, validation, schema, or UI-support logic changes.
- Keep educational-only and planning-only disclaimers visible.
- Label imported evidence and references as user-supplied / unverified unless a later human-review workflow says otherwise.
- Avoid unsupported claims. If a statement needs evidence, mark it as conceptual, unsupported, or requiring review.

## Not Acceptable

- Dosing guidance
- Treatment recommendations
- Fake evidence
- Fake references
- Fake DOIs or citations
- Unsupported clinical claims
- Regulatory or product claims
- Proprietary or confidential human, patient, or volunteer data
- Identifiable human-derived data

## Pull Request Expectations

Before opening a pull request:

- Run `npm.cmd test`.
- Run `npm.cmd run build`.
- Confirm `src/core` remains free of React, Three.js, DOM, CSS, and browser-only imports.
- Confirm disclaimers remain visible.
- Confirm no fake evidence, references, datasets, assay results, or quantitative values were added.
- Update documentation if behavior, terminology, or safety framing changed.

Pull requests that blur prototype planning with validated science should be revised before review.
