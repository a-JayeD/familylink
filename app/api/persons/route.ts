import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { runMatchingForPerson } from "@/lib/matching";

const schema = z.object({
  fullName: z.string().min(2),
  gender: z.enum(["male", "female", "other", "unknown"]).optional(),
  birthYear: z.number().int().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
  visibility: z.enum(["private", "family", "public"]).optional(),
  relationType: z.enum(["none", "parent_child", "spouse"]).optional(),
  relatedPersonId: z.string().optional()
});

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid data" }, { status: 400 });

  const person = await prisma.person.create({
    data: {
      createdById: user.id,
      fullName: parsed.data.fullName,
      gender: parsed.data.gender,
      birthYear: parsed.data.birthYear,
      city: parsed.data.city,
      country: parsed.data.country,
      visibility: parsed.data.visibility
    }
  });

  if (parsed.data.relationType && parsed.data.relationType !== "none" && parsed.data.relatedPersonId) {
    await prisma.relationship.create({
      data: {
        person1Id: parsed.data.relatedPersonId,
        person2Id: person.id,
        type: parsed.data.relationType
      }
    });
  }

  runMatchingForPerson(person.id).catch(() => undefined);

  return NextResponse.json({ person });
}
