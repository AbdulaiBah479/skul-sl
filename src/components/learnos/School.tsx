"use client";
import Link from "next/link";
import { useState } from "react";
import { useCurrent } from "@/lib/account";
import { localStore } from "@/lib/lis/local";
import { ACCEPT, addNote, checkFile, deleteNote, notesChanged, useNotes, type Note } from "@/lib/notes";
import { SCHOOL } from "@/lib/learnos/model";
import { toast } from "@/lib/toast";
import { Sample, Skeleton, download, useMounted } from "./ui";

interface Profile { name: string; classes: string[] }
const profile = localStore<Profile>("learnos-school-v1", { name: SCHOOL, classes: ["JSS1", "JSS2", "JSS3"] }, (x): x is Profile => !!x && typeof (x as Profile).name === "string" && Array.isArray((x as Profile).classes));

export default function School() {
  const p = profile.use();
  const me = useCurrent();
  const mounted = useMounted();
  const { notes, ready } = useNotes();
  const [cls, setCls] = useState("All");
  const [find, setFind] = useState("");
  const [newClass, setNewClass] = useState("");
  if (!mounted) return <Skeleton />;
  const staff = me?.role === "teacher" || me?.role === "school";
  const leader = me?.role === "school";
  const shown = notes.filter((n) => (cls === "All" || n.cls === cls) && `${n.title} ${n.subject}`.toLowerCase().includes(find.toLowerCase()));

  const addClass = (e: React.FormEvent) => {
    e.preventDefault();
    const v = newClass.trim().slice(0, 12);
    if (v && !p.classes.includes(v)) profile.set((x) => ({ ...x, classes: [...x.classes, v] }));
    setNewClass("");
  };

  return (
    <div className="stack">
      <div className="row between">
        <div><h1>School and library</h1><p className="muted">{p.name} · {p.classes.length} classes · {notes.length} uploaded item{notes.length === 1 ? "" : "s"}</p></div>
        <Sample>Prototype · this device only</Sample>
      </div>

      {!staff && (
        <p className="card tint">Anyone can upload a file from this device below. Sign in as a school leader to set up the school. <Link href="/learnos/account" style={{ textDecoration: "underline" }}>Log in or create an account</Link>.</p>
      )}

      {leader && (
        <section className="card">
          <h2>School profile</h2>
          <label className="small" style={{ fontWeight: 650 }}>School name
            <input className="input" value={p.name} maxLength={60} onChange={(e) => profile.set((x) => ({ ...x, name: e.target.value }))} />
          </label>
          <p className="small muted" style={{ margin: "10px 0 6px" }}>Classes: {p.classes.join(", ")}</p>
          <form className="row" onSubmit={addClass}>
            <input className="input" style={{ maxWidth: 160 }} aria-label="New class name" placeholder="e.g. SSS1" value={newClass} onChange={(e) => setNewClass(e.target.value)} />
            <button className="btn ghost" type="submit">Add class</button>
          </form>
        </section>
      )}

      <Upload classes={p.classes} school={p.name} author={me?.nick ?? "Guest"} />

      <section className="card" aria-labelledby="lib-h">
        <h2 id="lib-h">Library</h2>
        <div className="row" style={{ margin: "10px 0" }}>
          <input className="input" style={{ maxWidth: 260 }} aria-label="Search the library" placeholder="Search by title or subject" value={find} onChange={(e) => setFind(e.target.value)} />
          <div className="seg" role="group" aria-label="Filter by class">
            {["All", ...p.classes].map((c) => <button key={c} aria-pressed={cls === c} onClick={() => setCls(c)}>{c}</button>)}
          </div>
        </div>
        {!ready ? <p className="muted">Loading…</p> : shown.length === 0 ? (
          <p className="muted">{notes.length ? "Nothing matches." : "No school notes yet. A teacher's first upload appears here."}</p>
        ) : (
          <ul className="stack" style={{ gap: 8 }}>{shown.map((n) => <Item key={n.id} n={n} canDelete={!!staff || n.author === (me?.nick ?? "Guest")} />)}</ul>
        )}
        <p style={{ marginTop: 14 }}><Link className="btn ghost" href="/library">Open the textbook library</Link></p>
      </section>
    </div>
  );
}

function Upload({ classes, school, author }: { classes: string[]; school: string; author: string }) {
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("Mathematics");
  const [cls, setCls] = useState(classes[classes.length - 1] ?? "");
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [key, setKey] = useState(0);
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const problem = !title.trim() ? "Give the note a title." : !text.trim() && !file ? "Write some text or choose a file." : file ? checkFile(file) : null;
    if (problem) return setError(problem);
    try {
      await addNote({
        id: crypto.randomUUID(), title: title.trim(), subject, cls, school, author, created: Date.now(),
        text: text.trim() || undefined,
        file: file ? { name: file.name, type: file.type, size: file.size, blob: file } : undefined,
      });
    } catch {
      return setError("This browser could not save the file.");
    }
    notesChanged();
    toast("Added to the school library.");
    setTitle(""); setText(""); setFile(null); setError(""); setKey(key + 1);
  };
  return (
    <form className="card stack" onSubmit={save} noValidate>
      <h2>Upload notes</h2>
      <label className="small" style={{ fontWeight: 650 }}>Title
        <input className="input" value={title} maxLength={90} onChange={(e) => { setTitle(e.target.value); setError(""); }} />
      </label>
      <div className="grid g2">
        <label className="small" style={{ fontWeight: 650 }}>Subject
          <select className="input" value={subject} onChange={(e) => setSubject(e.target.value)}>
            {["Mathematics", "English Language", "Science", "Social Studies", "Other"].map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label className="small" style={{ fontWeight: 650 }}>Class
          <select className="input" value={cls} onChange={(e) => setCls(e.target.value)}>
            {classes.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
      </div>
      <label className="small" style={{ fontWeight: 650 }}>Note text
        <textarea className="input" style={{ minHeight: 90, padding: 12 }} value={text} maxLength={5000} onChange={(e) => { setText(e.target.value); setError(""); }} />
      </label>
      <label className="small" style={{ fontWeight: 650 }}>File (PDF, Word, PowerPoint, text or picture, up to 3 MB)
        <input key={key} className="input" style={{ padding: 10 }} type="file" accept={ACCEPT} onChange={(e) => { setFile(e.target.files?.[0] ?? null); setError(""); }} />
      </label>
      {error && <p className="note bad" role="alert">{error}</p>}
      <button className="btn" type="submit">Add to library</button>
    </form>
  );
}

function Item({ n, canDelete }: { n: Note; canDelete: boolean }) {
  const [sure, setSure] = useState(false);
  const save = () => {
    if (!n.file) return download(`${n.title}.txt`, n.text ?? "");
    const url = URL.createObjectURL(n.file.blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = n.file.name;
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <li className="note">
      <div className="row between">
        <div><strong>{n.title}</strong><p className="small muted">{n.subject} · {n.cls} · by {n.author}</p></div>
        <div className="row">
          <button className="btn ghost" onClick={save}>Download</button>
          {canDelete && <button className="btn ghost" onClick={async () => { if (!sure) return setSure(true); await deleteNote(n.id); notesChanged(); }}>{sure ? "Yes, delete" : "Delete"}</button>}
        </div>
      </div>
      {n.text && <p className="small" style={{ marginTop: 6, whiteSpace: "pre-wrap" }}>{n.text}</p>}
    </li>
  );
}
