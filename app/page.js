"use client";

import { useState } from "react";
import { ArrowRight, NotebookPen } from "lucide-react";
import { usePulse } from "../components/usePulse.js";
import { Header, Settings, Modal } from "../components/Chrome.jsx";
import Weather from "../components/Weather.jsx";
import Launchpad, { Priorities } from "../components/Launchpad.jsx";
import News from "../components/News.jsx";
import Deck from "../components/Deck.jsx";
import Events, { DailyQuote, EventLink } from "../components/Events.jsx";
import Daily from "../components/Daily.jsx";

export default function Page() {
  const pulse=usePulse();
  const [page,setPage]=useState("Today");
  const [settings,setSettings]=useState(false);
  const [revision,setRevision]=useState(0);
  function move(name, capture=false) {
    setPage(name);
    window.scrollTo(0,0);
    if (capture) requestAnimationFrame(()=>document.getElementById("idea-input")?.focus());
  }
  return <>
    <Header page={page} move={move} settings={()=>setSettings(true)} pulse={pulse}/>
    <main className="wrap" key={revision}>
      {pulse.warning && <p role="alert" className="cache-status">{pulse.warning}</p>}
      {page==="Today" && <Weather now={pulse.now} conditions={pulse.conditions} refreshing={pulse.refreshing} offline={pulse.offline}/>}
      {pulse.state ? <>
        {page==="Today" && <DailyQuote day={pulse.state.day}/>}
        {page==="Today" && <div className="today-layout">
          <div className="morning-column"><EventLink pulse={pulse} open={()=>move("Events")}/>
          <News pulse={pulse} home more={()=>move("News")}/></div>
          <aside>
            <Daily key={pulse.state.day} pulse={pulse}/>
            <Priorities state={pulse.state} update={pulse.update}/>
            <button id="capture" className="capture panel" onClick={()=>move("Focus",true)}>
              <NotebookPen size={19}/>Capture an idea<ArrowRight size={17}/>
            </button>
          </aside>
        </div>}
        {page==="Events" && <Events pulse={pulse}/>}
        {page==="News" && <News pulse={pulse}/>}
        {page==="Focus" && <Launchpad pulse={pulse}/>}
        {page==="Study Deck" && <Deck key={pulse.state.day} pulse={pulse} news={()=>move("News")}/>}
        <footer>Morning Pulse HK <span>·</span> <button onClick={()=>setSettings(true)}>Settings & backups</button></footer>
      </> : <p className="empty" role="status">Opening your dashboard…</p>}
    </main>
    {settings && <Settings pulse={pulse} close={()=>setSettings(false)} imported={()=>{
      setRevision(v=>v+1); setSettings(false); move("Today");
    }}/>}
    {pulse.manual && <Modal title="Copy your prompt" close={()=>pulse.setManual("")}>
      <p>Copy the text below and paste it into ChatGPT.</p>
      <textarea className="field" rows={8} readOnly aria-label="Prompt" onFocus={e=>e.target.select()} value={pulse.manual}/>
    </Modal>}
    {!settings && pulse.message && <div className="toast" role="status">{pulse.message}</div>}
  </>;
}
