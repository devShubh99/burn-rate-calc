"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function OnboardingGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  useEffect(() => {
    fetch("/api/profile")
      .then(r => r.json())
      .then(data => {
        if (data.isNew) router.push("/onboarding");
      });
  }, []);

  return <>{children}</>;
}
