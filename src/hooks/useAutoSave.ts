"use client";
import { useEffect, useRef, useState } from "react";
import { BurnRateInputs, BurnMetrics, calcAllMetrics } from "@/utils/burnRate";

type AutoSaveStatus = "idle" | "saving" | "saved" | "error";

function isAllZero(inputs: BurnRateInputs): boolean {
  return (
    inputs.cashBalance === 0 &&
    inputs.salaries === 0 &&
    inputs.rent === 0 &&
    inputs.saasSubscriptions === 0 &&
    inputs.otherFixed === 0 &&
    inputs.marketingAds === 0 &&
    inputs.contractors === 0 &&
    inputs.miscVariable === 0 &&
    inputs.currentMRR === 0
  );
}

async function postAutoSave(inputs: BurnRateInputs, metrics: BurnMetrics) {
  const response = await fetch("/api/snapshots/autosave", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ inputs, metrics }),
  });
  if (!response.ok) throw new Error("Auto-save failed");
  return response.json();
}

export function useAutoSave(inputs: BurnRateInputs) {
  const [status, setStatus] = useState<AutoSaveStatus>("idle");
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputsRef = useRef(inputs);

  // Keep ref in sync for use in event listeners
  useEffect(() => { inputsRef.current = inputs; }, [inputs]);

  useEffect(() => {
    if (isAllZero(inputs)) return;

    // Clear existing debounce
    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(async () => {
      setStatus("saving");
      try {
        const metrics = calcAllMetrics(inputs);
        await postAutoSave(inputs, metrics);
        setStatus("saved");
        setLastSavedAt(new Date());
        setTimeout(() => setStatus("idle"), 3000);
      } catch {
        setStatus("error");
      }
    }, 2500);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [inputs]);

  // Flush on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
        if (!isAllZero(inputsRef.current)) {
          const metrics = calcAllMetrics(inputsRef.current);
          postAutoSave(inputsRef.current, metrics).catch(() => {});
        }
      }
    };
  }, []);

  // Flush on beforeunload via sendBeacon
  useEffect(() => {
    const handleUnload = () => {
      if (isAllZero(inputsRef.current)) return;
      const metrics = calcAllMetrics(inputsRef.current);
      const payload = JSON.stringify({
        inputs: inputsRef.current,
        metrics,
      });
      navigator.sendBeacon(
        "/api/snapshots/autosave",
        new Blob([payload], { type: "application/json" })
      );
    };
    window.addEventListener("beforeunload", handleUnload);
    return () => window.removeEventListener("beforeunload", handleUnload);
  }, []);

  return { status, lastSavedAt };
}
