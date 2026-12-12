"use client";
import { useEffect, useState } from "react";

const MINE = process.env.NEXT_PUBLIC_BUILD_ID;

/** Tells the person when a newer version of the app has been published, so nobody keeps using an old copy by accident. */
export default function UpdateBanner() {
  const [stale, setStale] = useState(false);
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !MINE) return;
    let stop = false;
    const check = async () => {
      try {
        const r = await fetch("/version", { cache: "no-store" });
        if (!r.ok) return;
        const j = (await r.json()) as { id?: string };
        if (!stop && j.id && j.id !== MINE) setStale(true);
      } catch {
        /* offline: nothing to check */
      }
    };
    const onVis = () => document.visibilityState === "visible" && void check();
    void check();
    document.addEventListener("visibilitychange", onVis);
    const t = window.setInterval(check, 5 * 60 * 1000);
    return () => {
      stop = true;
      document.removeEventListener("visibilitychange", onVis);
      window.clearInterval(t);
    };
  }, []);
  if (!stale || hidden) return null;
  return (
    <div role="status" className="no-print fixed inset-x-0 bottom-20 z-50 mx-auto flex w-[calc(100%-1.5rem)] max-w-md items-center gap-3 rounded-2xl border border-line bg-card p-3 shadow-lg">
      <p className="flex-1 text-sm"><strong>A new version is ready.</strong> Refresh to get the latest.</p>
      <button className="btn !min-h-[40px] !px-3" onClick={() => window.location.reload()}>Refresh</button>
      <button className="btn btn-ghost !min-h-[40px] !px-3" aria-label="Dismiss" onClick={() => setHidden(true)}>✕</button>
    </div>
  );
}
