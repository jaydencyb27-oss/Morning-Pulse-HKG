import { google, download, parseNews, response } from "../../../lib/server.js";
import { keywords } from "../../../lib/stories.js";

export const dynamic = "force-dynamic";
export async function GET(req) {
  const q = new URL(req.url).searchParams.get("q") || "";
  if (!/^[a-z][a-z0-9]{2,30}( [a-z][a-z0-9]{2,30}){1,3}$/.test(q) || keywords(q).length < 2)
    return Response.json({ error: "Choose two to four headline terms." }, { status: 400 });
  try {
    const query = q + " (site:reuters.com OR site:bbc.com OR site:ft.com OR site:scmp.com OR site:rthk.hk OR site:apnews.com OR site:theguardian.com OR site:hongkongfp.com OR site:info.gov.hk)";
    const xml = await download(google(query));
    return response({ items: parseNews(xml, [null, "Global"], Date.now(), true).slice(0, 60) }, 3600);
  } catch {
    return Response.json({ items: [] }, { status: 503 });
  }
}
