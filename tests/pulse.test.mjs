import test from "node:test";
import assert from "node:assert/strict";
import { DAY, dayNumber, dailyDate, hkDate, clock } from "../lib/time.js";
import { conditions, guidance, lines, mtrReport } from "../lib/transport.js";
import { wordFor, factFor, taskFor, puzzle, words } from "../lib/daily.js";
import { conceptFor, concepts, choices, structure, critique } from "../lib/learning.js";
import { collect, initial, roll, restore, grade, queue } from "../lib/state.js";
import { categories, validLink, classify, timeline, related, learningPrompt } from "../lib/stories.js";

const now = Date.parse("2026-12-12T08:10:00+08:00");
const day = dayNumber(now);
const fresh = () => roll(initial(),day);
const example = {
  source:"BBC News", syndicated:false, date:new Date(now).toISOString(), url:"https://www.bbc.com/news/articles/test",
  title:"Central bank rate cut", summary:"Borrowing costs fall.", tags:["Global","Finance"], notes:"My note"
};

test("Hong Kong daily rollover at 04:00, including New Year",()=>{
  const before=Date.parse("2026-12-31T19:59:59.999Z");
  assert.equal(clock(before),"03:59");
  assert.equal(hkDate(before),"2027-01-01");
  assert.equal(dailyDate(dayNumber(before)),"2026-12-31");
  assert.equal(dailyDate(dayNumber(before+1)),"2027-01-01");
});
test("only the daily checklist and activities reset",()=>{
  const data=fresh();
  data.priorities[0]={text:"Keep until morning",done:true};
  data.draft="Ongoing idea";
  data.saved.push(example);
  data.task="Walk";
  data.game={start:now,answer:"8"};
  const clone=restore(JSON.stringify(data),day);
  assert.deepEqual(clone,data);
  const next=roll(clone,day+1);
  assert.equal(next.priorities[0].text,"");
  assert.equal(next.game,null);
  assert.equal(next.task,"");
  assert.equal(next.draft,data.draft);
  assert.deepEqual(next.saved,data.saved);
  assert.equal(next.deck.length,2);
});
test("the last seven days include daily words across a gap",()=>{
  const data=roll(fresh(),day+10);
  assert.equal(queue(data,"week").length,7);
  assert.equal(data.deck.length,11);
  assert.equal(roll(data,day+365).deck.length,words.length);
  assert.equal(roll(data,day+10).deck.length,11);
});
test("mastery intervals, repeated concepts, due and weekly filters",()=>{
  let data=collect(fresh(),"c1",day);
  data=collect(data,"c1",day);
  assert.equal(data.deck.length,2);
  for(const interval of [1,3,7,14,30,30]){
    data=grade(data,"c1",true,true);
    assert.equal(data.deck[0].due,day+interval);
  }
  assert.equal(queue(data,"due").length,1);
  assert.deepEqual(data.quiz,{total:6,right:6,streak:6,best:6});
  data=grade(data,"c1",false,true);
  assert.equal(data.quiz.streak,0);
  assert.equal(data.quiz.best,6);
  assert.equal(data.deck[0].due,day);
  assert.equal(grade(data,"c1",true,false).quiz.total,7);
  assert.equal(queue(roll(data,day+7),"week").some(x=>x.id==="c1"),false);
});
test("JSON restores feedback and annotated articles without admitting malformed values",()=>{
  const data=fresh();
  data.ideas=[{text:"First idea",at:now,id:"a",checked:[false,true,false],structured:true,feedback:"Saved feedback"}];
  data.saved.push({...example});
  assert.deepEqual(restore(JSON.stringify(data),day),data);
  for(const url of ["javascript:alert(1)","https://bbc.com.bad.test/x","https://bbc.com@bad.test/news"]){
    data.saved[0].url=url;
    assert.throws(()=>restore(JSON.stringify(data),day));
  }
  data.saved=[];
  data.deck[0].id="unknown";
  assert.throws(()=>restore(JSON.stringify(data),day));
  assert.throws(()=>restore("{}",day));
});
test("daily choices stay stable and quizzes always have exactly one correct option",()=>{
  for(let n=day;n<day+100;n++){
    assert.notEqual(wordFor(n).id,wordFor(n+1).id);
    assert.notEqual(factFor(n).meaning,factFor(n+1).meaning);
    for(const card of [puzzle(n),wordFor(n),...concepts]){
      const result=choices(card,"day"+n);
      assert.equal(new Set(result.answers).size,3);
      assert.equal(result.answers.filter(x=>x===result.answer).length,1);
      assert.deepEqual(choices(card,"day"+n),result);
    }
  }
});
test("note structure preserves stated actions and extracts questions",()=>{
  const raw="I want to learn Spanish. Read a chapter. Practise aloud. Who could test me?";
  const idea=structure(raw);
  assert.equal(idea.goal,"Learn Spanish.");
  assert.equal(idea.steps.length,3);
  assert.equal(idea.steps[0],"Read a chapter.");
  assert.ok(idea.risks.includes("Who could test me?"));
  assert.match(critique(raw),/stress-test/);
  assert.ok(critique(raw).includes(raw));
  assert.equal(structure("Idea:").steps.length,3);
  assert.ok(learningPrompt(example).includes(example.url));
});
test("categories can overlap and concepts match a financial mechanism",()=>{
  const tags=classify("Hong Kong government approves new banking policy for firms","Hong Kong");
  for (const t of ["Finance","Business","Politics","Hong Kong"]) assert.ok(tags.includes(t));
  assert.ok(tags.every(t=>categories.includes(t)));
  assert.equal(conceptFor(example).term,"Interest rates");
  assert.equal(validLink("https://news.bbc.co.uk/a","BBC News"),true);
});
test("timeline uses earlier dated matches and omits weak or unrelated reports",()=>{
  const make=(index,title)=>({...example,url:"https://www.bbc.com/a"+index,title,date:new Date(now+index*DAY).toISOString()});
  const others=[make(-2,"Central bank policy"),make(1,"Central bank meeting"),make(-1,"Central bank votes"),make(-3,"Other event")];
  assert.deepEqual(timeline(example,others).map(x=>x.title),["Central bank policy","Central bank votes",example.title]);
  assert.equal(timeline(example,[]).length,1);
  assert.equal(related(example,[example,...others]).length,3);
});

const time=new Date(now).toISOString();
const reading=value=>({recordTime:time,data:[{place:"Other",value:42},{place:"Hong Kong Observatory",value}]});
const observation={temperature:reading(26),humidity:reading(92),icon:[51]};
const forecast={weatherForecast:[{forecastDate:"20261213",forecastMaxtemp:{value:27},forecastMintemp:{value:21}}]};
const local={forecastDesc:"Sunny periods.",updateTime:time};
test("HKO readings use the Observatory and an accurately dated forecast",()=>{
  const w=conditions(observation,forecast,{},local,now);
  assert.equal(w.temperature,26);
  assert.equal(w.humidity,92);
  assert.equal(w.high,27);
  assert.equal(w.low,21);
  assert.equal(w.forecastDate,"20261213");
  assert.match(guidance(w),/quick-drying/);
  assert.equal(taskFor(day,w).location,"Outdoors");
});
test("showers and warnings move the daily task indoors and cancelled alerts disappear",()=>{
  const warnings={rain:{name:"Rainstorm Warning",code:"WRAIN",type:"Amber",actionCode:"ISSUE"},
    tc:{name:"Tropical Cyclone",code:"WTCSGNL",actionCode:"CANCEL"},
    past:{name:"Thunderstorm",code:"WTS",expireTime:new Date(now-1).toISOString()}};
  const w=conditions(observation,forecast,warnings,local,now);
  assert.equal(w.warnings.length,1);
  assert.match(w.warnings[0].name,/Amber/);
  assert.match(guidance(w),/warning instructions/);
  assert.equal(taskFor(day,w).location,"Indoors");
  assert.equal(conditions(observation,forecast,{}, {...local,forecastDesc:"A few showers."},now).wet,true);
});
test("an unavailable or old report does not become an all-clear",()=>{
  const w=conditions(observation,forecast,null,local,now+DAY);
  assert.equal(w.temperature,null);
  assert.equal(w.warnings,null);
  assert.equal(taskFor(day,w).location,"Indoors");
  assert.equal(mtrReport(null,lines[0]),null);
  assert.equal(mtrReport({status:0,message:"Data unavailable"},lines[0]),null);
  assert.equal(mtrReport({status:1,isdelay:"Y"},lines[0]).alert,"Delays reported");
  assert.equal(mtrReport({status:1,data:{"AEL-HOK":{}},sys_time:"2026-12-12 08:09:00"},lines[0],now).alert,"");
  assert.equal(mtrReport({status:1,data:{"AEL-HOK":{}},sys_time:"2026-12-12 07:00:00"},lines[0],now),null);
});
test("a dated local forecast range takes precedence over tomorrow's outlook",()=>{
  const period={...local,forecastPeriod:"Weather forecast for Hong Kong (Saturday, 12 Dec 2026)",
    forecastDesc:"Temperatures will range between 17 and 24 degrees."};
  const w=conditions(observation,forecast,{},period,now);
  assert.deepEqual([w.low,w.high,w.forecastDate],[17,24,"20261212"]);
  assert.equal(conditions(observation,forecast,{}, {...period,forecastPeriod:"Today and tomorrow"},now).forecastDate,"20261213");
  const rain={endTime:time,data:[{place:"Test",max:2}]};
  assert.match(guidance(conditions({...observation,rainfall:rain},forecast,{},local,now)),/umbrella/);
});
