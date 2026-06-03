# Contribution Roadmap

Aurora Virtual Human Twin is in a private-collaborator prototype phase. The repository should be treated as educational, non-clinical, non-regulatory, and validation-planning only.

## Private Collaborator Phase

Near-term collaboration should happen privately with trusted contributors who understand the scientific boundaries:

- no medical advice
- no dosing guidance
- no clinical decision support
- no regulatory qualification
- no product or therapy claims
- no fake evidence, references, citations, assay results, or datasets

Private collaborators should read:

- `README.md`
- `DISCLAIMER.md`
- `CONTRIBUTING.md`
- `AGENTS.md`
- `docs/CONTRIBUTOR_QUICKSTART.md`
- `docs/SCIENTIFIC_BOUNDARIES.md`

## Public Preview Requirements

Before public preview, the project should have:

- `AGENTS.md`
- `docs/CONTRIBUTOR_QUICKSTART.md`
- visible educational-only disclaimers
- `DISCLAIMER.md`
- `CONTRIBUTING.md`
- `CODE_OF_CONDUCT.md`
- `SECURITY.md`
- issue templates
- pull request template
- a license decision
- tests and build passing
- `src/core` free of UI and browser-only imports
- evidence and references labelled user-supplied / unverified unless reviewed
- release-readiness and safety language reviewed by humans
- generated files removed from Git tracking if needed
- no secrets, private data, fake evidence, fake references, or unsupported claims

## License Decision Required

The project currently uses `LICENSE_OPTIONS.md` rather than a final license. A license must be selected before public release.

## Issue Templates

Issue templates support:

- software bug reports
- scientific-boundary concerns
- evidence-schema requests

Scientific-boundary issues should be prioritized when wording may imply validation, clinical use, dosing guidance, regulatory qualification, product claims, or therapy claims.

## Safety Review Before Public Release

Public release should wait until release blockers are resolved and a human safety review confirms that prototype outputs are not presented as validated science.
