"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createAccount, deleteAccount, logIn, logOut, useAccounts, useCurrent, type Account } from "@/lib/account";
import { ROLES, type Role } from "@/lib/accountRules";
import { toast } from "@/lib/toast";
import { forgetLearner } from "@/lib/learnos/store";
import { Skeleton, initials, useMounted } from "./ui";

/** Where each kind of account starts. */
const HOME: Record<Role, { href: string; label: string }> = {
  learner: { href: "/learnos", label: "Go to my dashboard" },
  teacher: { href: "/learnos/teacher", label: "Go to the teacher view" },
  school: { href: "/learnos/admin", label: "Go to the school overview" },
};
const roleLabel = (r: Role) => ROLES.find((x) => x.id === r)!.label;

export default function AccountPage() {
  const accounts = useAccounts();
  const me = useCurrent();
  const mounted = useMounted();
  const [tab, setTab] = useState<"create" | "login">("create");
  if (!mounted) return <Skeleton />;

  return (
    <div className="stack" style={{ maxWidth: 560, margin: "0 auto" }}>
      <div>
        <h1>{me ? "Your account" : "Welcome to LearnOS"}</h1>
        <p className="muted">{me ? "You are signed in on this device." : "Create an account or log in to begin."}</p>
      </div>
      <p className="note warn">Prototype accounts are saved on this device only. The PIN keeps a shared phone tidy; it is not real security.</p>
      {me ? (
        <SignedIn me={me} />
      ) : (
        <>
          <div className="seg" role="group" aria-label="Create an account or log in">
            <button aria-pressed={tab === "create"} onClick={() => setTab("create")}>Create account</button>
            <button aria-pressed={tab === "login"} onClick={() => setTab("login")}>Log in</button>
          </div>
          {tab === "create" ? <Create accounts={accounts} /> : <Login accounts={accounts} />}
        </>
      )}
    </div>
  );
}

function SignedIn({ me }: { me: Account }) {
  const [sure, setSure] = useState(false);
  return (
    <section className="card rise">
      <div className="row">
        <span className="avatar" aria-hidden="true">{initials(me.nick)}</span>
        <div>
          <h2>{me.nick}</h2>
          <p className="small muted">{[roleLabel(me.role), me.cls, me.school].filter(Boolean).join(" · ")}</p>
        </div>
      </div>
      {me.role !== "learner" && <p className="small muted" style={{ marginTop: 10 }}>The {me.role === "teacher" ? "teacher view" : "school overview"} shows sample data.</p>}
      <div className="row" style={{ marginTop: 14 }}>
        <Link className="btn" href={HOME[me.role].href}>{HOME[me.role].label}</Link>
        <button className="btn ghost" onClick={() => { logOut(); toast("Logged out."); }}>Log out</button>
        {sure ? (
          <button className="btn ghost" style={{ color: "#a83434" }} onClick={() => { forgetLearner(me.id); deleteAccount(me.id); toast("Account deleted from this device.", "info"); }}>Yes, delete it</button>
        ) : (
          <button className="btn ghost" onClick={() => setSure(true)}>Delete account</button>
        )}
      </div>
    </section>
  );
}

function Create({ accounts }: { accounts: Account[] }) {
  const router = useRouter();
  const [role, setRole] = useState<Role>("learner");
  const [nick, setNick] = useState("");
  const [school, setSchool] = useState("");
  const [cls, setCls] = useState("JSS3");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = await createAccount({ nick, role, school, cls: role === "school" ? "" : cls, pin }, accounts);
    if (!r.ok) return setError(r.error);
    toast(`Welcome, ${r.account.nick}!`);
    router.push(HOME[role].href);
  };
  return (
    <form className="card stack rise" onSubmit={submit} noValidate>
      <div>
        <p className="small" id="role-label" style={{ fontWeight: 650, marginBottom: 6 }}>I am a</p>
        <div className="seg" role="group" aria-labelledby="role-label">
          {ROLES.map((r) => <button type="button" key={r.id} aria-pressed={role === r.id} onClick={() => setRole(r.id)}>{r.label}</button>)}
        </div>
        <p className="small muted" style={{ marginTop: 6 }}>{ROLES.find((r) => r.id === role)!.blurb}</p>
      </div>
      <label className="small" style={{ fontWeight: 650 }}>Nickname (not your full name)
        <input className="input" value={nick} onChange={(e) => { setNick(e.target.value); setError(""); }} autoComplete="off" maxLength={30} />
      </label>
      <label className="small" style={{ fontWeight: 650 }}>School (optional)
        <input className="input" value={school} onChange={(e) => setSchool(e.target.value)} autoComplete="off" maxLength={60} />
      </label>
      {role !== "school" && (
        <label className="small" style={{ fontWeight: 650 }}>Class
          <input className="input" value={cls} onChange={(e) => setCls(e.target.value)} autoComplete="off" maxLength={12} />
        </label>
      )}
      <label className="small" style={{ fontWeight: 650 }}>4-digit PIN (optional)
        <input className="input" type="password" inputMode="numeric" value={pin} onChange={(e) => { setPin(e.target.value.replace(/\D/g, "").slice(0, 4)); setError(""); }} autoComplete="new-password" />
      </label>
      {error && <p className="note bad" role="alert">{error}</p>}
      <button className="btn" type="submit">Create my account</button>
    </form>
  );
}

function Login({ accounts }: { accounts: Account[] }) {
  if (accounts.length === 0) return <p className="card">There are no accounts on this device yet. Choose “Create account” first.</p>;
  return <div className="stack">{accounts.map((a) => <LoginRow key={a.id} account={a} />)}</div>;
}

function LoginRow({ account }: { account: Account }) {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = await logIn(account, pin);
    if (!r.ok) return setError(r.error);
    toast(`Welcome back, ${account.nick}!`);
    router.push(HOME[account.role].href);
  };
  return (
    <form className="card rise" onSubmit={submit} style={{ padding: 14 }}>
      <div className="row between">
        <div className="row">
          <span className="avatar" aria-hidden="true">{initials(account.nick)}</span>
          <div>
            <h2>{account.nick}</h2>
            <p className="small muted">{roleLabel(account.role)}</p>
          </div>
        </div>
        <div className="row">
          {account.pin && <input className="input" style={{ width: 110 }} type="password" inputMode="numeric" aria-label={`PIN for ${account.nick}`} placeholder="PIN" value={pin} onChange={(e) => { setPin(e.target.value.replace(/\D/g, "").slice(0, 4)); setError(""); }} />}
          <button className="btn" type="submit" aria-label={`Log in as ${account.nick}`}>Log in</button>
        </div>
      </div>
      {error && <p className="note bad" role="alert" style={{ marginTop: 10 }}>{error}</p>}
      {account.pin && (
        <details style={{ marginTop: 10 }}>
          <summary className="small" style={{ cursor: "pointer" }}>Forgot your PIN?</summary>
          <p className="small muted" style={{ margin: "6px 0" }}>Accounts live only on this device, so a PIN cannot be emailed. You can remove this account and create it again. Its progress will be deleted.</p>
          <button type="button" className="btn ghost" onClick={() => { forgetLearner(account.id); deleteAccount(account.id); toast("Account removed. You can create it again.", "info"); }}>Remove this account</button>
        </details>
      )}
    </form>
  );
}

