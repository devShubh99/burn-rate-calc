"use client";

import { useBurnRate } from "@/hooks/useBurnRate";
import { useState } from "react";
import { Sparkles, AlertTriangle, Lightbulb, CheckCircle2, Target } from "lucide-react";
import { calcGrossBurn, calcNetBurn, calcRunwayMonths, calcDefaultStatus } from "@/utils/burnRate";
import { cn } from "@/utils/cn";

type InsightType = "warning" | "insight" | "positive" | "action";
interface Insight {
  type: InsightType;
  title: string;
  body: string;
}

export function AICFOPanel({ state }: { state: ReturnType<typeof useBurnRate> }) {
  const { inputs, currency } = state;
  const [insights, setInsights] = useState<Insight[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEmpty = inputs.cashBalance === 0 && inputs.salaries === 0 && inputs.rent === 0 && inputs.currentMRR === 0;

  const fetchInsights = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const grossBurn = calcGrossBurn(inputs);
      const netBurn = calcNetBurn(inputs);
      const runway = calcRunwayMonths(inputs);
      const status = calcDefaultStatus(inputs);

      const apiKey = process.env.NEXT_PUBLIC_ANTHROPIC_API_KEY;
      if (!apiKey) {
        throw new Error("Missing NEXT_PUBLIC_ANTHROPIC_API_KEY in .env.local");
      }

      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerously-allow-browser": "true"
        },
        body: JSON.stringify({
          model: "claude-3-haiku-20240307", 
          max_tokens: 1000,
          messages: [{
            role: "user",
            content: `You are an experienced startup CFO and financial advisor.
Analyze this startup's financial situation and provide exactly 4 insights as a JSON array.
Respond ONLY with valid JSON — no markdown, no backticks, no preamble.

Financial data:
- Gross Burn Rate: ${currency}${grossBurn}/month
- Net Burn Rate: ${currency}${netBurn}/month  
- Monthly Revenue (MRR): ${currency}${inputs.currentMRR}/month
- Cash Balance: ${currency}${inputs.cashBalance}
- Runway: ${runway} months
- Default Status: ${status}

Return this exact JSON shape:
[
  { "type": "warning|insight|positive|action", "title": "...", "body": "..." }
]`
          }]
        })
      });

      if (!res.ok) {
        throw new Error(`API Error: ${res.statusText}`);
      }
      const data = await res.json();
      const text = data.content.find((b: any) => b.type === "text")?.text ?? "[]";
      
      const cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleaned);

      if (Array.isArray(parsed) && parsed.length > 0) {
        setInsights(parsed);
      } else {
        throw new Error("Invalid format");
      }
    } catch (err: any) {
      setError(err.message || "Analysis unavailable — try again");
    } finally {
      setIsLoading(false);
    }
  };

  if (isEmpty) {
    return (
      <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl p-5 h-full min-h-[400px] flex flex-col items-center justify-center text-center">
        <Sparkles className="text-[var(--text-muted)] mb-3" size={32} />
        <p className="text-sm text-[var(--text-secondary)]">Enter your financials to unlock AI-powered CFO insights.</p>
      </div>
    );
  }

  const icons: Record<InsightType, React.ReactNode> = {
    warning: <AlertTriangle size={16} className="text-[var(--red)] mt-0.5 shrink-0" />,
    insight: <Lightbulb size={16} className="text-[var(--blue)] mt-0.5 shrink-0" />,
    positive: <CheckCircle2 size={16} className="text-[var(--green)] mt-0.5 shrink-0" />,
    action: <Target size={16} className="text-[var(--accent)] mt-0.5 shrink-0" />
  };

  const borders: Record<InsightType, string> = {
    warning: "border-l-[var(--red)] border-l-4",
    insight: "border-l-[var(--blue)] border-l-4",
    positive: "border-l-[var(--green)] border-l-4",
    action: "border-l-[var(--accent)] border-l-4"
  };

  return (
    <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl p-5 flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-sm font-semibold tracking-wide flex items-center gap-2">
          <Sparkles size={16} className="text-[var(--accent)]" />
          AI CFO Insights
        </h3>
        {insights.length > 0 && !isLoading && (
          <button onClick={fetchInsights} className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline underline-offset-2 transition-colors">
            Regenerate
          </button>
        )}
      </div>

      <div className="flex-1">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="animate-pulse flex gap-3 p-4 bg-[var(--bg-elevated)]/30 rounded-lg border border-[var(--border)]/50">
                <div className="w-4 h-4 rounded-full bg-[var(--border)] shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 bg-[var(--border)] rounded w-1/3" />
                  <div className="h-2 bg-[var(--border)] rounded w-full" />
                  <div className="h-2 bg-[var(--border)] rounded w-5/6" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-10 space-y-3">
             <AlertTriangle size={24} className="text-[var(--red)] mx-auto opacity-80" />
             <p className="text-sm text-[var(--text-secondary)]">{error}</p>
             <button onClick={fetchInsights} className="px-4 py-2 mt-2 bg-[var(--bg-elevated)] border border-[var(--border)] rounded-lg text-xs hover:bg-[var(--border)] transition-colors inline-block">Try Again</button>
          </div>
        ) : insights.length === 0 ? (
          <div className="text-center py-10 bg-[var(--bg-elevated)]/20 rounded-lg border border-[var(--border)]/50">
            <button onClick={fetchInsights} className="px-5 py-2.5 text-sm bg-[var(--accent)] text-black font-semibold rounded-lg hover:bg-[var(--accent-dim)] transition-colors flex items-center gap-2 mx-auto">
              <Sparkles size={14} /> Get AI Analysis
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {insights.map((ins, i) => (
              <div key={i} className={cn("p-4 bg-[var(--bg-elevated)] border-y border-r rounded-r-lg flex gap-3 shadow-sm", borders[ins.type] || borders.insight)}>
                {icons[ins.type] || icons.insight}
                <div>
                  <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-1 leading-tight">{ins.title}</h4>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{ins.body}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
