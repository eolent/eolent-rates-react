import type { RatesPaths } from "./api.ts";

type JsonBody<Op> = Op extends { responses: { 200: { content: { "application/json": infer B } } } }
  ? B
  : never;

/** A rate as the API shows it (`GET /api/v1/exchange-rates/on/{date}` and the items of the list). */
export type ExchangeRateResponse = JsonBody<RatesPaths["/api/v1/exchange-rates/on/{date}"]["get"]>;
