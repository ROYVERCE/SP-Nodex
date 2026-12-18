export type ApiErrorPayload = { error?: { code?: string; message?: string } };

export interface ApiResult<T = any> {
  ok: boolean;
  status: number;
  data: T;
}

export async function api<T = any>(
  path: string,
  options: { method?: string; body?: unknown; headers?: Record<string, string> } = {},
): Promise<ApiResult<T>> {
  const { method = "GET", body, headers } = options;
  try {
    const res = await fetch(path, {
      method,
      credentials: "same-origin",
      cache: "no-store",
      headers: { "Content-Type": "application/json", ...(headers ?? {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = (await res.json().catch(() => ({}))) as T;
    return { ok: res.ok, status: res.status, data };
  } catch {
    return {
      ok: false,
      status: 0,
      data: { error: { code: "network_error", message: "Network error. Check your connection." } } as T,
    };
  }
}

export function errorMessage(result: ApiResult<any>, fallback = "Something went wrong. Try again."): string {
  return result.data?.error?.message ?? fallback;
}
