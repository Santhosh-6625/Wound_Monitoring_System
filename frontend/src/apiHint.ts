/** Shown when Vite proxy cannot reach FastAPI (nothing listening on :8000). */
export const BACKEND_NOT_RUNNING =
  "Cannot reach the API (port 8000). Open another terminal, run: cd backend then uvicorn app.main:app --reload --host 127.0.0.1 --port 8000";

export function responseLooksLikeProxyFailure(status: number): boolean {
  return status >= 500 && status <= 504;
}

/** Parse FastAPI { "detail": "..." } or validation array */
export function parseFastApiError(body: string): string {
  try {
    const j = JSON.parse(body) as { detail?: unknown };
    const d = j.detail;
    if (typeof d === "string") return d;
    if (Array.isArray(d)) {
      return d
        .map((x: { msg?: string }) => x.msg || JSON.stringify(x))
        .join(" ");
    }
  } catch {
    /* plain text */
  }
  return body.slice(0, 200) || "Request failed";
}

export function isNetworkishError(e: unknown): boolean {
  if (e instanceof TypeError) return true;
  if (e instanceof Error) {
    const m = e.message.toLowerCase();
    return (
      m.includes("failed to fetch") ||
      m.includes("network") ||
      m.includes("load failed") ||
      m.includes("fetch")
    );
  }
  return false;
}
