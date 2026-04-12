"use client";

import { useState } from "react";

type Person = { id: string; fullName: string; visibility: "private" | "family" | "public"; birthYear: number | null };

export function SettingsForm({ people }: { people: Person[] }) {
  const [localPeople, setLocalPeople] = useState(people);

  async function save(id: string, visibility: Person["visibility"]) {
    await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, visibility })
    });
  }

  return (
    <div className="card space-y-3">
      <h1 className="text-xl font-semibold">Privacy settings</h1>
      {localPeople.map((p, idx) => {
        const isMinor = p.birthYear ? new Date().getFullYear() - p.birthYear < 18 : false;
        return (
          <div className="flex items-center justify-between rounded border p-2" key={p.id}>
            <div>
              <p className="font-medium">{p.fullName}</p>
              {isMinor && <p className="text-xs text-amber-700">Minor accounts cannot be public.</p>}
            </div>
            <select
              className="rounded border p-1"
              value={p.visibility}
              onChange={async (e) => {
                const next = e.target.value as Person["visibility"];
                const safe = isMinor && next === "public" ? "family" : next;
                setLocalPeople((arr) => arr.map((x, i) => (i === idx ? { ...x, visibility: safe } : x)));
                await save(p.id, safe);
              }}
            >
              <option value="private">Private</option>
              <option value="family">Family</option>
              <option value="public">Public</option>
            </select>
          </div>
        );
      })}
    </div>
  );
}
