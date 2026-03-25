"use client";

import { useBurnRate } from "@/hooks/useBurnRate";
import { InputsPanel } from "@/components/burn-rate/InputsPanel";
import { KPISummary } from "@/components/burn-rate/KPISummary";
import { RunwayChart } from "@/components/burn-rate/RunwayChart";
import { ExpenseDonut } from "@/components/burn-rate/ExpenseDonut";
import { WhatIfSliders } from "@/components/burn-rate/WhatIfSliders";
import { FundraisingEstimator } from "@/components/burn-rate/FundraisingEstimator";
import { ScenarioTable } from "@/components/burn-rate/ScenarioTable";
import { HistoricalTrend } from "@/components/burn-rate/HistoricalTrend";
import { AICFOPanel } from "@/components/burn-rate/AICFOPanel";
import { OnboardingGuard } from "@/components/shared/OnboardingGuard";
import { AutoSaveIndicator } from "@/components/burn-rate/AutoSaveIndicator";
import { SaveSnapshotModal } from "@/components/burn-rate/SaveSnapshotModal";
import { useAutoSave } from "@/hooks/useAutoSave";
import { BurnMetrics } from "@/utils/burnRate";
import { useEffect, useState } from "react";
import { exportToCSV } from "@/utils/burnRateExport";
import { projectMonths } from "@/utils/burnRate";
import { FileDown, Link as LinkIcon, Printer } from "lucide-react";

export default function BurnRatePage() {
  const state = useBurnRate();
  const autoSave = useAutoSave(state.inputs);
  const [prevMetrics, setPrevMetrics] = useState<BurnMetrics | null>(null);

  useEffect(() => {
    if (state.inputSource === "autosave" || state.inputSource === "default") {
      fetch("/api/snapshots")
        .then(r => {
          if (!r.ok) return null;
          const contentType = r.headers.get("content-type");
          if (contentType && contentType.includes("application/json")) {
            return r.json();
          }
          return null;
        })
        .then(data => {
          if (!data) return;
          const snaps = data.snapshots || [];
          if (snaps.length > 1) {
            setPrevMetrics(snaps[1].metrics);
          }
        })
        .catch(() => {}); // Silent fail for background fetch
    }
  }, [state.inputSource]);

  if (!state.isLoaded) {
    return <div className="min-h-screen flex items-center justify-center bg-[var(--bg-base)] text-[var(--text-primary)] text-sm tracking-wide">Loading Dashboard...</div>;
  }

  const handleExportCSV = () => {
    const projections = projectMonths(state.inputs, 18);
    exportToCSV(state.inputs, projections);
  };

  const handleCopyLink = () => {
    state.copyShareableLink();
    alert("Shareable link copied to clipboard!");
  };

  return (
    <OnboardingGuard>
      <div className="min-h-screen bg-[var(--bg-base)] text-[var(--text-primary)] p-4 md:p-8 font-sans">
        <div className="max-w-[1400px] mx-auto space-y-6">
        
        <header className="flex flex-col md:flex-row md:items-start lg:items-center justify-between gap-4 print-hide">
          <div>
            <h1 className="text-3xl font-bold tracking-tight mb-1">Burn Rate Calculator</h1>
            <p className="text-sm text-[var(--text-secondary)]">Plan your runway, test what-if scenarios, and forecast burn.</p>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            <select 
              value={state.currency} 
              onChange={(e) => state.setCurrency(e.target.value as any)}
              className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)] transition-colors"
            >
              <option value="$">USD ($)</option>
              <option value="₹">INR (₹)</option>
              <option value="€">EUR (€)</option>
            </select>
            
            <button 
              onClick={state.resetToDefaults}
              className="px-4 py-2 text-sm bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] border border-[var(--border)] rounded-lg transition-colors"
            >
              Reset
            </button>

            <AutoSaveIndicator status={autoSave.status} lastSavedAt={autoSave.lastSavedAt} />
            
            <SaveSnapshotModal inputs={state.inputs} />

            <button onClick={handleExportCSV} className="p-2 bg-[var(--bg-surface)] border border-[var(--border)] rounded-lg hover:bg-[var(--bg-elevated)] transition-colors" title="Export CSV">
               <FileDown size={18} className="text-[var(--text-secondary)]" />
            </button>
            <button onClick={() => window.print()} className="p-2 bg-[var(--bg-surface)] border border-[var(--border)] rounded-lg hover:bg-[var(--bg-elevated)] transition-colors" title="Print / PDF">
               <Printer size={18} className="text-[var(--text-secondary)]" />
            </button>
            <button 
              onClick={handleCopyLink}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-[var(--accent)] text-black rounded-lg hover:bg-[var(--accent-dim)] transition-colors"
            >
              <LinkIcon size={16} /> Copy Link
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Inputs */}
          <div className="lg:col-span-3 space-y-6 print-hide">
            <InputsPanel state={state} />
          </div>

          {/* Middle Column: Main Content */}
          <div className="lg:col-span-6 space-y-6">
            <KPISummary state={state} prevMetrics={prevMetrics} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <RunwayChart state={state} />
               <ExpenseDonut state={state} />
            </div>
            <WhatIfSliders state={state} />
            <ScenarioTable state={state} />
            <HistoricalTrend state={state} />
            <FundraisingEstimator state={state} />
          </div>

          {/* Right Column: AI CFO Panel */}
          <div className="lg:col-span-3 space-y-6 print-hide sticky top-6">
            <AICFOPanel state={state} />
          </div>
        </div>
      </div>
      </div>
    </OnboardingGuard>
  );
}
