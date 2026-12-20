import "server-only";
import { headers } from "next/headers";
import { parseSurface, type Surface } from "./index";

/** The request surface classified once by proxy.ts. */
export async function getSurface(): Promise<Surface> {
  return parseSurface((await headers()).get("x-spnodex-surface"));
}
