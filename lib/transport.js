import { hkDate, DAY } from "./time.js";
const icons = {
  50: "Sunny", 51: "Sunny periods", 52: "Sunny intervals", 53: "Sun and showers", 54: "Scattered showers",
  60: "Cloudy", 61: "Overcast", 62: "Light rain", 63: "Rain", 64: "Heavy rain", 65: "Thunderstorms",
  76: "Mainly cloudy", 77: "Mainly fine", 80: "Windy", 81: "Dry", 82: "Humid", 83: "Fog",
  84: "Mist", 85: "Haze", 90: "Hot", 91: "Warm", 92: "Cool", 93: "Cold"
};
export const isWet = code => [53, 54, 62, 63, 64, 65].includes(code);
const numeric = x => typeof x === "number" && Number.isFinite(x) ? x : null;
const fresh = (time, now, age) => Date.parse(time) <= now + 300000 && Date.parse(time) >= now - age;
export function conditions(current, outlook, warnings, local, now = Date.now()) {
  const observation = current?.temperature?.recordTime || current?.updateTime;
  const valid = fresh(observation, now, 90 * 60000);
  const atHKO = readings => Array.isArray(readings?.data)
    ? readings.data.find(x => x?.place === "Hong Kong Observatory")?.value : null;
  const code = valid ? Number(current.icon?.[0]) || null : null;
  const days = Array.isArray(outlook?.weatherForecast) ? outlook.weatherForecast : [];
  const forecast = [now, now + DAY].map(d => days.find(x => x?.forecastDate === hkDate(d).replaceAll("-", ""))).find(Boolean);
  const active = warnings && typeof warnings === "object" && !Array.isArray(warnings) &&
    Object.values(warnings).every(w => typeof w?.name === "string" && typeof w.code === "string")
    ? Object.values(warnings).filter(w => !/cancel|expire/i.test(w.actionCode) && (!w.expireTime || Date.parse(w.expireTime) > now))
      .map(w => ({ code: w.code, name: w.name + (w.type && !w.name.includes(w.type) ? " · " + w.type : "") }))
    : null;
  const text = fresh(local?.updateTime, now, DAY) && typeof local?.forecastDesc === "string" ? local.forecastDesc : "";
  const period = typeof local?.forecastPeriod === "string" ? local.forecastPeriod : "";
  const range = text.match(/temperatures? (?:will )?(?:range )?between (\d{1,2}) and (\d{1,2}) degrees/i);
  const min = range?.[1] || text.match(/minimum (?:temperature )?(?:will be |of )?(?:about |around )?(\d{1,2}) degrees/i)?.[1];
  const max = range?.[2] || text.match(/maximum (?:temperature )?(?:will be |of )?(?:about |around )?(\d{1,2}) degrees/i)?.[1];
  const today = hkDate(now).replaceAll("-", "");
  const datedToday = period.match(/(\d{1,2} [a-z]{3,9} \d{4})/i);
  const useLocal = min && max && +min <= +max && !/tomorrow/i.test(period) &&
    ((/\btoday\b/i.test(period) && hkDate(Date.parse(local.updateTime)) === hkDate(now)) ||
      (datedToday && Date.parse(datedToday[1]+" 00:00 GMT") === Date.parse(hkDate(now))));
  const rain = current?.rainfall;
  const recentRain = fresh(rain?.endTime,now,5400000) && Array.isArray(rain?.data) && rain.data.some(row=>row?.max>0);
  return {
    temperature: valid ? numeric(atHKO(current.temperature)) : null,
    humidity: valid && fresh(current.humidity?.recordTime || observation, now, 90 * 60000) ? numeric(atHKO(current.humidity)) : null,
    code, condition: icons[code] || (code >= 70 && code <= 75 ? "Fine" : ""),
    high: useLocal ? +max : numeric(forecast?.forecastMaxtemp?.value), low: useLocal ? +min : numeric(forecast?.forecastMintemp?.value),
    forecastDate: useLocal ? today : forecast?.forecastDate || null, forecastText: text.slice(0, 900), forecastPeriod: text ? period : "",
    wet: Boolean(recentRain) || isWet(code) || /\b(rain|rainy|showers?|thunderstorms?|drizzle)\b/i.test(text) ||
      Boolean(active?.some(w => /rain|thunder|cyclone/i.test(w.name))),
    warnings: active, observed: valid ? observation : null
  };
}

export const lines = [
  ["AEL","HOK","Airport Express"], ["TCL","HOK","Tung Chung"], ["TML","HUH","Tuen Ma"],
  ["TKL","TIK","Tseung Kwan O"], ["EAL","ADM","East Rail"], ["SIL","ADM","South Island"],
  ["TWL","ADM","Tsuen Wan"], ["ISL","ADM","Island"], ["KTL","KOT","Kwun Tong"], ["DRL","SUN","Disneyland Resort"]
];

export function mtrReport(payload, [line, station, name], now = Date.now()) {
  if (!payload) return null;
  const delayed = String(payload.isdelay ?? payload.Isdelay ?? payload.isDelay).toUpperCase();
  const time = payload.sys_time || payload.curr_time;
  if (time && !fresh(String(time).replace(" ", "T") + "+08:00", now, 10 * 60000)) return null;
  const message = String(payload.message || "").trim();
  const label = name + " (" + station + ")";
  if (delayed === "Y" || delayed === "1") return { label, alert: "Delays reported" };
  if (String(payload.status) === "0" && (payload.url || /suspend|delay|disrupt|special train|service adjustment/i.test(message))) {
    return { label, alert: message.slice(0, 400) || "Check MTR service arrangements" };
  }
  if (String(payload.status) !== "1" || !payload.data?.[line + "-" + station]) return null;
  return { label, alert: "" };
}

export function guidance(w) {
  if (!w || w.temperature == null) return "Check the Observatory before heading out. Pack a light layer for indoor AC.";
  const layer = w.temperature < 16 ? "Wear a warm jacket and removable layers." :
    w.temperature < 22 ? "Pack a light jacket for indoor AC." :
    w.humidity >= 80 ? "Choose quick-drying clothes and a layer for AC." :
    "Wear light clothes and pack a layer for AC.";
  if (w.warnings?.some(x=>/cyclone|rainstorm|thunderstorm/i.test(x.name)))
    return "Check HKO’s warning instructions and travel updates before leaving. " + layer;
  if (w.warnings?.length) return "Review active HKO warnings before travelling. " + (w.wet ? "Keep an umbrella handy. " : "") + layer;
  return (w.wet ? "Bring an umbrella. " : w.forecastText ? "" : "Check the rain radar. ") + layer;
}
