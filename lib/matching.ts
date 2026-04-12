import { prisma } from "@/lib/prisma";
import { similarity } from "@/lib/utils";

const HIGH_CONFIDENCE = 0.85;

export async function runMatchingForPerson(personId: string) {
  const person = await prisma.person.findUnique({
    where: { id: personId },
    include: {
      relationships1: { include: { person2: true } },
      relationships2: { include: { person1: true } }
    }
  });
  if (!person) return;

  const candidates = await prisma.person.findMany({
    where: {
      id: { not: personId },
      visibility: "public"
    },
    take: 200
  });

  const spouseName = person.relationships1.find((r) => r.type === "spouse")?.person2.fullName
    || person.relationships2.find((r) => r.type === "spouse")?.person1.fullName;

  for (const candidate of candidates) {
    const [candidateSpouse] = await Promise.all([
      prisma.relationship.findFirst({
        where: {
          type: "spouse",
          OR: [{ person1Id: candidate.id }, { person2Id: candidate.id }]
        },
        include: { person1: true, person2: true }
      })
    ]);

    const candidateSpouseName = candidateSpouse
      ? candidateSpouse.person1Id === candidate.id
        ? candidateSpouse.person2.fullName
        : candidateSpouse.person1.fullName
      : null;

    const nameScore = similarity(person.fullName, candidate.fullName) * 0.5;
    const cityScore = similarity(person.city, candidate.city) * 0.2;
    const spouseScore = similarity(spouseName, candidateSpouseName) * 0.2;

    const relativesA = new Set(
      [...person.relationships1, ...person.relationships2]
        .filter((r) => r.type === "parent_child")
        .map((r) => (r.person1Id === person.id ? r.person2Id : r.person1Id))
    );

    const candidateRels = await prisma.relationship.findMany({
      where: { type: "parent_child", OR: [{ person1Id: candidate.id }, { person2Id: candidate.id }] }
    });

    const overlap = candidateRels.filter((r) => relativesA.has(r.person1Id === candidate.id ? r.person2Id : r.person1Id)).length;
    const overlapScore = overlap > 0 ? 0.1 : 0;

    const confidence = Number((nameScore + cityScore + spouseScore + overlapScore).toFixed(2));

    if (confidence >= HIGH_CONFIDENCE) {
      await prisma.matchSuggestion.upsert({
        where: { personId_matchedPersonId: { personId, matchedPersonId: candidate.id } },
        update: { confidenceScore: confidence, status: "pending" },
        create: { personId, matchedPersonId: candidate.id, confidenceScore: confidence, status: "pending" }
      });
    }
  }
}
