"use client";
import { useEffect, useState } from "react";
import { OnboardingGuard } from "@/components/shared/OnboardingGuard";
import { ThemeToggle } from "@/components/settings/ThemeToggle";
import { SaveIcon, DownloadIcon, Trash2Icon, Loader2Icon } from "lucide-react";
import { useUser } from "@clerk/nextjs";

export default function SettingsPage() {
  const { user } = useUser();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState({
    companyName: "",
    industry: "",
    stage: "",
    foundedDate: "",
    apiKey: "", // Masked initially or empty to update
  });

  useEffect(() => {
    fetch("/api/profile")
      .then(r => r.json())
      .then(res => {
        if (res.profile) {
          setData({
            companyName: res.profile.companyName || "",
            industry: res.profile.industry || "",
            stage: res.profile.stage || "",
            foundedDate: res.profile.foundedDate ? res.profile.foundedDate.split("T")[0] : "",
            apiKey: res.profile.hasApiKey ? "********" : "",
          });
        }
      });
  }, []);

  const saveProfile = async () => {
    setLoading(true);
    const payload: any = { ...data };
    if (payload.apiKey === "********") delete payload.apiKey;

    await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    setLoading(false);
    alert("Settings saved successfully.");
  };

  const exportData = async () => {
    const pReq = fetch("/api/profile").then(r => r.json());
    const sReq = fetch("/api/snapshots?includeDeleted=true").then(r => r.json());
    const [profile, snaps] = await Promise.all([pReq, sReq]);
    
    const dump = { profile: profile.profile, snapshots: snaps.snapshots };
    const blob = new Blob([JSON.stringify(dump, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `burn-rate-export-${new Date().getTime()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <OnboardingGuard>
      <div className="min-h-screen bg-[var(--bg-base)] text-[var(--text-primary)] p-4 md:p-8 font-sans">
        <div className="max-w-[800px] mx-auto space-y-8">
          <header className="flex items-center justify-between border-b border-[var(--border)] pb-6">
            <div>
              <h1 className="text-3xl font-bold tracking-tight mb-1">Settings</h1>
              <p className="text-sm text-[var(--text-secondary)]">Manage your account, workspace, and preferences.</p>
            </div>
            {user && (
               <div className="flex items-center gap-3 bg-[var(--bg-surface)] px-4 py-2 rounded-full border border-[var(--border)]">
                 <img src={user.imageUrl} alt="Avatar" className="w-8 h-8 rounded-full" />
                 <span className="text-sm font-medium">{user.primaryEmailAddress?.emailAddress}</span>
               </div>
            )}
          </header>

          <section className="space-y-6">
            <h2 className="text-xl font-semibold">Workspace Profile</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-[var(--bg-surface)] p-6 rounded-xl border border-[var(--border)]">
              <div>
                <label className="block text-sm text-[var(--text-secondary)] mb-1">Company Name</label>
                <input 
                  type="text" 
                  value={data.companyName}
                  onChange={e => setData(d => ({ ...d, companyName: e.target.value }))}
                  className="w-full bg-[var(--bg-elevated)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]" 
                />
              </div>
              
              <div>
                <label className="block text-sm text-[var(--text-secondary)] mb-1">Industry</label>
                <select 
                  value={data.industry}
                  onChange={e => setData(d => ({ ...d, industry: e.target.value }))}
                  className="w-full bg-[var(--bg-elevated)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]"
                >
                  <option value="">Select industry</option>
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
                  className="w-full bg-[var(--bg-elevated)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]"
                >
                  <option value="">Select stage</option>
                  <option value="Bootstrapped">Bootstrapped</option>
                  <option value="Pre-seed">Pre-seed</option>
                  <option value="Seed">Seed</option>
                  <option value="Series A+">Series A+</option>
                </select>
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
            </div>
            
            <div className="bg-[var(--bg-surface)] p-6 rounded-xl border border-[var(--border)]">
              <label className="block text-sm text-[var(--text-secondary)] mb-1">Anthropic API Key</label>
              <p className="text-xs text-[var(--text-muted)] mb-3">Leave blank to keep existing key. Clear field and save to remove.</p>
              <input 
                type="password" 
                value={data.apiKey}
                onChange={e => setData(d => ({ ...d, apiKey: e.target.value }))}
                placeholder="sk-ant-..."
                className="w-full max-w-md bg-[var(--bg-elevated)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]" 
              />
            </div>

            <button 
              onClick={saveProfile} 
              disabled={loading}
              className="flex items-center gap-2 px-6 py-2.5 bg-[var(--accent)] text-black rounded-lg font-medium hover:bg-[var(--accent-dim)] transition-colors"
            >
              {loading ? <Loader2Icon size={18} className="animate-spin" /> : <SaveIcon size={18} />}
              Save Changes
            </button>
          </section>

          <section className="space-y-6 pt-6 border-t border-[var(--border)]">
            <h2 className="text-xl font-semibold">Preferences</h2>
            <div className="flex items-center justify-between bg-[var(--bg-surface)] p-6 rounded-xl border border-[var(--border)]">
              <div>
                <h3 className="font-medium">Theme</h3>
                <p className="text-sm text-[var(--text-secondary)]">Toggle between dark and light mode.</p>
              </div>
              <ThemeToggle />
            </div>
          </section>

          <section className="space-y-6 pt-6 border-t border-[var(--border)]">
            <h2 className="text-xl font-semibold">Data & Privacy</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between bg-[var(--bg-surface)] p-6 rounded-xl border border-[var(--border)]">
                <div>
                   <h3 className="font-medium flex items-center gap-2"><DownloadIcon size={16} /> Export Data</h3>
                   <p className="text-sm text-[var(--text-secondary)] mt-1">Download a JSON copy of all your profile information and snapshots.</p>
                </div>
                <button onClick={exportData} className="px-4 py-2 border border-[var(--border)] hover:border-[var(--accent)] rounded-lg text-sm transition-colors">Export JSON</button>
              </div>

              <div className="flex items-center justify-between bg-red-500/10 p-6 rounded-xl border border-red-500/20">
                <div>
                   <h3 className="font-medium text-red-500 flex items-center gap-2"><Trash2Icon size={16} /> Delete Account</h3>
                   <p className="text-sm flex-1 max-w-md text-red-500/80 mt-1">Permanently remove all data and snapshots associated with your account. This action cannot be undone.</p>
                </div>
                <button onClick={() => alert("Please contact support to permanently delete your account.")} className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-medium transition-colors">Delete Account</button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </OnboardingGuard>
  );
}
