# @eolent/rates

The screens of the Rates module of [Eolent](https://github.com/eolent/eolent): published exchange rates of the Czech National Bank and the European Central Bank. An add-on module (hub ADR 0013), released together with [eolent-rates-dotnet](https://github.com/eolent/eolent-rates-dotnet), with the same version. Nothing is published yet.

## How it appears in an application

The backend has the module (`Eolent.Rates`, with the jobs and settings modules). In the web project: `npm install @eolent/rates`, then `registry.register(ratesModule())` and `catalog.register("rates", ratesMessages)` in `src/modules/index.ts`, and wrap the `<Shell>` in `<RatesClientProvider client={createRatesClient(options)}>`.

The module adds the page `/exchange-rates` (permission `Rates.Rates.Read`): the rates with filters for date, source and currency, newest first, and the "rate on a date" box. Every list and answer names the source, its attribution and the publication date. A person who holds `Rates.Jobs.Run` and `Jobs.Runs.Read` also gets links to the two load jobs on the jobs screen of `@eolent/jobs`, where _Run now_ is; the application has to register that module for the links to open.

## API

### `@eolent/rates`

- `ratesModule` (function): the frontend module, its route and menu entry.
- `ratesMessages` (constant): the texts, English and Czech.
- `RatesPage` (component): the screen.
- `createRatesClient` (function): the typed client of a backend with the Rates module.
- `RatesClient` (type): that client.
- `RatesClientProvider` (component): gives the screens the client.
- `useClient` (hook): the client of the nearest provider.
- `MissingClientError` (class): a screen used without a provider.
- `ExchangeRateResponse` (type): a rate as the API shows it.
- `RatesPaths` (type): the generated paths.
- `RatesOperations` (type): the generated operations.
- `RatesComponents` (type): the generated schemas.
- `RatesFilterableProperties` (type): what the list filters by.
- `RatesSortableProperties` (type): what it sorts by.
