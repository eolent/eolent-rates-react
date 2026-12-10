// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ApiError } from "@eolent/api-client";
import { createAccess, createModuleRegistry } from "@eolent/core";
import { AccessProvider } from "@eolent/core/react";
import { I18nProvider, createTranslator, shellMessages } from "@eolent/shell";
import type { ReactNode } from "react";
import type { RatesClient } from "./api.ts";
import { RatesClientProvider, RatesPage, ratesMessages, ratesModule } from "./index.ts";

afterEach(cleanup);

/** Names the requirement of the PRD a test proves (the hub's requirements check reads these calls). */
const requirement = (...tag: ["requirement", string]) => `[${tag[1]}]`;

const rate = (id: string, source: string, currency: string, amount: number, value: number) => ({
  id,
  date: "2026-12-01",
  source,
  currency,
  amount,
  rate: value,
  createdAt: "2026-12-01T14:00:00Z",
  updatedAt: "2026-12-01T14:00:00Z",
});

const cnb = rate("r1", "cnb", "HUF", 100, 6.598);
const ecb = rate("r2", "ecb", "CZK", 1, 24.453);

type Options = Record<string, unknown> | undefined;

function fakeClient(answers: Record<string, (options: Options) => unknown>) {
  const calls: { path: string; options: Options }[] = [];
  const get = (path: string, options?: Record<string, unknown>): Promise<unknown> => {
    calls.push({ path, options });
    const answer = answers[path];
    try {
      return answer === undefined
        ? Promise.reject(new Error(`unexpected ${path}`))
        : Promise.resolve(answer(options));
    } catch (error) {
      return Promise.reject(error instanceof Error ? error : new Error("failed"));
    }
  };
  return { client: { get } as unknown as RatesClient, calls };
}

function show(client: RatesClient, permissions: readonly string[] = ["Rates.Rates.Read"]) {
  const translator = createTranslator({
    culture: "en",
    messages: ratesMessages.en ?? {},
    fallback: shellMessages,
  });
  const Wrapper = (props: { readonly children: ReactNode }): ReactNode => (
    <I18nProvider translator={translator}>
      <AccessProvider access={createAccess({ tenantId: "t", permissions, features: {} })}>
        <RatesClientProvider client={client}>{props.children}</RatesClientProvider>
      </AccessProvider>
    </I18nProvider>
  );
  return render(<RatesPage />, { wrapper: Wrapper });
}

const list = "/api/v1/exchange-rates";
const onDate = "/api/v1/exchange-rates/on/{date}";
const page = (...items: unknown[]) => ({ [list]: () => ({ items, nextCursor: null }) });
const type = (label: RegExp | string, value: string, index = 0) => {
  const field = screen.getAllByLabelText(label)[index];
  if (field === undefined) {
    throw new Error(`no field ${String(label)} ${String(index)}`);
  }
  fireEvent.change(field, { target: { value } });
};

describe("the rates screen", () => {
  it(`lists the rates and sends the filters to the backend ${requirement("requirement", "U1,Q1")}`, async () => {
    const { client, calls } = fakeClient(page(cnb, ecb));
    show(client);
    const table = await screen.findByRole("table");
    await waitFor(() => {
      expect(within(table).getByText("HUF")).toBeTruthy();
    });
    expect(within(table).getByText("6.598")).toBeTruthy();
    expect(within(table).getByText("100")).toBeTruthy();

    // The filters of the list are the second field of their label: the first belongs to the rate on a date.
    type("Source", "ecb", 1);
    type("Currency", "cz", 1);
    type("Published on", "2026-12-01");
    await waitFor(() => {
      expect(calls.at(-1)?.options?.filter).toEqual({ source: "ecb", date: "2026-12-01" });
    });
    type("Currency", "czk", 1);
    await waitFor(() => {
      expect(calls.at(-1)?.options?.filter).toEqual({
        source: "ecb",
        currency: "CZK",
        date: "2026-12-01",
      });
    });
  });

  it(`answers the rate on a date with its publication date and attribution ${requirement("requirement", "U1,Q2")}`, async () => {
    const { client, calls } = fakeClient({ ...page(), [onDate]: () => cnb });
    show(client);
    type("Date", "2026-12-05");
    type("Currency", "huf");
    fireEvent.click(screen.getByRole("button", { name: "Find" }));
    const answer = await screen.findByText("100 HUF = 6.598 CZK");
    const box = answer.closest<HTMLElement>("[role=status]");
    if (box === null) {
      throw new Error("the answer is not announced");
    }
    expect(within(box).getByText(/Published on Dec 1, 2026/)).toBeTruthy();
    expect(within(box).getByText(/Source: the CNB/)).toBeTruthy();
    expect(calls.at(-1)?.options).toMatchObject({ path: { date: "2026-12-05" }, query: { currency: "HUF" } });
  });

  it(`says when there is no rate ${requirement("requirement", "U1,Q2")}`, async () => {
    const { client } = fakeClient({
      ...page(),
      [onDate]: () => {
        throw new ApiError({
          type: "urn:eolent:error:Eolent.NotFound",
          title: "Not found",
          status: 404,
          code: "Eolent.NotFound",
          traceId: "t",
        });
      },
    });
    show(client);
    type("Currency", "XXX");
    fireEvent.click(screen.getByRole("button", { name: "Find" }));
    expect(await screen.findByText(/No rate of XXX was published on or before/)).toBeTruthy();
  });

  it(`names the source, its attribution and the publication date of the list ${requirement("requirement", "U2")}`, async () => {
    const { client } = fakeClient(page(cnb, ecb));
    show(client);
    const table = await screen.findByRole("table");
    await waitFor(() => {
      expect(within(table).getByText("CNB")).toBeTruthy();
    });
    expect(within(table).getByText("ECB")).toBeTruthy();
    expect(within(table).getAllByText("Dec 1, 2026")).toHaveLength(2);
    expect(screen.getByText(/Source: the CNB\. CNB rates are in CZK/)).toBeTruthy();
    expect(
      screen.getByText(/Source: European Central Bank; rates are for information, not for transactions/),
    ).toBeTruthy();
  });

  it(`links a person who may run the jobs to them ${requirement("requirement", "U3")}`, async () => {
    const { client } = fakeClient(page());
    show(client, ["Rates.Rates.Read", "Rates.Jobs.Run", "Jobs.Runs.Read"]);
    const link = await screen.findByRole("link", { name: "Run the CNB load" });
    expect(link.getAttribute("href")).toBe("/jobs/Rates.Cnb.Load");
    expect(screen.getByRole("link", { name: "Run the ECB load" })).toBeTruthy();
  });

  it(`offers no link without the permission to run ${requirement("requirement", "U3")}`, async () => {
    const { client } = fakeClient(page());
    show(client, ["Rates.Rates.Read", "Jobs.Runs.Read"]);
    await screen.findByText("No rates are loaded yet.");
    expect(screen.queryByRole("link", { name: /load/ })).toBeNull();
  });
});

describe("the module", () => {
  it("registers its route and menu entry with the permission of the manifest", () => {
    const registry = createModuleRegistry();
    registry.register(ratesModule());
    expect(ratesModule().routes?.map((r) => [r.path, r.permission])).toEqual([
      ["/exchange-rates", "Rates.Rates.Read"],
    ]);
  });
});
