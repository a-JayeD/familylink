import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { TreeView } from "@/components/tree-view";

export default async function TreePage() {
  const user = await getSessionUser();
  if (!user) return null;

  const root = await prisma.person.findFirst({
    where: { createdById: user.id },
    orderBy: { createdAt: "asc" }
  });

  if (!root) return <p>Add your own profile first from the dashboard.</p>;
  return <TreeView rootId={root.id} />;
}
