import { Calculator } from "./StoryContext.jsx";
import { useEffect, useState } from "react";
import { Bookmark, Newspaper, Search, GraduationCap, Copy, NotebookPen, ArrowUpRight, BookOpen, Zap, Radio, ChevronDown, RefreshCw, CircleCheck, ArrowRight, X } from "lucide-react";
import { categories, keywords, learningPrompt, related, timeline } from "../lib/stories.js";
import { collect } from "../lib/state.js";
import { conceptFor } from "../lib/learning.js";
import { stamp, display } from "../lib/time.js";
import { caseStudies, editions } from "../lib/cases.js";
import { annotate, briefFor, frontPage } from "../lib/briefing.js";
import { Question } from "./Deck.jsx";
import { Modal } from "./Chrome.jsx";

function Source({item,compact=false}) {
  const published = compact ? display(item.date,{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}) : stamp(item.date);
  return <span className="source"><b>{item.source}</b>{item.syndicated && " via Google News"}<span>·</span><time dateTime={item.date} title={stamp(item.date)}>{published}</time></span>;
}

function Explained({text}) {
  const [active,setActive]=useState(null);
  const parts=annotate(text);
  return <>
    <p>{parts.map((part,i)=>part.definition ?
      <button className="term-link" key={i} aria-expanded={active===i} onClick={()=>setActive(active===i ? null : i)}>{part.text}</button> : part.text)}</p>
    {parts[active]?.definition && <div className="definition" role="status"><button className="icon" aria-label="Close definition" onClick={()=>setActive(null)}><X size={16}/></button>
      <b>{parts[active].text}</b><p>{parts[active].definition}</p></div>}
  </>;
}

function Coverage({item,pool,saved,edition}) {
  const [extra,setExtra]=useState(null);
  const matches=related(item,saved).slice(0,4);
  const history=edition?.history || timeline(item,[...pool,...saved,...(extra || [])]);
  useEffect(()=>{
    const terms=keywords(item.title).filter(k=>k.length<=31).slice(0,3);
    if (edition || terms.length<2) {setExtra([]); return;}
    const ctrl=new AbortController();
    fetch("/api/context?q="+encodeURIComponent(terms.join(" ")),{signal:ctrl.signal})
      .then(r=>r.ok?r.json():{items:[]}).then(x=>setExtra(x.items))
      .catch(()=>{if(!ctrl.signal.aborted)setExtra([]);});
    return ()=>ctrl.abort();
  },[item.title,edition]);
  return <section className="context">
    <h3>How it unfolded</h3>
    <p className="small">{edition?.history ? "Reporting in chronological order" : "Related headlines by publication date · matched by keyword"}</p>
    <ol>{history.map(x=><li key={x.url}><Source item={x}/><a target="_blank" rel="noreferrer" href={x.url}>{x.title} ↗</a>
      {x.summary && x.url!==item.url && !edition?.history && <p>{briefFor(x,[]).text}</p>}
    </li>)}</ol>
    {!extra && <p className="small">Checking earlier reports…</p>}
    {extra && history.length===1 && <p className="small">No earlier matches available.</p>}
    {matches.length>0 && <><h3>Related saved stories</h3>{matches.map(x=><div key={x.url} className="related">
      <Source item={x}/><a href={x.url} target="_blank" rel="noreferrer">{x.title} ↗</a>
      {x.notes && <p className="small whitespace-pre-wrap">{x.notes}</p>}
    </div>)}</>}
  </section>;
}

export function BookmarkButton({item,pulse}) {
  const {state,update,notify}=pulse;
  const saved=state.saved.find(x=>x.url===item.url);
  function bookmark() {
    if (saved?.notes && !confirm("Remove this saved story and its notes?")) return;
    update(s=>({...s,saved:saved ? s.saved.filter(x=>x.url!==item.url) : [{...item,notes:""},...s.saved]}));
    notify(saved ? "Removed from Saved." : "Story saved.");
  }
  return <button className="icon bookmark" aria-label={saved?"Unsave article":"Save article"}
    aria-pressed={Boolean(saved)} onClick={bookmark}><Bookmark size={20} fill={saved?"currentColor":"none"}/></button>;
}

function Reader({item,pulse,all,close}) {
  const {state,update,copy}=pulse;
  const [tool,setTool]=useState("");
  const edition=editions[item.url];
  const brief=briefFor(item,all);
  const saved=state.saved.find(x=>x.url===item.url);
  const concept=conceptFor(item);
  const background=edition?.background || brief.background;
  const watch=edition?.watch || brief.watch;
  function notes(value) {
    update(s=>({...s,saved:s.saved.some(x=>x.url===item.url)?
      s.saved.map(x=>x.url===item.url?{...x,notes:value}:x):[{...item,notes:value},...s.saved]}));
  }
  function toggle(key) {
    if(key==="learn" && tool!==key) update(s=>collect(s,concept.id,s.day));
    setTool(tool===key?"":key);
  }
  return <Modal title="Full briefing" close={close} wide>
    <article className="reader">
      <div className="flex items-center justify-between gap-2"><Source item={item}/><BookmarkButton item={item} pulse={pulse}/></div>
      <h2>{item.title}</h2>
      {brief.text ? <Explained text={brief.text}/> : <p className="small">The feed supplied a headline only.</p>}
      {brief.detail && <Explained text={brief.detail}/>}
      {edition?.bars && <figure className="comparison">
        <figcaption>Size of the increase <span>Basis points</span></figcaption>
        {edition.bars.map(([label,value])=><div key={label}><span>{label}</span><span className="rail"><span style={{width:(value/edition.bars[0][1]*100)+"%"}}/></span><b>+{value}</b></div>)}
        <small>100 basis points = 1 percentage point</small>
      </figure>}
      {!edition?.bars && brief.number && <div className="number-note">
        <b>In numbers</b><p>{brief.number}</p>
      </div>}
      {background && <><h3>{edition?.heading || "Why it matters"}</h3><Explained text={background}/></>}
      {watch && <><h3>What to watch</h3><Explained text={watch}/></>}
      {edition && <>
        <h3>How it works in practice</h3>
        <Explained text={edition.example}/>
        {edition.calculator && <Calculator kind={edition.calculator}/>}
        <h3>What each source adds</h3>
        {edition.sources.map(([name,date,url,point])=><div className="evidence" key={url}>
          <a href={url} target="_blank" rel="noreferrer">{name} ↗</a> <small>{date}</small>
          <Explained text={point}/>
        </div>)}
      </>}
      {!edition && <>
        <a className="link" target="_blank" rel="noreferrer" href={item.url}>Read the report at {item.source}<ArrowUpRight size={15}/></a>
        {brief.reports.length>0 && <>
          <h3>Compare coverage</h3>
          <p className="small">Related headlines matched by keyword. They may cover different events.</p>
          {brief.reports.map(x=><div key={x.url} className="evidence">
            <Source item={x}/>
            <div><a href={x.url} target="_blank" rel="noreferrer">{x.title} ↗</a></div>
            {briefFor(x,[]).text && <Explained text={briefFor(x,[]).text}/>}
          </div>)}
        </>}
      </>}
      <Coverage item={item} saved={state.saved} pool={all} edition={edition}/>
      <div className="story-tools">
        <button aria-label="Learn Concept from Scratch" aria-expanded={tool==="learn"} onClick={()=>toggle("learn")}><GraduationCap size={18}/>Learn the concept</button>
        <button aria-label="Save Notes" aria-expanded={tool==="notes"} onClick={()=>toggle("notes")}><NotebookPen size={17}/>Notes{saved?.notes && " ✓"}</button>
        <button aria-label="1-Click Copy Learning Prompt" onClick={()=>copy(learningPrompt(item))}><Copy size={16}/>Copy prompt</button>
      </div>
      {tool==="learn" && <div className="callout lesson">
        <span className="link"><CircleCheck size={15}/>Added to Study Deck</span>
        <h3>{concept.term}</h3><p>{concept.meaning}</p>
        <p>{concept.example}</p><Question card={concept} seed={item.url}/>
      </div>}
      {tool==="notes" && <div className="callout">
        <label><b>Save Notes</b>
          <textarea rows={4} maxLength={12000} className="field mt-2" placeholder="What will you remember from this story?"
            value={saved?.notes || ""} onChange={e=>notes(e.target.value)}/>
        </label><p className="small">Notes and story save automatically on this device.</p>
      </div>}
      {pulse.message && <p className="reader-feedback" role="status">{pulse.message}</p>}
    </article>
  </Modal>;
}

function Story({item,pulse,lead,compact,open}) {
  const {text,background,detail,reports}=briefFor(item,pulse.brief?.items || []);
  const category=["Finance","Politics","Business","Hong Kong","Global"].find(t=>item.tags.includes(t));
  const edition=editions[item.url];
  const links=edition?.sources || [item,...reports].map(x=>[x.source,stamp(x.date),x.url]);
  return <article className={"story "+(lead?"lead":"")}>
    <div className="story-meta"><span className="topic">{category}</span><Source item={item} compact/></div>
    <BookmarkButton item={item} pulse={pulse}/>
    <h3><button onClick={open}>{item.title}</button></h3>
    {(!compact || lead) && (edition?.takeaway || text) && <p>{edition?.takeaway || text}</p>}
    {(!compact || lead) && <div className="citations">
      <strong>{edition?"Sources":reports.length?"Related coverage":"Original"}</strong>
      {links.map(([name,date,url])=><a key={url} target="_blank" rel="noreferrer" href={url} title={date}>{name} ↗</a>)}
    </div>}
    {!compact && pulse.state.full && <>
      {detail && <p>{detail}</p>}
      {(edition?.background || background) && <p><b>Context. </b>{edition?.background || background}</p>}
    </>}
    {(lead || !compact) && <button className="link read-link" onClick={open}>Read the brief <ArrowRight size={16}/></button>}
  </article>;
}

export default function News({pulse,home=false,more}) {
  const {state,update,brief,cached,refreshing,refresh,failure}=pulse;
  const [filter,setFilter]=useState("All");
  const [query,setQuery]=useState("");
  const [limit,setLimit]=useState(12);
  const [status,setStatus]=useState(false);
  const [active,setActive]=useState(null);
  const all=brief?.items || [];
  const filtered=filter==="Saved"?state.saved:filter==="All"?all:all.filter(a=>a.tags.includes(filter));
  const items=home?frontPage(all):filtered.filter(x=>
    [x.source,x.title,x.summary,x.notes,editions[x.url]?.sources.map(r=>r[0]).join(" ")].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  const failed=brief?.status?.filter(x=>x.count===null).length || 0;
  return <section className="news" aria-label="News briefing">
    <div className="section-heading">
      {home ? <><h2>Your briefing</h2><button className="link" onClick={more}>All news <ArrowRight size={15}/></button></> :
      <><h1>News</h1>
      <div className="segmented">
        <button aria-pressed={!state.full} onClick={()=>update({full:false})}><Zap size={15}/>2-Minute Scan</button>
        <button aria-pressed={state.full} onClick={()=>update({full:true})}><BookOpen size={15}/>Full Briefing</button>
      </div></>}
    </div>
    {!home && <div className="finder"><Search size={17}/><input type="search" aria-label="Search stories" value={query}
      placeholder="Search headlines, sources and saved notes" onChange={e=>{setQuery(e.target.value);setLimit(12);}}/></div>}
    <div className="panel feed">
      {!home && <div className="feed-top">
        <div className="filters" aria-label="Filter articles">{categories.map(name=>
          <button key={name} aria-pressed={name===filter} onClick={()=>{setFilter(name);setLimit(12);}}>
            {name==="Saved" && <Bookmark size={14}/>}{name}{name==="Saved" && state.saved.length ? " ("+state.saved.length+")":""}
          </button>)}</div>
      </div>}
      {cached && brief?.items?.length>0 && filter!=="Saved" && <div className="cache-status">Feed snapshot · {stamp(brief.fetched)}. {failure?"Live refresh failed.":""}</div>}
      {items.slice(0,limit).map((a,i)=><Story key={a.url} item={a} lead={home && i===0} compact={home} pulse={pulse} open={()=>setActive(a)}/>)}
      {!items.length && <div className="empty">
        {query ? <><Search/><h3>No matches in {filter}</h3><button className="link" onClick={()=>setQuery("")}>Clear search</button></> :
        filter==="Saved" ? <><Bookmark/><h3>No saved stories yet</h3><p>Tap a bookmark to keep the story here.</p></> :
        refreshing ? <><RefreshCw className="turn"/><p>Checking English news feeds…</p></> :
        <><Newspaper/><h3>{all.length?"No recent matches":"News unavailable"}</h3>
        <button className="secondary" onClick={()=>refresh()}><RefreshCw size={15}/>Try again</button></>}
      </div>}
      {items.length>limit && <button className="more" onClick={()=>setLimit(n=>n+10)}>Show more stories <ChevronDown size={16}/></button>}
    </div>
    <button className="sources" onClick={()=>setStatus(true)}><Radio size={15}/>{failed?failed+" feeds unavailable":"Sources & updates"}<ChevronDown size={13}/></button>
    {!home && !pulse.editions && filter==="All" && !query &&
      <details className="archive panel"><summary>Learn with past stories</summary>
        <p>Four dated explainers comparing local coverage, international reporting and official decisions.</p>
        {caseStudies.map(story=><button key={story.url} onClick={()=>setActive(story)}>
          <Source item={story}/><b>{story.title}</b>
        </button>)}
      </details>}
    {active && <Reader key={active.url} item={active} pulse={pulse} all={all} close={()=>setActive(null)}/>}
    {status && <Modal title="News sources" close={()=>setStatus(false)}>
      <p>{brief ? "Feed snapshot · "+stamp(brief.fetched) : "Waiting for a successful feed check."}</p>
      <ul className="status-list">{brief?.status?.map(row=><li key={row.source+row.section}>
        <b>{row.source} · {row.section}</b><span>{row.count===null?"Unavailable":row.count+(pulse.editions?" linked":" recent")}</span>
      </li>)}</ul>
      {pulse.editions ? <p>These four dated briefs are edited by hand. Each links to the material behind the explanation.</p> :
      <p>Direct feeds include RTHK English, SCMP, Hong Kong Free Press, HK Government releases, BBC, The Guardian and the Financial Times. Associated Press, Reuters and archive searches use Google News with publisher and domain checks.</p>}
      {!pulse.editions && <p>Live briefs simplify available feed text. Background and questions come from topic guides.</p>}
      <p>Some articles require a subscription. Timestamps use Hong Kong time. Document dates follow the publisher.</p>
    </Modal>}
  </section>;
}
