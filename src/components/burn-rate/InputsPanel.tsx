"use client";

import { useBurnRate } from "@/hooks/useBurnRate";
import { type BurnRateInputs } from "@/utils/burnRate";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { cn } from "@/utils/cn";

interface SectionProps {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

function Section({ title, defaultOpen = false, children }: SectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  return (
    <div className="border border-[var(--border)] rounded-xl bg-[var(--bg-surface)] overflow-hidden">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 bg-[var(--bg-elevated)] hover:bg-[var(--border)] transition-colors"
      >
        <span className="font-semibold text-sm tracking-wide text-[var(--text-secondary)] uppercase">{title}</span>
        {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>
      {isOpen && <div className="p-4 space-y-4">{children}</div>}
    </div>
  );
}

export function InputsPanel({ state }: { state: ReturnType<typeof useBurnRate> }) {
  const { inputs, setInputs, currency } = state;

  const handleChange = (key: keyof BurnRateInputs, value: string, isArrayItem?: number) => {
    let parsed = parseFloat(value);
    if (isNaN(parsed) || parsed < 0) parsed = 0;

    if (isArrayItem !== undefined && key === 'historicalBurn') {
      const newArr = [...inputs.historicalBurn] as [number, number, number];
      newArr[isArrayItem] = parsed;
      setInputs({ ...inputs, historicalBurn: newArr });
    } else {
      setInputs({ ...inputs, [key]: parsed });
    }
  };

  const InputRow = ({ label, field, isArrayItem }: { label: string, field: keyof BurnRateInputs, isArrayItem?: number }) => {
    const val: number = isArrayItem !== undefined 
      ? (inputs[field] as number[])[isArrayItem] 
      : (inputs[field] as number);

    return (
      <div>
        <label className="block text-sm text-[var(--text-secondary)] mb-1">{label}</label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]">{currency}</span>
          <input 
            type="number"
            min="0"
            value={val || ''}
            onChange={(e) => handleChange(field, e.target.value, isArrayItem)}
            className="w-full bg-[var(--bg-base)] border border-[var(--border)] rounded-lg py-2 pl-8 pr-3 text-sm focus:outline-none focus:border-[var(--accent)] transition-colors"
          />
        </div>
      </div>
    );
  };

  const PercentRow = ({ label, field }: { label: string, field: keyof BurnRateInputs }) => (
    <div>
      <label className="block text-sm text-[var(--text-secondary)] mb-1">{label}</label>
      <div className="relative">
        <input 
          type="number"
          value={(inputs[field] as number) || ''}
          onChange={(e) => {
             let parsed = parseFloat(e.target.value);
             if (isNaN(parsed)) parsed = 0;
             setInputs({ ...inputs, [field]: parsed });
          }}
          className="w-full bg-[var(--bg-base)] border border-[var(--border)] rounded-lg py-2 pr-8 pl-3 text-sm focus:outline-none focus:border-[var(--accent)] transition-colors"
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]">%</span>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <Section title="Cash Position" defaultOpen>
        <InputRow label="Current Cash Balance" field="cashBalance" />
      </Section>

      <Section title="Revenue & Growth" defaultOpen>
        <InputRow label="Current MRR" field="currentMRR" />
        <PercentRow label="Revenue Growth (MoM)" field="revenueGrowthRate" />
      </Section>

      <Section title="Fixed Expenses" defaultOpen>
        <InputRow label="Salaries" field="salaries" />
        <InputRow label="Rent" field="rent" />
        <InputRow label="SaaS Subscriptions" field="saasSubscriptions" />
        <InputRow label="Other Fixed" field="otherFixed" />
        <PercentRow label="Expense Growth (MoM)" field="expenseGrowthRate" />
      </Section>

      <Section title="Variable Expenses">
        <InputRow label="Marketing / Ads" field="marketingAds" />
        <InputRow label="Contractors" field="contractors" />
        <InputRow label="Misc Variable" field="miscVariable" />
      </Section>

      <Section title="Historical Actuals (Net Burn)">
        <InputRow label="3 Months Ago" field="historicalBurn" isArrayItem={0} />
        <InputRow label="2 Months Ago" field="historicalBurn" isArrayItem={1} />
        <InputRow label="Last Month" field="historicalBurn" isArrayItem={2} />
      </Section>
    </div>
  );
}
