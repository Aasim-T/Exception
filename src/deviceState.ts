import {useCallback, useEffect, useRef, useState} from "react";

// Apply edits to the latest stored value, never merge a stale snapshot.
// Web Locks serialize the read/modify/write across same-origin tabs.
export function useDeviceState<T>(key:string, decode:(raw:string|null)=>T, fallback:T) {
  const [initial] = useState(()=>{
    try { return {value:decode(localStorage.getItem(key)), failed:false}; }
    catch { return {value:fallback, failed:true}; }
  });
  const [value,set]=useState(initial.value);
  const [failed,markFailed]=useState(initial.failed);
  const offline=useRef(initial.failed);
  const pending=useRef(0);
  const fail=useCallback(()=>{offline.current=true; markFailed(true);},[]);
  const read=useCallback(()=>decode(localStorage.getItem(key)),[decode,key]);
  useEffect(()=>{
    const refresh=()=>{
      if (offline.current || pending.current) return;
      try { set(read()); } catch { fail(); }
    };
    const onStorage=(e:StorageEvent)=>{if(e.key===key || e.key===null) refresh();};
    window.addEventListener("storage",onStorage);
    window.addEventListener("focus",refresh);
    return ()=>{
      window.removeEventListener("storage",onStorage);
      window.removeEventListener("focus",refresh);
    };
  },[key,read,fail]);

  const edit=useCallback((apply:(prev:T)=>T)=>{
    // Preserve responsive controls and in-tab changes when storage is blocked.
    set(apply);
    if (offline.current) return;
    pending.current++;
    function commit(){
      try {
        if (offline.current) return;
        const next=apply(read());
        localStorage.setItem(key,JSON.stringify(next));
        if (pending.current===1) set(next);
      } catch { fail(); }
      finally { pending.current--; }
    }
    const locks=window.navigator.locks;
    if (!locks) { commit(); return; }
    void locks.request("exception:"+key,commit).catch(()=>{
      pending.current--;
      fail();
    });
  },[fail,key,read]);
  return [value,edit,failed] as const;
}
