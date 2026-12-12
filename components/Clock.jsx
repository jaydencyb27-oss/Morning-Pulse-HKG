import { useState, useEffect } from "react";

const hkt = new Intl.DateTimeFormat("en-GB", {
  hour:"2-digit", minute:"2-digit", second:"2-digit", hourCycle:"h23", timeZone:"Asia/Hong_Kong"
});

export default function Clock() {
  const [value,setValue] = useState("--:--:--");
  useEffect(() => {
    let timer;
    function tick() {
      clearTimeout(timer);
      if (document.hidden) return;
      const now = Date.now();
      setValue(hkt.format(now));
      timer = setTimeout(tick,1000 - now % 1000);
    }
    tick();
    document.addEventListener("visibilitychange",tick);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange",tick);
    };
  },[]);
  return <time className="hk-clock" aria-label={"Hong Kong time "+value}>{value.slice(0,5)}<span>{value.slice(5)}</span><small>HKT</small></time>;
}
