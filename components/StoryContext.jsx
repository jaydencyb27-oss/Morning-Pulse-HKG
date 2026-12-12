import {useState} from "react";
import {briefFor,keyFigures,monthlyExample} from "../lib/briefing.js";
import {editions} from "../lib/cases.js";
import {stamp} from "../lib/time.js";
import {timeline} from "../lib/stories.js";

export function Figures({text}){
  return keyFigures(text).map((value,i)=>i%2?<mark className="figure-ink" key={i}>{value}</mark>:value);
}

export function Calculator({kind}){
  const bus=kind==="bus";
  const [amount,setAmount]=useState(bus?"44":"1000000");
  const [change,setChange]=useState(bus?"0.50":"12.5");
  const result=monthlyExample(kind,amount,change);
  return <section className="cost-demo">
    <strong>{bus?"What would your commute cost?":"How much extra interest?"}</strong>
    <div className="cost-fields">
      <label>{bus?"Trips per month":"Balance in HK$"}
        <input className="field" inputMode={bus?"numeric":"decimal"} value={amount}
          onChange={e=>setAmount(e.target.value.replaceAll(",",""))}/></label>
      <label>{bus?"Extra HK$ per trip":"Rise in basis points"}
        <input className="field" inputMode="decimal" value={change} onChange={e=>setChange(e.target.value)}/></label>
    </div>
    <output aria-live="polite">{result===null?"Check both values": "HK$"+result.toLocaleString("en-HK",{minimumFractionDigits:2,maximumFractionDigits:2})+" more per month"}</output>
    <small>{result===null?(bus?"Enter 0 to 1,000 whole trips and a non-negative fare increase.":"Use non-negative numbers, without currency symbols."):
      bus?"Example before discounts. Enter the fare difference for your route.":"Illustration on a constant balance. Your repayment also depends on the term and loan conditions."}</small>
  </section>;
}

export default function StoryContext({article,pulse}){
  const [expanded,setExpanded]=useState(false);
  const edition=editions[article.url];
  const pool=[...pulse.state.topics.flatMap(t=>t.records.map(r=>r.article)),...(pulse.brief?.items||[]),...pulse.state.saved];
  const previous=(edition?.history || timeline(article,pool)).filter(a=>a.url!==article.url && Date.parse(a.date)<Date.parse(article.date)).slice(-2);
  const brief=briefFor(article,pool);
  const background=edition?.background || brief.background;
  const watch=edition?.watch || brief.watch;
  const links=edition?edition.sources.filter(row=>row[2]!==article.url):
    brief.reports.filter(x=>!previous.some(p=>p.url===x.url)).map(x=>[x.source,stamp(x.date),x.url,x.title]);
  if(!previous.length&&!links.length&&!background&&!watch&&!brief.detail&&!brief.number)return null;
  return <div className="story-context">
    <button className="link" aria-expanded={expanded} onClick={()=>setExpanded(x=>!x)}>
      {expanded?"Hide context":previous.length?"Story so far":"More context"}<span aria-hidden="true">{expanded?"−":"+"}</span>
    </button>
    {expanded && <div className="story-depth">
      {!!previous.length && <>
        <h4>{edition?"How it unfolded":"Earlier related headlines"}</h4>
        {!edition && <p className="small">Matched by keywords. Reports may cover different events.</p>}
        <ol>{[...previous,article].map(a=><li key={a.url}>
          <a href={a.url} target="_blank" rel="noreferrer">{stamp(a.date)} · {a.source} ↗</a>
          <p><Figures text={a.url===article.url?(edition?.history?.at(-1)?.title || a.title):a.title}/></p>
        </li>)}</ol>
      </>}
      {!edition && brief.detail && <p><Figures text={brief.detail}/></p>}
      {background && <><h4>{edition?.heading || "Background"}</h4><p><Figures text={background}/></p></>}
      {edition?.calculator?<Calculator kind={edition.calculator}/>: (edition?.example || brief.number) &&
        <p><Figures text={edition?.example || brief.number}/></p>}
      {watch && <><h4>What to watch</h4><p>{watch}</p></>}
      {!!links.length && <><h4>{edition?"What other sources add":"Related coverage by keyword"}</h4>
        {links.map(([name,date,url,point])=><div key={url}>
          <a href={url} target="_blank" rel="noreferrer">{name} · {date} ↗</a>
          <p><Figures text={point}/></p>
        </div>)}</>}
    </div>}
  </div>;
}
