import Link from "next/link";

export function Navbar() {
  return (
    <header className="border-b border-slate-200 bg-white/95">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-lg font-semibold text-brand-700">FamilyLink</Link>
        <nav className="flex items-center gap-4 text-sm text-slate-600">
          <Link href="/dashboard">Dashboard</Link>
          <Link href="/tree">Tree</Link>
          <Link href="/matches">Matches</Link>
          <Link href="/settings">Settings</Link>
        </nav>
      </div>
    </header>
  );
}
