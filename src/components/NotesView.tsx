"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useCurrent } from "@/lib/account";
import { ACCEPT, MAX_BYTES, addNote, checkFile, deleteNote, notesChanged, useNotes, type Note } from "@/lib/notes";
import { toast } from "@/lib/toast";

const SUBJECTS = ["Mathematics", "English", "Science", "Social Studies", "Other"];
const sizeText = (n: number) => (n < 1048576 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1048576).toFixed(1)} MB`);
const dateText = (t: number) => new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const iconFor = (name: string) => (/\.(png|jpe?g)$/i.test(name) ? "🖼️" : /\.pdf$/i.test(name) ? "📕" : /\.docx$/i.test(name) ? "📘" : /\.pptx$/i.test(name) ? "📙" : "📄");

/** School notes: teachers and school leaders add them, everyone on this device can read them. Saved in this browser only. */
export default function NotesView() {
  const me = useCurrent();
  const { notes, ready, failed } = useNotes();
  const [subject, setSubject] = useState("All");
  const canAdd = !!me && me.role !== "learner";
  const shown = useMemo(() => (subject === "All" ? notes : notes.filter((n) => n.subject === subject)), [notes, subject]);
  return (
    <div className="grid gap-4">
      <p className="rounded-2xl bg-soft p-3 text-sm">
        <strong>Prototype:</strong> notes are saved in this browser only, so they stay on this device. A school database will later let notes reach every learner&apos;s phone. Please do not upload anything private.
      </p>
      {canAdd ? <AddNote authorNick={me.nick} school={me.school} defaultClass={me.cls} /> : (
        <div className="card flex flex-wrap items-center justify-between gap-3 p-4">
          <p className="text-sm">{me ? "Only teachers and school leaders can add notes. Learners can read and download them." : "Log in as a teacher or school leader to add notes. Anyone can read them."}</p>
          <Link href="/account" className="btn no-underline">{me ? "Switch account" : "Log in or create an account"}</Link>
        </div>
      )}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by subject">
        {["All", ...SUBJECTS].map((s) => (
          <button key={s} aria-pressed={subject === s} onClick={() => setSubject(s)} className={`min-h-[40px] rounded-full border px-4 text-sm font-semibold transition-colors ${subject === s ? "border-brand bg-brand text-brand-ink" : "border-line bg-card"}`}>{s}</button>
        ))}
      </div>
      {!ready ? <div className="skeleton h-28" aria-label="Loading notes" /> : failed ? (
        <p className="card p-4 text-sm">This browser is not allowing notes to be saved (private browsing can do this). Try a normal window.</p>
      ) : shown.length === 0 ? (
        <div className="card p-6 text-center">
          <p className="text-3xl" aria-hidden>📓</p>
          <p className="mt-2 font-bold">{notes.length === 0 ? "No notes yet" : "No notes for this subject"}</p>
          <p className="text-sm text-muted">{canAdd ? "Add the first one above." : "Notes from your teacher will appear here."}</p>
        </div>
      ) : (
        <ul className="stagger grid gap-3">{shown.map((n) => <li key={n.id}><NoteCard n={n} canDelete={canAdd} /></li>)}</ul>
      )}
    </div>
  );
}

function AddNote({ authorNick, school, defaultClass }: { authorNick: string; school: string; defaultClass: string }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [cls, setCls] = useState(defaultClass);
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const pick = (f: File | null) => {
    if (!f) { setFile(null); return; }
    const e = checkFile(f);
    setErr(e);
    setFile(e ? null : f);
  };
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 2) { setErr("Give the note a title."); return; }
    if (!text.trim() && !file) { setErr("Write a note, attach a file, or both."); return; }
    setBusy(true);
    try {
      const n: Note = {
        id: crypto.randomUUID(), title: title.trim().slice(0, 80), subject, cls: cls.trim().slice(0, 12), school, author: authorNick, created: Date.now(),
        ...(text.trim() ? { text: text.trim().slice(0, 5000) } : {}),
        ...(file ? { file: { name: file.name.slice(0, 80), type: file.type, size: file.size, blob: file } } : {}),
      };
      await addNote(n);
      notesChanged();
      toast("Note saved.");
      setTitle(""); setText(""); setFile(null); setErr(null); setOpen(false);
    } catch {
      setErr("Could not save the note. This browser may be blocking storage.");
    }
    setBusy(false);
  };
  if (!open) return <button className="btn" onClick={() => setOpen(true)}><span aria-hidden>＋</span> Add a note</button>;
  return (
    <form onSubmit={save} className="card slide-up grid gap-3 p-5" noValidate>
      <h2 className="text-lg font-extrabold">Add a note</h2>
      <div>
        <label htmlFor="nt" className="font-semibold">Title</label>
        <input id="nt" className="input mt-1" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} placeholder="For example Fractions: week 3 notes" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="ns" className="font-semibold">Subject</label>
          <select id="ns" className="input mt-1" value={subject} onChange={(e) => setSubject(e.target.value)}>{SUBJECTS.map((s) => <option key={s}>{s}</option>)}</select>
        </div>
        <div>
          <label htmlFor="nc" className="font-semibold">Class <span className="font-normal text-muted">(optional)</span></label>
          <input id="nc" className="input mt-1" value={cls} onChange={(e) => setCls(e.target.value)} maxLength={12} placeholder="JSS2A" />
        </div>
      </div>
      <div>
        <label htmlFor="nx" className="font-semibold">Note <span className="font-normal text-muted">(optional if you attach a file)</span></label>
        <textarea id="nx" className="input mt-1 h-28" value={text} onChange={(e) => setText(e.target.value)} maxLength={5000} />
      </div>
      <div>
        <p className="font-semibold">File <span className="font-normal text-muted">(optional)</span></p>
        <label
          onDragOver={(e) => { e.preventDefault(); setOver(true); }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); pick(e.dataTransfer.files[0] ?? null); }}
          className={`mt-1 flex cursor-pointer flex-col items-center gap-1 rounded-2xl border-2 border-dashed p-5 text-center transition-colors ${over ? "border-brand bg-good" : "border-line bg-bg"}`}>
          <span className="text-3xl" aria-hidden>{file ? iconFor(file.name) : "⬆️"}</span>
          <span className="font-semibold">{file ? file.name : "Tap to choose a file, or drop it here"}</span>
          <span className="text-xs text-muted">{file ? sizeText(file.size) : `PDF, Word, PowerPoint, text, PNG or JPG, up to ${MAX_BYTES / 1048576} MB`}</span>
          <input type="file" accept={ACCEPT} className="sr-only" onChange={(e) => pick(e.target.files?.[0] ?? null)} aria-label="Choose a file to attach" />
        </label>
        {file && <button type="button" className="mt-2 text-sm font-semibold underline" onClick={() => setFile(null)}>Remove the file</button>}
      </div>
      {err && <p role="alert" className="shake rounded-xl bg-bad p-3 text-sm font-semibold">{err}</p>}
      <div className="flex gap-2">
        <button className="btn" disabled={busy}>{busy ? "Saving…" : "Save note"}</button>
        <button type="button" className="btn btn-ghost" onClick={() => { setOpen(false); setErr(null); }}>Cancel</button>
      </div>
    </form>
  );
}

function NoteCard({ n, canDelete }: { n: Note; canDelete: boolean }) {
  const [url, setUrl] = useState<string | null>(null);
  const [sure, setSure] = useState(false);
  const isImg = !!n.file && /^image\/(png|jpeg)$/.test(n.file.type);
  useEffect(() => {
    if (!n.file) return;
    const u = URL.createObjectURL(n.file.blob);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [n.file]);
  return (
    <article className="card lift p-4">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-full bg-soft px-2.5 py-1 font-semibold">{n.subject}</span>
        {n.cls && <span className="rounded-full bg-soft px-2.5 py-1">{n.cls}</span>}
        <span className="text-muted">{n.author}{n.school ? ` · ${n.school}` : ""} · {dateText(n.created)}</span>
      </div>
      <h3 className="mt-2 text-lg font-extrabold">{n.title}</h3>
      {n.text && <p className="mt-1 whitespace-pre-wrap text-sm">{n.text}</p>}
      {n.file && (
        <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl bg-soft p-3">
          {isImg && url ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={url} alt={`Attached image: ${n.file.name}`} className="max-h-40 rounded-lg" /> : <span className="text-3xl" aria-hidden>{iconFor(n.file.name)}</span>}
          <span className="grow text-sm"><span className="block font-semibold">{n.file.name}</span><span className="text-muted">{sizeText(n.file.size)}</span></span>
          {url && <a href={url} download={n.file.name} className="btn !min-h-[40px] no-underline">Download</a>}
        </div>
      )}
      {canDelete && (
        <div className="mt-3 text-sm">
          {!sure ? <button className="font-semibold underline" onClick={() => setSure(true)}>Delete this note</button> : (
            <span className="fade-in inline-flex items-center gap-2 rounded-xl bg-bad p-2">
              Delete it?
              <button className="btn !min-h-[36px] !px-3" onClick={async () => { await deleteNote(n.id); notesChanged(); toast("Note deleted.", "info"); }}>Yes</button>
              <button className="btn btn-ghost !min-h-[36px] !px-3" onClick={() => setSure(false)}>No</button>
            </span>
          )}
        </div>
      )}
    </article>
  );
}
