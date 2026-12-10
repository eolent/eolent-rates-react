import type { ReactNode } from "react";
import { useCulture, useT } from "@eolent/shell";
import { Stack, Text } from "@eolent/ui";

/** The sources of the backend. */
export const sources = ["cnb", "ecb"] as const;
export type Source = (typeof sources)[number];

const isSource = (value: string): value is Source => (sources as readonly string[]).includes(value);

/** The short name of a source; an id the screen does not know shows as itself. */
export function useSourceName(): (source: string) => string {
  const t = useT();
  return (source) => (isSource(source) ? t(`rates.source.${source}`) : source);
}

/** The attribution each shown source asks for, and what its rate means (PRD U2). */
export function Attribution(props: { readonly shown: readonly string[] }): ReactNode {
  const t = useT();
  return (
    <Stack gap="xs">
      {sources
        .filter((source) => props.shown.includes(source))
        .map((source) => (
          <Text key={source} size="sm" tone="muted">
            {t(`rates.attribution.${source}`)}. {t(`rates.meaning.${source}`)}
          </Text>
        ))}
    </Stack>
  );
}

/** A rate or an amount as the person's language writes it, with every digit it has (at most six decimals, as the backend keeps them). */
export function useNumber(): (value: number) => string {
  const culture = useCulture();
  return (value) => new Intl.NumberFormat(culture, { maximumFractionDigits: 6 }).format(value);
}
