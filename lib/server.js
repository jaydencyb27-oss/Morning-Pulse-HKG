import sax from "sax";
import { classify, validLink } from "./stories.js";
import { DAY } from "./time.js";

export async function download(url, json = false) {
  const res = await fetch(url, {
    cache: "no-store", signal: AbortSignal.timeout(5300),
    headers: { Accept: json ? "application/json" : "application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.3" }
  });
  if (!res.ok || !res.body) throw Error("Upstream response error");
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let size = 0, text = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 1800000) {
      await reader.cancel();
      throw Error("Feed too large");
    }
    text += decoder.decode(value, { stream: true });
  }
  text += decoder.decode();
  return json ? JSON.parse(text) : text;
}
export function response(data, ttl) {
  return Response.json(data, { headers: {
    "Cache-Control": "public, max-age=0, must-revalidate",
    "Vercel-CDN-Cache-Control": "public, s-maxage=" + ttl
  } });
}

// Read only direct children of RSS items and TD messages. Never render source HTML.
export function records(xml, record, root) {
  if (/<!DOCTYPE|<!ENTITY/i.test(xml)) throw Error("Unexpected XML declaration");
  const p = sax.parser(true, { strictEntities: true });
  let row, start, field;
  const stack = [], rows = [];
  p.onopentag = tag => {
    const name = tag.name.toLowerCase();
    stack.push(name);
    if (stack.length === 1 && name !== root) throw Error("Unexpected XML root");
    if (stack.length > 36) throw Error("Excessive nesting");
    if (name === record && !row) { row = Object.create(null); start = stack.length; }
    else if (row && stack.length === start + 1) {
      field = name;
      if (name === "source") row.domain = tag.attributes.url || "";
    }
  };
  p.ontext = p.oncdata = value => {
    if (row && field) row[field] = (row[field] || "") + value;
  };
  p.onclosetag = () => {
    if (row && stack.length === start) { rows.push(row); row = null; }
    if (row && stack.length === start + 1) field = null;
    stack.pop();
  };
  p.write(xml).close();
  return rows;
}

export function clean(text = "") {
  return text.replace(/<[^>]{0,1500}>/g, " ").replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (entity, code) => {
    if (code[0] !== "#") return ({amp:"&", lt:"<", gt:">", quot:'"', apos:"'", nbsp:" ", rsquo:"’", lsquo:"‘", mdash:"—", ndash:"–"})[code] ?? entity;
    const n = code[1] === "x" ? parseInt(code.slice(2),16) : Number(code.slice(1));
    return n > 0 && n <= 1114111 ? String.fromCodePoint(n) : "";
  }).replace(/\s+/g, " ").trim();
}

export const feeds = [
  ["RTHK English", "Hong Kong", "https://rthk.hk/rthk/news/rss/e_expressnews_elocal.xml"],
  ["RTHK English", "Finance", "https://rthk.hk/rthk/news/rss/e_expressnews_efinance.xml"],
  ["SCMP", "Hong Kong", "https://www.scmp.com/rss/2/feed"],
  ["SCMP", "Politics", "https://www.scmp.com/rss/318206/feed"],
  ["BBC News", "Technology", "https://feeds.bbci.co.uk/news/technology/rss.xml"],
  ["BBC News", "Global", "https://feeds.bbci.co.uk/news/world/rss.xml"],
  ["BBC News", "Business", "https://feeds.bbci.co.uk/news/business/rss.xml"],
  ["Financial Times", "Finance", "https://www.ft.com/markets?format=rss"],
  ["Hong Kong Free Press", "Hong Kong", "https://hongkongfp.com/feed/"],
  ["HK Government", "Hong Kong", "https://www.info.gov.hk/gia/rss/general_en.xml"],
  ["The Guardian", "Technology", "https://www.theguardian.com/technology/rss"],
  ["The Guardian", "Global", "https://www.theguardian.com/world/rss"],
  ["Associated Press", "Global", google("site:apnews.com when:2d")],
  ["Reuters", "Global", google("site:reuters.com when:2d")]
];

export function google(q) {
  return "https://news.google.com/rss/search?" + new URLSearchParams({q, hl:"en-US", gl:"US", ceid:"US:en"});
}

function verifiedPublisher(row) {
  try {
    const u = new URL(row.domain);
    const name = clean(row.source);
    const match = { "AP News":"Associated Press", "AP":"Associated Press", "Hong Kong Free Press HKFP":"Hong Kong Free Press", "BBC": "BBC News", "South China Morning Post": "SCMP", "RTHK": "RTHK English" };
    const source = Object.hasOwn(match, name) ? match[name] : name;
    return validLink(u.origin + "/news", source) ? source : null;
  } catch { return null; }
}

export function parseNews(xml, [expected, category], now = Date.now(), historical = false) {
  const syndicated = expected === "Reuters" || expected === "Associated Press" || historical;
  const output = [];
  for (const row of records(xml, "item", "rss")) {
    const source = syndicated ? verifiedPublisher(row) : expected;
    if (!source || (expected && expected !== source)) continue;
    const link = row.link?.trim().replace(/^http:/i, "https:");
    if (!validLink(link, source, syndicated)) continue;
    const url = new URL(link);
    url.hash = "";
    for (const key of [...url.searchParams.keys()]) if (/^(utm_|xtor|at_)/i.test(key)) url.searchParams.delete(key);
    let title = clean(row.title);
    if (syndicated && title.endsWith(" - " + clean(row.source))) title = title.slice(0, -3-clean(row.source).length);
    const published = (row.pubdate || row["dc:date"] || "").trim();
    if (!/\d{1,2}:\d{2}/.test(published)) continue;
    const t = Date.parse(published);
    if (!title || url.href.length > 5000 || title.length > 500 || !Number.isFinite(t) || t > now + 300000 || t < now - (historical ? 3650 : 7) * DAY) continue;
    const raw = syndicated ? "" : clean(row.description);
    const excerpt = raw.split(/\s+/).slice(0,75).join(" ").slice(0,650);
    const summary = excerpt + (excerpt.length < raw.length ? "…" : "");
    output.push({ title, url: url.href, source, date: new Date(t).toISOString(), syndicated, summary,
      tags: classify(title + " " + summary, category==="Technology"?"Global":category) });
  }
  return output;
}

export function parseTraffic(xml) {
  return records(xml, "message", "list").map(row => {
    const text = clean(row.content_en || row.incident_detail_en || row.incident_heading_en);
    if (!text) throw Error("Missing incident details");
    return { text: text.slice(0, 1800), date: clean(row.announcement_date), status: clean(row.incident_status_en) };
  }).sort((a,b) => Number(/mtr|railway/i.test(b.text)) - Number(/mtr|railway/i.test(a.text)));
}
