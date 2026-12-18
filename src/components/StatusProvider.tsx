"use client";

import { createContext, useContext, type ReactNode } from "react";
import { liveSystems } from "@/data/projects";
import { useSystemStatus, type SystemStatus } from "@/hooks/useSystemStatus";

const URLS = liveSystems.map((s) => s.href);
const StatusCtx = createContext<Record<string, SystemStatus>>({});

/** Pings every live project once per page view and shares the result. */
export function StatusProvider({ children }: { children: ReactNode }) {
  const status = useSystemStatus(URLS);
  return <StatusCtx.Provider value={status}>{children}</StatusCtx.Provider>;
}

export function useStatus(url: string): SystemStatus {
  return useContext(StatusCtx)[url] ?? "checking";
}

export function useAllStatus() {
  return useContext(StatusCtx);
}
