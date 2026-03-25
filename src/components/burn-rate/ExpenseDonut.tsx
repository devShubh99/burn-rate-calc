"use client";

import { useBurnRate } from "@/hooks/useBurnRate";
import { calcExpenseBreakdown, calcGrossBurn } from "@/utils/burnRate";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";

const COLORS = ['#ef4444', '#f97316', '#f59e0b', '#84cc16', '#10b981', '#0ea5e9', '#6366f1'];

export function ExpenseDonut({ state }: { state: ReturnType<typeof useBurnRate> }) {
  const { whatIfInputs, currency } = state;
  const breakdown = calcExpenseBreakdown(whatIfInputs);
  const grossBurn = calcGrossBurn(whatIfInputs);

  const data = Object.entries(breakdown)
    .filter(([_, value]) => value > 0)
    .map(([name, value]) => ({ name, value }));

  const isEmpty = data.length === 0;

  return (
    <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl p-5 flex flex-col">
      <h3 className="text-sm font-semibold text-[var(--text-primary)] tracking-wide mb-4">Expense Breakdown</h3>
      <div className="h-60 w-full relative flex-1">
        {isEmpty ? (
          <div className="absolute inset-0 flex items-center justify-center text-sm text-[var(--text-muted)] border-2 border-dashed border-[var(--border)] rounded-full m-8">
            No expenses
          </div>
        ) : (
          <>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pb-6">
               <span className="text-[10px] text-[var(--text-secondary)] uppercase tracking-wider">Total</span>
               <span className="text-lg font-mono font-bold">{currency}{grossBurn.toLocaleString()}</span>
            </div>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="45%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                  stroke="none"
                >
                  {data.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: any, name: any) => [`${currency}${Number(value).toLocaleString()}`, name]}
                  contentStyle={{ backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '12px' }}
                />
                <Legend 
                  verticalAlign="bottom" 
                  height={36} 
                  iconType="circle"
                  wrapperStyle={{ fontSize: '11px', color: 'var(--text-secondary)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </>
        )}
      </div>
    </div>
  );
}
