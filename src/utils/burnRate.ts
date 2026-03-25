export interface BurnRateInputs {
  // Cash
  cashBalance: number;

  // Fixed Expenses (monthly)
  salaries: number;
  rent: number;
  saasSubscriptions: number;
  otherFixed: number;

  // Variable Expenses (monthly)
  marketingAds: number;
  contractors: number;
  miscVariable: number;

  // Revenue
  currentMRR: number;
  revenueGrowthRate: number;   // % per month
  expenseGrowthRate: number;   // % per month

  // Historical actuals (last 3 months net burn, oldest first)
  historicalBurn: [number, number, number];
}

export interface ScenarioSet {
  base: BurnRateInputs;
  optimistic: BurnRateInputs;
  pessimistic: BurnRateInputs;
}

export interface FundraisingInputs {
  targetRunwayMonths: number;         // default: 18
  bufferMultiplier: 1 | 1.2 | 1.5 | 2;
  postMoneyValuation: number;         // for dilution calc
}

export interface MonthlyProjection {
  month: number;
  cash: number;
  revenue: number;
  expenses: number;
  netBurn: number;
}

// 1. Core metrics
export function calcGrossBurn(inputs: BurnRateInputs): number {
  return inputs.salaries + inputs.rent + inputs.saasSubscriptions +
    inputs.otherFixed + inputs.marketingAds + inputs.contractors + inputs.miscVariable;
}

export function calcNetBurn(inputs: BurnRateInputs): number {
  return Math.max(0, calcGrossBurn(inputs) - inputs.currentMRR);
}

export function calcRunwayMonths(inputs: BurnRateInputs): number {
  const netBurn = calcNetBurn(inputs);
  if (netBurn === 0) return Infinity;
  return inputs.cashBalance / netBurn;
}

export function calcRunwayEndDate(inputs: BurnRateInputs): Date {
  const months = calcRunwayMonths(inputs);
  if (!isFinite(months)) return new Date(9999, 0, 1);
  const d = new Date();
  d.setMonth(d.getMonth() + Math.floor(months));
  return d;
}

// 2. Month-by-month projection (18 months)
export function projectMonths(inputs: BurnRateInputs, totalMonths = 18): MonthlyProjection[] {
  let cash = inputs.cashBalance;
  let revenue = inputs.currentMRR;
  let expenses = calcGrossBurn(inputs);
  const data: MonthlyProjection[] = [];

  for (let i = 1; i <= totalMonths; i++) {
    revenue = revenue * (1 + inputs.revenueGrowthRate / 100);
    expenses = expenses * (1 + inputs.expenseGrowthRate / 100);
    const netBurn = Math.max(0, expenses - revenue);
    cash = cash - netBurn;
    data.push({ month: i, cash: Math.max(0, cash), revenue, expenses, netBurn });
  }
  return data;
}

// 3. Default Alive / Dead
export function calcDefaultStatus(inputs: BurnRateInputs): 'alive' | 'dead' | 'profitable' {
  const netBurn = calcNetBurn(inputs);
  if (netBurn === 0 && inputs.currentMRR >= calcGrossBurn(inputs)) return 'profitable';
  const projections = projectMonths(inputs, 60);
  const breakEvenMonth = projections.findIndex(p => p.revenue >= p.expenses);
  const cashOutMonth = projections.findIndex(p => p.cash <= 0);
  if (breakEvenMonth === -1) return 'dead';
  if (cashOutMonth === -1) return 'alive';
  return breakEvenMonth < cashOutMonth ? 'alive' : 'dead';
}

// 4. Break-even month (1-indexed, null if never)
export function calcBreakEvenMonth(inputs: BurnRateInputs): number | null {
  const projections = projectMonths(inputs, 60);
  const idx = projections.findIndex(p => p.revenue >= p.expenses);
  return idx === -1 ? null : idx + 1;
}

// 5. Burn Multiple
export function calcBurnMultiple(inputs: BurnRateInputs, netNewARR: number): number | null {
  if (netNewARR <= 0) return null;
  return calcNetBurn(inputs) / (netNewARR / 12);
}

// 6. Fundraising
export function calcAmountToRaise(
  inputs: BurnRateInputs,
  fi: FundraisingInputs
): number {
  const needed = calcNetBurn(inputs) * fi.targetRunwayMonths * fi.bufferMultiplier;
  return Math.max(0, needed - inputs.cashBalance);
}

export function calcDilution(amountToRaise: number, postMoneyValuation: number): number {
  if (postMoneyValuation <= 0) return 0;
  return (amountToRaise / postMoneyValuation) * 100;
}

export function calcPostRaiseRunway(
  inputs: BurnRateInputs,
  amountToRaise: number
): number {
  const netBurn = calcNetBurn(inputs);
  if (netBurn === 0) return Infinity;
  return (inputs.cashBalance + amountToRaise) / netBurn;
}

// 7. Expense breakdown for donut chart
export function calcExpenseBreakdown(inputs: BurnRateInputs): Record<string, number> {
  return {
    'Salaries': inputs.salaries,
    'Rent': inputs.rent,
    'SaaS': inputs.saasSubscriptions,
    'Other Fixed': inputs.otherFixed,
    'Marketing': inputs.marketingAds,
    'Contractors': inputs.contractors,
    'Misc': inputs.miscVariable,
  };
}

// 8. Historical trend
export function calcBurnTrend(historicalBurn: [number, number, number]): 'accelerating' | 'decelerating' | 'stable' {
  const [m1, m2, m3] = historicalBurn;
  const d1 = m2 - m1;
  const d2 = m3 - m2;
  if (d2 > d1 * 1.05) return 'accelerating';
  if (d2 < d1 * 0.95) return 'decelerating';
  return 'stable';
}

// 9. Trend-adjusted runway (uses historical acceleration)
export function calcTrendAdjustedRunway(inputs: BurnRateInputs): number {
  const trend = calcBurnTrend(inputs.historicalBurn);
  const adjustedNetBurn = calcNetBurn(inputs) * (trend === 'accelerating' ? 1.1 : trend === 'decelerating' ? 0.9 : 1);
  if (adjustedNetBurn === 0) return Infinity;
  return inputs.cashBalance / adjustedNetBurn;
}

// --- VERIFICATION BLOCK
/*
const mockInputs: BurnRateInputs = {
  cashBalance: 100_000,
  salaries: 5000,
  rent: 2000,
  saasSubscriptions: 1000,
  otherFixed: 500,
  marketingAds: 1000,
  contractors: 0,
  miscVariable: 500, // Total = 10,000 gross burn
  currentMRR: 0,
  revenueGrowthRate: 0,
  expenseGrowthRate: 0,
  historicalBurn: [10000, 10000, 10000] // Stable
};
const grossBurn = calcGrossBurn(mockInputs);
const netBurn = calcNetBurn(mockInputs);
const runwayMonths = calcRunwayMonths(mockInputs);

console.assert(grossBurn === 10000, "Gross burn failed: expected 10000, got " + grossBurn);
console.assert(netBurn === 10000, "Net burn failed: expected 10000, got " + netBurn);
console.assert(runwayMonths === 10, "Runway failed: expected 10, got " + runwayMonths);

// Historical trend test
console.assert(calcBurnTrend([100000, 110000, 125000]) === 'accelerating', "Trend accelerating failed");
console.assert(calcBurnTrend([100000, 90000, 80000]) === 'decelerating', "Trend decelerating failed");
*/

export interface BurnMetrics {
  grossBurn: number;
  netBurn: number;
  runwayMonths: number;
  runwayEndDate: Date;
  defaultStatus: "alive" | "dead" | "profitable";
  breakEvenMonth: number | null;
  burnTrend: "accelerating" | "decelerating" | "stable";
  trendAdjustedRunway: number;
}

export function calcAllMetrics(i: BurnRateInputs): BurnMetrics {
  return {
    grossBurn: calcGrossBurn(i),
    netBurn: calcNetBurn(i),
    runwayMonths: calcRunwayMonths(i),
    runwayEndDate: calcRunwayEndDate(i),
    defaultStatus: calcDefaultStatus(i),
    breakEvenMonth: calcBreakEvenMonth(i),
    burnTrend: calcBurnTrend(i.historicalBurn),
    trendAdjustedRunway: calcTrendAdjustedRunway(i),
  };
}

export function calcMetricDeltas(
  current: BurnMetrics,
  previous: BurnMetrics
): Record<string, { value: number; direction: "up" | "down" | "same" }> {
  const diff = (a: number, b: number) => ({
    value: Math.abs(a - b),
    direction: (a > b ? "up" : a < b ? "down" : "same") as
      "up" | "down" | "same",
  });
  return {
    grossBurn: diff(current.grossBurn, previous.grossBurn),
    netBurn: diff(current.netBurn, previous.netBurn),
    runwayMonths: diff(current.runwayMonths, previous.runwayMonths),
  };
}

