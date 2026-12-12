import { useEffect, useState } from "react";
import { Check, ExternalLink, Play, Volume2, Timer, BookOpen, Globe2, Puzzle, MapPin } from "lucide-react";
import { words, wordFor, factFor, taskFor, puzzle } from "../lib/daily.js";
import { Modal } from "./Chrome.jsx";
import { collect } from "../lib/state.js";
import { Question } from "./Deck.jsx";
import { choices } from "../lib/learning.js";

function Game({ day, game, update }) {
  const [time,setTime] = useState(Date.now);
  const p = puzzle(day);
  const { answer, answers } = choices(p, String(day));
  const remaining = game ? Math.max(0,Math.ceil((game.start+30000-time)/1000)) : 30;
  const finished = game && (game.answer !== null || remaining===0);
  useEffect(()=>{
    if (!game || finished) return;
    const id=setInterval(()=>setTime(Date.now()),250);
    return ()=>clearInterval(id);
  },[game,finished]);
  return <>
    <h3><Timer size={17}/>30-second brain game</h3>
    {!game ? <>
      <p>One quick puzzle. See if you can solve it before the clock runs out.</p>
      <button className="primary" onClick={()=>{const start=Date.now(); setTime(start); update({game:{start,answer:null}});}}><Play size={15}/> Start game</button>
    </> : <>
      <p>{p.question}</p>
      {!finished && <div className="flex gap-2 items-center">
        {answers.map(x=><button className="secondary" key={x} onClick={()=>{
          if(Date.now() < game.start+30000) update({game:{...game,answer:x}});
          setTime(Date.now());
        }}>{x}</button>)}
        <strong>{remaining}s</strong>
      </div>}
      {finished && <p role="status"><b>{game.answer === answer ? "Correct!" : game.answer === null ? "Time’s up." : "Not quite."} {answer}.</b> {p.explanation}</p>}
    </>}
  </>;
}
export default function Daily({ pulse }) {
  const { state, update, conditions, notify } = pulse;
  const [tab,setTab] = useState(0);
  const [practice,setPractice] = useState(null);
  const { day,game }=state;
  const word=wordFor(day), fact=factFor(day), task=taskFor(day,conditions?.weather);
  const done=task.title===state.task;
  function speak(card) {
    if (!window.speechSynthesis) { notify("Voice playback unavailable. Use the pronunciation guide."); return; }
    const sound=new SpeechSynthesisUtterance(card.term);
    sound.lang="en-GB";
    sound.rate=0.88;
    sound.onerror=()=>notify("Voice playback unavailable on this device.");
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(sound);
  }
  function nextWord() {
    const current=words.indexOf(practice);
    const next=words[(current+1)%words.length];
    update(s=>collect(s,next.id,s.day));
    setPractice(next);
  }
  return <><section className={"daily panel theme-"+tab}>
    <div className="spark-content">
      {tab===0 && <>
        <img width="124" height="105" className="books" alt="" src="/books.svg"/>
        <div className="eyebrow">Word of the day</div>
        <h3 className="term"><button aria-haspopup="dialog" onClick={()=>setPractice(word)}>{word.term}</button></h3>
        <button className="phonetic" onClick={()=>speak(word)} title="Hear pronunciation">{word.sound}<Volume2 size={15}/></button>
        <p>{word.meaning}</p>
        <p className="example">{word.example}</p>
        <button aria-haspopup="dialog" className="word-action" onClick={()=>setPractice(word)}>
          Try it in context <span aria-hidden="true">→</span>
        </button>
      </>}
      {tab===1 && <><div className="eyebrow">Random fact</div>
        <h3 className="term">{fact.term}</h3><p>{fact.meaning}</p>
        <a className="link" href={fact.url} target="_blank" rel="noreferrer">Source · {fact.source} <ExternalLink size={13}/></a></>}
      {tab===2 && <Game day={day} game={game} update={update}/>}
      {tab===3 && <><div className="eyebrow">HK task · {task.location}</div>
        <h3 className="term">{task.title}</h3><p>{task.body}</p>
        <button className="link" aria-pressed={done} onClick={()=>update({task:done?"":task.title})}>
          <Check size={16}/>{done?"Completed · Undo":"Mark complete"}
        </button></>}
    </div>
    <div className="daily-tabs" aria-label="Daily activities">{[["Word",BookOpen],["Fact",Globe2],["Game",Puzzle],["HK task",MapPin]].map(([label,Icon],i)=>
      <button key={label} aria-pressed={tab===i} onClick={()=>setTab(i)}><Icon size={15}/>{label}</button>)}
    </div>
  </section>
  {practice && <Modal wide title={practice===word?"Word of the day":"Word practice"} close={()=>setPractice(null)}>
    <div className="practice" key={practice.id}>
      <div className="word-hero">
        <img width="114" height="97" className="books" alt="" src="/books.svg"/>
        <div className="eyebrow">{practice.field}</div>
        <h2 className="term">{practice.term}</h2>
        <button className="phonetic" onClick={()=>speak(practice)} aria-label="Hear pronunciation">{practice.sound}<Volume2 size={16}/></button>
        <p>{practice.meaning}</p>
      </div>
      <h3>In everyday English</h3>
      <p>{practice.example}</p>
      <div className="phrase"><span className="eyebrow">Useful phrase</span><p>“{practice.usage}”</p></div>
      <h3>Quick check</h3>
      <Question card={practice} seed={String(day)}/>
      <div className="practice-next">
        <span><Check size={15}/> In Study Deck</span>
        <button className="link" onClick={nextWord}>Next word →</button>
      </div>
    </div>
  </Modal>}
  </>;
}
