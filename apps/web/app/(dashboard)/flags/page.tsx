"use client";
import { useState } from "react";

type Flag = {
  id: string;
  key: string;
  name: string;
  description: string;
  enabled: boolean;
  rolloutPercent: number;
  tags: string[];
  createdAt: string;
};

const MOCK_FLAGS: Flag[] = [
  {
    id: "1",
    key: "new-onboarding",
    name: "New Onboarding",
    description: "Redesigned onboarding flow for new signups",
    enabled: true,
    rolloutPercent: 50,
    tags: ["onboarding", "ux"],
    createdAt: "2026-02-15",
  },
  {
    id: "2",
    key: "ai-suggestions",
    name: "AI Suggestions",
    description: "Show AI-powered suggestions in the editor",
    enabled: false,
    rolloutPercent: 0,
    tags: ["ai", "beta"],
    createdAt: "2026-03-01",
  },
  {
    id: "3",
    key: "dark-mode-v2",
    name: "Dark Mode v2",
    description: "Updated dark mode with better contrast",
    enabled: true,
    rolloutPercent: 100,
    tags: ["ui"],
    createdAt: "2026-02-20",
  },
];

export default function FlagsPage() {
  const [flags, setFlags] = useState<Flag[]>(MOCK_FLAGS);
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [newFlag, setNewFlag] = useState({
    key: "",
    name: "",
    description: "",
  });

  const filtered = flags.filter(
    (f) =>
      f.key.includes(search) ||
      f.name.toLowerCase().includes(search.toLowerCase())
  );

  const toggleFlag = (id: string) => {
    setFlags((prev) =>
      prev.map((f) => (f.id === id ? { ...f, enabled: !f.enabled } : f))
    );
  };

  const createFlag = () => {
    if (!newFlag.key) return;
    const flag: Flag = {
      id: String(Date.now()),
      ...newFlag,
      enabled: false,
      rolloutPercent: 0,
      tags: [],
      createdAt: new Date().toISOString().split("T")[0]!,
    };
    setFlags((prev) => [flag, ...prev]);
    setNewFlag({ key: "", name: "", description: "" });
    setShowCreate(false);
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100">Feature Flags</h1>
          <p className="text-zinc-400 text-sm mt-1">{flags.length} flags total</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="px-4 py-2 bg-green-600 hover:bg-green-500 text-white text-sm font-medium rounded-md transition-colors"
        >
          + New Flag
        </button>
      </div>

      {/* Search */}
      <input
        type="text"
        placeholder="Search flags..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full bg-zinc-900 border border-zinc-700 text-zinc-100 rounded-md px-3 py-2 text-sm mb-4 focus:outline-none focus:border-green-500"
      />

      {/* Create Modal */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-zinc-900 border border-zinc-700 rounded-xl p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold text-zinc-100 mb-4">
              Create Feature Flag
            </h2>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-zinc-400 mb-1 block">
                  Key (snake_case or kebab-case)
                </label>
                <input
                  type="text"
                  placeholder="my-feature-flag"
                  value={newFlag.key}
                  onChange={(e) =>
                    setNewFlag((p) => ({ ...p, key: e.target.value }))
                  }
                  className="w-full bg-zinc-800 border border-zinc-700 text-zinc-100 rounded px-3 py-2 text-sm font-mono focus:outline-none focus:border-green-500"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-400 mb-1 block">
                  Name
                </label>
                <input
                  type="text"
                  placeholder="My Feature Flag"
                  value={newFlag.name}
                  onChange={(e) =>
                    setNewFlag((p) => ({ ...p, name: e.target.value }))
                  }
                  className="w-full bg-zinc-800 border border-zinc-700 text-zinc-100 rounded px-3 py-2 text-sm focus:outline-none focus:border-green-500"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-400 mb-1 block">
                  Description
                </label>
                <textarea
                  placeholder="What does this flag control?"
                  value={newFlag.description}
                  onChange={(e) =>
                    setNewFlag((p) => ({ ...p, description: e.target.value }))
                  }
                  rows={2}
                  className="w-full bg-zinc-800 border border-zinc-700 text-zinc-100 rounded px-3 py-2 text-sm focus:outline-none focus:border-green-500 resize-none"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button
                onClick={createFlag}
                className="flex-1 py-2 bg-green-600 hover:bg-green-500 text-white text-sm font-medium rounded-md transition-colors"
              >
                Create Flag
              </button>
              <button
                onClick={() => setShowCreate(false)}
                className="flex-1 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-sm font-medium rounded-md transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Flags List */}
      <div className="space-y-2">
        {filtered.map((flag) => (
          <div
            key={flag.id}
            className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 hover:border-zinc-700 transition-colors"
          >
            <div className="flex items-start gap-4">
              {/* Toggle */}
              <button
                onClick={() => toggleFlag(flag.id)}
                className={`mt-0.5 relative w-10 h-5 rounded-full transition-colors shrink-0 ${
                  flag.enabled ? "bg-green-600" : "bg-zinc-700"
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                    flag.enabled ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-sm text-zinc-200">
                    {flag.key}
                  </span>
                  {flag.name !== flag.key && (
                    <span className="text-zinc-500 text-sm">— {flag.name}</span>
                  )}
                  {flag.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-1.5 py-0.5 bg-zinc-800 text-zinc-400 text-xs rounded"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                {flag.description && (
                  <p className="text-xs text-zinc-500 mt-0.5">
                    {flag.description}
                  </p>
                )}
              </div>

              {/* Rollout */}
              <div className="text-right shrink-0">
                <p className="text-sm font-medium text-zinc-300">
                  {flag.rolloutPercent}%
                </p>
                <p className="text-xs text-zinc-600">rollout</p>
              </div>
            </div>

            {/* Rollout bar */}
            <div className="mt-3 h-1 bg-zinc-800 rounded-full overflow-hidden ml-14">
              <div
                className="h-full bg-green-600 transition-all"
                style={{ width: `${flag.rolloutPercent}%` }}
              />
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="text-center py-12 text-zinc-500">
            <p className="text-lg mb-2">No flags found</p>
            <p className="text-sm">
              {search
                ? "Try a different search"
                : "Create your first feature flag above"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
