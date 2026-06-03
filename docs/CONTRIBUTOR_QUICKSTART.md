# Contributor Quickstart

Aurora Virtual Human Twin is an educational prototype. It is not medical software, dosing guidance, clinical decision support, regulatory qualification, or proof that any material works.

## Run the App Locally

From the repository root on Windows:

```powershell
npm.cmd install
npm.cmd run dev
```

Run verification before opening a pull request:

```powershell
npm.cmd test
npm.cmd run build
```

If PowerShell blocks `npm.ps1`, use `npm.cmd`.

## App Modes

### Small Molecule PBPK

Educational PBPK-style mode using simplified benchmark panels, concentration-time curves, compartment visualization, and mass-balance summaries.

This mode is for teaching and software validation exercises only. It is not dosing guidance and is not a clinical tool.

### Materials Atlas / Nanocarrier Prototype

Planning mode for theoretical material families, Vimana BPMO-PEtG-ELH validation planning, evidence schemas, comparator controls, claims review, reference provenance, and public release readiness.

This mode is hypothesis-generating only. It does not prove a material, product, treatment, or therapy works.

## Safe First Contribution Ideas

- UI polish
- accessibility improvements
- documentation improvements
- evidence schema validation
- tests
- material-family notes labelled as `citation needed`
- wording improvements that strengthen scientific caution
- release-readiness and repository-hygiene checklist improvements

## Unsafe Contributions To Avoid

- dosing guidance
- clinical claims
- fake evidence
- fake references
- fake DOIs or citations
- fake assay results
- patient, volunteer, private, or confidential data
- unsupported nanomedicine claims
- product, treatment, therapy, or regulatory claims

## Reporting Issues

Use the GitHub issue templates:

- Bug report: software behavior, UI problems, or build/test failures
- Scientific boundary issue: language that may imply medical, dosing, clinical, regulatory, product, treatment, or therapy claims
- Evidence schema request: proposed fields, validation rules, or evidence-review workflow improvements

Scientific-boundary issues should be treated as high priority because the project must remain educational and non-clinical.
