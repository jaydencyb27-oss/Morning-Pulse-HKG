import { useEffect, useRef } from "react";
import { Globe2, Home, ListChecks, Newspaper, Layers, Settings2, RefreshCw, X, Download, Upload, ExternalLink, Smartphone, HardDrive } from "lucide-react";
import Clock from "./Clock.jsx";

const tabs = [["Today",Home],["News",Newspaper],["Events",Globe2],["Focus",ListChecks],["Study Deck",Layers]];
export function Header({ page, move, settings, pulse }) {
  return <header className="top"><div className="wrap header">
    <button className="brand inline-flex items-center" onClick={()=>move("Today")}>
      <img src="/mark.svg" alt="" width="39" height="39"/><span>Morning Pulse <b>HK</b></span>
    </button>
    <nav aria-label="Main">{tabs.map(([name,Icon]) => <button key={name} aria-current={page === name ? "page" : undefined}
      onClick={()=>move(name)}><Icon size={18}/>{name}</button>)}</nav>
    <div className="toolbar flex items-center">
      {pulse.offline && <span className="offline-label">Offline</span>}{page!=="Today" && <Clock/>}
      <button className="icon" disabled={pulse.refreshing} onClick={()=>pulse.refresh()} aria-label="Refresh live data" title="Refresh live data">
        <RefreshCw className={pulse.refreshing ? "turn" : ""} size={18}/>
      </button>
      <button className="icon" onClick={settings} aria-label="Settings and backups" title="Settings and backups"><Settings2 size={21}/></button>
    </div>
  </div></header>;
}
export function Modal({ title, close, children, wide = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  return <dialog className={wide ? "reading-sheet" : ""} ref={ref} aria-label={title} onCancel={close} onClick={e=>{if(e.target===ref.current)close();}}>
    <div className="dialog-body">
      <div className="flex items-center justify-between gap-2"><h2>{title}</h2>
        <button className="icon" aria-label="Close" onClick={close}><X size={20}/></button>
      </div>
      {children}
    </div>
  </dialog>;
}
export function Settings({ pulse, close, imported }) {
  const file = useRef();
  return <Modal title="Settings & backups" close={close}>
    <h3><HardDrive size={18}/> Personal data</h3>
    <p>Priorities, ideas, saved articles and study progress live in this browser. A backup includes your private notes in plain text.</p>
    <div className="flex gap-2 flex-wrap my-4">
      <button className="primary" onClick={pulse.exportFile}><Download size={16}/> Export JSON</button>
      <button className="secondary" onClick={()=>file.current.click()}><Upload size={16}/> Import JSON</button>
      <input ref={file} type="file" hidden accept="application/json,.json" onChange={async e=>{
        const f=e.target.files?.[0]; e.target.value="";
        if(await pulse.importFile(f)) imported();
      }}/>
    </div>
    <p className="small">Import replaces the current device’s data after confirmation. Export first if you want to keep a copy.</p>
    <h3><Smartphone size={18}/> Install on iPhone</h3>
    <p>Open this site in Safari. Tap Share, then Add to Home Screen. Turn on Open as Web App if offered and tap Add.</p>
    <h3>Daily schedule</h3>
    <p>Priorities and daily activities refresh at 4:00 am Hong Kong time. Ideas, saved stories and your deck stay here.</p>
    <h3>ChatGPT Plus</h3>
    <p>Copy a prompt and paste it into <a className="link" target="_blank" rel="noreferrer" href="https://chatgpt.com/">ChatGPT <ExternalLink size={13}/></a>. No API key or automatic uploads.</p>
    {pulse.message && <p role="status" className="callout">{pulse.message}</p>}
  </Modal>;
}
