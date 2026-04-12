import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({ id: z.string(), visibility: z.enum(["private", "family", "public"]) });

export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const person = await prisma.person.findUnique({ where: { id: parsed.data.id } });
  if (!person || person.createdById !== user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const isMinor = person.birthYear ? new Date().getFullYear() - person.birthYear < 18 : false;
  const visibility = isMinor && parsed.data.visibility === "public" ? "family" : parsed.data.visibility;

  await prisma.person.update({ where: { id: person.id }, data: { visibility } });
  return NextResponse.json({ ok: true, visibility });
}
