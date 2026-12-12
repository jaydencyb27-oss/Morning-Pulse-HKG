"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { dayNumber, DAY, dailyDate } from "../lib/time.js";
import { applyFeed } from "../lib/follow.js";
import { initial, roll, restore, STORAGE, NEWS_CACHE, validStory } from "../lib/state.js";

export function usePulse() {
  const [now,setNow] = useState(null);
  const [state,setState] = useState(null);
  const [warning,setWarning] = useState("");
  const [manual,setManual] = useState("");
  const [message,setMessage] = useState("");
  const [conditions,setConditions] = useState(null);
  const [brief,setBrief] = useState(null);
  const [refreshing,setRefreshing] = useState(true);
  const [offline,setOffline] = useState(false);
  const [cached,setCached] = useState(false);
  const [failure,setFailure] = useState(false);
  const timer = useRef();
  const blocked = useRef(false);
  const latest = useRef(null);
  const update = useCallback(patch => setState(previous => typeof patch === "function" ?
    patch(previous) : { ...previous, ...patch }), []);
  const notify = useCallback(msg => {
    setMessage(msg);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(""),3600);
  }, []);
  const requests = useRef({});
  const refresh = useCallback(async (all = true) => {
    const fetchOne = async type => {
      if (requests.current[type]) return;
      requests.current[type] = true;
      try {
        const r = await fetch("/api/" + type, { cache:"no-store", signal:AbortSignal.timeout(14000) });
        if (!r.ok) throw Error("Offline");
        const data = await r.json();
        if (type === "conditions") {
          setConditions(data);
        } else {
          setFailure(!data.items.length);
          if (data.items.length) {
            setBrief(data);
            const received=Date.now();
            setState(old=>applyFeed(old,data.items,received));
            setCached(false);
            try { localStorage.setItem(NEWS_CACHE,JSON.stringify(data)); } catch {}
          } else {
            setCached(true);
            setBrief(old => old?.items?.length ? { ...old, status:data.status } : data);
          }
        }
      } catch {
        if (type === "conditions") setConditions(null);
        else { setFailure(true); setCached(true); }
      } finally { requests.current[type] = false; }
    };
    if (all && requests.current.news) return;
    if (all) setRefreshing(true);
    await Promise.all([fetchOne("conditions"), all && fetchOne("news")]);
    if (all) setRefreshing(false);
  }, []);
  useEffect(() => {
    const today = dayNumber();
    let data = roll(initial(),today);
    try {
      const raw = localStorage.getItem(STORAGE);
      if (raw) data = restore(raw,today);
    } catch {
      blocked.current = true;
      setWarning("Could not open your data. Changes are temporary. Export before closing or restore a backup in Settings.");
    }
    try {
      const cache = JSON.parse(localStorage.getItem(NEWS_CACHE));
      if (cache?.items?.length && cache.items.every(validStory) && Date.now()-cache.fetched < 7*DAY) {
        setBrief({ ...cache, status:Array.isArray(cache.status)?cache.status:[] });
        setCached(true);
      }
    } catch {}
    setState(applyFeed(data,[],Date.now()));
    setNow(Date.now());
    const tick = () => {
      const t = Date.now();
      setNow(t);
      setState(old => old && old.day !== dayNumber(t) ? roll(old,dayNumber(t)) : old);
      setOffline(!navigator.onLine);
    };
    const resume = () => { if (!document.hidden) { tick(); refresh(); } };
    let timerId;
    const alignToMinute = () => {
      timerId = setTimeout(() => {
        tick();
        alignToMinute();
      }, 60000 - Date.now() % 60000);
    };
    alignToMinute();
    const railTimer = setInterval(() => { if (!document.hidden) refresh(false); }, 120000);
    const newsTimer = setInterval(() => { if (!document.hidden) refresh(); }, 600000);
    const sync = e => {
      if (e.key === STORAGE && e.newValue && e.newValue !== latest.current) {
        try { latest.current = e.newValue; setState(restore(e.newValue)); } catch {}
      }
    };
    resume();
    window.addEventListener("online",resume);
    window.addEventListener("offline",tick);
    window.addEventListener("storage",sync);
    document.addEventListener("visibilitychange",resume);
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator)
      navigator.serviceWorker.register("/sw.js").catch(() => notify("Offline launch is unavailable in this browser."));
    return () => {
      [railTimer,newsTimer].forEach(clearInterval);
      clearTimeout(timerId);
      clearTimeout(timer.current);
      window.removeEventListener("online",resume);
      window.removeEventListener("offline",tick);
      window.removeEventListener("storage",sync);
      document.removeEventListener("visibilitychange",resume);
    };
  }, [refresh,notify]);

  useEffect(() => {
    if (!state || blocked.current) return;
    const value = JSON.stringify(state);
    if (latest.current === value) return;
    try {
      localStorage.setItem(STORAGE,value);
      latest.current = value;
      setWarning("");
    } catch {
      try {
        localStorage.removeItem(NEWS_CACHE);
        localStorage.setItem(STORAGE,value);
        latest.current = value;
        setWarning("");
      } catch { setWarning("Storage is unavailable or full. Please export a backup before closing."); }
    }
  }, [state]);

  function exportFile() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(state)], { type:"application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "morning-pulse-" + dailyDate(state.day) + ".json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url),60000);
  }
  async function importFile(file) {
    if (!file) return;
    try {
      if (file.size > 10000000) throw Error();
      const data = restore(await file.text());
      if (!window.confirm("Replace this device’s data with " + data.saved.length + " stories, " + data.ideas.length +
        " ideas, " + data.topics.length + " followed topics and " + data.deck.length + " cards? Export your current data first if you want to keep it.")) return;
      blocked.current = false;
      latest.current = null;
      setState(applyFeed(data,brief?.items || [],Date.now()));
      notify("Backup imported.");
      return true;
    } catch { notify("Invalid or oversized backup. Your data is unchanged."); return false; }
  }
  async function copy(value) {
    try {
      await navigator.clipboard.writeText(value);
      notify("Prompt copied. Paste it into ChatGPT.");
    } catch { setManual(value); }
  }

  const fresh = conditions && !offline && now-conditions.fetched < 5*60000 ? conditions : null;
  return { now,state,update,offline,warning,notify,message,manual,setManual,copy,refresh,refreshing,conditions:fresh,
    brief,cached: cached || offline || now-brief?.fetched > 15*60000,failure,exportFile,importFile };
}
