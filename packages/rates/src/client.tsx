import { createContext, use } from "react";
import type { ReactNode } from "react";
import type { RatesClient } from "./api.ts";

const ClientContext = createContext<RatesClient | undefined>(undefined);

/** Thrown when a screen of the module is used without its client: a wiring mistake, never "no data". */
export class MissingClientError extends Error {
  constructor() {
    super("The Rates screens need a RatesClientProvider above them.");
    this.name = "MissingClientError";
  }
}

/** Gives the screens of the module the client of the backend (`createRatesClient`). */
export function RatesClientProvider(props: {
  readonly client: RatesClient;
  readonly children?: ReactNode;
}): ReactNode {
  return <ClientContext value={props.client}>{props.children}</ClientContext>;
}

/** The client of the nearest provider. */
export function useClient(): RatesClient {
  const client = use(ClientContext);
  if (client === undefined) {
    throw new MissingClientError();
  }
  return client;
}
