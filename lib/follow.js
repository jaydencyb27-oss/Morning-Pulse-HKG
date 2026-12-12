import { DAY } from "./time.js";
import { keywords } from "./stories.js";

export const FOLLOW_LIMIT=12;
const archiveLimit=20;
const patterns={
  nvidia:/\b(nvidia|jensen huang|nvda)\b/i,
  sudan:/\b(sudan|darfur|khartoum)\b/i,
  rates:/\b(federal reserve|fomc|hibor|hkma|prime rates?|fed(?:'s|’s)? (?:rate|chair|policy|cuts|raises|holds|hikes))\b/i,
  artemis:/\b(artemis|orion spacecraft|lunar flyby)\b/i
};
export const topicKey=text=>text.trim().toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
export function matchTopic(topic,article) {
  const text=article.title+" "+article.summary;
  if(topic.kind==="feature")return Object.hasOwn(patterns,topic.key) && patterns[topic.key].test(text);
  if(topic.kind==="phrase")return (" "+topicKey(text)+" ").includes(" "+topic.key+" ");
  const terms=keywords(topic.label);
  const hit=keywords(article.title).filter(k=>terms.includes(k));
  return hit.length>=2 && hit.some(k=>!/^(prices?|rates?|shares?|stocks?|banks?|rise|fall|markets?|higher|lower|million|billion)$/.test(k));
}
export function eventTopic(item) {
  return item.key?{kind:"feature",key:item.key,label:item.followLabel}:
    {kind:"story",key:topicKey(item.title),label:item.title};
}
export const sameTopic=(a,b)=>a.kind===b.kind && a.key===b.key;
export function refreshTopics(topics,items,now,first=false) {
  if(!topics.length)return topics;
  let changed=false;
  const next=topics.map(topic=>{
    const records=[],urls=new Set(),titles=new Set();
    const add=(article,unread)=>{
      const date=Date.parse(article.date);
      if(!Number.isFinite(date)||date<now-30*DAY||date>now+300000)return;
      const title=topicKey(article.title);
      if(urls.has(article.url)||titles.has(title))return;
      urls.add(article.url); titles.add(title);
      records.push({article,unread});
    };
    for(const row of topic.records)add(row.article,row.unread);
    for(const article of items)if(matchTopic(topic,article))add(article,!first);
    records.sort((a,b)=>Date.parse(b.article.date)-Date.parse(a.article.date));
    const kept=records.slice(0,archiveLimit);
    if(kept.length===topic.records.length && kept.every((row,i)=>row.article===topic.records[i].article))return topic;
    changed=true;
    return {...topic,records:kept};
  });
  return changed?next:topics;
}
export function startTopic(state,topic,items,now) {
  if(!topic.key||state.topics.length>=FOLLOW_LIMIT||state.topics.some(t=>sameTopic(t,topic)))return state;
  const [tracked]=refreshTopics([{...topic,records:[]}],items,now,true);
  return {...state,topics:[tracked,...state.topics]};
}
export function applyFeed(state,items,now) {
  if(!state)return state;
  const topics=refreshTopics(state.topics,items,now);
  return topics===state.topics?state:{...state,topics};
}
export function unreadCount(topic) {
  return topic.records.filter(r=>r.unread).length;
}
export function validTopics(topics,validStory) {
  return Array.isArray(topics)&&topics.length<=FOLLOW_LIMIT&&topics.every((t,i)=>
    t && typeof t.label==="string" && t.label.trim() && t.label.length<=500 &&
    typeof t.key==="string" && t.key && (t.kind==="feature"?Object.hasOwn(patterns,t.key):
      (t.kind==="phrase"||t.kind==="story") && t.key===topicKey(t.label)) &&
    topics.findIndex(x=>sameTopic(t,x))===i &&
    Array.isArray(t.records)&&t.records.length<=archiveLimit&&t.records.every(r=>r&&typeof r.unread==="boolean"&&validStory(r.article))
  );
}

// Freeze a short reading list. Overlapping topics can share the same source link.
export function catchUp(topics) {
  const reports=new Map();
  for(const topic of topics) for(const {unread,article} of topic.records){
    if(!unread)continue;
    if(!reports.has(article.url))reports.set(article.url,{article,labels:[]});
    const labels=reports.get(article.url).labels;
    if(!labels.includes(topic.label))labels.push(topic.label);
  }
  return [...reports.values()].sort((a,b)=>Date.parse(b.article.date)-Date.parse(a.article.date));
}
export function finishBrief(state,batch){
  const links=new Set(batch.map(row=>row.article.url));
  return {...state,topics:state.topics.map(topic=>({...topic,records:topic.records.map(row=>
    row.unread && links.has(row.article.url)?{...row,unread:false}:row)}))};
}
