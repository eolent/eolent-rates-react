import type { ComponentType } from "react";
import type { ModuleRegistration } from "@eolent/core";
import { RatesPage } from "./rates.tsx";

/**
 * The frontend module of Rates: one route (`/exchange-rates`) and its menu entry, with the permission of the backend manifest (`Rates.Rates.Read`). Register it with `registry.register(ratesModule())`, give
 * the shell a `RatesClientProvider`, and register `ratesMessages` in the message catalog.
 */
export function ratesModule(): ModuleRegistration<ComponentType> {
  return {
    name: "Rates",
    routes: [
      { id: "rates.list", path: "/exchange-rates", component: RatesPage, permission: "Rates.Rates.Read" },
    ],
    menu: [
      {
        id: "rates.menu.rates",
        label: "rates.menu",
        route: "rates.list",
        order: 40,
        group: "directory",
        permission: "Rates.Rates.Read",
      },
    ],
  };
}
