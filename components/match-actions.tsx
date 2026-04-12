"use client";

import { useRouter } from "next/navigation";

export function MatchActions({ id }: { id: string }) {
  const router = useRouter();

  async function update(status: "accepted" | "rejected" | "ignored") {
    await fetch(`/api/matches`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status })
    });
    router.refresh();
  }

  return (
    <div className="mt-3 flex gap-2 text-sm">
      <button className="rounded bg-emerald-600 px-3 py-1 text-white" onClick={() => update("accepted")}>Confirm</button>
      <button className="rounded bg-rose-600 px-3 py-1 text-white" onClick={() => update("rejected")}>Reject</button>
      <button className="rounded border px-3 py-1" onClick={() => update("ignored")}>Ignore</button>
    </div>
  );
}
