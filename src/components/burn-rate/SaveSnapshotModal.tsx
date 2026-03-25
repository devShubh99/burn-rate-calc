"use client";
import { useState } from "react";
import { XIcon, SaveIcon, Loader2Icon } from "lucide-react";
import { BurnRateInputs, calcAllMetrics } from "@/utils/burnRate";

type Props = {
  inputs: BurnRateInputs;
  onSaved?: () => void;
};

export function SaveSnapshotModal({ inputs, onSaved }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [periodLabel, setPeriodLabel] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async () => {
    if (!periodLabel.trim()) {
      setError("Period label is required");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const metrics = calcAllMetrics(inputs);
      const res = await fetch("/api/snapshots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          periodLabel,
          snapshotDate: new Date().toISOString(),
          inputs,
          metrics,
          notes,
          isAutoSave: false
        }),
      });
      if (!res.ok) throw new Error("Failed to save snapshot");
      setIsOpen(false);
      setPeriodLabel("");
      setNotes("");
      if (onSaved) onSaved();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 px-4 py-2 bg-[var(--accent)] text-black rounded-lg hover:bg-[var(--accent-dim)] transition-colors text-sm font-medium"
      >
        <SaveIcon size={16} />
        <span>Save This Month</span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl w-full max-w-md shadow-2xl relative">
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            >
              <XIcon size={20} />
            </button>
            <div className="p-6 space-y-4">
              <h2 className="text-xl font-semibold text-[var(--text-primary)]">Save Snapshot</h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Pin this snapshot to your history timeline.
              </p>

              {error && <p className="text-sm text-[var(--red)]">{error}</p>}

              <div>
                <label className="block text-sm text-[var(--text-secondary)] mb-1">Period Label</label>
                <input
                  type="text"
                  placeholder="e.g. March 2026"
                  value={periodLabel}
                  onChange={(e) => setPeriodLabel(e.target.value)}
                  className="w-full bg-[var(--bg-elevated)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)] text-[var(--text-primary)]"
                />
              </div>

              <div>
                <label className="block text-sm text-[var(--text-secondary)] mb-1">Notes (Optional)</label>
                <textarea
                  placeholder="Any context for these numbers?"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-[var(--bg-elevated)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)] text-[var(--text-primary)] resize-none h-24"
                />
              </div>

              <div className="flex gap-3 justify-end pt-2">
                <button
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2 text-sm font-medium bg-[var(--bg-elevated)] hover:bg-[var(--border)] rounded-lg transition-colors text-[var(--text-primary)]"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={loading}
                  className="px-5 py-2 text-sm font-medium bg-[var(--accent)] text-black hover:bg-[var(--accent-dim)] rounded-lg transition-colors flex items-center gap-2"
                >
                  {loading && <Loader2Icon size={14} className="animate-spin" />}
                  Save Snapshot
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
