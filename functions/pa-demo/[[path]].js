// Proxy /pa-demo and /pa-demo/* to the password-protected xhs-pa-demo Pages project.
// Auth (HTTP Basic, user "pa") is enforced by that project; nothing secret lives here.
const ORIGIN = "https://xhs-pa-demo-a9d.pages.dev";
const PREFIX = "/pa-demo";
const ROBOTS = "noindex, nofollow";

export async function onRequest(context) {
  const { request } = context;
  const url = new URL(request.url);

  // Safety net: only handle /pa-demo and /pa-demo/*.
  if (url.pathname !== PREFIX && !url.pathname.startsWith(`${PREFIX}/`)) {
    return new Response("Not found", { status: 404, headers: { "X-Robots-Tag": ROBOTS } });
  }

  // /pa-demo -> /pa-demo/ so the demo's relative ./assets/... resolve under /pa-demo/.
  if (url.pathname === PREFIX) {
    return new Response(null, {
      status: 301,
      headers: {
        Location: `${PREFIX}/${url.search}`,
        "X-Robots-Tag": ROBOTS,
        "Cache-Control": "no-store",
      },
    });
  }

  const rest = url.pathname.slice(PREFIX.length); // keeps leading "/"
  const target = new URL(rest + url.search, ORIGIN);

  const headers = new Headers(request.headers);
  headers.delete("host");
  headers.delete("cookie"); // don't forward bryantchen.cc cookies to the demo project

  const init = { method: request.method, headers, redirect: "manual" };
  if (request.method !== "GET" && request.method !== "HEAD") init.body = request.body;

  const upstream = await fetch(target.toString(), init);
  const out = new Response(upstream.body, upstream);
  out.headers.set("X-Robots-Tag", ROBOTS);

  const loc = out.headers.get("Location");
  if (loc) {
    const l = new URL(loc, ORIGIN);
    if (l.origin === ORIGIN) out.headers.set("Location", `${PREFIX}${l.pathname}${l.search}`);
  }
  return out;
}
