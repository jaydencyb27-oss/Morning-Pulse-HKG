import { download, feeds, parseNews, response } from "../../../lib/server.js";

export const dynamic = "force-dynamic";
export async function GET() {
  const results = await Promise.allSettled(feeds.map(async feed =>
    parseNews(await download(feed[2]), feed).slice(0, 20)));
  const status = results.map((result, i) => ({
    source: feeds[i][0], section: feeds[i][1],
    count: result.status === "fulfilled" ? result.value.length : null
  }));
  const rows = results.flatMap(r => r.status === "fulfilled" ? r.value : []);
  const articles = new Map();
  for (const item of rows) {
    const existing = articles.get(item.url);
    if (existing) existing.tags = [...new Set([...existing.tags, ...item.tags])];
    else articles.set(item.url, item);
  }
  const items = [...articles.values()].sort((a,b) => b.date.localeCompare(a.date));
  return response({ items, status, fetched: Date.now() }, items.length ? 300 : 30);
}
