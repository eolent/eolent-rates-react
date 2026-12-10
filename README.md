# eolent-rates-react

The React implementation of the **Rates** add-on module of [Eolent](https://github.com/eolent/eolent): the npm package [`@eolent/rates`](packages/rates/README.md), the screen of the published exchange rates as a frontend module for the Eolent shell.

It is an add-on, not part of the kit (hub ADR 0013): it is built on the kit's published packages (`@eolent/api-client`, `@eolent/core`, `@eolent/shell`, `@eolent/ui` from [eolent-react](https://github.com/eolent/eolent-react)), which it takes as peer dependencies, and it is released together with the .NET module, [eolent-rates-dotnet](https://github.com/eolent/eolent-rates-dotnet), with the same version. Its API types are generated from that repository's golden OpenAPI description of the module. Nothing is published yet.

How to work on it is in [`AGENTS.md`](AGENTS.md). Licence: Apache-2.0.
