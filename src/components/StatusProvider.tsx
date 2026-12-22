"use client";

import { createContext, useContext, type ReactNode } from "react";
import { liveSystems } from "@/data/projects";
import { useSystemStatus, type SystemStatus } from "@/hooks/useSystemStatus";

const URLS = liveSystems.map((s) => s.href);
const StatusCtx = createContext<{ status: Record<string, SystemStatus>; latency: Record<string, number> }>({
  status: {},
  latency: {},
});

/** Pings every live project (or the given URLs) once per page view and shares the result. */
export function StatusProvider({ children, urls = URLS }: { children: ReactNode; urls?: string[] }) {
  const value = useSystemStatus(urls);
  return <StatusCtx.Provider value={value}>{children}</StatusCtx.Provider>;
}

export function useStatus(url: string): SystemStatus {
  return useContext(StatusCtx).status[url] ?? "checking";
}

export function useAllStatus() {
  return useContext(StatusCtx).status;
}

/** Response time in ms per URL, for hosts that have answered. */
export function useAllLatency() {
  return useContext(StatusCtx).latency;
}
