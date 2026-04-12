"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function QuickAddPerson() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [relationType, setRelationType] = useState<"none" | "parent_child" | "spouse">("none");
  const [relatedPersonId, setRelatedPersonId] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/persons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName, relationType, relatedPersonId: relatedPersonId || undefined })
    });

    if (res.ok) {
      setFullName("");
      setRelatedPersonId("");
      setRelationType("none");
      router.refresh();
    }
  }

  return (
    <form onSubmit={submit} className="card space-y-2">
      <h3 className="font-medium">Quick add member</h3>
      <input className="w-full rounded-md border p-2" placeholder="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
      <div className="grid grid-cols-2 gap-2">
        <select className="rounded-md border p-2" value={relationType} onChange={(e) => setRelationType(e.target.value as typeof relationType)}>
          <option value="none">No relationship</option>
          <option value="parent_child">Parent/child</option>
          <option value="spouse">Spouse</option>
        </select>
        <input className="rounded-md border p-2" placeholder="Related Person ID" value={relatedPersonId} onChange={(e) => setRelatedPersonId(e.target.value)} />
      </div>
      <button className="rounded-md bg-brand-500 px-3 py-2 text-white">Add</button>
    </form>
  );
}
