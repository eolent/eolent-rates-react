import { useState } from "react";
import type { ReactNode } from "react";
import { ApiError } from "@eolent/api-client";
import { ProblemAlert, useDate, useT } from "@eolent/shell";
import { useResource } from "@eolent/shell/data";
import { Button, FormField, Input, Section, Select, Spinner, Stack, Text } from "@eolent/ui";
import { useClient } from "./client.tsx";
import { Attribution, sources, useNumber, useSourceName } from "./sources.tsx";
import type { ExchangeRateResponse } from "./types.ts";

interface Question {
  readonly date: string;
  readonly currency: string;
  readonly source: string;
  /** Counts the submits, so that asking the same again asks the backend again. */
  readonly asked: number;
}

/** The "rate on a date" box: the last rate published on or before a date (PRD Q2, U1). */
export function RateOnDate(): ReactNode {
  const t = useT();
  const name = useSourceName();
  const [date, setDate] = useState(() => new Date().toLocaleDateString("en-CA"));
  const [currency, setCurrency] = useState("");
  const [source, setSource] = useState("");
  const [question, setQuestion] = useState<Question>();
  const code = currency.trim().toUpperCase();
  const ready = date !== "" && /^[A-Z]{3}$/.test(code);

  return (
    <Section title={t("rates.on.title")} level={2}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (ready) {
            setQuestion({ date, currency: code, source, asked: (question?.asked ?? 0) + 1 });
          }
        }}
      >
        <Stack direction="horizontal" gap="sm" align="end" wrap>
          <FormField htmlFor="rates-on-date" label={t("rates.on.date")}>
            <Input
              id="rates-on-date"
              type="date"
              value={date}
              maxWidth="sm"
              onChange={(event) => {
                setDate(event.target.value);
              }}
            />
          </FormField>
          <FormField
            htmlFor="rates-on-currency"
            label={t("rates.field.currency")}
            help={t("rates.help.currency")}
          >
            <Input
              id="rates-on-currency"
              value={currency}
              maxLength={3}
              maxWidth="xs"
              onChange={(event) => {
                setCurrency(event.target.value);
              }}
            />
          </FormField>
          <FormField htmlFor="rates-on-source" label={t("rates.field.source")}>
            <Select
              id="rates-on-source"
              value={source}
              maxWidth="sm"
              onChange={(event) => {
                setSource(event.target.value);
              }}
            >
              <option value="">{t("rates.source.default")}</option>
              {sources.map((id) => (
                <option key={id} value={id}>
                  {name(id)}
                </option>
              ))}
            </Select>
          </FormField>
          <Button type="submit" disabled={!ready}>
            {t("rates.on.find")}
          </Button>
        </Stack>
      </form>
      {question === undefined ? null : <Answer key={question.asked} question={question} />}
    </Section>
  );
}

function Answer(props: { readonly question: Question }): ReactNode {
  const t = useT();
  const client = useClient();
  const day = useDate();
  const number = useNumber();
  const name = useSourceName();
  const { date, currency, source } = props.question;
  const { result } = useResource(
    async (signal): Promise<ExchangeRateResponse | null> => {
      try {
        return await client.get("/api/v1/exchange-rates/on/{date}", {
          path: { date },
          query: { currency, ...(source === "" ? {} : { source }) },
          signal,
        });
      } catch (error) {
        // "There is none" is an answer of the question, not a failure (PRD Q2).
        if (error instanceof ApiError && error.status === 404) {
          return null;
        }
        throw error;
      }
    },
    [client, date, currency, source],
  );

  if (result.state === "loading") {
    return <Spinner label={t("shell.loading")} />;
  }
  if (result.state === "failed") {
    return <ProblemAlert problem={result.problem} />;
  }
  const rate = result.value;
  if (rate === null) {
    return <Text role="status">{t("rates.on.notFound", { currency, date: day(date) })}</Text>;
  }
  return (
    <Stack gap="xs" role="status">
      <Text size="lg" weight="semibold">
        {t(rate.source === "ecb" ? "rates.on.ecb" : "rates.on.cnb", {
          amount: number(rate.amount),
          currency: rate.currency,
          rate: number(rate.rate),
        })}
      </Text>
      <Text>
        {name(rate.source)}. {t("rates.on.published", { date: day(rate.date) })}
      </Text>
      <Attribution shown={[rate.source]} />
    </Stack>
  );
}
