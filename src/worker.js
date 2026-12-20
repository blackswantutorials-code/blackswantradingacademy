const ALLOWED_LANGUAGES = new Set(["en-IN", "hi-IN", "mr-IN"]);
const ALLOWED_EDITION = new Set(["IN:en", "IN:hi", "IN:mr"]);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/api/finance-news") {
      return env.ASSETS.fetch(request);
    }

    if (request.method !== "GET") {
      return new Response("Method not allowed", {
        status: 405,
        headers: { "Allow": "GET", "Cache-Control": "no-store" }
      });
    }

    const query = (url.searchParams.get("q") || "").trim();
    const hl = url.searchParams.get("hl") || "en-IN";
    const ceid = url.searchParams.get("ceid") || "IN:en";

    if (!query || query.length > 700 || !ALLOWED_LANGUAGES.has(hl) || !ALLOWED_EDITION.has(ceid)) {
      return Response.json({ error: "Invalid finance news query." }, {
        status: 400,
        headers: { "Cache-Control": "no-store" }
      });
    }

    const feedUrl = new URL("https://news.google.com/rss/search");
    feedUrl.search = new URLSearchParams({ q: query, hl, gl: "IN", ceid }).toString();

    try {
      const upstream = await fetch(feedUrl.toString(), {
        headers: {
          "Accept": "application/rss+xml, application/xml, text/xml",
          "User-Agent": "BLACKSWAN-Finance-News/1.0"
        },
        signal: AbortSignal.timeout(10000),
        cf: { cacheTtl: 180, cacheEverything: true }
      });

      if (!upstream.ok) {
        return Response.json({ error: "Upstream news feed unavailable." }, {
          status: 502,
          headers: { "Cache-Control": "no-store" }
        });
      }

      const body = await upstream.text();
      if (!body || body.length > 2_000_000 || !body.includes("<rss")) {
        return Response.json({ error: "Unexpected news feed response." }, {
          status: 502,
          headers: { "Cache-Control": "no-store" }
        });
      }

      return new Response(body, {
        headers: {
          "Content-Type": "application/rss+xml; charset=utf-8",
          "Cache-Control": "public, max-age=180, s-maxage=180",
          "X-Content-Type-Options": "nosniff"
        }
      });
    } catch {
      return Response.json({ error: "Could not retrieve finance headlines." }, {
        status: 502,
        headers: { "Cache-Control": "no-store" }
      });
    }
  }
};
