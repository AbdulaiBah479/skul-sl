"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ROLES, toneOf, type Role } from "@/lib/accountRules";
import { createAccount, deleteAccount, logIn, logOut, useAccounts, useCurrent, type Account } from "@/lib/account";
import { toast } from "@/lib/toast";

const roleOf = (r: Role) => ROLES.find((x) => x.id === r)!;

export function Avatar({ nick, size = 44 }: { nick: string; size?: number }) {
  return (
    <span className="grid shrink-0 place-items-center rounded-full font-extrabold text-white" style={{ width: size, height: size, background: toneOf(nick), fontSize: size * 0.42 }} aria-hidden>
      {nick.trim().charAt(0).toUpperCase() || "?"}
    </span>
  );
}

/** Create an account, log in, switch account and log out. Everything is stored on this device: no server yet. */
export default function AccountHub() {
  const accounts = useAccounts();
  const me = useCurrent();
  const [tab, setTab] = useState<"login" | "create">("create");
  const [hydrated, setHydrated] = useState(false);
  const [welcome, setWelcome] = useState<Account | null>(null);
  useEffect(() => { setHydrated(true); }, []);
  useEffect(() => { if (hydrated && accounts.length > 0) setTab("login"); }, [hydrated]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!hydrated) return <div className="skeleton h-64" aria-label="Loading" />;
  if (welcome && me) {
    return (
      <div className="card pop p-6 text-center" role="status">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-good text-3xl" aria-hidden>✓</div>
        <h2 className="mt-3 text-xl font-extrabold">Welcome, {welcome.nick}!</h2>
        <p className="mt-1 text-sm text-muted">Your account is ready on this device.</p>
        <button className="btn mt-4" onClick={() => setWelcome(null)}>Continue</button>
      </div>
    );
  }
  if (me) return <SignedIn me={me} />;
  return (
    <div className="grid gap-4">
      <PrototypeNote />
      <div role="tablist" aria-label="Account" className="relative grid grid-cols-2 rounded-2xl border border-line bg-soft p-1">
        <span className="absolute inset-y-1 w-[calc(50%-4px)] rounded-xl bg-card shadow transition-transform duration-300 ease-out" style={{ transform: tab === "login" ? "translateX(0)" : "translateX(100%)", left: 4 }} aria-hidden />
        {(["login", "create"] as const).map((t) => (
          <button key={t} role="tab" id={`tab-${t}`} aria-selected={tab === t} aria-controls={`panel-${t}`} onClick={() => setTab(t)} className="relative z-10 min-h-[44px] rounded-xl font-bold">
            {t === "login" ? "Log in" : "Create account"}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} key={tab} className="fade-in">
        {tab === "login" ? <LoginForm accounts={accounts} toCreate={() => setTab("create")} /> : <CreateForm accounts={accounts} onDone={setWelcome} />}
      </div>
    </div>
  );
}

function PrototypeNote() {
  return (
    <p className="rounded-2xl bg-soft p-3 text-sm">
      <strong>Prototype:</strong> accounts are saved on this device only. There is no server or database yet, so they do not follow you to another phone. Use a nickname, not your full name, and do not enter an email address or phone number.
    </p>
  );
}

function CreateForm({ accounts, onDone }: { accounts: Account[]; onDone: (a: Account) => void }) {
  const [role, setRole] = useState<Role>("learner");
  const [nick, setNick] = useState("");
  const [school, setSchool] = useState("");
  const [cls, setCls] = useState("");
  const [pin, setPin] = useState("");
  const [pin2, setPin2] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const errRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (err) errRef.current?.focus(); }, [err]);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (pin !== pin2) { setErr("The two PINs are not the same."); return; }
    setBusy(true);
    const r = await createAccount({ nick, role, school, cls, pin }, accounts);
    setBusy(false);
    if (!r.ok) { setErr(r.error); return; }
    setErr(null);
    toast(`Account created. Welcome, ${r.account.nick}!`);
    onDone(r.account);
  };
  return (
    <form onSubmit={submit} className="card grid gap-4 p-5" noValidate>
      <fieldset>
        <legend className="font-bold">I am a</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {ROLES.map((r) => (
            <label key={r.id} className={`lift flex cursor-pointer flex-col gap-1 rounded-2xl border-2 p-3 ${role === r.id ? "border-brand bg-good" : "border-line bg-bg"}`}>
              <input type="radio" name="role" value={r.id} checked={role === r.id} onChange={() => setRole(r.id)} className="sr-only" />
              <span className="text-2xl" aria-hidden>{r.emoji}</span>
              <span className="font-bold">{r.label}</span>
              <span className="text-xs text-muted">{r.blurb}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor="nick" className="font-semibold">Nickname</label>
        <input id="nick" className="input mt-1" value={nick} onChange={(e) => setNick(e.target.value)} maxLength={24} autoComplete="off" placeholder="For example Fatmata" aria-describedby="nick-h" />
        <p id="nick-h" className="mt-1 text-xs text-muted">A nickname only. Not your full name, email or phone number.</p>
      </div>
      {role !== "learner" && (
        <div>
          <label htmlFor="school" className="font-semibold">School name <span className="font-normal text-muted">(optional)</span></label>
          <input id="school" className="input mt-1" value={school} onChange={(e) => setSchool(e.target.value)} maxLength={60} autoComplete="off" />
        </div>
      )}
      <div>
        <label htmlFor="cls" className="font-semibold">Class <span className="font-normal text-muted">(optional)</span></label>
        <input id="cls" className="input mt-1" value={cls} onChange={(e) => setCls(e.target.value)} maxLength={12} autoComplete="off" placeholder="For example JSS2A" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="pin" className="font-semibold">PIN <span className="font-normal text-muted">(optional, 4 digits)</span></label>
          <input id="pin" className="input mt-1" type="password" inputMode="numeric" pattern="[0-9]*" maxLength={4} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))} autoComplete="new-password" aria-describedby="pin-h" />
        </div>
        <div>
          <label htmlFor="pin2" className="font-semibold">Repeat the PIN</label>
          <input id="pin2" className="input mt-1" type="password" inputMode="numeric" pattern="[0-9]*" maxLength={4} value={pin2} onChange={(e) => setPin2(e.target.value.replace(/\D/g, ""))} autoComplete="new-password" disabled={!pin} />
        </div>
      </div>
      <p id="pin-h" className="-mt-2 text-xs text-muted">A PIN keeps other people on a shared phone out of your account. It is a lock for this device, not strong security, so never reuse a PIN from your bank or phone.</p>
      {err && <p ref={errRef} tabIndex={-1} role="alert" className="shake rounded-xl bg-bad p-3 text-sm font-semibold">{err}</p>}
      <button className="btn" disabled={busy}>{busy ? "Creating…" : "Create my account"}</button>
    </form>
  );
}

function LoginForm({ accounts, toCreate }: { accounts: Account[]; toCreate: () => void }) {
  const [picked, setPicked] = useState<string | null>(accounts.length === 1 ? accounts[0].id : null);
  const [pin, setPin] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [shake, setShake] = useState(0);
  const [busy, setBusy] = useState(false);
  const acc = accounts.find((a) => a.id === picked) ?? null;
  if (accounts.length === 0) {
    return (
      <div className="card p-5 text-center">
        <p>There are no accounts on this device yet.</p>
        <button className="btn mt-3" onClick={toCreate}>Create the first account</button>
      </div>
    );
  }
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!acc || busy) return;
    setBusy(true);
    const r = await logIn(acc, pin);
    setBusy(false);
    if (r.ok) { toast(`Welcome back, ${acc.nick}!`); return; }
    setErr(r.error);
    setShake((n) => n + 1);
    setPin("");
  };
  return (
    <div className="card p-5">
      <h2 className="font-bold">Who is logging in?</h2>
      <ul className="stagger mt-2 grid gap-2">
        {accounts.map((a) => (
          <li key={a.id}>
            <button type="button" onClick={() => { setPicked(a.id); setPin(""); setErr(null); }} aria-pressed={picked === a.id}
              className={`lift flex w-full items-center gap-3 rounded-2xl border-2 p-3 text-left ${picked === a.id ? "border-brand bg-good" : "border-line bg-bg"}`}>
              <Avatar nick={a.nick} />
              <span className="grow"><span className="block font-bold">{a.nick}</span><span className="block text-xs text-muted">{roleOf(a.role).label}{a.school ? ` · ${a.school}` : ""}{a.cls ? ` · ${a.cls}` : ""}</span></span>
              {a.pin && <span aria-label="Has a PIN" title="Has a PIN">🔒</span>}
            </button>
          </li>
        ))}
      </ul>
      {acc && (
        <form onSubmit={submit} className="fade-in mt-4 grid gap-3" noValidate>
          {acc.pin ? (
            <div key={shake} className={shake ? "shake" : ""}>
              <label htmlFor="lpin" className="font-semibold">PIN for {acc.nick}</label>
              <input id="lpin" className="input mt-1" type="password" inputMode="numeric" pattern="[0-9]*" maxLength={4} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))} autoComplete="off" autoFocus />
            </div>
          ) : <p className="text-sm text-muted">{acc.nick} has no PIN, so just tap Log in.</p>}
          {err && <p role="alert" className="rounded-xl bg-bad p-3 text-sm font-semibold">{err}</p>}
          <button className="btn" disabled={busy || (!!acc.pin && pin.length !== 4)}>{busy ? "Checking…" : "Log in"}</button>
        </form>
      )}
      <p className="mt-4 text-sm"><button className="font-semibold underline" onClick={toCreate}>Create another account</button></p>
    </div>
  );
}

function SignedIn({ me }: { me: Account }) {
  const [confirm, setConfirm] = useState(false);
  const role = roleOf(me.role);
  const links: [string, string, string][] =
    me.role === "learner"
      ? [["/lis", "🧠", "My learning plan"], ["/lis/visual", "🖼️", "Picture practice"], ["/notes", "📓", "School notes"], ["/lis/profile", "📤", "Share my progress"]]
      : [["/notes", "📓", "Add and read notes"], ["/lis/teacher", "📋", "Class dashboard"], ["/lis/school", "🏫", "School space"], ["/lis/head", "📊", "Headteacher overview"]];
  return (
    <div className="grid gap-4">
      <PrototypeNote />
      <div className="card pop flex items-center gap-4 p-5">
        <Avatar nick={me.nick} size={60} />
        <div className="grow">
          <p className="text-sm text-muted">Logged in</p>
          <h2 className="text-xl font-extrabold">{me.nick}</h2>
          <p className="text-sm"><span aria-hidden>{role.emoji}</span> {role.label}{me.school ? ` · ${me.school}` : ""}{me.cls ? ` · ${me.cls}` : ""}</p>
        </div>
      </div>
      <ul className="stagger grid grid-cols-2 gap-3">
        {links.map(([href, icon, label]) => (
          <li key={href}>
            <Link href={href} className="card lift flex h-full flex-col gap-1 p-4 no-underline"><span className="text-2xl" aria-hidden>{icon}</span><span className="font-bold">{label}</span></Link>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        <button className="btn btn-ghost" onClick={() => { logOut(); toast("You are logged out.", "info"); }}>Log out</button>
        {!confirm ? (
          <button className="btn btn-ghost" onClick={() => setConfirm(true)}>Delete this account</button>
        ) : (
          <span className="fade-in flex flex-wrap items-center gap-2 rounded-2xl bg-bad p-2 text-sm">
            Delete {me.nick} from this device?
            <button className="btn !min-h-[40px]" onClick={() => { deleteAccount(me.id); toast("Account deleted.", "info"); }}>Yes, delete</button>
            <button className="btn btn-ghost !min-h-[40px]" onClick={() => setConfirm(false)}>Keep it</button>
          </span>
        )}
      </div>
    </div>
  );
}
