"use client";

import { useBurnRate } from "@/hooks/useBurnRate";
import { calcBurnTrend, calcTrendAdjustedRunway } from "@/utils/burnRate";
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer } from "recharts";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

export function HistoricalTrend({ state }: { state: ReturnType<typeof useBurnRate> }) {
  const { inputs, currency } = state;
  const trend = calcBurnTrend(inputs.historicalBurn);
  const adjustedRunway = calcTrendAdjustedRunway(inputs);

  const isZeros = inputs.historicalBurn.every(b => b === 0);

  const data = [
    { name: "M-3", burn: inputs.historicalBurn[0] },
    { name: "M-2", burn: inputs.historicalBurn[1] },
    { name: "Last Mo", burn: inputs.historicalBurn[2] }
  ];

  let badgeColor = "bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-primary)]";
  let Icon = Minus;
  if (trend === 'accelerating') {
    badgeColor = "bg-[var(--red)]/10 border-[var(--red)]/20 text-[var(--red)]";
    Icon = TrendingUp;
  } else if (trend === 'decelerating') {
    badgeColor = "bg-[var(--green)]/10 border-[var(--green)]/20 text-[var(--green)]";
    Icon = TrendingDown;
  }

  return (
    <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl p-5 mb-6 col-span-1 md:col-span-2">
      <h3 className="text-sm font-semibold text-[var(--text-primary)] tracking-wide mb-4 flex items-center gap-2">
        Burn Trend
        <div className="group relative">
          <span className="text-[10px] bg-[var(--bg-elevated)] text-[var(--text-secondary)] rounded-full w-4 h-4 inline-flex items-center justify-center cursor-help">?</span>
          <div className="hidden group-hover:block absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-[var(--bg-elevated)] border border-[var(--border)] rounded text-xs text-[var(--text-primary)] z-10">
            Accelerating = we apply a 10% upward correction to your burn for a more conservative estimate.
          </div>
        </div>
      </h3>

      <div className="flex flex-col md:flex-row gap-6 items-center">
        <div className="w-full md:w-1/2 h-32">
          {isZeros ? (
            <div className="h-full w-full flex items-center justify-center text-xs text-[var(--text-muted)] border-2 border-dashed border-[var(--border)] rounded-lg">
              No historical data
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                <XAxis dataKey="name" fontSize={10} stroke="var(--text-muted)" tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{ fill: 'var(--bg-elevated)' }}
                  contentStyle={{ backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: '4px', fontSize: '12px' }}
                  formatter={(val: any) => [`${currency}${Number(val).toLocaleString()}`, "Net Burn"]}
                />
                <Bar dataKey="burn" fill="var(--accent-dim)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="w-full md:w-1/2 space-y-3 flex flex-col items-center md:items-start text-center md:text-left">
          <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium ${badgeColor}`}>
            <Icon size={14} />
            Burn {trend.charAt(0).toUpperCase() + trend.slice(1)}
          </div>
          <div className="w-full pb-2">
            <div className="text-xs text-[var(--text-secondary)] mb-1">Trend-Adjusted Runway:</div>
            <div className="text-2xl font-mono font-bold">
              {!isFinite(adjustedRunway) ? "∞" : adjustedRunway.toFixed(1)} <span className="text-sm font-sans font-normal text-[var(--text-muted)]">mo</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
