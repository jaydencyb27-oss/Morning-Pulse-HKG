import { useState } from "react";
import { CircleCheckBig, Lightbulb, Plus, Check, ArrowRight, Trash2, ChevronDown, Rocket, NotebookPen, ExternalLink } from "lucide-react";
import { structure, critique } from "../lib/learning.js";
import { stamp } from "../lib/time.js";


export function CheckBox({ done, toggle, label, disabled }) {
  return <button role="checkbox" aria-checked={done} className={"check " + (done ? "checked" : "")} disabled={disabled}
    aria-label={label} onClick={toggle}>{done && <Check size={14} strokeWidth={3}/>}</button>;
}
export function Priorities({ state, update }) {
  const count = state.priorities.filter(p=>p.done).length;
  function change(i,patch) {
    update(s=>({...s,priorities:s.priorities.map((p,j)=>i===j?{...p,...patch}:p)}));
  }
  return <section className="panel pad-card priorities">
    <h3><CircleCheckBig size={20}/>Today’s top 3 <span className="progress">{count} / 3</span></h3>
    <div className="rows">{state.priorities.map((p,i)=>
      <div className="priority" key={i}>
        <CheckBox label={"Complete priority " + (i+1)} done={p.done} disabled={!p.text.trim()} toggle={()=>change(i,{done:!p.done})}/>
        <input aria-label={"Priority " + (i+1)} value={p.text} maxLength={200} placeholder={"Add priority " + (i+1) + "…"}
          className={p.done ? "line-through opacity-60" : ""}
          onKeyDown={e=>{if(e.key==="Enter" && !e.nativeEvent.isComposing)
            (e.currentTarget.parentElement.nextElementSibling?.querySelector("input") || document.getElementById("idea-input") || document.getElementById("capture"))?.focus();}}
          onChange={e=>change(i,{text:e.target.value,done:false})}/>
      </div>)}</div>
    <div className="progress-bars" aria-hidden="true">{[1,2,3].map(n=><i key={n} className={count>=n?"active":""}/>)}</div>
  </section>;
}

function Idea({ note, update, copy }) {
  const [open,setOpen] = useState(false);
  const edit = patch=>update(s=>({...s,ideas:s.ideas.map(n=>n.id===note.id?{...n,...patch}:n)}));
  const out = note.structured && structure(note.text);
  return <article className="panel note">
    <div className="flex items-center justify-between"><time className="small">{stamp(note.at)}</time>
      <button className="icon delete" aria-label="Delete idea" onClick={()=>{
        if (confirm("Delete this idea and its feedback?")) update(s=>({...s,ideas:s.ideas.filter(n=>n.id!==note.id)}));
      }}><Trash2 size={16}/></button>
    </div>
    <p className="whitespace-pre-wrap font-medium">{note.text}</p>
    <div className="flex gap-2 flex-wrap my-4">
      <button className="secondary" aria-expanded={note.structured} onClick={()=>edit({structured:!note.structured})}>⚡ Instant Structure & Checklist</button>
      <button className="secondary" onClick={()=>copy(critique(note.text))}>🧠 Deep Critique in ChatGPT</button>
      <a className="link" target="_blank" rel="noreferrer" href="https://chatgpt.com/">Open ChatGPT <ExternalLink size={14}/></a>
    </div>
    {out && <div className="callout">
      <strong>Goal</strong><p>{out.goal}</p>
      <strong>3 actionable next steps</strong>
      {out.steps.map((step,i)=><div className="step" key={i}>
        <CheckBox done={note.checked[i]} label={step} toggle={()=>edit({checked:note.checked.map((c,j)=>i===j?!c:c)})}/>
        <span className={note.checked[i]?"line-through":""}>{step}</span>
      </div>)}
      <strong>Key risks & questions</strong>
      {out.risks.map((risk,i)=><p key={i}>{risk}</p>)}
    </div>}
    <button className="link" aria-expanded={open} onClick={()=>setOpen(!open)}><NotebookPen size={16}/>Save Feedback {note.feedback && "· Saved"}<ChevronDown size={14}/></button>
    {open && <textarea className="field mt-3" aria-label="Save Feedback" rows={5} maxLength={20000} value={note.feedback}
      onChange={e=>edit({feedback:e.target.value})} placeholder="Paste feedback here. Changes save automatically."/>}
  </article>;
}
export default function Launchpad({ pulse }) {
  const {state,update,copy} = pulse;
  const [open,setOpen] = useState(false);
  function capture() {
    if (!state.draft.trim()) return;
    const note={id:crypto.randomUUID(),at:Date.now(),text:state.draft.trim(),checked:[false,false,false],structured:false,feedback:""};
    update(s=>({...s,draft:"",ideas:[note,...s.ideas]}));
    setOpen(true);
  }
  return <>
    <div className="launch">
      <div className="launch-left">
        <h2><Rocket/>Morning launchpad</h2>
        <div className="core">
          <Priorities state={state} update={update}/>
          <section className="panel pad-card brain">
            <h3><Lightbulb size={21}/>Brain dump</h3>
            <textarea id="idea-input" className="field" rows={3} maxLength={8000} aria-label="Capture a thought" placeholder="What’s on your mind? Capture a thought, problem or idea…"
              value={state.draft} onChange={e=>update({draft:e.target.value})}
              onKeyDown={e=>{if((e.metaKey || e.ctrlKey) && e.key==="Enter")capture();}}/>
            <div className="flex items-center justify-between gap-2">
              <button className="link" aria-expanded={open} onClick={()=>setOpen(!open)}>{open?"Hide ideas":state.ideas.length+" idea"+(state.ideas.length===1?"":"s")}<ArrowRight size={14}/></button>
              <button className="primary" disabled={!state.draft.trim()} onClick={capture}><Plus size={16}/>Save idea</button>
            </div>
          </section>
        </div>
      </div>

    </div>
    {open && <section className="ideas" aria-label="Idea incubator">
      <h2>Idea incubator</h2>
      {!state.ideas.length && <p className="panel empty">Save a thought above to turn it into a checklist or ask ChatGPT for feedback.</p>}
      {state.ideas.map(n=><Idea note={n} key={n.id} update={update} copy={copy}/>)}
    </section>}
  </>;
}
