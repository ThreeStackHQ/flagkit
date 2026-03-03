"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";

interface Rule {
  attribute: string;
  operator: "is" | "in" | "contains" | "gt" | "lt";
  value: string;
}

interface Variant {
  key: string;
  weight: number;
}

interface AuditLog {
  id: string;
  actorId: string;
  action: string;
  before: unknown;
  after: unknown;
  createdAt: string;
}

interface FlagDetail {
  id: string;
  key: string;
  name: string;
  description?: string;
  type: "boolean" | "variant";
  enabled: boolean;
  rolloutPercentage: number;
  targetingRules: Rule[];
  variants: Variant[];
  updatedAt: string;
  auditLogs: AuditLog[];
}

type Tab = "config" | "rules" | "variants" | "audit";

export default function FlagDetailPage() {
  const params = useParams();
  const router = useRouter();
  const flagKey = params.key as string;

  const [flag, setFlag] = useState<FlagDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>("config");
  const [saving, setSaving] = useState(false);

  // Config state
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [rollout, setRollout] = useState(0);

  // Rules state
  const [rules, setRules] = useState<Rule[]>([]);
  const [newRule, setNewRule] = useState<Rule>({ attribute: "", operator: "is", value: "" });

  // Variants state
  const [variants, setVariants] = useState<Variant[]>([]);

  const loadFlag = useCallback(async () => {
    const res = await fetch(`/api/dashboard/flags/${flagKey}`);
    if (!res.ok) { router.push("/flags"); return; }
    const data = await res.json() as FlagDetail;
    setFlag(data);
    setName(data.name);
    setDescription(data.description ?? "");
    setRollout(data.rolloutPercentage);
    setRules((data.targetingRules as Rule[]) ?? []);
    setVariants((data.variants as Variant[]) ?? []);
    setLoading(false);
  }, [flagKey, router]);

  useEffect(() => { void loadFlag(); }, [loadFlag]);

  async function patch(body: Partial<FlagDetail>) {
    setSaving(true);
    const res = await fetch(`/api/dashboard/flags/${flagKey}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      const updated = await res.json() as FlagDetail;
      setFlag((prev) => prev ? { ...prev, ...updated, auditLogs: prev.auditLogs } : null);
    }
    setSaving(false);
    void loadFlag();
  }

  async function toggleEnabled() {
    if (!flag) return;
    await patch({ enabled: !flag.enabled });
  }

  async function saveConfig() {
    await patch({ name, description, rolloutPercentage: rollout });
  }

  async function saveRules() {
    await patch({ targetingRules: rules });
  }

  async function saveVariants() {
    const total = variants.reduce((s, v) => s + v.weight, 0);
    if (total !== 100) {
      alert("Variant weights must sum to 100");
      return;
    }
    await patch({ variants });
  }

  function addRule() {
    if (!newRule.attribute || !newRule.value) return;
    setRules((prev) => [...prev, { ...newRule }]);
    setNewRule({ attribute: "", operator: "is", value: "" });
  }

  function removeRule(i: number) {
    setRules((prev) => prev.filter((_, idx) => idx !== i));
  }

  function addVariant() {
    setVariants((prev) => [...prev, { key: `variant-${prev.length + 1}`, weight: 0 }]);
  }

  function removeVariant(i: number) {
    setVariants((prev) => prev.filter((_, idx) => idx !== i));
  }

  function updateVariant(i: number, field: keyof Variant, value: string | number) {
    setVariants((prev) =>
      prev.map((v, idx) => (idx === i ? { ...v, [field]: value } : v))
    );
  }

  function formatDate(d: string) {
    return new Date(d).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: "config", label: "Config" },
    { id: "rules", label: "Rules" },
    { id: "variants", label: "Variants" },
    { id: "audit", label: "Audit Log" },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-500">
        Loading...
      </div>
    );
  }

  if (!flag) return null;

  const variantTotal = variants.reduce((s, v) => s + v.weight, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <Link href="/flags" className="mt-1 text-slate-500 hover:text-slate-300">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <code className="text-lg font-mono font-bold text-indigo-400">{flag.key}</code>
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                flag.type === "boolean"
                  ? "bg-indigo-900/50 text-indigo-300"
                  : "bg-purple-900/50 text-purple-300"
              }`}
            >
              {flag.type === "boolean" ? "Boolean" : "Variant"}
            </span>
            <button
              onClick={() => void toggleEnabled()}
              className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                flag.enabled ? "bg-indigo-600" : "bg-slate-700"
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                  flag.enabled ? "translate-x-[18px]" : "translate-x-1"
                }`}
              />
            </button>
            <span className={`text-xs font-medium ${flag.enabled ? "text-green-400" : "text-slate-500"}`}>
              {flag.enabled ? "Enabled" : "Disabled"}
            </span>
          </div>
          <p className="mt-0.5 text-sm text-slate-400">{flag.name}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-800">
        <div className="flex gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px ${
                activeTab === tab.id
                  ? "border-indigo-500 text-indigo-400"
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab content */}
      <div className="rounded-xl bg-slate-900 border border-slate-800 p-6">
        {/* Config tab */}
        {activeTab === "config" && (
          <div className="space-y-5 max-w-md">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Description</label>
              <input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                placeholder="Optional description..."
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Rollout: <span className="text-indigo-400">{rollout}%</span>
              </label>
              <input
                type="range"
                min={0}
                max={100}
                value={rollout}
                onChange={(e) => setRollout(Number(e.target.value))}
                className="w-full accent-indigo-500"
              />
              <div className="flex justify-between text-xs text-slate-500 mt-1">
                <span>0%</span>
                <span>100%</span>
              </div>
            </div>
            <button
              onClick={() => void saveConfig()}
              disabled={saving}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        )}

        {/* Rules tab */}
        {activeTab === "rules" && (
          <div className="space-y-5">
            <p className="text-sm text-slate-400">
              Targeting rules define which users see this flag. Rules are evaluated in order.
            </p>

            {/* Existing rules */}
            {rules.length === 0 ? (
              <p className="text-sm text-slate-500 italic">No rules yet. The flag evaluates based on rollout % only.</p>
            ) : (
              <div className="space-y-2">
                {rules.map((rule, i) => (
                  <div key={i} className="flex items-center gap-3 rounded-lg bg-slate-800 px-4 py-2.5 border border-slate-700">
                    <code className="text-xs text-indigo-400">{rule.attribute}</code>
                    <span className="text-xs text-slate-500 bg-slate-700 rounded px-1.5 py-0.5">{rule.operator}</span>
                    <code className="text-xs text-green-400">{rule.value}</code>
                    <div className="flex-1" />
                    <button
                      onClick={() => removeRule(i)}
                      className="text-xs text-slate-600 hover:text-red-400"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Add rule form */}
            <div className="rounded-lg bg-slate-800/50 border border-slate-700 p-4 space-y-3">
              <p className="text-xs font-medium text-slate-400">Add Rule</p>
              <div className="flex flex-wrap gap-2">
                <input
                  value={newRule.attribute}
                  onChange={(e) => setNewRule({ ...newRule, attribute: e.target.value })}
                  placeholder="attribute (e.g. plan)"
                  className="flex-1 min-w-[120px] rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                />
                <select
                  value={newRule.operator}
                  onChange={(e) => setNewRule({ ...newRule, operator: e.target.value as Rule["operator"] })}
                  className="rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                >
                  <option value="is">is</option>
                  <option value="in">in</option>
                  <option value="contains">contains</option>
                  <option value="gt">gt</option>
                  <option value="lt">lt</option>
                </select>
                <input
                  value={newRule.value}
                  onChange={(e) => setNewRule({ ...newRule, value: e.target.value })}
                  placeholder="value (e.g. pro)"
                  className="flex-1 min-w-[120px] rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                />
                <button
                  onClick={addRule}
                  className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-500"
                >
                  Add
                </button>
              </div>
            </div>

            <button
              onClick={() => void saveRules()}
              disabled={saving}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save Rules"}
            </button>
          </div>
        )}

        {/* Variants tab */}
        {activeTab === "variants" && (
          <div className="space-y-5">
            {flag.type !== "variant" && (
              <div className="rounded-lg bg-slate-800/50 border border-slate-700 p-4 text-sm text-slate-400">
                This flag is a <strong className="text-indigo-400">Boolean</strong> flag. Switch to Variant type to use variants.
              </div>
            )}
            {flag.type === "variant" && (
              <>
                <div className="space-y-2">
                  {variants.map((v, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <input
                        value={v.key}
                        onChange={(e) => updateVariant(i, "key", e.target.value)}
                        placeholder="variant-a"
                        className="flex-1 rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none font-mono"
                      />
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={v.weight}
                          onChange={(e) => updateVariant(i, "weight", Number(e.target.value))}
                          className="w-20 rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 text-sm text-white text-center focus:border-indigo-500 focus:outline-none"
                        />
                        <span className="text-xs text-slate-500">%</span>
                      </div>
                      <button
                        onClick={() => removeVariant(i)}
                        className="text-xs text-slate-600 hover:text-red-400"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={addVariant}
                    className="text-sm text-indigo-400 hover:text-indigo-300"
                  >
                    + Add Variant
                  </button>
                  <span className={`text-xs font-medium ${variantTotal === 100 ? "text-green-400" : "text-yellow-400"}`}>
                    Total: {variantTotal}% {variantTotal !== 100 && "(must be 100%)"}
                  </span>
                </div>
                <button
                  onClick={() => void saveVariants()}
                  disabled={saving || variantTotal !== 100}
                  className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
                >
                  <Save className="h-4 w-4" />
                  {saving ? "Saving..." : "Save Variants"}
                </button>
              </>
            )}
          </div>
        )}

        {/* Audit Log tab */}
        {activeTab === "audit" && (
          <div className="space-y-3">
            {(!flag.auditLogs || flag.auditLogs.length === 0) ? (
              <p className="text-sm text-slate-500 italic">No audit log entries yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-800">
                      <th className="py-2 pr-4 text-left text-xs font-medium text-slate-400">Action</th>
                      <th className="py-2 pr-4 text-left text-xs font-medium text-slate-400">Before</th>
                      <th className="py-2 pr-4 text-left text-xs font-medium text-slate-400">After</th>
                      <th className="py-2 text-left text-xs font-medium text-slate-400">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {flag.auditLogs.map((log) => (
                      <tr key={log.id} className="text-xs">
                        <td className="py-2.5 pr-4">
                          <span className={`inline-flex items-center rounded-full px-2 py-0.5 font-medium ${
                            log.action === "enabled" ? "bg-green-900/50 text-green-300" :
                            log.action === "disabled" ? "bg-red-900/50 text-red-300" :
                            "bg-slate-700 text-slate-300"
                          }`}>
                            {log.action}
                          </span>
                        </td>
                        <td className="py-2.5 pr-4">
                          <code className="text-slate-500 text-xs">
                            {JSON.stringify(log.before).slice(0, 40)}
                            {JSON.stringify(log.before).length > 40 ? "..." : ""}
                          </code>
                        </td>
                        <td className="py-2.5 pr-4">
                          <code className="text-indigo-400 text-xs">
                            {JSON.stringify(log.after).slice(0, 40)}
                            {JSON.stringify(log.after).length > 40 ? "..." : ""}
                          </code>
                        </td>
                        <td className="py-2.5 text-slate-500 whitespace-nowrap">
                          {formatDate(log.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
