"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Glyph, Logo } from "./ui";

const STUDENT = [
  { href: "/learnos", label: "Home", icon: "home" },
  { href: "/learnos/curriculum", label: "Curriculum", icon: "map" },
  { href: "/learnos/rescue", label: "Rescue", icon: "rescue" },
  { href: "/learnos/assess", label: "Assess", icon: "check" },
  { href: "/learnos/intelligence", label: "Insight", icon: "spark" },
];
const ROLES = [
  { href: "/learnos", label: "Student", icon: "home" },
  { href: "/learnos/teacher", label: "Teacher", icon: "class" },
  { href: "/learnos/parent", label: "Parent", icon: "heart" },
  { href: "/learnos/admin", label: "Admin", icon: "school" },
];

export default function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const role = ROLES.slice(1).find((r) => path.startsWith(r.href))?.label ?? "Student";
  const on = (href: string) => (href === "/learnos" ? path === href || path.startsWith("/learnos/topic") : path.startsWith(href));
  const link = (t: { href: string; label: string; icon: string }) => (
    <Link key={t.href} href={t.href} aria-current={on(t.href) ? "page" : undefined}>
      <Glyph name={t.icon} />
      {t.label}
    </Link>
  );
  return (
    <div className="los-shell">
      <aside className="los-side no-print">
        <Link href="/learnos" className="los-brand" style={{ padding: "0 8px" }}>
          <Logo /> LearnOS
        </Link>
        <nav aria-label="Student">
          <p className="eyebrow">Student</p>
          {STUDENT.map(link)}
        </nav>
        <nav aria-label="School and family">
          <p className="eyebrow">School and family</p>
          {ROLES.slice(1).map(link)}
        </nav>
        <p className="small" style={{ marginTop: "auto", padding: "14px 12px 0", color: "#9aa7c4" }}>
          Competition prototype. Sample data. Works on this device.
        </p>
      </aside>
      <div style={{ minWidth: 0 }}>
        <header className="los-top no-print">
          <Link href="/learnos" className="los-brand" aria-label="LearnOS home">
            <Logo /> <span>LearnOS</span>
          </Link>
          <nav className="roles" aria-label="View as">
            {ROLES.map((r) => (
              <Link key={r.href} href={r.href} aria-current={role === r.label ? "true" : undefined}>
                {r.label}
              </Link>
            ))}
          </nav>
        </header>
        <div className="los-body">{children}</div>
      </div>
      {role === "Student" && (
        <nav className="los-tabs no-print" aria-label="Sections">
          {STUDENT.map(link)}
        </nav>
      )}
    </div>
  );
}
