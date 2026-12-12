"use client";
import { useCallback, useEffect, useState } from "react";

// School notes, kept in this browser's own storage (IndexedDB). There is no server and no database yet, so a note added
// here is only on this device. A school database will later let notes reach every learner's phone.
export interface Note {
  id: string;
  title: string;
  subject: string;
  cls: string;
  school: string;
  author: string;
  created: number;
  text?: string;
  file?: { name: string; type: string; size: number; blob: Blob };
}

export const MAX_BYTES = 3 * 1024 * 1024;
export const FILE_TYPES: Record<string, string[]> = {
  ".pdf": ["application/pdf"],
  ".txt": ["text/plain"],
  ".md": ["text/markdown", "text/plain", ""],
  ".png": ["image/png"],
  ".jpg": ["image/jpeg"],
  ".jpeg": ["image/jpeg"],
  ".docx": ["application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
  ".pptx": ["application/vnd.openxmlformats-officedocument.presentationml.presentation"],
};
export const ACCEPT = Object.keys(FILE_TYPES).join(",");

export function checkFile(f: { name: string; size: number; type: string }): string | null {
  const ext = f.name.toLowerCase().match(/\.[a-z0-9]+$/)?.[0] ?? "";
  if (!FILE_TYPES[ext]) return "That file type is not allowed. Use PDF, Word, PowerPoint, text, Markdown, PNG or JPG.";
  if (f.type && !FILE_TYPES[ext].includes(f.type)) return "That file does not look like a " + ext.slice(1).toUpperCase() + " file.";
  if (f.size === 0) return "That file is empty.";
  if (f.size > MAX_BYTES) return `That file is ${(f.size / 1048576).toFixed(1)} MB. The limit is ${MAX_BYTES / 1048576} MB.`;
  return null;
}

const DB = "skul-sl-notes";
const STORE = "notes";
function open(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: "id" });
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function tx<T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((res, rej) => {
    const r = f(db.transaction(STORE, mode).objectStore(STORE));
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
export const listNotes = async () => (await tx<Note[]>("readonly", (s) => s.getAll())).sort((a, b) => b.created - a.created);
export const addNote = (n: Note) => tx("readwrite", (s) => s.put(n));
export const deleteNote = (id: string) => tx("readwrite", (s) => s.delete(id));

const EVT = "skul-notes-changed";
export const notesChanged = () => window.dispatchEvent(new Event(EVT));

/** The saved notes, newest first. `ready` is false until they have been read from the device. */
export function useNotes() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const refresh = useCallback(() => {
    listNotes().then((n) => { setNotes(n); setReady(true); }).catch(() => { setFailed(true); setReady(true); });
  }, []);
  useEffect(() => {
    refresh();
    window.addEventListener(EVT, refresh);
    return () => window.removeEventListener(EVT, refresh);
  }, [refresh]);
  return { notes, ready, failed };
}
