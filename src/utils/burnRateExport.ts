import { BurnRateInputs, MonthlyProjection, calcGrossBurn, calcNetBurn, calcRunwayMonths } from './burnRate';

export function exportToCSV(inputs: BurnRateInputs, projections: MonthlyProjection[]): void {
  const grossBurn = calcGrossBurn(inputs);
  const netBurn = calcNetBurn(inputs);
  const runway = calcRunwayMonths(inputs);

  let csvContent = "KPI Summary\n";
  csvContent += `Cash Balance,${inputs.cashBalance}\n`;
  csvContent += `Gross Burn,${grossBurn}\n`;
  csvContent += `Net Burn,${netBurn}\n`;
  csvContent += `Runway (Months),${isFinite(runway) ? runway.toFixed(1) : 'Infinite'}\n`;
  csvContent += `Current MRR,${inputs.currentMRR}\n`;
  csvContent += "\nMonth-by-Month Projection\n";
  csvContent += "Month,Cash,Revenue,Expenses,Net Burn\n";

  projections.forEach(p => {
    csvContent += `${p.month},${p.cash.toFixed(2)},${p.revenue.toFixed(2)},${p.expenses.toFixed(2)},${p.netBurn.toFixed(2)}\n`;
  });

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const dateStr = new Date().toISOString().split('T')[0];
  link.setAttribute("href", url);
  link.setAttribute("download", `burn-rate-${dateStr}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
