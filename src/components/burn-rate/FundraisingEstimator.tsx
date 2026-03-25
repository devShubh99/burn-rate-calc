"use client";

import { useBurnRate } from "@/hooks/useBurnRate";
import { calcAmountToRaise, calcDilution, calcPostRaiseRunway } from "@/utils/burnRate";
import { cn } from "@/utils/cn";

export function FundraisingEstimator({ state }: { state: ReturnType<typeof useBurnRate> }) {
  const { inputs, fundraisingInputs, setFundraisingInputs, currency } = state;

  const target = fundraisingInputs.targetRunwayMonths;
  const buffer = fundraisingInputs.bufferMultiplier;
  const valuation = fundraisingInputs.postMoneyValuation;

  const amountToRaise = calcAmountToRaise(inputs, fundraisingInputs);
  const dilution = calcDilution(amountToRaise, valuation);
  const postRaiseRunway = calcPostRaiseRunway(inputs, Math.max(0, amountToRaise));

  const update = (key: keyof typeof fundraisingInputs, val: number) => {
    setFundraisingInputs({ ...fundraisingInputs, [key]: val });
  };

  const isNoRaiseNeeded = amountToRaise <= 0;

  return (
    <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl p-5 col-span-1 md:col-span-2">
      <h3 className="text-sm font-semibold text-[var(--text-primary)] tracking-wide mb-6">Fundraising Estimator</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div>
          <label className="block text-xs text-[var(--text-secondary)] uppercase mb-2">Target Runway (mo)</label>
          <input 
            type="number" min="1"
            value={target || ''}
            onChange={e => update('targetRunwayMonths', parseInt(e.target.value) || 0)}
            className="w-full bg-[var(--bg-base)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)] transition-colors"
          />
        </div>
        <div>
          <label className="block text-xs text-[var(--text-secondary)] uppercase mb-2">Buffer Multiplier</label>
          <div className="flex bg-[var(--bg-base)] border border-[var(--border)] rounded overflow-hidden">
            {([1, 1.2, 1.5, 2] as const).map((m) => (
              <button
                key={m}
                onClick={() => update('bufferMultiplier', m)}
                className={cn(
                  "flex-1 py-1.5 text-xs font-mono transition-colors",
                  buffer === m ? "bg-[var(--accent)] text-black font-semibold" : "hover:bg-[var(--bg-elevated)]"
                )}
              >
                {m}x
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-xs text-[var(--text-secondary)] uppercase mb-2">Post-Money Val</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]">{currency}</span>
            <input 
              type="number" min="0" step="100000"
              value={valuation || ''}
              onChange={e => update('postMoneyValuation', parseFloat(e.target.value) || 0)}
              className="w-full bg-[var(--bg-base)] border border-[var(--border)] rounded py-2 pr-3 pl-8 text-sm focus:outline-none focus:border-[var(--accent)] transition-colors"
              placeholder="e.g. 10000000"
            />
          </div>
        </div>
      </div>

      {isNoRaiseNeeded ? (
        <div className="bg-[var(--green)]/10 text-[var(--green)] border border-[var(--green)]/20 rounded-lg p-4 text-center text-sm">
          No raise needed — current cash is sufficient for your target runway.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-[var(--border)] pt-6">
          <div>
            <div className="text-xs text-[var(--text-muted)] uppercase mb-1">Amount to Raise</div>
            <div className="text-2xl font-mono font-bold text-[var(--accent)]">
              {currency}{amountToRaise.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </div>
          </div>
          <div>
            <div className="text-xs text-[var(--text-muted)] uppercase mb-1">Est. Dilution</div>
            <div className="text-2xl font-mono font-bold">
              {dilution.toFixed(1)}% <span className="text-xs font-sans text-[var(--text-secondary)] font-normal ml-1">at valuation</span>
            </div>
          </div>
          <div>
            <div className="text-xs text-[var(--text-muted)] uppercase mb-1">Post-Raise Runway</div>
            <div className="text-2xl font-mono font-bold text-[var(--green)]">
              {isFinite(postRaiseRunway) ? postRaiseRunway.toFixed(1) : '∞'} <span className="text-sm font-sans font-normal text-[var(--text-muted)]">mo</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
