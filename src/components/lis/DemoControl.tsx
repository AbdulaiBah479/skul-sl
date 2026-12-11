"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { demoData } from "@/lib/lis/demo";
import { demoStore } from "@/lib/lis/extras";
import { clearClass, replaceAll, resetLis, useLis } from "@/lib/lis/store";
import { summarise } from "@/lib/lis/engine";

/** Load or remove the sample learner and classes. Asks first if the learner already has real results on this device. */
export default function DemoControl() {
  const on = demoStore.use();
  const p = useLis();
  const router = useRouter();
  const [confirm, setConfirm] = useState(false);
  const hasReal = !on && summarise(p).tested > 0;
  const load = () => {
    const d = demoData();
    replaceAll(d.me, d.list);
    demoStore.set(() => true);
    router.push("/lis");
  };
  const exit = () => {
    resetLis();
    clearClass();
    demoStore.set(() => false);
    setConfirm(false);
  };
  if (on) {
    return (
      <div className="card p-4">
        <p className="font-bold">Demo mode is on</p>
        <p className="mt-1 text-sm text-muted">You are looking at made-up learners, not real children. Turn it off to clear them from this device.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button className="btn" onClick={() => router.push("/lis")}>Open the learner view</button>
          <button className="btn btn-ghost" onClick={() => router.push("/lis/teacher")}>Open the teacher view</button>
          <button className="btn btn-ghost" onClick={() => router.push("/lis/head")}>Open the headteacher view</button>
          <button className="btn btn-ghost" onClick={exit}>Turn demo mode off</button>
        </div>
      </div>
    );
  }
  return (
    <div className="card p-4">
      {hasReal && !confirm ? (
        <>
          <p className="text-sm">This device already has real results. Loading the demo will replace them. Save your progress code first if you want to keep them.</p>
          <button className="btn mt-3" onClick={() => setConfirm(true)}>I understand, continue</button>
        </>
      ) : (
        <button className="btn" onClick={load}>Load the sample class</button>
      )}
    </div>
  );
}
