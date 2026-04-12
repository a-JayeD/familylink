import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { MatchActions } from "@/components/match-actions";

export default async function MatchesPage() {
  const user = await getSessionUser();
  if (!user) return null;

  const matches = await prisma.matchSuggestion.findMany({
    where: { person: { createdById: user.id }, status: "pending" },
    include: { person: true, matchedPerson: true },
    orderBy: { confidenceScore: "desc" },
    take: 25
  });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">High-confidence matches</h1>
      <div className="space-y-3">
        {matches.map((m) => (
          <div className="card" key={m.id}>
            <div className="grid gap-3 md:grid-cols-2">
              <div><p className="text-xs text-slate-500">Your profile</p><p>{m.person.fullName} ({m.person.city})</p></div>
              <div><p className="text-xs text-slate-500">Matched profile</p><p>{m.matchedPerson.fullName} ({m.matchedPerson.city})</p></div>
            </div>
            <p className="mt-2 text-sm">Confidence: {(m.confidenceScore * 100).toFixed(0)}%</p>
            <MatchActions id={m.id} />
          </div>
        ))}
      </div>
    </div>
  );
}
