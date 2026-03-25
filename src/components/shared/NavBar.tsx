"use client";

import Link from "next/link";
import { UserButton, SignedIn } from "@clerk/nextjs";

export function NavBar() {
  return (
    <SignedIn>
      <nav className="flex items-center justify-between px-6 py-4 bg-[var(--bg-surface)] border-b border-[var(--border)] print-hide">
        <div className="flex items-center gap-8">
          <div className="font-bold text-lg tracking-tight text-[var(--text-primary)] flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-gradient-to-br from-[var(--accent)] to-[var(--accent-dim)]" />
            <Link href="/">BurnRate</Link>
          </div>
          <div className="flex items-center gap-6 text-sm font-medium">
            <Link href="/burn-rate" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">Dashboard</Link>
            <Link href="/history" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">History</Link>
            <Link href="/settings" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">Settings</Link>
          </div>
        </div>
        <div>
          <UserButton appearance={{
             elements: {
               avatarBox: "w-8 h-8 rounded-md"
             }
          }} />
        </div>
      </nav>
    </SignedIn>
  );
}
