import { useMemo } from "react";
import type { ReactNode } from "react";
import { Allowed } from "@eolent/core/react";
import { ProblemAlert, RecordLink, useDate, useGridQuery, useT } from "@eolent/shell";
import { useList } from "@eolent/shell/data";
import { Button, DataGrid, EmptyState, FormField, Input, LoadMore, Page, Select, Stack } from "@eolent/ui";
import type { DataGridLabels, GridColumn } from "@eolent/ui";
import type { RatesFilterableProperties, RatesSortableProperties } from "./api.ts";
import { useClient } from "./client.tsx";
import { RateOnDate } from "./on-date.tsx";
import { Attribution, sources, useNumber, useSourceName } from "./sources.tsx";
import type { ExchangeRateResponse } from "./types.ts";

type RatesPath = "/api/v1/exchange-rates";
const sortable: readonly RatesSortableProperties[RatesPath][] = ["date"];
const filterable: readonly RatesFilterableProperties[RatesPath][] = ["date", "source", "currency"];

/** The published exchange rates of the tenant with their filters, the "rate on a date" box and the links to the load jobs (PRD U1 to U3). */
export function RatesPage(): ReactNode {
  const t = useT();
  const client = useClient();
  const day = useDate();
  const number = useNumber();
  const name = useSourceName();
  // The sort and the filters are in the address (`?filter[source]=cnb`), so a filtered list can be linked and reloaded.
  const grid = useGridQuery<RatesSortableProperties[RatesPath], RatesFilterableProperties[RatesPath]>({
    sortable,
    filterable,
  });
  const date = grid.filters.date ?? "";
  const source = grid.filters.source ?? "";
  const currency = grid.filters.currency ?? "";
  // A code is asked for only when it is whole: the backend refuses a part of one.
  const code = /^[A-Za-z]{3}$/.test(currency) ? currency.toUpperCase() : "";
  const list = useList(
    (cursor, signal) =>
      client.get("/api/v1/exchange-rates", {
        query: { limit: 50, ...(cursor === undefined ? {} : { cursor }) },
        sort: grid.apiSort,
        filter: {
          ...(date === "" ? {} : { date }),
          ...(source === "" ? {} : { source }),
          ...(code === "" ? {} : { currency: code }),
        },
        signal,
      }),
    [client, date, source, code, grid.apiSort.join()],
  );
  const labels = useMemo<DataGridLabels>(
    () => ({
      filterBy: (header: string) => t("rates.grid.filterBy", { header }),
      from: (header: string) => t("rates.grid.from", { header }),
      to: (header: string) => t("rates.grid.to", { header }),
      any: t("rates.grid.any"),
      columns: t("rates.grid.columns"),
      loading: t("shell.loading"),
    }),
    [t],
  );
  const columns: readonly GridColumn<ExchangeRateResponse>[] = [
    { id: "date", header: t("rates.field.date"), sortable: true, hideable: false, cell: (r) => day(r.date) },
    { id: "source", header: t("rates.field.source"), hideable: false, cell: (r) => name(r.source) },
    { id: "currency", header: t("rates.field.currency"), hideable: false, cell: (r) => r.currency },
    { id: "amount", header: t("rates.field.amount"), cell: (r) => number(r.amount) },
    { id: "rate", header: t("rates.field.rate"), cell: (r) => number(r.rate) },
  ];
  // Every source that is on the screen is named; with nothing on it, the ones that could be.
  const loaded = [...new Set(list.items.map((r) => r.source))];
  const shown = loaded.length > 0 ? loaded : source === "" ? sources : [source];

  return (
    <Page
      title={t("rates.title")}
      actions={
        <Allowed permission="Rates.Jobs.Run">
          <Allowed permission="Jobs.Runs.Read">
            <RecordLink base="/jobs" id="Rates.Cnb.Load" variant="outline">
              {t("rates.jobs.cnb")}
            </RecordLink>
            <RecordLink base="/jobs" id="Rates.Ecb.Load" variant="outline">
              {t("rates.jobs.ecb")}
            </RecordLink>
          </Allowed>
        </Allowed>
      }
    >
      <RateOnDate />
      <Stack direction="horizontal" gap="sm" align="end" wrap>
        <FormField htmlFor="rates-filter-date" label={t("rates.field.date")}>
          <Input
            id="rates-filter-date"
            type="date"
            value={date}
            maxWidth="sm"
            onChange={(event) => {
              grid.onFiltersChange({ date: event.target.value });
            }}
          />
        </FormField>
        <FormField htmlFor="rates-filter-source" label={t("rates.field.source")}>
          <Select
            id="rates-filter-source"
            value={source}
            maxWidth="sm"
            onChange={(event) => {
              grid.onFiltersChange({ source: event.target.value });
            }}
          >
            <option value="">{t("rates.source.any")}</option>
            {sources.map((id) => (
              <option key={id} value={id}>
                {name(id)}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField htmlFor="rates-filter-currency" label={t("rates.field.currency")}>
          <Input
            id="rates-filter-currency"
            value={currency}
            maxLength={3}
            maxWidth="xs"
            onChange={(event) => {
              grid.onFiltersChange({ currency: event.target.value });
            }}
          />
        </FormField>
        {grid.filtered ? (
          <Button variant="ghost" onClick={grid.clear}>
            {t("rates.filter.clear")}
          </Button>
        ) : null}
      </Stack>
      {list.problem === undefined ? null : <ProblemAlert problem={list.problem} />}
      <Attribution shown={shown} />
      <DataGrid
        columns={columns}
        rows={list.items}
        getRowId={(r) => r.id}
        labels={labels}
        sort={grid.sort.length > 0 ? grid.sort : [{ id: "date", desc: true }]}
        onSortChange={grid.onSortChange}
        loading={list.loading}
        empty={
          list.problem === undefined ? (
            <EmptyState>{t(grid.filtered ? "rates.empty" : "rates.none")}</EmptyState>
          ) : undefined
        }
      />
      <LoadMore
        hasMore={list.hasMore}
        loading={list.loading}
        onMore={list.more}
        label={t("rates.more")}
        loadingLabel={t("shell.loading")}
      />
    </Page>
  );
}
