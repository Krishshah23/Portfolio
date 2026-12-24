import { dishUrls } from "@/data/kitchen";

// Only the portfolio's own projects can be checked, so this can't be used to fetch other addresses.
const allowed = new Set(dishUrls);

// The visitor's ping has already woken the host, so a healthy app answers well inside this.
const TIMEOUT_MS = 8000;

// The app is there but won't let this server in (a login, a bot check, a rate limit).
const TURNED_AWAY = new Set([401, 403, 429]);

const reply = (serving: boolean | null, seconds: number) =>
  Response.json({ serving }, { headers: { "Cache-Control": `public, max-age=0, s-maxage=${seconds}` } });

/**
 * Says whether a project's page really loads. A browser can't read another site's
 * status code, so its ping counts an error page (a 502, say) as an answer.
 * `serving` is null when we couldn't tell.
 */
export async function GET(request: Request) {
  const url = new URL(request.url).searchParams.get("url");
  if (!url || !allowed.has(url)) return Response.json({ error: "Unknown project" }, { status: 400 });

  try {
    const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(TIMEOUT_MS) });
    void res.body?.cancel().catch(() => {});
    const serving = res.ok || TURNED_AWAY.has(res.status);
    return reply(serving, serving ? 30 : 10);
  } catch {
    return reply(null, 5);
  }
}
