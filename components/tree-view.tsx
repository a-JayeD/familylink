"use client";

import { useEffect, useState } from "react";

type TreeNode = {
  id: string;
  fullName: string;
  relation: string;
  hasMore: boolean;
};

export function TreeView({ rootId }: { rootId: string }) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({ [rootId]: true });
  const [edges, setEdges] = useState<Record<string, TreeNode[]>>({});
  const [selected, setSelected] = useState<string | null>(null);

  async function loadNode(id: string) {
    if (edges[id]) return;
    const res = await fetch(`/api/tree/${id}`);
    const data = await res.json();
    setEdges((prev) => ({ ...prev, [id]: data.nodes }));
  }

  useEffect(() => {
    loadNode(rootId);
  }, [rootId]);

  function render(id: string, depth = 0) {
    const children = edges[id] || [];
    return (
      <div className="space-y-2" key={id}>
        {children.map((node) => (
          <div key={node.id} className="ml-4 border-l border-slate-300 pl-3" style={{ marginLeft: depth * 16 }}>
            <button
              className="text-left text-sm"
              onClick={async () => {
                setSelected(node.id);
                if (node.hasMore) {
                  setExpanded((prev) => ({ ...prev, [node.id]: !prev[node.id] }));
                  await loadNode(node.id);
                }
              }}
            >
              <span className="font-medium">{node.fullName}</span> <span className="text-slate-500">({node.relation})</span>
            </button>
            {expanded[node.id] && render(node.id, depth + 1)}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
      <section className="card">
        <h2 className="mb-3 font-medium">Family tree</h2>
        <div>{render(rootId)}</div>
      </section>
      <aside className="card">
        <h2 className="mb-2 font-medium">Profile panel</h2>
        {selected ? <a className="text-brand-700" href={`/profile/${selected}`}>Open profile {selected}</a> : <p className="text-sm text-slate-500">Select a node to open profile.</p>}
      </aside>
    </div>
  );
}
