import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q") || "";

  const people = await prisma.person.findMany({
    where: {
      visibility: "public",
      fullName: { contains: q, mode: "insensitive" },
      OR: [
        { birthYear: null },
        { birthYear: { lt: new Date().getFullYear() - 18 } }
      ]
    },
    select: { id: true, fullName: true, city: true, country: true },
    take: 30
  });

  return NextResponse.json({ people });
}
