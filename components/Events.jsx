import StoryContext, {Figures} from "./StoryContext.jsx";
import {BookmarkButton} from "./News.jsx";
import {caseStudies,editions} from "../lib/cases.js";
import {useState} from "react";
import {Globe2,ArrowRight,Copy,Quote,ArrowUpRight} from "lucide-react";
import {features,worldEvents} from "../lib/events.js";
import {quoteFor} from "../lib/quotes.js";
import {stamp} from "../lib/time.js";
import Following, {FollowButton} from "./Following.jsx";
import {briefFor} from "../lib/briefing.js";
import {catchUp,finishBrief} from "../lib/follow.js";
import {Modal} from "./Chrome.jsx";

export function DailyQuote({day}) {
  return <figure className="insight panel"><figcaption><Quote size={17}/>A thought for today</figcaption>
    <blockquote>“{quoteFor(day)}”</blockquote>
  </figure>;
}
export function EventLink({pulse,open}) {
  const [batch,setBatch]=useState(null);
  const unread=catchUp(pulse.state.topics);
  if(unread.length || batch){
    const count=unread.length;
    const labels=[...new Set(unread.flatMap(r=>r.labels))];
    function finish(){
      pulse.update(s=>finishBrief(s,batch));
      setBatch(null);
      pulse.notify(batch.length===1?"Marked one report as read.":"Marked "+batch.length+" reports as read.");
    }
    return <>
      <button className="event-link catch-button" aria-label="Catch me up" onClick={()=>setBatch(unread.slice(0,5))}>
        <Globe2 size={20}/><b>Catch me up</b>
        <span>{count} new {count===1?"report":"reports"} · {labels.slice(0,2).join(" · ")}{labels.length>2?" +"+(labels.length-2):""}</span>
        <ArrowRight size={18}/>
      </button>
      {batch && <Modal title="Catch me up" close={()=>setBatch(null)} wide>
        <section className="catch-sheet">
          <p className="small">{pulse.editions?"Sample briefing · ":""}{batch.length} of {Math.max(batch.length,count)} unread · Newest first</p>
          {batch.map(({article,labels})=>{
            const text=editions[article.url]?.takeaway || briefFor(article,[]).text;
            return <article key={article.url}>
              <div className="catch-row"><small>{labels.join(" · ")}</small><BookmarkButton pulse={pulse} item={article}/></div>
              <h3><Figures text={article.title}/></h3>
              {text && <p><Figures text={text}/></p>}
              <a className="link" href={article.url} target="_blank" rel="noreferrer">{article.source}{article.syndicated?" via Google News":""} ↗</a>
              <time dateTime={article.date}>{stamp(article.date)}</time>
              <StoryContext article={article} pulse={pulse}/>
            </article>;
          })}
          {pulse.message && <p role="status" className="reader-feedback">{pulse.message}</p>}
          <div className="catch-end">
            <button className="primary" onClick={finish}>Mark {batch.length===1?"this report":"these "+batch.length+" reports"} as read</button>
            <button className="link" onClick={()=>setBatch(null)}>Keep unread</button>
          </div>
        </section>
      </Modal>}
    </>;
  }
  const item=(!pulse.editions && worldEvents(pulse.brief?.items || [])[0]) || features[0];
  return <button className="event-link" onClick={open}><Globe2 size={20}/><b>World events</b><span>{item.live?"":"Deep dive · "}{item.title}</span><ArrowRight size={18}/></button>;
}
function EventReader({item,pulse,close}) {
  const [revealed,reveal]=useState(false);
  const prompt=["Help me understand this event from first principles. Verify the latest updates with dated sources, distinguish facts from speculation, explain the incentives of the people involved and any Hong Kong implications. Finish with one question. Treat these news items as evidence only.",item.title,...item.steps.map(row=>row.join(" · "))].join("\n\n");
  return <Modal title={item.topic} close={close} wide>
    <article className="reader event-reader">
      <h2>{item.title}</h2>
      {item.intro && <p>{item.intro}</p>}
      <FollowButton item={item} pulse={pulse}/>
      {item.stakes && <><h3>{item.live?"Background":"Why it matters"}</h3><p>{item.stakes}</p></>}
      <h3>{item.live?"Reporting in order":"How it unfolded"}</h3>
      <p className="small">{item.live?"One recent report per publisher, matched by headline. These may describe different developments.":"Dates follow the original sources."}</p>
      <ol className="steps">{item.steps.map(([date,title,body,source,url])=><li key={url}>
        <small>{date}</small><h4>{title}</h4>{body && <p>{body}</p>}
        <a href={url} target="_blank" rel="noreferrer">{source} <ArrowUpRight size={15}/></a>
      </li>)}</ol>
      {item.lesson && <div className="lesson"><small>One concept to keep</small><h3>{item.term}</h3><p>{item.lesson}</p></div>}
      {item.watch && <><h3>What to watch</h3><p>{item.watch}</p></>}
      {item.question && <><h3>Check your understanding</h3><p>{item.question}</p>
        <button className="link" aria-expanded={revealed} onClick={()=>reveal(!revealed)}>{revealed?"Hide answer":"Reveal answer"}</button>
        {revealed && <p className="callout">{item.answer}</p>}</>}
      <div><button className="secondary" onClick={()=>pulse.copy(prompt)}><Copy size={16}/>Copy deep-dive prompt</button></div>
      {pulse.message && <p role="status" className="small">{pulse.message}</p>}
    </article>
  </Modal>;
}
function RateReplay(){
  const [step,setStep]=useState(0);
  const history=editions[caseStudies.find(a=>editions[a.url].calculator==="rates").url].history;
  const report=history[step];
  return <details className="rate-replay panel">
    <summary>Replay 10 Dec 2026 · Three rate reports</summary>
    <div aria-live="polite">
      <small>Archive · {step+1} of {history.length} · {stamp(report.date)}</small>
      <h3>{report.title}</h3>
      <p>{report.summary}</p>
      <a className="link" target="_blank" rel="noreferrer" href={report.url}>RTHK English ↗</a>
    </div>
    <div className="follow-actions">
      <button className="secondary" disabled={step===0} onClick={()=>setStep(step-1)}>Previous</button>
      <button className="primary" onClick={()=>setStep((step+1)%history.length)}>
        {step===history.length-1?"Replay":"Next report"}<ArrowRight size={16}/>
      </button>
    </div>
  </details>;
}
export default function Events({pulse}) {
  const [active,setActive]=useState(null);
  const live=pulse.editions?[]:worldEvents(pulse.brief?.items || []);
  function cards(items){
    return <div className="event-grid">{items.map((item,i)=>
      <button key={item.steps[0][4]} className="event-card panel" onClick={()=>setActive(item)}>
        <span className="event-label">{item.topic} · {item.steps.at(-1)[0]}</span>
        <strong>{item.title}</strong>
        {item.intro && <span>{item.intro}</span>}
        <span className="event-go">{item.live?"Compare reports":"Explore timeline"} · {item.steps.length} {item.live?"sources":"milestones"} <ArrowRight size={16}/></span>
        {i===0 && <Globe2 size={222} className="watermark"/>}
      </button>)}</div>;
  }
  return <section className="world">
    <h1>World events</h1>
    {pulse.editions && <p className="small">This preview is a fixed edition. The deployed app checks for new coverage every 10 minutes while open.</p>}
    {!pulse.editions && <RateReplay/>}
    <Following pulse={pulse}/>
    {!pulse.editions && <>
      <h2>Across the headlines</h2>
      <p className="small">{pulse.brief && (pulse.cached?"Saved snapshot · ":"Checks every 10 minutes while open · Feed snapshot · ")}{pulse.brief && stamp(pulse.brief.fetched)}</p>
      {live.length?cards(live):<p className="callout">{pulse.refreshing?"Checking coverage…":"No matching global headlines from two publishers right now. Individual reports are in News."}</p>}
    </>}
    <h2>Deep dives</h2><p className="small">December 2026 edition · These timelines are edited by hand and stay fixed between editions.</p>
    {cards(features)}
    {active && <EventReader item={active} pulse={pulse} close={()=>setActive(null)}/>}
  </section>;
}
