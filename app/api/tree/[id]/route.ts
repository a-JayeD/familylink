import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rels = await prisma.relationship.findMany({
    where: { OR: [{ person1Id: params.id }, { person2Id: params.id }] },
    include: { person1: true, person2: true }
  });

  const nodes = rels
    .map((r) => {
      const node = r.person1Id === params.id ? r.person2 : r.person1;
      const relation = r.type === "spouse" ? "spouse" : r.person1Id === params.id ? "child" : "parent";
      return { id: node.id, fullName: node.fullName, relation };
    })
    .filter((n) => Boolean(n.id));

  const uniqueNodes = Array.from(new Map(nodes.map((node) => [node.id, node])).values());

  const withCounts = await Promise.all(
    uniqueNodes.map(async (node) => {
      const count = await prisma.relationship.count({ where: { OR: [{ person1Id: node.id }, { person2Id: node.id }] } });
      return { ...node, hasMore: count > 1 };
    })
  );

  return NextResponse.json({ nodes: withCounts });
}
