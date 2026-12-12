import { useState } from "react";
import { Layers, Trophy, Flame, RotateCcw, ArrowRight, Check, ListChecks, CalendarDays, BookOpen } from "lucide-react";
import { catalog, choices } from "../lib/learning.js";
import { queue, grade } from "../lib/state.js";
import { dailyDate } from "../lib/time.js";

export function Question({ card, seed, onAnswer }) {
  const [selection,setSelection]=useState(null);
  const {prompt,answer,answers}=choices(card,seed);
  return <div className="question">
    <strong>{prompt}</strong>
    {answers.map(opt=><button key={opt} disabled={selection!==null}
      className={selection!==null && opt===answer ? "correct" : opt===selection ? "incorrect" : ""}
      onClick={()=>{setSelection(opt); onAnswer?.(opt===answer);}}>
      {opt}{selection!==null && opt===answer && <Check size={16}/>}
    </button>)}
    {selection!==null && <p role="status"><b>{selection===answer?"Correct.":"Not quite."}</b> {card.reason || card.meaning}</p>}
  </div>;
}
function Review({ run, setRun, update }) {
  const [index,setIndex]=useState(0);
  const [score,setScore]=useState(0);
  const [answered,setAnswered]=useState(false);
  const [show,setShow]=useState(false);
  const card=catalog[run.ids[index]];
  const multiple=run.mode==="quiz";
  function gradeNow(value) {
    if (answered) return;
    setAnswered(true);
    if (value) setScore(old=>old+1);
    update(s=>grade(s,card.id,value,multiple));
  }
  function advance() {
    setIndex(i=>i+1); setAnswered(false); setShow(false);
  }
  if (!card) return <div className="panel review text-center">
    <Trophy size={36} className="mx-auto accent"/>
    <h2 className="justify-center">Review complete</h2>
    <p>You {multiple?"answered correctly on":"recalled"} {score} of {run.ids.length} cards.</p>
    <button className="primary" onClick={()=>setRun(null)}>Back to deck</button>
  </div>;
  return <div className="panel review">
    <div className="flex justify-between items-center">
      <span className="eyebrow">{multiple?"Quiz":"Flashcards"} · {index+1} of {run.ids.length}</span>
      <button className="link" onClick={()=>setRun(null)}>End review</button>
    </div>
    {multiple ? <Question key={card.id} card={card} seed={run.seed + card.id} onAnswer={gradeNow}/> : <>
      <div className="flash"><div className="eyebrow">{card.kind}</div>
        <h2>{card.term}</h2>
        {show ? <><p>{card.meaning}</p><p className="example">{card.example}</p></> :
          <button className="secondary" onClick={()=>setShow(true)}>Reveal answer</button>}
      </div>
      {show && !answered && <div className="flex gap-2 flex-wrap">
        <button className="secondary" onClick={()=>gradeNow(false)}><RotateCcw size={16}/>Review again</button>
        <button className="primary" onClick={()=>gradeNow(true)}><Check size={16}/>Got it</button>
      </div>}
    </>}
    {answered && <button className="primary mt-4" onClick={advance}>{index+1===run.ids.length?"See results":"Next card"}<ArrowRight size={15}/></button>}
  </div>;
}

export default function Deck({ pulse:{state,update}, news }) {
  const [filter,setFilter]=useState("week");
  const [run,setRun]=useState(null);
  const cards=queue(state,filter);
  const start=mode=>setRun({mode,ids:cards.map(c=>c.id),seed:String(Date.now())});
  const q=state.quiz;
  return <section className="deck">
    <h1>Study Deck</h1>
    <p className="muted">Daily words and concepts you’ve opened, with the earliest reviews first.</p>
    <div className="stats">
      <div className="panel"><Layers/><span>Collected</span><b>{state.deck.length}</b></div>
      <div className="panel"><CalendarDays/><span>Due today</span><b>{queue(state,"due").length}</b></div>
      <div className="panel"><Trophy/><span>Quiz score</span><b>{q.right} / {q.total}</b></div>
      <div className="panel"><Flame/><span>Mastery streak</span><b>{q.streak} <small>Best {q.best}</small></b></div>
    </div>
    {run ? <Review run={run} setRun={setRun} update={update}/> : <>
      <div className="section-heading">
        <h2><BookOpen/>Weekly review</h2>
        <div className="segmented">{[["week","Last 7 days"],["due","Due"],["all","All cards"]].map(([id,label])=>
          <button key={id} aria-pressed={filter===id} onClick={()=>setFilter(id)}>{label}</button>)}</div>
      </div>
      <div className="panel library">
        <div className="flex flex-wrap gap-3 items-center justify-between">
          <b>{cards.length} {cards.length===1?"card":"cards"}</b>
          <div className="flex gap-2 flex-wrap">
            <button className="secondary" disabled={!cards.length} onClick={()=>start("flash")}><Layers size={16}/>Flashcards</button>
            <button className="primary" disabled={!cards.length} onClick={()=>start("quiz")}><ListChecks size={17}/>Multiple-choice quiz</button>
          </div>
        </div>
        {!cards.length && <div className="empty">Nothing due. <button className="link" onClick={news}>Learn from the news</button></div>}
        {cards.map(c=>{
          const item=catalog[c.id];
          return <details key={c.id}>
            <summary><span>{item.term}</span><span>{item.kind} · {c.due<=state.day?"Due now":"Due "+dailyDate(c.due)}</span></summary>
            <p>{item.meaning}</p><p className="example">{item.example}</p>
            <small>Last collected {dailyDate(c.seen)} · {c.hits} successful reviews of {c.reviews}</small>
          </details>;
        })}
      </div>
      <p className="small mt-4">A correct review schedules the next one in 1, 3, 7, 14 or 30 days. Missed cards are due again now. Your mastery streak counts consecutive correct quiz answers.</p>
    </>}
  </section>;
}
