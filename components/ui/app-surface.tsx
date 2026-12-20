"use client";

import { createContext, useContext, type ReactNode } from "react";
import { MARKETING_ORIGIN, type Surface } from "@/lib/routing";

interface SurfaceContextValue {
  surface: Surface;
  appBase: string;
}

const SurfaceContext = createContext<SurfaceContextValue>({ surface: "path", appBase: "/app" });

/** Provides the request surface (resolved on the server) to wallet/auth client components. */
export function AppSurfaceProvider({ surface, children }: { surface: Surface; children: ReactNode }) {
  const appBase = surface === "app" ? "" : "/app";
  return <SurfaceContext.Provider value={{ surface, appBase }}>{children}</SurfaceContext.Provider>;
}

export function useSurface() {
  return useContext(SurfaceContext).surface;
}

/** Build a link to a wallet route: clean on app.spnodex.xyz, /app-prefixed in path mode. */
export function useAppHref() {
  const { appBase } = useContext(SurfaceContext);
  return (path: string) => {
    const normalized = path.startsWith("/") ? path : `/${path}`;
    if (normalized === "/") return appBase || "/";
    return `${appBase}${normalized}`;
  };
}

/** Build a link to a marketing page, staying on the marketing host from the app host. */
export function useMarketingHref() {
  const surface = useContext(SurfaceContext).surface;
  return (path: string) => {
    const normalized = path.startsWith("/") ? path : `/${path}`;
    return surface === "app" ? `${MARKETING_ORIGIN}${normalized}` : normalized;
  };
}
