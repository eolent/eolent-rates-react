import { createClientFor } from "@eolent/api-client";
import type { ClientOf, ClientOptions } from "@eolent/api-client";
import type { FilterableProperties } from "./generated/filterable.ts";
import type { SortableProperties } from "./generated/sortable.ts";
import type { components, operations, paths } from "./generated/schema.ts";

/** The client of a backend with the Rates module: typed from `openapi/rates.v1.json`, the golden description of eolent-rates-dotnet at the same version. */
export type RatesClient = ClientOf<paths, FilterableProperties, SortableProperties>;

/** Creates the client of a backend with the Rates module; the options are those of `createClient` of `@eolent/api-client`. */
export function createRatesClient(options: ClientOptions): RatesClient {
  return createClientFor<paths, FilterableProperties, SortableProperties>(options);
}

export type {
  components as RatesComponents,
  FilterableProperties as RatesFilterableProperties,
  SortableProperties as RatesSortableProperties,
  operations as RatesOperations,
  paths as RatesPaths,
};
