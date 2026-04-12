import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const updateSchema = z.object({ id: z.string(), status: z.enum(["accepted", "rejected", "ignored"]) });

export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = updateSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Bad request" }, { status: 400 });

  const match = await prisma.matchSuggestion.update({
    where: { id: parsed.data.id },
    data: { status: parsed.data.status },
    include: { person: true, matchedPerson: true }
  });

  if (parsed.data.status === "accepted") {
    const reciprocal = await prisma.matchSuggestion.findUnique({
      where: { personId_matchedPersonId: { personId: match.matchedPersonId, matchedPersonId: match.personId } }
    });

    if (reciprocal?.status === "accepted") {
      await prisma.relationship.createMany({
        data: [{ person1Id: match.personId, person2Id: match.matchedPersonId, type: "spouse" }],
        skipDuplicates: true
      });
    }
  }

  return NextResponse.json({ ok: true });
}
