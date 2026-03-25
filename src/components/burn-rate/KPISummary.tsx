"use client";

import { useBurnRate } from "@/hooks/useBurnRate";
import { 
  calcGrossBurn, calcNetBurn, calcRunwayMonths, 
  calcRunwayEndDate, calcDefaultStatus, calcBurnMultiple,
  calcAllMetrics, calcMetricDeltas, BurnMetrics
} from "@/utils/burnRate";
import { cn } from "@/utils/cn";
import { TrendingDownIcon, TrendingUpIcon, MinusIcon } from "lucide-react";
import { useEffect, useState } from "react";

function AnimatedNumber({ value, currency = '', isDate = false, isText = false }: { value: string | number, currency?: string, isDate?: boolean, isText?: boolean }) {
  const [displayValue, setDisplayValue] = useState(value);
  
  useEffect(() => {
    setDisplayValue(value);
  }, [value]);

  if (isText || isDate) {
    return <span className="transition-all duration-300">{displayValue}</span>;
  }

  return <span className="transition-all duration-300">{currency}{displayValue}</span>;
}

export function KPISummary({ state, prevMetrics }: { state: ReturnType<typeof useBurnRate>, prevMetrics?: BurnMetrics | null }) {
  const { whatIfInputs, netNewARR, setNetNewARR, currency } = state;

  const currentMetrics = calcAllMetrics(whatIfInputs);
  const { grossBurn, netBurn, runwayMonths: runway, runwayEndDate: runwayDate, defaultStatus: status } = currentMetrics;
  
  const burnMultiple = calcBurnMultiple(whatIfInputs, netNewARR);

  let deltas: ReturnType<typeof calcMetricDeltas> | null = null;
  if (prevMetrics) {
    deltas = calcMetricDeltas(currentMetrics, prevMetrics);
  }

  const DeltaBadge = ({ metricId, inversePositive = false }: { metricId: string, inversePositive?: boolean }) => {
    if (!deltas) return null;
    const { value, direction } = deltas[metricId];
    if (direction === "same") return null;
    
    // For expenses, going "up" is bad (red), "down" is good (green)
    // For runway, going "up" is good (green), "down" is bad (red)
    let isPositive = direction === "up";
    if (inversePositive) isPositive = !isPositive;
    
    const color = isPositive ? "text-[var(--green)] bg-[var(--green)]/10" : "text-[var(--red)] bg-[var(--red)]/10";
    const Icon = direction === "up" ? TrendingUpIcon : TrendingDownIcon;
    
    return (
      <div className={cn("inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium ml-2 align-middle", color)}>
        <Icon size={10} />
      </div>
    );
  };

  const formatCurrency = (val: number) => val.toLocaleString('en-US', { maximumFractionDigits: 0 });
  const formatMonths = (val: number) => !isFinite(val) ? '∞' : val.toFixed(1);

  const runwayColor = runway > 12 ? 'text-[var(--green)]' : runway >= 6 ? 'text-[var(--yellow)]' : 'text-[var(--red)]';
  const statusColor = status === 'alive' ? 'text-[var(--green)]' : status === 'profitable' ? 'text-[var(--blue)]' : 'text-[var(--red)]';
  
  let bmColor = 'text-[var(--text-primary)]';
  if (burnMultiple !== null) {
    bmColor = burnMultiple < 1 ? 'text-[var(--green)]' : burnMultiple <= 1.5 ? 'text-[var(--yellow)]' : 'text-[var(--red)]';
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl p-5 hover:border-[var(--accent)]/30 transition-colors">
        <h3 className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Gross Burn</h3>
        <div className="text-2xl font-mono font-bold flex items-center">
          <AnimatedNumber value={formatCurrency(grossBurn)} currency={currency} />
          <DeltaBadge metricId="grossBurn" inversePositive={true} />
        </div>
      </div>

      <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl p-5 hover:border-[var(--accent)]/30 transition-colors">
        <h3 className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Net Burn</h3>
        <div className={cn("text-2xl font-mono font-bold flex items-center", netBurn > 0 ? "text-[var(--red)]" : "text-[var(--green)]")}>
          <AnimatedNumber value={formatCurrency(netBurn)} currency={currency} />
          <DeltaBadge metricId="netBurn" inversePositive={true} />
        </div>
      </div>

      <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl p-5 hover:border-[var(--accent)]/30 transition-colors">
        <h3 className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Runway</h3>
        <div className={cn("text-2xl font-mono font-bold flex items-baseline", runwayColor)}>
          <AnimatedNumber value={formatMonths(runway)} /> <span className="text-sm font-sans text-[var(--text-secondary)] font-normal ml-1">mo</span>
          <DeltaBadge metricId="runwayMonths" />
        </div>
      </div>

      <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl p-5 hover:border-[var(--accent)]/30 transition-colors">
        <h3 className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Runway End Date</h3>
        <div className={cn("text-xl font-mono font-bold", runwayColor)}>
          {!isFinite(runway) ? "Never" : runwayDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
        </div>
      </div>

      <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl p-5 hover:border-[var(--accent)]/30 transition-colors">
        <h3 className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Default Status</h3>
        <div className={cn("text-xl font-mono font-bold capitalize", statusColor)}>
          {status}
        </div>
      </div>

      <div className="bg-[var(--bg-surface)] border border-[var(--border)] border-t-[var(--accent)] rounded-xl p-5 hover:border-[var(--accent)] transition-colors flex flex-col justify-between">
        <div>
          <h3 className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2 flex items-center justify-between pointer-events-none">
            Burn Multiple
            <span className="text-[10px] lowercase text-[var(--text-secondary)]" title="< 1 (Amazing), 1-1.5 (Good), > 2 (Bad)">?</span>
          </h3>
          <div className={cn("text-2xl font-mono font-bold", bmColor)}>
            {burnMultiple === null ? 'N/A' : burnMultiple.toFixed(2)}
          </div>
        </div>
        <div className="mt-2 flex items-center gap-2">
          <span className="text-xs text-[var(--text-secondary)]">Net New ARR:</span>
          <div className="relative flex-1">
            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-[var(--text-muted)]">{currency}</span>
            <input 
              type="number"
              min="0"
              value={netNewARR || ''}
              onChange={(e) => setNetNewARR(parseFloat(e.target.value) || 0)}
              className="w-full bg-[var(--bg-base)] border border-[var(--border)] rounded px-2 py-1 pl-5 text-xs focus:outline-none focus:border-[var(--accent)]"
              placeholder="e.g. 50000"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
