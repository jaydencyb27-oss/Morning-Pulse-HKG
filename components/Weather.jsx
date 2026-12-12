import { useState } from "react";
import { Droplets, Umbrella, TrainFront, ChevronRight, AlertTriangle, ExternalLink, ShieldCheck, CloudSun, CloudRain, Cloud, Sun, Moon, CloudLightning, Thermometer } from "lucide-react";
import { display, clock, stamp } from "../lib/time.js";
import { guidance, isWet, lines } from "../lib/transport.js";
import Clock from "./Clock.jsx";
import { Modal } from "./Chrome.jsx";

const hkoURL="https://www.hko.gov.hk/en/";
const tdURL="https://www.td.gov.hk/en/special_news/spnews.htm";
const mtrURL="https://www.mtr.com.hk/en/customer/main/";
function symbol(c) {
  if (c===65) return CloudLightning;
  if (isWet(c)) return CloudRain;
  if (c===50) return Sun;
  if (c===51 || c===52) return CloudSun;
  if (c>=70 && c<=77) return Moon;
  if (!c) return Thermometer;
  return Cloud;
}

export default function Weather({ now, conditions:data, refreshing, offline }) {
  const [panel,setPanel] = useState("");
  const w = data?.weather;
  const pending = !data && refreshing && !offline;
  const date = now ? display(now,{weekday:"long",day:"numeric",month:"long"}) : "Hong Kong";
  const Icon = symbol(w?.code);
  const delayed = data?.mtr.filter(x=>x.alert) || [];
  const road = data?.road;
  const transport = delayed.length ? delayed[0].label + " · " + delayed[0].alert :
    road?.length ? road[0].text :
    !data ? pending ? "Checking MTR and road notices…" : "Live updates unavailable. Check MTR and TD." :
    !data.mtr.length ? "Train data unavailable. Check MTR before travelling." :
    "No delays flagged at " + data.mtr.length + " stations." + (road ? "" : " TD feed unavailable.");
  const warnings = w?.warnings;
  const forecast = w?.forecastDate;
  return <>
    <section className="weather panel" aria-label="Hong Kong weather and traffic">
      <div className="sky">
        <div className="date">{date}</div>
        <h1><Clock/></h1>
        <button className="observations" onClick={()=>setPanel("Weather details")} aria-label={"Open weather details. " + (w?.condition || "Unavailable")}>
          <Icon className={"weather-icon " + (isWet(w?.code) ? "wet" : "")} strokeWidth={1.8}/>
          <b>{w?.temperature ?? "–"}°C</b>
          <span className="now-label">{w?.condition || (pending ? "Checking…" : "Unavailable")}</span>
          <Droplets size={15}/>{w?.humidity ?? "–"}%
        </button>
        {forecast && w.high != null && w.low != null && <small className="range">
          {forecast.slice(6)} {display(Date.UTC(+forecast.slice(0,4),+forecast.slice(4,6)-1,+forecast.slice(6)),{month:"short"})} · High {w.high}° · Low {w.low}°
        </small>}
      </div>
      <div className="weather-rows">
        <button className={"signals " + (warnings?.length ? "warning" : "")} onClick={()=>setPanel("Weather details")}>
          {warnings?.length ? <AlertTriangle size={15}/> : warnings ? <ShieldCheck size={15}/> : null}
          {warnings?.length ? warnings.map(x=>x.name).join(" · ") : warnings ? "No active warnings" : pending ? "Checking warnings" : "Warnings unavailable"}
          {w?.observed && <span>· HKO {clock(w.observed)}</span>}<ChevronRight size={14}/>
        </button>
      </div>
      <div className="advice">
        <button onClick={()=>setPanel("Weather details")}>
          <span className="round-icon"><Umbrella size={18}/></span>
          <span><span>{pending ? "Checking the local forecast…" : guidance(w)}</span></span>
          <ChevronRight size={17}/>
        </button>
        <button onClick={()=>setPanel("Transit updates")}>
          <span className={"round-icon " + ((delayed.length || road?.length) ? "amber" : "blue")}><TrainFront size={18}/></span>
          <span><b>MTR {Boolean(delayed.length || road?.length) && <em>{delayed.length+(road?.length || 0)} updates</em>}</b>
            <span className="line-clamp-2">{transport}</span></span>
          <ChevronRight size={17}/>
        </button>
      </div>
    </section>
    {panel && <Modal title={panel} close={()=>setPanel("")}>
      {data && <p className="small">Checked {stamp(data.fetched)}</p>}
      {panel === "Transit updates" ? <>
        <h3>MTR station checks</h3>
        <p>One station per line, where available. These checks do not cover every service or station.</p>
        <ul className="status-list">{lines.map(([,code,name])=>{
          const label=name+" ("+code+")";
          const check=data?.mtr.find(x=>x.label===label);
          return <li key={label}><strong>{label}</strong><span className={check?.alert ? "warning" : ""}>{check ? check.alert || "No delay flag" : "Unavailable"}</span></li>;
        })}</ul>
        <a href={mtrURL} className="link" target="_blank" rel="noreferrer">MTR service status <ExternalLink size={14}/></a>
        <h3>Transport Department</h3>
        {!road?.length && <p>{road ? "No special traffic notices in the feed." : "Live traffic feed unavailable."}</p>}
        {road?.map((x,i)=><div className="callout" key={i}><strong>{x.date} {x.status}</strong><p>{x.text}</p></div>)}
        <a href={tdURL} className="link" target="_blank" rel="noreferrer">Special traffic news <ExternalLink size={14}/></a>
      </> : <>
        <h3>Hong Kong Observatory</h3>
        <p>{w?.condition} {w?.observed ? "Observed " + stamp(w.observed) : "Current conditions unavailable."}</p>
        <h3>Active warnings</h3>
        {warnings?.length ? warnings.map(x=><p className="warning" key={x.code}>{x.name} ({x.code})</p>) :
          <p>{warnings ? "No active warnings in this report." : "Warning data unavailable."}</p>}
        <h3>{w?.forecastPeriod || "Local forecast"}</h3>
        <p>{w?.forecastText || "Local forecast unavailable."}</p>
        <p className="small">High and low use a dated local range when available, otherwise the first available date in the nine-day outlook.</p>
        <a href={hkoURL} target="_blank" rel="noreferrer" className="link">Check official weather and warnings <ExternalLink size={14}/></a>
      </>}
    </Modal>}
  </>;
}
