"use client";

import { useBurnRate } from "@/hooks/useBurnRate";
import { type BurnRateInputs, calcGrossBurn, calcNetBurn, calcRunwayMonths, calcRunwayEndDate, calcDefaultStatus, calcBurnMultiple } from "@/utils/burnRate";
import { cn } from "@/utils/cn";
import { useState } from "react";
import { Settings2, X } from "lucide-react";

export function ScenarioTable({ state }: { state: ReturnType<typeof useBurnRate> }) {
  const { scenarios, setScenarios, netNewARR, currency } = state;
  const [editingScenario, setEditingScenario] = useState<'optimistic' | 'pessimistic' | null>(null);

  const getMetrics = (inputs: BurnRateInputs) => {
    return {
      gross: calcGrossBurn(inputs),
      net: calcNetBurn(inputs),
      runway: calcRunwayMonths(inputs),
      date: calcRunwayEndDate(inputs),
      status: calcDefaultStatus(inputs),
      bm: calcBurnMultiple(inputs, netNewARR)
    };
  };

  const bm = getMetrics(scenarios.base);
  const om = getMetrics(scenarios.optimistic);
  const pm = getMetrics(scenarios.pessimistic);

  const formatC = (v: number) => `${currency}${v.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
  const formatM = (v: number) => !isFinite(v) ? '∞' : v.toFixed(1);

  // Helper to mark which is best
  const bestGross = Math.min(bm.gross, om.gross, pm.gross);
  const bestNet = Math.min(bm.net, om.net, pm.net);
  const bestRunway = Math.max(bm.runway || 0, om.runway || 0, pm.runway || 0);

  const renderCell = (val: string | number, isBest: boolean, colorClass?: string) => (
    <td className={cn(
      "px-4 py-3 text-sm text-right",
      isBest && "bg-[var(--green)]/10 text-[var(--green)] font-semibold",
      !isBest && colorClass
    )}>
      {val}
    </td>
  );

  const handleUpdate = (field: keyof BurnRateInputs, val: string) => {
    if (!editingScenario) return;
    let parsed = parseFloat(val);
    if (isNaN(parsed)) parsed = 0;
    
    setScenarios({
      ...scenarios,
      [editingScenario]: {
        ...scenarios[editingScenario],
        [field]: parsed
      }
    });
  };

  return (
    <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl p-0 overflow-hidden mb-6 col-span-1 md:col-span-2">
      <div className="p-5 border-b border-[var(--border)] flex justify-between items-center bg-[var(--bg-elevated)]/50">
        <h3 className="text-sm font-semibold text-[var(--text-primary)] tracking-wide">Scenario Analysis</h3>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[var(--border)] bg-[var(--bg-elevated)]/20">
              <th className="px-4 py-3 text-xs text-[var(--text-muted)] font-medium uppercase tracking-wider w-1/4">Metric</th>
              <th className="px-4 py-3 text-xs text-[var(--text-muted)] font-medium uppercase tracking-wider text-right w-1/4">Base Case<br/><span className="text-[10px] lowercase leading-none opacity-50 block mt-0.5">(Locked)</span></th>
              <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider text-right w-1/4 align-top">
                <div className="flex flex-col items-end gap-1.5 pt-0.5">
                  <span className="text-[var(--green)]">Optimistic</span>
                  <button onClick={() => setEditingScenario('optimistic')} className="inline-flex items-center justify-center gap-1 text-[10px] text-[var(--text-secondary)] hover:text-white hover:border-[var(--green)] uppercase bg-[var(--bg-surface)] border border-[var(--border)] px-2 py-1 rounded cursor-pointer transition-colors whitespace-nowrap">
                    <Settings2 size={12} /> Edit
                  </button>
                </div>
              </th>
              <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider text-right w-1/4 align-top">
                <div className="flex flex-col items-end gap-1.5 pt-0.5">
                  <span className="text-[var(--red)]">Pessimistic</span>
                  <button onClick={() => setEditingScenario('pessimistic')} className="inline-flex items-center justify-center gap-1 text-[10px] text-[var(--text-secondary)] hover:text-white hover:border-[var(--red)] uppercase bg-[var(--bg-surface)] border border-[var(--border)] px-2 py-1 rounded cursor-pointer transition-colors whitespace-nowrap">
                    <Settings2 size={12} /> Edit
                  </button>
                </div>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            <tr>
              <td className="px-4 py-3 text-sm text-[var(--text-secondary)]">Gross Burn</td>
              {renderCell(formatC(bm.gross), bm.gross === bestGross)}
              {renderCell(formatC(om.gross), om.gross === bestGross)}
              {renderCell(formatC(pm.gross), pm.gross === bestGross)}
            </tr>
            <tr>
              <td className="px-4 py-3 text-sm text-[var(--text-secondary)]">Net Burn</td>
              {renderCell(formatC(bm.net), bm.net === bestNet)}
              {renderCell(formatC(om.net), om.net === bestNet)}
              {renderCell(formatC(pm.net), pm.net === bestNet)}
            </tr>
            <tr>
              <td className="px-4 py-3 text-sm text-[var(--text-secondary)]">Runway (months)</td>
              {renderCell(formatM(bm.runway), bm.runway === bestRunway)}
              {renderCell(formatM(om.runway), om.runway === bestRunway)}
              {renderCell(formatM(pm.runway), pm.runway === bestRunway)}
            </tr>
            <tr>
              <td className="px-4 py-3 text-sm text-[var(--text-secondary)]">Default Status</td>
              {renderCell(bm.status, false, bm.status === 'alive' ? 'text-[var(--green)] capitalize' : 'text-[var(--red)] capitalize')}
              {renderCell(om.status, false, om.status === 'alive' ? 'text-[var(--green)] capitalize' : 'text-[var(--red)] capitalize')}
              {renderCell(pm.status, false, pm.status === 'alive' ? 'text-[var(--green)] capitalize' : 'text-[var(--red)] capitalize')}
            </tr>
          </tbody>
        </table>
      </div>

      {editingScenario && (
        <div className="p-4 border-t border-[var(--border)] bg-[var(--bg-elevated)] animate-in slide-in-from-top-2">
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-sm font-semibold capitalize flex items-center gap-2">
              <span className={editingScenario === 'optimistic' ? 'text-[var(--green)]' : 'text-[var(--red)]'}>●</span>
              Editing {editingScenario} Scenario
            </h4>
            <button onClick={() => setEditingScenario(null)} className="p-1 hover:bg-[var(--bg-surface)] rounded text-[var(--text-secondary)] hover:text-white transition-colors border border-transparent hover:border-[var(--border)]">
              <X size={16} />
            </button>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1">Revenue Growth (%)</label>
              <input type="number" 
                value={scenarios[editingScenario].revenueGrowthRate || ''} 
                onChange={(e) => handleUpdate('revenueGrowthRate', e.target.value)}
                className="w-full bg-[var(--bg-base)] border border-[var(--border)] rounded px-3 py-1.5 text-sm focus:border-[var(--accent)] outline-none transition-colors" 
              />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1">Expense Growth (%)</label>
              <input type="number" 
                value={scenarios[editingScenario].expenseGrowthRate || ''} 
                onChange={(e) => handleUpdate('expenseGrowthRate', e.target.value)}
                className="w-full bg-[var(--bg-base)] border border-[var(--border)] rounded px-3 py-1.5 text-sm focus:border-[var(--accent)] outline-none transition-colors" 
              />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1">New MRR</label>
              <input type="number" 
                value={scenarios[editingScenario].currentMRR || ''} 
                onChange={(e) => handleUpdate('currentMRR', e.target.value)}
                className="w-full bg-[var(--bg-base)] border border-[var(--border)] rounded px-3 py-1.5 text-sm focus:border-[var(--accent)] outline-none transition-colors" 
              />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1">Marketing Cost</label>
              <input type="number" 
                value={scenarios[editingScenario].marketingAds || ''} 
                onChange={(e) => handleUpdate('marketingAds', e.target.value)}
                className="w-full bg-[var(--bg-base)] border border-[var(--border)] rounded px-3 py-1.5 text-sm focus:border-[var(--accent)] outline-none transition-colors" 
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
