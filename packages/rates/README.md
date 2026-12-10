# @eolent/rates

The screens of the Rates module of [Eolent](https://github.com/eolent/eolent): published exchange rates of the Czech National Bank and the European Central Bank. An add-on module (hub ADR 0013), released together with [eolent-rates-dotnet](https://github.com/eolent/eolent-rates-dotnet), with the same version. Nothing is published yet.

## API

### `@eolent/rates`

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
