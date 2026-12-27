# Releasing

`@eolent/rates` is released from this repository, together with the .NET module (eolent-rates-dotnet) and with the same version (hub ADR 0013; one version for all of Eolent, hub ADR 0024). The release workflow (`.github/workflows/release.yml`) is the kit's ([eolent-react `docs/releasing.md`](https://github.com/eolent/eolent-react/blob/main/docs/releasing.md)) for one package: on a `v*` tag it checks the version against the tag and the trademark gate (only `X.Y.Z-alpha.N` or `X.Y.Z-alpha.N.M` until `TRADEMARK_CLEARED` is set), builds, tests, packs and checks the tarball, installs it with the kit from npm, writes the SBOM and attests the tarball; it publishes only when `PUBLISH_ENABLED` is `true` and the maintainer approves the `release` environment. A prerelease goes to the dist-tag `latest` while the package has no stable version on npm (an alpha is what a person who installs the package without a version should get), and to `next` once it has one, so `latest` never leaves a stable version for an alpha (the rule of eolent-react's release workflow).

## One-time setup (the maintainer, on the websites)

1. npmjs.com: the package `@eolent/rates` is new, so publish its first version by hand, then add the Trusted Publisher: GitHub Actions, organisation `eolent`, repository `eolent-rates-react`, workflow `release.yml`, environment `release`.
2. GitHub, repository settings: create the environment `release` with the maintainer as required reviewer; add the repository variable `PUBLISH_ENABLED` (`true`).

## To release

1. Release the .NET module of the same version first, so the golden description is final.
2. In a pull request: the `version` in `packages/rates/package.json`, the `Unreleased` entries of `packages/rates/CHANGELOG.md` moved into a section of the version, the copy of the description (`pnpm api:refresh` from the .NET release, `pnpm api:generate`), the kit's devDependencies and peer range if the kit moved. All checks green.
3. Tag the merge commit `v` and the version, push the tag, and approve the `release` environment.
4. Add or update the module's entry in the hub's `modules/catalog.json`.
