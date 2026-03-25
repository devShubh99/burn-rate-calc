"use client";
import { useEffect, useState } from "react";
import { OnboardingGuard } from "@/components/shared/OnboardingGuard";
import { TrashIcon, RefreshCcwIcon, ClockIcon } from "lucide-react";
import { BurnMetrics, BurnRateInputs } from "@/utils/burnRate";
import Link from "next/link";

type Snapshot = {
  id: string;
  periodLabel: string;
  snapshotDate: string;
  isAutoSave: boolean;
  notes: string | null;
  deletedAt: string | null;
  metrics: BurnMetrics;
  inputs: BurnRateInputs;
};

export default function HistoryPage() {
  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSnapshots = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/snapshots?includeDeleted=false");
      const data = await res.json();
      setSnapshots(data.snapshots || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSnapshots();
  }, []);

  const softDelete = async (id: string) => {
    if (!confirm("Move snapshot to trash?")) return;
    await fetch(`/api/snapshots/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ deletedAt: new Date().toISOString() })
    });
    fetchSnapshots();
  };

  const formatCurrency = (val: number) => val.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

  return (
    <OnboardingGuard>
      <div className="min-h-screen bg-[var(--bg-base)] text-[var(--text-primary)] p-4 md:p-8 font-sans">
        <div className="max-w-[1000px] mx-auto space-y-6">
          <header className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight mb-1">History</h1>
              <p className="text-sm text-[var(--text-secondary)]">Your past runway snapshots and auto-saves.</p>
            </div>
          </header>

          <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl overflow-hidden">
            {loading ? (
              <div className="p-8 text-center text-[var(--text-secondary)]">Loading history...</div>
            ) : snapshots.length === 0 ? (
              <div className="p-12 text-center">
                 <ClockIcon size={48} className="mx-auto text-[var(--border)] mb-4" />
                 <h3 className="text-lg font-medium text-[var(--text-primary)]">No snapshots yet</h3>
                 <p className="text-sm text-[var(--text-secondary)] mt-1 mb-4">Save a snapshot from the dashboard to start tracking your history.</p>
                 <Link href="/burn-rate" className="px-4 py-2 bg-[var(--accent)] text-black rounded-lg text-sm font-medium hover:bg-[var(--accent-dim)]">Go to Dashboard</Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-[var(--text-muted)] uppercase bg-[var(--bg-elevated)] border-b border-[var(--border)]">
                    <tr>
                      <th className="px-6 py-4 font-semibold">Period</th>
                      <th className="px-6 py-4 font-semibold">Net Burn</th>
                      <th className="px-6 py-4 font-semibold">Runway</th>
                      <th className="px-6 py-4 font-semibold">Notes</th>
                      <th className="px-6 py-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {snapshots.map((s) => (
                      <tr key={s.id} className="border-b border-[var(--border)] hover:bg-[var(--bg-elevated)]/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-medium text-[var(--text-primary)] flex items-center gap-2">
                             {s.periodLabel}
                             {s.isAutoSave && <span className="text-[9px] uppercase tracking-wider bg-[var(--border)] text-[var(--text-secondary)] px-1.5 py-0.5 rounded">Auto</span>}
                          </div>
                          <div className="text-xs text-[var(--text-muted)] mt-1">{new Date(s.snapshotDate).toLocaleDateString()}</div>
                        </td>
                        <td className="px-6 py-4 font-mono">{formatCurrency(s.metrics.netBurn)}</td>
                        <td className="px-6 py-4 font-mono">{s.metrics.runwayMonths.toFixed(1)} mo</td>
                        <td className="px-6 py-4 text-[var(--text-secondary)] max-w-[250px] truncate">
                          {s.notes || "-"}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button onClick={() => softDelete(s.id)} className="p-2 text-[var(--text-muted)] hover:text-[var(--red)] transition-colors rounded-lg hover:bg-[var(--bg-base)]" title="Delete">
                            <TrashIcon size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </OnboardingGuard>
  );
}
