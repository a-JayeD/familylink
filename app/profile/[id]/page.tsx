import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export default async function ProfilePage({ params }: { params: { id: string } }) {
  const user = await getSessionUser();
  if (!user) return null;

  const person = await prisma.person.findUnique({ where: { id: params.id } });
  if (!person) return notFound();

  const isOwner = person.createdById === user.id;
  const isPublic = person.visibility === "public";
  if (!isOwner && !isPublic) return <p>Profile is private.</p>;

  return (
    <div className="card space-y-2">
      <h1 className="text-xl font-semibold">{person.fullName}</h1>
      <p className="text-sm text-slate-600">{person.city}, {person.country}</p>
      <p className="text-sm">Visibility: {person.visibility}</p>
      {person.notes && <p>{person.notes}</p>}
    </div>
  );
}
