import { validStory } from "../lib/state.js";

const origin = new URL(process.argv[2] || "http://localhost:3000");
if(!["http:","https:"].includes(origin.protocol)) throw Error("Provide an HTTP(S) app URL");
async function request(path) {
  const res = await fetch(new URL(path,origin),{signal:AbortSignal.timeout(30000)});
  if(!res.ok) throw Error(path+" returned HTTP "+res.status);
  return res.json();
}
const [news,conditions,manifest] = await Promise.all([
  request("/api/news"),request("/api/conditions"),request("/manifest.json")
]);
console.table(news.status);
console.table({
  temperature: conditions.weather.temperature, humidity: conditions.weather.humidity,
  forecast: conditions.weather.forecastDate, warnings:conditions.weather.warnings?.length ?? "offline",
  stations:conditions.mtr.length, traffic:conditions.road?.length ?? "offline",
  articles:news.items.length, appName:manifest.name
});
const failures=[];
if(!news.items.length || !news.items.every(validStory)) failures.push("Missing or invalid articles");
if(conditions.weather.temperature == null || conditions.weather.humidity == null) failures.push("Missing HKO readings");
if(!conditions.weather.warnings) failures.push("No HKO warning report");
if(conditions.weather.high==null || conditions.weather.low==null) failures.push("Missing HKO high/low");
if(!conditions.mtr.length) failures.push("No MTR station data");
if(!conditions.road) failures.push("No TD response");
if(manifest.name!=="Morning Pulse HK") failures.push("Unexpected manifest");
for (const name of new Set(news.status.map(s=>s.source))) {
  if(!news.items.some(a=>a.source===name)) failures.push(name+" supplied no recent verified stories");
}
if(failures.length) {
  console.error("Review these checks. Feeds can also be temporarily unavailable.");
  console.error(failures.join("\n"));
  process.exitCode=1;
} else console.log("Live checks passed.");
