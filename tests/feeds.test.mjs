import test from "node:test";
import assert from "node:assert/strict";
import { parseNews, parseTraffic, feeds, download } from "../lib/server.js";
import { GET as news } from "../app/api/news/route.js";
import { GET as weather } from "../app/api/conditions/route.js";
import { GET as context } from "../app/api/context/route.js";

const date = new Date().toUTCString();
const rthk = "https://news.rthk.hk/rthk/en/component/k2/test.htm";
const xml = (link=rthk,extra="",when=date,title="Test &amp; checks") =>
  '<rss version="2.0"><channel><item><title>'+title+'</title><link>'+link+'</link><pubDate>'+when+
  '</pubDate><description><![CDATA[<p>Unit test &amp; fixture.</p>]]></description>'+extra+'</item></channel></rss>';

test("RSS strips presentation markup and validates publication metadata",()=>{
  const [row]=parseNews(xml(rthk+"?utm_source=sample"),feeds[0]);
  assert.equal(row.title,"Test & checks");
  assert.equal(row.summary,"Unit test & fixture.");
  assert.equal(row.url,rthk);
  assert.equal(row.date,new Date(date).toISOString());
  assert.deepEqual(parseNews(xml(rthk,"",""),feeds[0]),[]);
  assert.deepEqual(parseNews(xml(rthk,"","2001-01-01T00:00:00Z"),feeds[0]),[]);
  assert.deepEqual(parseNews(xml(rthk,"","3000-01-01T00:00:00Z"),feeds[0]),[]);
  assert.deepEqual(parseNews(xml("https://example.org/other"),feeds[0]),[]);
  assert.throws(()=>parseNews("<html>network error</html>",feeds[0]));
  assert.throws(()=>parseNews("<!DOCTYPE rss>"+xml(),feeds[0]));
});
test("Reuters requires syndication link, Reuters source label and domain",()=>{
  const g="https://news.google.com/rss/articles/abc-TEST_123?oc=5";
  const source='<source url="https://www.reuters.com">Reuters</source>';
  const [row]=parseNews(xml(g,source,date,"Test - Reuters"),feeds.at(-1));
  assert.equal(row.source,"Reuters");
  assert.equal(row.title,"Test");
  assert.equal(row.syndicated,true);
  for(const s of ["",source.replace("Reuters","Other"),source.replace("reuters.com","other.org")])
    assert.equal(parseNews(xml(g,s),feeds.at(-1)).length,0);
  assert.equal(parseNews(xml(rthk,source),feeds.at(-1)).length,0);
});
test("Transport Department messages prioritise MTR notices",()=>{
  const rows=parseTraffic("<list><message><CONTENT_EN>Road</CONTENT_EN></message><message><INCIDENT_DETAIL_EN>MTR service</INCIDENT_DETAIL_EN></message></list>");
  assert.equal(rows[0].text,"MTR service");
  assert.deepEqual(parseTraffic("<list/>"),[]);
  assert.throws(()=>parseTraffic("<error/>"));
  assert.throws(()=>parseTraffic("<list><message/></list>"));
});
test("GET /api/news isolates failures and merges a repeated article",async t=>{
  t.mock.method(globalThis,"fetch",async url=>{
    if(url.includes("rthk.hk")) return new Response(xml());
    throw Error("Test outage");
  });
  const res=await news();
  const data=await res.json();
  assert.equal(data.items.length,1);
  assert.equal(data.status.filter(s=>s.count===null).length,feeds.length-2);
  assert.ok(data.items[0].tags.includes("Finance"));
  assert.match(res.headers.get("Vercel-CDN-Cache-Control"),/300/);
});
test("GET /api/conditions can lose one service without losing everything",async t=>{
  t.mock.method(globalThis,"fetch",async url=>{
    if (url.includes("trafficnews")) return new Response("<list/>");
    if (url.includes("warnsum")) return Response.json({});
    if (url.includes("rhrread")) return Response.json({temperature:{recordTime:new Date().toISOString(),
      data:[{value:23,place:"Hong Kong Observatory"}]},icon:[60]});
    if (url.includes("line=AEL")) return Response.json({status:1,isdelay:"Y"});
    return new Response("Unavailable",{status:500});
  });
  const result=await (await weather()).json();
  assert.equal(result.weather.temperature,23);
  assert.equal(result.weather.high,null);
  assert.deepEqual(result.weather.warnings,[]);
  assert.deepEqual(result.road,[]);
  assert.equal(result.mtr.length,1);
});
test("context query accepts bounded headline terms only",async t=>{
  const request=q=>new Request("https://example.org/api/context?q="+encodeURIComponent(q));
  const f=t.mock.method(globalThis,"fetch",async ()=>new Response("<rss><channel/></rss>"));
  assert.equal((await context(request("site:example.org"))).status,400);
  assert.equal(f.mock.callCount(),0);
  assert.equal((await context(request("central bank"))).status,200);
  assert.equal(new URL(f.mock.calls[0].arguments[0]).hostname,"news.google.com");
});
test("overlarge upstream responses are rejected",async t=>{
  t.mock.method(globalThis,"fetch",async ()=>new Response("x".repeat(1800001)));
  await assert.rejects(download("https://example.org"),/too large/);
});

import { otherCoverage } from "../lib/briefing.js";
import { takeaway } from "../lib/stories.js";
import { caseStudies, editions } from "../lib/cases.js";
test("article comparison limits repeated sources and generic market matches",()=>{
  const item={title:"KMB fares rise after fuel costs increase",source:"RTHK English",url:"a"};
  const pool=["SCMP","SCMP","BBC News","The Guardian","Associated Press"].map((source,i)=>({source,url:String(i),title:"KMB fares rise in January "+i}));
  assert.deepEqual(otherCoverage(item,pool).map(x=>x.source),["SCMP","BBC News","The Guardian"]);
  assert.equal(otherCoverage(item,[{source:"SCMP",title:"Markets rise as prices increase",url:"b"}]).length,0);
  assert.equal(takeaway({title:"Rates",summary:"The U.S. Fed raised rates. More changes may follow."}),"The U.S. Fed raised rates.");
});
test("each edited story links at least three distinct sources including the original",()=>{
  for(const item of caseStudies){
    const {sources}=editions[item.url];
    assert.ok(new Set(sources.map(x=>new URL(x[2]).hostname)).size>=3);
    assert.ok(sources.some(x=>x[2]===item.url));
  }
});
test("new feeds require matching domains and AP attribution",()=>{
  const feed=name=>feeds.find(x=>x[0]===name);
  for(const [source,domain] of [["Hong Kong Free Press","hongkongfp.com"],["HK Government","www.info.gov.hk"],["The Guardian","www.theguardian.com"]]){
    assert.equal(parseNews(xml("https://"+domain+"/story"),feed(source)).length,1);
    assert.equal(parseNews(xml("https://"+domain+".example.org/story"),feed(source)).length,0);
  }
  const url="https://news.google.com/rss/articles/xyz";
  assert.equal(parseNews(xml(url,'<source url="https://apnews.com">AP News</source>'),feed("Associated Press")).length,1);
  assert.equal(parseNews(xml(url,'<source url="https://reuters.com">AP News</source>'),feed("Associated Press")).length,0);
});
