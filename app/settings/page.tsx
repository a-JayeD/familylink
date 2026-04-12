import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SettingsForm } from "@/components/settings-form";

export default async function SettingsPage() {
  const user = await getSessionUser();
  if (!user) return null;

  const people = await prisma.person.findMany({
    where: { createdById: user.id },
    select: { id: true, fullName: true, visibility: true, birthYear: true }
  });

  return <SettingsForm people={people} />;
}
