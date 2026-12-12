import {useState} from "react";
import {Plus,Check,ArrowUpRight,ChevronDown} from "lucide-react";
import {FOLLOW_LIMIT,eventTopic,startTopic,sameTopic,topicKey,unreadCount} from "../lib/follow.js";
import {briefFor} from "../lib/briefing.js";
import {stamp} from "../lib/time.js";
import {Modal} from "./Chrome.jsx";

function follow(pulse,topic){
  pulse.update(old=>startTopic(old,topic,pulse.brief?.items || [],pulse.now));
}
export function FollowButton({item,pulse}){
  const topic=eventTopic(item);
  const tracked=pulse.state.topics.find(t=>sameTopic(t,topic));
  if(!topic.key)return null;
  if(tracked)return <p className="following-status"><Check size={16}/> Following · {tracked.label}</p>;
  if(pulse.state.topics.length>=FOLLOW_LIMIT)return <p className="small">Unfollow a topic to track another.</p>;
  return <button className="secondary" onClick={()=>follow(pulse,topic)}><Plus size={16}/>Follow {item.live?"this story":topic.label}</button>;
}
function History({pulse,topic,close}){
  const [oldest,reverse]=useState(false);
  const [confirm,ask]=useState(false);
  const [onlyNew,filter]=useState(false);
  const unread=unreadCount(topic);
  const rows=topic.records.filter(r=>!onlyNew || r.unread);
  if(oldest)rows.reverse();
  function mark(){
    pulse.update(s=>({...s,topics:s.topics.map(t=>sameTopic(t,topic)?
      {...t,records:t.records.map(r=>({...r,unread:false}))}:t)}));
    filter(false);
  }
  function remove(){
    pulse.update(s=>({...s,topics:s.topics.filter(t=>!sameTopic(t,topic))}));
    close();
  }
  return <Modal title={topic.label} close={close} wide>
    <div className="follow-history">
      <p className="small">Up to 20 reports from the last 30 days. Matches use {topic.kind==="phrase"?"your phrase in headlines and summaries":topic.kind==="story"?"shared headline keywords":"topic keywords"}. Check the originals for context.</p>
      {topic.records.length>0?<div className="follow-actions">
        <button className="link" onClick={()=>reverse(!oldest)}>{oldest?"Show newest first":"Show oldest first"}<ChevronDown size={15}/></button>
        {unread>0 && <>
          <button className="secondary" aria-pressed={onlyNew} onClick={()=>filter(!onlyNew)}>{onlyNew?"Show all":"New only ("+unread+")"}</button>
          <button className="link" onClick={mark}>Mark all read</button>
        </>}
      </div>:<p className="callout">{pulse.editions?"No matching reports in this fixed preview. Try following Federal Reserve.":"No matches yet. We’ll check each time the news refreshes."}</p>}
      <ol className="steps">{rows.map(({article:a,unread})=>{
        const summary=briefFor(a,[]).text;
        return <li key={a.url}><small>{unread && <b className="new-report">New</b>}{stamp(a.date)}</small>
          <h4>{a.title}</h4>{summary && <p>{summary}</p>}
          <a href={a.url} target="_blank" rel="noreferrer">{a.source}{a.syndicated?" via Google News":""}<ArrowUpRight size={15}/></a>
        </li>;
      })}</ol>
      {confirm?<><p>Remove this topic and its timeline? Your saved news articles will stay.</p>
        <div className="follow-actions"><button className="secondary" onClick={()=>ask(false)}>Keep following</button>
        <button className="link" onClick={remove}>Remove topic</button></div></>:<button className="link" onClick={()=>ask(true)}>Unfollow</button>}
    </div>
  </Modal>;
}
export default function Following({pulse}){
  const [query,setQuery]=useState("");
  const [selected,select]=useState(null);
  const topics=pulse.state.topics;
  const active=topics.find(t=>selected&&sameTopic(t,selected));
  const key=topicKey(query);
  const duplicate=topics.some(t=>t.key===key || topicKey(t.label)===key);
  const full=topics.length>=FOLLOW_LIMIT;
  function submit(e){
    e.preventDefault();
    if(key.length<2||duplicate||full)return;
    follow(pulse,{kind:"phrase",key,label:query.trim()});
    setQuery("");
  }
  return <section className="following panel" aria-label="Followed topics">
    <h2>Following</h2>
    <p className="small">{pulse.editions?"Try “Federal Reserve” with the sample reports. Changes last until reload.":"Track a name or phrase in headlines and summaries. Matches are saved on this device when the app checks the news."}</p>
    {pulse.replayRates && !full && !topics.some(t=>t.kind==="feature"&&t.key==="rates") &&
      <button className="link replay" onClick={pulse.replayRates}>Replay 10 Dec · Follow three rate reports</button>}
    {!full?<form onSubmit={submit}>
      <input type="search" value={query} onChange={e=>setQuery(e.target.value)} className="field" maxLength={70} placeholder="e.g. Jensen Huang, US tariffs" aria-label="Name or phrase to follow"/>
      <button type="submit" className="primary" disabled={key.length<2 || duplicate}><Plus size={16}/>Follow</button>
    </form>:<p className="small">You’re following 12 topics. Remove one to add another.</p>}
    {duplicate && <p role="status" className="small">Already following this topic.</p>}
    {query.trim() && !key && <p role="status" className="small">Use English letters or numbers.</p>}
    <div className="topic-list">{[...topics].sort((a,b)=>unreadCount(b)-unreadCount(a)).map(topic=>{
      const n=unreadCount(topic);
      const first=topic.records[0]?.article;
      return <button key={topic.kind+topic.key} onClick={()=>select(topic)}>
        <span><strong>{topic.label}</strong><small>{first?.title || "Waiting for coverage"}</small></span>
        {n?<b className="new-report">{n} new</b>:<small>{topic.records.length} {topic.records.length===1?"report":"reports"}</small>}
      </button>;
    })}</div>
    {active && <History pulse={pulse} topic={active} close={()=>select(null)}/>}
  </section>;
}
