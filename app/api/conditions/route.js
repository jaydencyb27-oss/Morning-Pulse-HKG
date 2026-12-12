import { download, parseTraffic, response } from "../../../lib/server.js";
import { conditions, lines, mtrReport } from "../../../lib/transport.js";

export const dynamic = "force-dynamic";
export async function GET() {
  const get = url => download(url, true).catch(() => null);
  const weather = ["rhrread", "fnd", "warnsum", "flw"].map(type =>
    get("https://data.weather.gov.hk/weatherAPI/opendata/weather.php?dataType=" + type + "&lang=en"));
  const rail = lines.map(([line, station], i) =>
    get("https://rt.data.gov.hk/v1/transport/mtr/getSchedule.php?line=" + line + "&sta=" + station + "&lang=EN")
      .then(data => mtrReport(data, lines[i])));
  const traffic = download("https://www.td.gov.hk/en/special_news/trafficnews.xml").then(parseTraffic).catch(() => null);
  const [obs, mtr, road] = await Promise.all([Promise.all(weather), Promise.all(rail), traffic]);
  return response({ weather: conditions(...obs), mtr: mtr.filter(Boolean), road, fetched: Date.now() }, 60);
}
