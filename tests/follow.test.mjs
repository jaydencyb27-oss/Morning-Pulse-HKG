import test from "node:test";
import assert from "node:assert/strict";
import {applyFeed,eventTopic,startTopic,unreadCount,matchTopic,topicKey} from "../lib/follow.js";
import {features} from "../lib/events.js";
import {initial,restore,roll} from "../lib/state.js";
import {caseStudies,editions} from "../lib/cases.js";
import {dayNumber,DAY} from "../lib/time.js";

const now=Date.parse("2026-12-13T08:05:00+08:00"),day=dayNumber(now);
const empty=()=>roll(initial(),day);
const rates=eventTopic(features.find(f=>f.key==="rates"));
const history=editions[caseStudies[0].url].history;
test("first snapshot is read, later reports are new and a repeat refresh is a no-op",()=>{
  const tracked=startTopic(empty(),rates,[history[0]],now);
  assert.equal(unreadCount(tracked.topics[0]),0);
  const next=applyFeed(tracked,history,now);
  assert.equal(unreadCount(next.topics[0]),2);
  assert.equal(next.topics[0].records[0].article,history[2]);
  assert.equal(applyFeed(next,history,now),next);
  const read=structuredClone(next);
  read.topics[0].records.forEach(r=>r.unread=false);
  assert.equal(applyFeed(read,[...history,{...history[0],url:history[0].url+"?via=duplicate"}],now),read);
  assert.equal(startTopic(next,rates,history,now),next);
});
test("old backups, new histories, blocked foreign links and invalid topics",()=>{
  const old=empty();delete old.topics;
  assert.deepEqual(restore(JSON.stringify(old),day).topics,[]);
  const data=startTopic(empty(),rates,history,now);
  assert.deepEqual(restore(JSON.stringify(data),day),data);
  const fake=structuredClone(data);
  fake.topics[0].records[0].article.url="https://example.com/forged";
  assert.throws(()=>restore(JSON.stringify(fake),day));
  for(const value of [null,[null],[{...data.topics[0],key:"constructor"}],[...data.topics,...data.topics]]){
    assert.throws(()=>restore(JSON.stringify({...data,topics:value}),day));
  }
});
test("archive is bounded and stale reports age out",()=>{
  const rows=Array.from({length:32},(_,i)=>({...history[0],url:history[0].url+"?edition="+i,
    date:new Date(now-i*DAY).toISOString(),title:"Federal Reserve meeting "+i}));
  const s=startTopic(empty(),rates,rows.reverse(),now);
  assert.equal(s.topics[0].records.length,20);
  assert.equal(s.topics[0].records[0].article.title,"Federal Reserve meeting 0");
  assert.equal(applyFeed(s,[],now+31*DAY).topics[0].records.length,0);
});
test("custom names match whole phrases in either headline or summary",()=>{
  const label="Jensen Huang";
  const t={kind:"phrase",label,key:topicKey(label)};
  assert.ok(matchTopic(t,{title:"Company results",summary:"Interview with JENSEN HUANG."}));
  assert.ok(!matchTopic(t,{title:"Jensen Huangzhou",summary:""}));
  const live=eventTopic({title:"Nvidia quarterly filing arrives"});
  assert.ok(matchTopic(live,{title:"New Nvidia filing",summary:""}));
  assert.ok(!matchTopic(live,{title:"Unrelated filing",summary:""}));
});

import {catchUp,finishBrief} from "../lib/follow.js";
test("catch up combines overlapping links, preserves unread choices and ignores late arrivals",()=>{
  let s=startTopic(empty(),rates,[],now);
  s=startTopic(s,{kind:"phrase",key:"federal reserve",label:"Federal Reserve"},[],now);
  s=applyFeed(s,history.slice(0,2),now);
  const batch=catchUp(s.topics);
  assert.equal(batch.length,2);
  assert.equal(batch[0].article.url,history[1].url);
  assert.equal(batch[1].labels.length,2);
  assert.equal(unreadCount(s.topics[1]),2);
  const changed=applyFeed(s,history,now);
  const read=finishBrief(changed,batch);
  assert.deepEqual(catchUp(read.topics).map(r=>r.article.url),[history[2].url]);
  assert.equal(unreadCount(read.topics[0]),0);
  assert.equal(read.topics[1].records.length,3);
});
test("only five displayed articles are consumed from a longer queue",()=>{
  const rows=Array.from({length:8},(_,i)=>({...history[0],url:history[0].url+"?n="+i,
    date:new Date(now-i*DAY).toISOString(),title:"Federal Reserve meeting "+i}));
  const state=applyFeed(startTopic(empty(),rates,[],now),rows,now);
  const read=finishBrief(state,catchUp(state.topics).slice(0,5));
  assert.deepEqual(catchUp(read.topics).map(r=>r.article.url),rows.slice(5).map(r=>r.url));
});
