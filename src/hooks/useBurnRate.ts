"use client";

import { useState, useEffect, useCallback, useMemo } from 'react';
import { BurnRateInputs, ScenarioSet, FundraisingInputs } from '@/utils/burnRate';
import { decodeStateFromURL, encodeStateToURL } from '@/utils/burnRateUrl';

export const DEFAULT_INPUTS: BurnRateInputs = {
  cashBalance: 0,
  salaries: 0,
  rent: 0,
  saasSubscriptions: 0,
  otherFixed: 0,
  marketingAds: 0,
  contractors: 0,
  miscVariable: 0,
  currentMRR: 0,
  revenueGrowthRate: 0,
  expenseGrowthRate: 0,
  historicalBurn: [0, 0, 0],
};

const defaultScenarios: ScenarioSet = {
  base: DEFAULT_INPUTS,
  optimistic: DEFAULT_INPUTS,
  pessimistic: DEFAULT_INPUTS,
};

const defaultFundraising: FundraisingInputs = {
  targetRunwayMonths: 18,
  bufferMultiplier: 1,
  postMoneyValuation: 0,
};

export function useBurnRate() {
  const [inputs, setInputs] = useState<BurnRateInputs>(DEFAULT_INPUTS);
  const [scenarios, setScenarios] = useState<ScenarioSet>(defaultScenarios);
  const [fundraisingInputs, setFundraisingInputs] = useState<FundraisingInputs>(defaultFundraising);
  const [netNewARR, setNetNewARR] = useState<number>(0);

  const [whatIfExpenseCut, setWhatIfExpenseCut] = useState<number>(0);
  const [whatIfRevenueBoost, setWhatIfRevenueBoost] = useState<number>(0);

  const [currency, setCurrency] = useState<'$' | '₹'>('$');
  const [isLoaded, setIsLoaded] = useState(false);
  const [inputSource, setInputSource] = useState<"url" | "autosave" | "default">("default");

  useEffect(() => {
    // Priority 1: URL ?data= param
    const fromUrl = decodeStateFromURL();
    if (fromUrl) {
      setInputs(fromUrl);
      setInputSource("url");
      setIsLoaded(true);
      return; // Skip DB fetch entirely
    }

    // Priority 2: Auto-save DB record
    fetch("/api/snapshots?autoSaveOnly=true")
      .then(r => r.json())
      .then(data => {
        const snapshot = data.snapshots?.[0];
        if (snapshot?.inputs) {
          setInputs(snapshot.inputs as BurnRateInputs);
          setInputSource("autosave");
        } else {
          setInputSource("default");
        }
      })
      .catch(() => {
        setInputSource("default");
      })
      .finally(() => {
        setIsLoaded(true);
      });
  }, []);

  // Debounced Auto-save (removed as requested)

  // Sync Base Scenario with Inputs
  useEffect(() => {
    if (!isLoaded) return;
    setScenarios(prev => ({ ...prev, base: inputs }));
  }, [inputs, isLoaded]);

  const whatIfInputs = useMemo(() => {
    const expMult = 1 - (whatIfExpenseCut / 100);
    const revMult = 1 + (whatIfRevenueBoost / 100);
    return {
      ...inputs,
      salaries: inputs.salaries * expMult,
      rent: inputs.rent * expMult,
      saasSubscriptions: inputs.saasSubscriptions * expMult,
      otherFixed: inputs.otherFixed * expMult,
      marketingAds: inputs.marketingAds * expMult,
      contractors: inputs.contractors * expMult,
      miscVariable: inputs.miscVariable * expMult,
      currentMRR: inputs.currentMRR * revMult,
    };
  }, [inputs, whatIfExpenseCut, whatIfRevenueBoost]);

  const copyShareableLink = useCallback(() => {
    const url = encodeStateToURL(inputs);
    navigator.clipboard.writeText(url);
    return true;
  }, [inputs]);

  const resetToDefaults = useCallback(() => {
    setInputs(DEFAULT_INPUTS);
    setScenarios(defaultScenarios);
    setFundraisingInputs(defaultFundraising);
    setWhatIfExpenseCut(0);
    setWhatIfRevenueBoost(0);
    setNetNewARR(0);
  }, []);

  return {
    isLoaded,
    inputs, setInputs,
    scenarios, setScenarios,
    fundraisingInputs, setFundraisingInputs,
    netNewARR, setNetNewARR,
    whatIfExpenseCut, setWhatIfExpenseCut,
    whatIfRevenueBoost, setWhatIfRevenueBoost,
    whatIfInputs,
    currency, setCurrency,
    copyShareableLink,
    resetToDefaults,
    inputSource
  };
}
