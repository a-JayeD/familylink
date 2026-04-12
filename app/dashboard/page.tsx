import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { QuickAddPerson } from "@/components/quick-add-person";

export default async function DashboardPage() {
  const user = await getSessionUser();
  if (!user) return <p>Please log in.</p>;

  const [total, recent, matches] = await Promise.all([
    prisma.person.count({ where: { createdById: user.id } }),
    prisma.person.findMany({ where: { createdById: user.id }, orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.matchSuggestion.count({ where: { person: { createdById: user.id }, status: "pending" } })
  ]);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <div className="grid gap-3 md:grid-cols-3">
        <div className="card"><p className="text-sm text-slate-500">Total members</p><p className="text-2xl font-semibold">{total}</p></div>
        <div className="card"><p className="text-sm text-slate-500">Pending matches</p><p className="text-2xl font-semibold">{matches}</p></div>
        <div className="card"><p className="text-sm text-slate-500">Tree preview</p><Link className="text-brand-700" href="/tree">Open tree view</Link></div>
      </div>
      <QuickAddPerson />
      <section className="card">
        <h2 className="mb-2 font-medium">Recent members</h2>
        <ul className="space-y-1 text-sm">
          {recent.map((person) => <li key={person.id}>{person.fullName} · {person.id}</li>)}
        </ul>
      </section>
    </div>
  );
}
