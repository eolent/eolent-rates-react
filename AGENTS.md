# AGENTS.md

Guidance for AI coding agents (and humans) working in this repository.

## What this repository is

The React implementation of the **Rates** add-on module of Eolent (hub [ADR 0013](https://github.com/eolent/eolent/blob/main/docs/adr/0013-add-on-modules.md)): one pnpm package, `packages/rates` (`@eolent/rates`). The specification lives in the hub: the PRD `docs/prd/rates.md` and the ERD `docs/erd/rates.md`. The PRD comes first; the code follows it. The backend is [eolent-rates-dotnet](https://github.com/eolent/eolent-rates-dotnet); the kit is used as published packages.

- The API types are generated: `packages/rates/openapi/rates.v1.json` is a verbatim copy of `openapi/rates.v1.json` of eolent-rates-dotnet. Take a newer one with `pnpm api:refresh <path or URL>`, then `pnpm api:generate`, and commit both. `pnpm api:check` (in CI) fails when they differ.
- One version for all of Eolent (hub ADR 0024): the module is released with every kit release, with the kit's version.

## Checks before proposing a change

```bash
pnpm install
pnpm check            # typecheck, lint, format check, generated API types, tests
pnpm scan:licences    # runtime dependency licences
pnpm check:packages && pnpm check:consumer   # the package as it will be published, installed with the kit from npm
```

CI runs the same on every pull request, plus the hub's `requirements-check`. A test of a PRD requirement names it in its title.

## Rules

1. TypeScript strict. Do not weaken `tsconfig.base.json` or add `any`, `@ts-ignore` or eslint-disable comments to make a check pass.
2. Package versions are exact, and `pnpm-lock.yaml` is committed.
3. A new runtime dependency must be permissive (ADR 0005). Prefer what the kit already provides.
4. The README of the package is its API reference: every export has a bullet under its entry point's heading, and `tests/readme-coverage.test.ts` fails otherwise.
5. A change to the package has an entry under `Unreleased` in `packages/rates/CHANGELOG.md`.
6. Sign off every commit (`git commit -s`).
7. Never commit secrets or personal data. This repository is public: no customer, employer, internal project or private repository is named, and no path of a machine.
8. Before you build a new feature, check the hub's [list of planned commercial add-ons](https://github.com/eolent/eolent/blob/main/docs/free-and-commercial.md#planned-commercial-add-ons). A feature on it is not added to the open-source repositories; tell the person you work for instead (hub [ADR 0028](https://github.com/eolent/eolent/blob/main/docs/adr/0028-commercial-features-and-contributions.md)). If you cannot read the list, ask that person before you build the feature.
