"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { CheckCircle2Icon, Loader2Icon, ArrowRightIcon } from "lucide-react";

export default function OnboardingPage() {
  const { user } = useUser();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [data, setData] = useState({
    companyName: "",
    industry: "",
    stage: "",
    foundedDate: "",
    currency: "$",
    apiKey: "",
  });

  const handleNext = () => setStep(s => s + 1);

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          onboardingCompleted: true,
        }),
      });
      if (!res.ok) throw new Error("Failed to save profile");
      router.push("/burn-rate");
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-base)] text-[var(--text-primary)] p-4 font-sans">
      <div className="w-full max-w-lg bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl p-8 shadow-xl">
        <h1 className="text-2xl font-bold tracking-tight mb-2">Welcome to BurnRate</h1>
        <p className="text-sm text-[var(--text-secondary)] mb-8">Let's set up your workspace to get the most accurate runway forecasts.</p>
        
        {/* Step 1: Basics */}
        {step === 1 && (
          <div className="space-y-4 animate-in fade-in">
            <h2 className="text-lg font-medium text-[var(--text-primary)]">Company Basics</h2>
            <div>
              <label className="block text-sm text-[var(--text-secondary)] mb-1">Company Name</label>
              <input 
                type="text" 
                value={data.companyName}
                onChange={e => setData(d => ({ ...d, companyName: e.target.value }))}
                placeholder="e.g. Acme Corp"
                className="w-full bg-[var(--bg-elevated)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)] text-[var(--text-primary)]" 
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-[var(--text-secondary)] mb-1">Industry</label>
                <select 
                  value={data.industry}
                  onChange={e => setData(d => ({ ...d, industry: e.target.value }))}
                  className="w-full bg-[var(--bg-elevated)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)] text-[var(--text-primary)]"
                >
                  <option value="">Select...</option>
                  <option value="SaaS">SaaS</option>
                  <option value="D2C">D2C</option>
                  <option value="Marketplace">Marketplace</option>
                  <option value="Deeptech">Deeptech</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-[var(--text-secondary)] mb-1">Stage</label>
                <select 
                  value={data.stage}
                  onChange={e => setData(d => ({ ...d, stage: e.target.value }))}
                  className="w-full bg-[var(--bg-elevated)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)] text-[var(--text-primary)]"
                >
                  <option value="">Select...</option>
                  <option value="Bootstrapped">Bootstrapped</option>
                  <option value="Pre-seed">Pre-seed</option>
                  <option value="Seed">Seed</option>
                  <option value="Series A+">Series A+</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm text-[var(--text-secondary)] mb-1">Founded Date</label>
              <input 
                type="date" 
                value={data.foundedDate}
                onChange={e => setData(d => ({ ...d, foundedDate: e.target.value }))}
                className="w-full bg-[var(--bg-elevated)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]" 
              />
            </div>
            <div className="pt-4 flex justify-end">
              <button 
                onClick={handleNext}
                disabled={!data.companyName}
                className="flex items-center gap-2 px-6 py-2.5 bg-[var(--text-primary)] text-[var(--bg-base)] rounded-lg font-medium hover:bg-[var(--text-secondary)] transition-colors disabled:opacity-50"
              >
                Continue <ArrowRightIcon size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Preferences */}
        {step === 2 && (
          <div className="space-y-4 animate-in fade-in">
            <h2 className="text-lg font-medium text-[var(--text-primary)]">Preferences & AI (Optional)</h2>
            <div>
              <label className="block text-sm text-[var(--text-secondary)] mb-1">Primary Currency</label>
              <select 
                  value={data.currency}
                  onChange={e => setData(d => ({ ...d, currency: e.target.value }))}
                  className="w-full bg-[var(--bg-elevated)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)] text-[var(--text-primary)]"
              >
                  <option value="$">USD ($)</option>
                  <option value="₹">INR (₹)</option>
                  <option value="€">EUR (€)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-[var(--text-secondary)] mb-1 flex items-center justify-between">
                <span>Anthropic API Key</span>
                <span className="text-[10px] bg-[var(--border)] text-[var(--text-muted)] mt-1 px-1.5 py-0.5 rounded-full">Encrypted</span>
              </label>
              <input 
                type="password" 
                value={data.apiKey}
                onChange={e => setData(d => ({ ...d, apiKey: e.target.value }))}
                placeholder="sk-ant-..."
                className="w-full bg-[var(--bg-elevated)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)] text-[var(--text-primary)]" 
              />
              <p className="text-xs text-[var(--text-muted)] mt-2 leading-relaxed">
                Needed to unlock the AI CFO advisory features. Your key is stored securely using AES-256-GCM encryption.
              </p>
            </div>

            {error && <p className="text-sm text-[var(--red)]">{error}</p>}

            <div className="pt-4 flex justify-between">
              <button 
                onClick={() => setStep(1)}
                className="px-4 py-2.5 bg-[var(--bg-elevated)] text-[var(--text-primary)] rounded-lg text-sm font-medium hover:bg-[var(--border)] transition-colors"
              >
                Back
              </button>
              <button 
                onClick={handleSubmit}
                disabled={loading}
                className="flex items-center gap-2 px-6 py-2.5 bg-[var(--accent)] text-black rounded-lg font-medium hover:bg-[var(--accent-dim)] transition-colors disabled:opacity-50"
              >
                {loading ? <Loader2Icon size={16} className="animate-spin" /> : <CheckCircle2Icon size={16} />}
                Complete Setup
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
