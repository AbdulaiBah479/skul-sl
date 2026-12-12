import NotesView from "@/components/NotesView";

export const metadata = { title: "School notes" };

export default function Page() {
  return (
    <div>
      <h1 className="text-2xl font-extrabold">School notes</h1>
      <p className="mb-4 mt-1 text-sm text-muted">Notes and files from teachers and schools, saved on this device.</p>
      <NotesView />
    </div>
  );
}
