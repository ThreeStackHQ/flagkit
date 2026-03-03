"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus, Trash2, Pencil, Copy, Check } from "lucide-react";

interface Flag {
  id: string;
  key: string;
  name: string;
  description: string | null;
  type: "boolean" | "variant";
  enabled: boolean;
  rolloutPercentage: number;
  updatedAt: string;
}

interface FlagFormState {
  key: string;
  name: string;
  description: string;
  type: "boolean" | "variant";
  rolloutPercentage: number;
}

const emptyForm: FlagFormState = {
  key: "",
  name: "",
  description: "",
  type: "boolean",
  rolloutPercentage: 0,
};

function TypeBadge({ type }: { type: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
        type === "boolean"
          ? "bg-orange-900/30 text-orange-300"
          : "bg-purple-900/30 text-purple-300"
      }`}
    >
      {type === "boolean" ? "Boolean" : "Variant"}
    </span>
  );
}

function Toggle({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
        enabled ? "bg-orange-500" : "bg-slate-700"
      }`}
    >
      <span
        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
          enabled ? "translate-x-[18px]" : "translate-x-1"
        }`}
      />
    </button>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        void handleCopy();
      }}
      className="text-slate-600 hover:text-slate-300 transition-colors"
      title="Copy key"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-green-400" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  );
}

function FlagModal({
  mode,
  initial,
  onClose,
  onSubmit,
  submitting,
  error,
}: {
  mode: "create" | "edit";
  initial: FlagFormState;
  onClose: () => void;
  onSubmit: (form: FlagFormState) => void;
  submitting: boolean;
  error: string | null;
}) {
  const [form, setForm] = useState<FlagFormState>(initial);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit(form);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
      <div className="relative w-full max-w-md rounded-lg bg-[#1e293b] border border-[#334155] p-6 shadow-2xl mx-4">
        <h2 className="text-lg font-semibold text-white mb-4">
          {mode === "create" ? "Create Flag" : "Edit Flag"}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#94a3b8] mb-1">
              Flag Key <span className="text-slate-500">(lowercase, hyphens)</span>
            </label>
            <input
              value={form.key}
              onChange={(e) =>
                setForm({ ...form, key: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "") })
              }
              placeholder="new-checkout"
              required
              pattern="[a-z0-9-]+"
              disabled={mode === "edit"}
              className="w-full rounded-lg bg-[#0f172a] border border-[#334155] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-orange-500 focus:outline-none font-mono disabled:opacity-50"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#94a3b8] mb-1">Name</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="New Checkout Flow"
              required
              className="w-full rounded-lg bg-[#0f172a] border border-[#334155] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-orange-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#94a3b8] mb-1">
              Description <span className="text-slate-500">(optional)</span>
            </label>
            <input
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Redesigned checkout experience"
              className="w-full rounded-lg bg-[#0f172a] border border-[#334155] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-orange-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#94a3b8] mb-1">Type</label>
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value as "boolean" | "variant" })}
              disabled={mode === "edit"}
              className="w-full rounded-lg bg-[#0f172a] border border-[#334155] px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none disabled:opacity-50"
            >
              <option value="boolean">Boolean</option>
              <option value="variant">Variant (A/B)</option>
            </select>
          </div>
          {form.type === "boolean" && (
            <div>
              <label className="block text-xs font-medium text-[#94a3b8] mb-1">
                Rollout: <span className="text-orange-400">{form.rolloutPercentage}%</span>
              </label>
              <input
                type="range"
                min={0}
                max={100}
                value={form.rolloutPercentage}
                onChange={(e) => setForm({ ...form, rolloutPercentage: Number(e.target.value) })}
                className="w-full accent-orange-500"
              />
            </div>
          )}
          <p className="text-xs text-[#94a3b8]">
            Targeting rules can be configured via the SDK after creation.
          </p>
          {error && <p className="text-xs text-red-400">{error}</p>}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-[#334155] px-4 py-2 text-sm text-slate-300 hover:bg-slate-700/50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 rounded-lg bg-orange-500 px-4 py-2 text-sm font-medium text-white hover:bg-orange-400 disabled:opacity-50"
            >
              {submitting
                ? mode === "create"
                  ? "Creating..."
                  : "Saving..."
                : mode === "create"
                  ? "Create Flag"
                  : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function FlagsPage() {
  const [flags, setFlags] = useState<Flag[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<{ mode: "create" | "edit"; flag?: Flag } | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<Flag | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadFlags = useCallback(async () => {
    const res = await fetch("/api/dashboard/flags");
    if (res.ok) {
      const data = (await res.json()) as Flag[];
      setFlags(data);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadFlags();
  }, [loadFlags]);

  async function handleToggle(flag: Flag) {
    setFlags((prev) =>
      prev.map((f) => (f.id === flag.id ? { ...f, enabled: !f.enabled } : f))
    );
    const res = await fetch(`/api/dashboard/flags/${flag.id}/toggle`, { method: "PATCH" });
    if (!res.ok) {
      setFlags((prev) =>
        prev.map((f) => (f.id === flag.id ? { ...f, enabled: flag.enabled } : f))
      );
    }
  }

  async function handleDelete(flag: Flag) {
    await fetch(`/api/dashboard/flags/${flag.id}`, { method: "DELETE" });
    setFlags((prev) => prev.filter((f) => f.id !== flag.id));
    setDeleteConfirm(null);
  }

  async function handleCreate(form: FlagFormState) {
    setSubmitting(true);
    setError(null);
    const res = await fetch("/api/dashboard/flags", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      const newFlag = (await res.json()) as Flag;
      setFlags((prev) => [newFlag, ...prev]);
      setModal(null);
    } else {
      const data = (await res.json()) as { error?: string };
      setError(data.error ?? "Failed to create flag");
    }
    setSubmitting(false);
  }

  async function handleEdit(form: FlagFormState) {
    if (!modal?.flag) return;
    setSubmitting(true);
    setError(null);
    const res = await fetch(`/api/dashboard/flags/${modal.flag.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name,
        description: form.description,
        rolloutPercentage: form.rolloutPercentage,
      }),
    });
    if (res.ok) {
      const updated = (await res.json()) as Flag;
      setFlags((prev) => prev.map((f) => (f.id === updated.id ? updated : f)));
      setModal(null);
    } else {
      const data = (await res.json()) as { error?: string };
      setError(data.error ?? "Failed to update flag");
    }
    setSubmitting(false);
  }

  function formatDate(d: string) {
    return new Date(d).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#f8fafc]">Flags</h1>
          <p className="mt-1 text-sm text-[#94a3b8]">Manage your feature flags and rollouts</p>
        </div>
        <button
          onClick={() => {
            setError(null);
            setModal({ mode: "create" });
          }}
          className="flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2 text-sm font-medium text-white hover:bg-orange-400 transition-colors"
        >
          <Plus className="h-4 w-4" />
          New Flag
        </button>
      </div>

      {/* Flags table */}
      <div className="rounded-lg bg-[#1e293b] border border-[#334155] overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16 text-[#94a3b8]">Loading...</div>
        ) : flags.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <p className="text-sm text-[#94a3b8] mb-3">No flags yet.</p>
            <button
              onClick={() => {
                setError(null);
                setModal({ mode: "create" });
              }}
              className="inline-flex items-center rounded-lg bg-orange-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-orange-400"
            >
              Create your first flag
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#334155]">
                  <th className="px-5 py-3 text-left text-xs font-medium text-[#94a3b8] uppercase tracking-wide">
                    Key
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-[#94a3b8] uppercase tracking-wide">
                    Name
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-[#94a3b8] uppercase tracking-wide">
                    Type
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-[#94a3b8] uppercase tracking-wide">
                    Status
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-[#94a3b8] uppercase tracking-wide">
                    Rollout %
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-[#94a3b8] uppercase tracking-wide">
                    Last Changed
                  </th>
                  <th className="px-5 py-3 w-24" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#334155]">
                {flags.map((flag) => (
                  <tr key={flag.id} className="hover:bg-[#334155]/30 transition-colors group">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <code className="font-mono text-xs text-orange-400">{flag.key}</code>
                        <CopyButton text={flag.key} />
                      </div>
                    </td>
                    <td className="px-5 py-3 text-slate-200">{flag.name}</td>
                    <td className="px-5 py-3">
                      <TypeBadge type={flag.type} />
                    </td>
                    <td className="px-5 py-3">
                      <Toggle enabled={flag.enabled} onToggle={() => void handleToggle(flag)} />
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-16 rounded-full bg-slate-700 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-orange-500 transition-all"
                            style={{ width: `${flag.rolloutPercentage}%` }}
                          />
                        </div>
                        <span className="text-xs text-[#94a3b8]">{flag.rolloutPercentage}%</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-xs text-[#94a3b8]">{formatDate(flag.updatedAt)}</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => {
                            setError(null);
                            setModal({ mode: "edit", flag });
                          }}
                          className="text-slate-500 hover:text-slate-300"
                          title="Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(flag)}
                          className="text-slate-600 hover:text-red-400"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {modal && (
        <FlagModal
          mode={modal.mode}
          initial={
            modal.mode === "edit" && modal.flag
              ? {
                  key: modal.flag.key,
                  name: modal.flag.name,
                  description: modal.flag.description ?? "",
                  type: modal.flag.type,
                  rolloutPercentage: modal.flag.rolloutPercentage,
                }
              : emptyForm
          }
          onClose={() => {
            setModal(null);
            setError(null);
          }}
          onSubmit={modal.mode === "create" ? (f) => void handleCreate(f) : (f) => void handleEdit(f)}
          submitting={submitting}
          error={error}
        />
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
          <div className="relative w-full max-w-sm rounded-lg bg-[#1e293b] border border-[#334155] p-6 shadow-2xl mx-4">
            <h2 className="text-lg font-semibold text-white mb-2">Delete Flag</h2>
            <p className="text-sm text-[#94a3b8] mb-5">
              Are you sure you want to delete{" "}
              <code className="text-orange-400 font-mono text-xs">{deleteConfirm.key}</code>? This
              cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 rounded-lg border border-[#334155] px-4 py-2 text-sm text-slate-300 hover:bg-slate-700/50"
              >
                Cancel
              </button>
              <button
                onClick={() => void handleDelete(deleteConfirm)}
                className="flex-1 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-500"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
