"use client";

import { useBurnRate } from "@/hooks/useBurnRate";
import { projectMonths, calcBreakEvenMonth } from "@/utils/burnRate";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";

export function RunwayChart({ state }: { state: ReturnType<typeof useBurnRate> }) {
  const { inputs, whatIfInputs, currency } = state;

  const baseProjections = projectMonths(inputs, 18);
  const whatIfProjections = projectMonths(whatIfInputs, 18);
  
  const breakEvenMonth = calcBreakEvenMonth(whatIfInputs);
  const cashOutMonth = whatIfProjections.findIndex(p => p.cash <= 0);

  const data = baseProjections.map((bp, i) => {
    const wp = whatIfProjections[i];
    return {
      month: `Mo ${bp.month}`,
      cashBase: bp.cash,
      cashWhatIf: wp.cash,
      revenueWhatIf: wp.revenue,
      expensesWhatIf: wp.expenses,
    };
  });

  const formatYAxis = (tickItem: number) => {
    if (tickItem === 0) return '0';
    if (tickItem >= 1000000) return `${(tickItem / 1000000).toFixed(1)}M`;
    if (tickItem >= 1000) return `${(tickItem / 1000).toFixed(0)}k`;
    return tickItem.toString();
  };

  const hasWhatIfDiff = state.whatIfExpenseCut > 0 || state.whatIfRevenueBoost > 0;

  return (
    <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl p-5 col-span-1 md:col-span-2">
      <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4 tracking-wide">18-Month Runway Projection</h3>
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={formatYAxis} />
            
            <Tooltip 
              contentStyle={{ backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: '8px' }}
              itemStyle={{ fontSize: '12px' }}
              labelStyle={{ color: 'var(--text-secondary)', marginBottom: '4px' }}
              formatter={(val: any, name: any) => [`${currency}${Number(val).toLocaleString(undefined, { maximumFractionDigits: 0 })}`, name]}
            />
            
            {hasWhatIfDiff && (
              <Line type="monotone" dataKey="cashBase" name="Base Cash" stroke="var(--accent-dim)" strokeDasharray="3 3" strokeWidth={2} dot={false} />
            )}
            
            <Line type="monotone" dataKey="cashWhatIf" name="Cash Remaining" stroke="var(--accent)" strokeWidth={3} dot={{ r: 2 }} activeDot={{ r: 5 }} />
            <Line type="monotone" dataKey="revenueWhatIf" name="Revenue" stroke="var(--green)" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="expensesWhatIf" name="Expenses" stroke="var(--red)" strokeWidth={2} dot={false} />
            
            {breakEvenMonth && breakEvenMonth <= 18 && (
              <ReferenceLine x={`Mo ${breakEvenMonth}`} stroke="var(--green)" strokeDasharray="3 3" label={{ position: 'insideTopLeft', value: 'Break-Even', fill: 'var(--green)', fontSize: 10 }} />
            )}
            
            {cashOutMonth !== -1 && (
              <ReferenceLine x={`Mo ${cashOutMonth + 1}`} stroke="var(--red)" strokeDasharray="3 3" label={{ position: 'insideTopRight', value: 'Cash Out', fill: 'var(--red)', fontSize: 10 }} />
            )}
            
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
