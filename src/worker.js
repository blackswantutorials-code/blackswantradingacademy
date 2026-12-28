const ALLOWED_LANGUAGES = new Set(["en-IN", "hi-IN", "mr-IN"]);
const ALLOWED_EDITION = new Set(["IN:en", "IN:hi", "IN:mr"]);

const OFFICIAL_FEEDS = [
  { name: "Reserve Bank of India", url: "https://www.rbi.org.in/pressreleases_rss.xml", hosts: ["rbi.org.in"] },
  { name: "SEBI", url: "https://www.sebi.gov.in/sebirss.xml", hosts: ["sebi.gov.in"] },
  { name: "NSE India", url: "https://nsearchives.nseindia.com/content/RSS/Online_announcements.xml", hosts: ["nseindia.com", "nsearchives.nseindia.com"] }
];

function decodeXml(value) {
  return String(value || "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, "&");
}

function readTag(xml, tag) {
  const match = xml.match(new RegExp("<" + tag + "(?:\\s[^>]*)?>([\\s\\S]*?)</" + tag + ">", "i"));
  return match ? decodeXml(match[1]).trim() : "";
}

function safeLink(raw, allowedHosts) {
  try {
    const url = new URL(raw);
    return url.protocol === "https:" && allowedHosts.some(host => url.hostname === host || url.hostname.endsWith("." + host))
      ? url.toString() : "";
  } catch {
    return "";
  }
}

function parseItems(xml, source, allowedHosts) {
  const matches = xml.match(/<item(?:\s[^>]*)?>[\s\S]*?<\/item>/gi) || [];
  return matches.map(item => {
    const title = readTag(item, "title");
    const link = safeLink(readTag(item, "link"), allowedHosts);
    const pubDate = readTag(item, "pubDate") || readTag(item, "dc:date");
    const description = readTag(item, "description") || readTag(item, "content:encoded");
    return title && link ? { title, link, pubDate, description, source: readTag(item, "source") || source } : null;
  }).filter(Boolean);
}

function cdata(value) {
  return "<![CDATA[" + String(value || "").replace(/]]>/g, "]]]]><![CDATA[>") + "]]>";
}

function toRss(items) {
  const rows = items.map(item => "<item>" +
    "<title>" + cdata(item.title) + "</title>" +
    "<link>" + cdata(item.link) + "</link>" +
    "<pubDate>" + cdata(item.pubDate) + "</pubDate>" +
    "<description>" + cdata(item.description) + "</description>" +
    "<source>" + cdata(item.source) + "</source>" +
    "</item>").join("");
  return '<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>BLACKSWAN Finance News</title><link>https://blackswantutorials.in/finance-news</link><description>Finance headlines including official Indian market institution updates.</description>' + rows + "</channel></rss>";
}

async function fetchFeed(feed) {
  try {
    const response = await fetch(feed.url, {
      headers: {
        "Accept": "application/rss+xml, application/xml, text/xml",
        "User-Agent": "Mozilla/5.0 (compatible; BLACKSWAN-Finance-News/1.0)"
      },
      signal: AbortSignal.timeout(9000),
      cf: { cacheTtl: 180, cacheEverything: true }
    });
    if (!response.ok) return [];
    const xml = await response.text();
    if (!xml || xml.length > 3_000_000 || !/<(?:rss|feed)(?:\s|>)/i.test(xml)) return [];
    return parseItems(xml, feed.name, feed.hosts);
  } catch {
    return [];
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // Serve the Finance News document directly through the Worker asset binding.
    // This avoids the extensionless <-> .html rewrite loop on the public route.
    if (url.pathname === "/finance-news" || url.pathname === "/finance-news/") {
      const assetUrl = new URL("/finance-news.html", url);
      return env.ASSETS.fetch(new Request(assetUrl, request));
    }
    if (url.pathname !== "/api/finance-news") return env.ASSETS.fetch(request);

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
        status: 400, headers: { "Cache-Control": "no-store" }
      });
    }

    const googleUrl = new URL("https://news.google.com/rss/search");
    googleUrl.search = new URLSearchParams({ q: query, hl, gl: "IN", ceid }).toString();

    const [googleItems, ...officialItems] = await Promise.all([
      fetchFeed({ name: "Google News · Publisher feed", url: googleUrl.toString(), hosts: ["news.google.com"] }),
      ...OFFICIAL_FEEDS.map(fetchFeed)
    ]);

    // Google News links can redirect to publishers, so retain only Google-hosted redirect URLs here.
    const combined = [...googleItems, ...officialItems.flat()];
    const seen = new Set();
    const items = combined.filter(item => {
      const key = item.link.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).sort((a, b) => {
      const da = Date.parse(a.pubDate) || 0;
      const db = Date.parse(b.pubDate) || 0;
      return db - da;
    }).slice(0, 80);

    if (!items.length) {
      return Response.json({ error: "All finance news sources are temporarily unavailable." }, {
        status: 502, headers: { "Cache-Control": "no-store" }
      });
    }

    return new Response(toRss(items), {
      headers: {
        "Content-Type": "application/rss+xml; charset=utf-8",
        "Cache-Control": "public, max-age=180, s-maxage=180",
        "X-Content-Type-Options": "nosniff"
      }
    });
  }
};
