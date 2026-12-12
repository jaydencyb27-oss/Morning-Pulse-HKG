import test from "node:test";
import assert from "node:assert/strict";
import {worldEvents,features} from "../lib/events.js";
import {quoteFor} from "../lib/quotes.js";
import {dayNumber} from "../lib/time.js";
test("quotes rotate at 04:00 in Hong Kong and run a month without repeats",()=>{
  const boundary=Date.parse("2026-12-13T04:00:00+08:00");
  assert.notEqual(quoteFor(dayNumber(boundary-1)),quoteFor(dayNumber(boundary)));
  assert.equal(quoteFor(dayNumber(boundary)),quoteFor(dayNumber(boundary+3600000)));
  assert.equal(new Set(Array.from({length:31},(_,i)=>quoteFor(i))).size,31);
});
test("events need two publishers, specific shared words and global coverage",()=>{
  const a={url:"a",title:"Nvidia quarterly filing arrives",summary:"A report arrived.",source:"BBC News",date:"2026-12-09",tags:["Global"]};
  const b={...a,url:"b",date:"2026-12-10",title:"Nvidia filing released",source:"Reuters"};
  for(const x of [{...b,source:a.source},{...b,tags:["Hong Kong"]},{...b,title:"Nvidia investors meet"}]) assert.deepEqual(worldEvents([a,x]),[]);
  const events=worldEvents([b,a]);
  assert.equal(events.length,1);
  assert.deepEqual(events[0].steps.map(row=>row[4]),["a","b"]);
  assert.equal(events[0].title,b.title);
});
test("each world deep dive includes three distinct linked milestones",()=>{
  for(const event of features) {
    assert.equal(new Set(event.steps.map(step=>new URL(step[4]).href)).size,3);
    assert.ok(event.steps.every(step=>step[4].startsWith("https://")));
  }
});

import {keyFigures,monthlyExample} from "../lib/briefing.js";
test("monthly illustrations convert basis points and fares without rounding the inputs",()=>{
  assert.equal(monthlyExample("bus","44","0.50"),22);
  assert.equal(monthlyExample("bus","60","0.5"),30);
  assert.equal(monthlyExample("rates","1000000","12.5").toFixed(2),"104.17");
  assert.equal(monthlyExample("rates","120000","25"),25);
  assert.equal(monthlyExample("bus","42","0"),0);
  for(const amount of ["","-2","1.1","1001","1e4","NaN"])assert.equal(monthlyExample("bus",amount,"0.5"),null);
  assert.equal(monthlyExample("rates","1000000",""),null);
});
test("figure highlighting keeps the original wording and ignores publication years",()=>{
  const text="In 2026 the change was 12.5 basis points, 5.125% and HK$1,250.";
  const parts=keyFigures(text);
  assert.equal(parts.join(""),text);
  assert.deepEqual(parts.filter((_,i)=>i%2),["12.5 basis points","5.125%","HK$1,250"]);
});
