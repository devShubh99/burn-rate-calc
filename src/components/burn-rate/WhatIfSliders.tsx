"use client";

import { useBurnRate } from "@/hooks/useBurnRate";
import { calcNetBurn, calcRunwayMonths } from "@/utils/burnRate";

export function WhatIfSliders({ state }: { state: ReturnType<typeof useBurnRate> }) {
  const { 
    inputs, 
    whatIfInputs,
    whatIfExpenseCut, setWhatIfExpenseCut,
    whatIfRevenueBoost, setWhatIfRevenueBoost,
    currency
  } = state;

  const baseRunway = calcRunwayMonths(inputs);
  const newRunway = calcRunwayMonths(whatIfInputs);
  const runwayDiff = newRunway - baseRunway;

  const baseNetBurn = calcNetBurn(inputs);
  const newNetBurn = calcNetBurn(whatIfInputs);
  const savings = baseNetBurn - newNetBurn;

  const formatRunway = (r: number) => !isFinite(r) ? '∞' : r.toFixed(1);

  return (
    <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl p-5 mb-6 col-span-1 md:col-span-2">
      <h3 className="text-sm font-semibold text-[var(--text-primary)] tracking-wide mb-4">What-If Scenarios</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-6">
        <div>
          <div className="flex justify-between mb-2 text-sm">
            <label className="text-[var(--text-secondary)]">Cut Expenses</label>
            <span className="font-mono text-[var(--accent)]">{whatIfExpenseCut}%</span>
          </div>
          <input 
            type="range" 
            min="0" max="80" step="5"
            value={whatIfExpenseCut}
            onChange={(e) => setWhatIfExpenseCut(parseInt(e.target.value))}
            className="w-full h-2 bg-[var(--bg-elevated)] rounded-lg appearance-none cursor-pointer accent-[var(--accent)]"
          />
        </div>
        <div>
          <div className="flex justify-between mb-2 text-sm">
            <label className="text-[var(--text-secondary)]">Boost Revenue</label>
            <span className="font-mono text-[var(--green)]">{whatIfRevenueBoost}%</span>
          </div>
          <input 
            type="range" 
            min="0" max="100" step="5"
            value={whatIfRevenueBoost}
            onChange={(e) => setWhatIfRevenueBoost(parseInt(e.target.value))}
            className="w-full h-2 bg-[var(--bg-elevated)] rounded-lg appearance-none cursor-pointer accent-[var(--green)]"
          />
        </div>
      </div>

      <div className="bg-[var(--bg-elevated)] border border-[var(--border)] rounded-lg p-4 text-sm flex flex-col sm:flex-row gap-4 sm:gap-8 flex-wrap">
        <div>
          <span className="text-[var(--text-muted)] mr-2">Runway:</span>
          <span>{formatRunway(baseRunway)} mo <span className="opacity-50 px-1">→</span> <strong className="text-[var(--accent)]">{formatRunway(newRunway)} mo</strong></span>
          {isFinite(runwayDiff) && runwayDiff !== 0 && (
            <span className="ml-2 text-xs text-[var(--green)]">(+{runwayDiff.toFixed(1)} mo)</span>
          )}
        </div>
        <div>
          <span className="text-[var(--text-muted)] mr-2">Net Burn:</span>
          <span>{currency}{baseNetBurn.toLocaleString()} <span className="opacity-50 px-1">→</span> <strong className="text-[var(--accent)]">{currency}{newNetBurn.toLocaleString()}</strong></span>
          {savings > 0 && (
            <span className="ml-2 text-xs text-[var(--green)]">(saves {currency}{savings.toLocaleString()}/mo)</span>
          )}
        </div>
      </div>
    </div>
  );
}
