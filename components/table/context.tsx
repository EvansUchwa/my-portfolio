"use client";

import { createContext, useContext } from "react";
import type { StationId } from "./data";

export type TableCtx = {
  mode: "desk" | "stack";
  done: Set<StationId>;
  mark: (id: StationId) => void;
  goTo: (id: StationId) => void;
  screen: string | null;
  showProject: (name: string | null, travel?: boolean) => void;
  startTour: () => void;
};

export const TableContext = createContext<TableCtx | null>(null);

export function useTable() {
  const c = useContext(TableContext);
  if (!c) throw new Error("useTable outside <GameTable>");
  return c;
}
