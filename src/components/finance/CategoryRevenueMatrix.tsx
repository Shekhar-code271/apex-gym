import React from 'react';
import { Download } from 'lucide-react';
import { useGym } from '../../context/GymContext';
import { formatINR } from '../../utils/formatters';

export const CategoryRevenueMatrix: React.FC = () => {
  const { monthlyFinancials, addToast } = useGym();

  // Grand Totals Calculation
  const grandTotals = monthlyFinancials.reduce(
    (acc, m) => {
      acc.newBasic += m.newMembershipBasic;
      acc.newPT += m.newMembershipPT;
      acc.renewBasic += m.renewedBasic;
      acc.renewPT += m.renewedPT;
      acc.upgradeBasic += m.upgradedBasic;
      acc.upgradePT += m.upgradedPT;
      acc.store += m.storeSales;
      acc.registration += m.registrationFees;
      acc.total += m.totalCollection;
      return acc;
    },
    {
      newBasic: 0,
      newPT: 0,
      renewBasic: 0,
      renewPT: 0,
      upgradeBasic: 0,
      upgradePT: 0,
      store: 0,
      registration: 0,
      total: 0
    }
  );

  const handleExportMatrixCSV = () => {
    const headers = [
      'Month',
      'New Basic (INR)',
      'New PT (INR)',
      'Renewed Basic (INR)',
      'Renewed PT (INR)',
      'Upgraded Basic (INR)',
      'Upgraded PT (INR)',
      'Store Sales (INR)',
      'Registration Fees (INR)',
      'Total Collection (INR)'
    ];

    const rows = monthlyFinancials.map((m) => [
      `"${m.month}"`,
      m.newMembershipBasic,
      m.newMembershipPT,
      m.renewedBasic,
      m.renewedPT,
      m.upgradedBasic,
      m.upgradedPT,
      m.storeSales,
      m.registrationFees,
      m.totalCollection
    ]);

    rows.push([
      '"GRAND TOTAL"',
      grandTotals.newBasic,
      grandTotals.newPT,
      grandTotals.renewBasic,
      grandTotals.renewPT,
      grandTotals.upgradeBasic,
      grandTotals.upgradePT,
      grandTotals.store,
      grandTotals.registration,
      grandTotals.total
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `ApexGym_Revenue_Matrix_INR_2026.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast('success', 'Matrix Exported', 'Category Revenue Matrix (INR) exported to CSV.');
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900 p-4 rounded-2xl border border-slate-800 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-500/10 text-teal-400 font-mono font-bold text-lg flex items-center justify-center border border-teal-500/20">
            ₹
          </div>
          <div>
            <h2 className="text-base font-extrabold text-white tracking-wide">
              Category Revenue Matrix (Month-by-Month Stream Audit)
            </h2>
            <p className="text-xs text-slate-400">
              Detailed breakdown across New, Renewed, Upgraded Memberships, Personal Training, Supplement POS & Registration fees in Indian Rupees (INR)
            </p>
          </div>
        </div>

        <button
          onClick={handleExportMatrixCSV}
          className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-2 transition-all shadow"
        >
          <Download className="w-4 h-4 text-emerald-400" />
          <span>Export Matrix CSV</span>
        </button>
      </div>

      {/* Requirement 11: Matrix Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs whitespace-nowrap">
            <thead>
              <tr className="bg-slate-950 border-b border-slate-800 text-[10px] text-slate-400 uppercase tracking-wider">
                <th className="p-3 border-r border-slate-800" rowSpan={2}>
                  Month
                </th>
                <th className="p-2 text-center border-r border-slate-800 bg-slate-900/60" colSpan={2}>
                  New Membership
                </th>
                <th className="p-2 text-center border-r border-slate-800 bg-slate-900/40" colSpan={2}>
                  Renewed Membership
                </th>
                <th className="p-2 text-center border-r border-slate-800 bg-slate-900/60" colSpan={2}>
                  Upgraded Membership
                </th>
                <th className="p-2 text-center border-r border-slate-800" rowSpan={2}>
                  Store Sales
                </th>
                <th className="p-2 text-center border-r border-slate-800" rowSpan={2}>
                  Registration Fees
                </th>
                <th className="p-3 text-right bg-emerald-950/40 text-emerald-300 font-bold" rowSpan={2}>
                  Total Monthly Revenue
                </th>
              </tr>
              <tr className="bg-slate-950/90 border-b border-slate-800 text-[10px] text-slate-400 font-semibold uppercase">
                <th className="p-2 text-right">Basic</th>
                <th className="p-2 text-right border-r border-slate-800 text-cyan-400">PT</th>
                <th className="p-2 text-right">Basic</th>
                <th className="p-2 text-right border-r border-slate-800 text-cyan-400">PT</th>
                <th className="p-2 text-right">Basic</th>
                <th className="p-2 text-right border-r border-slate-800 text-cyan-400">PT</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800/60 font-medium">
              {monthlyFinancials.map((m) => (
                <tr key={m.month} className="hover:bg-slate-800/40 transition-colors">
                  <td className="p-3 font-bold text-white border-r border-slate-800">{m.month}</td>

                  {/* New Basic & PT */}
                  <td className="p-2.5 text-right font-mono text-slate-300">
                    {formatINR(m.newMembershipBasic)}
                  </td>
                  <td className="p-2.5 text-right font-mono text-cyan-300 border-r border-slate-800">
                    {formatINR(m.newMembershipPT)}
                  </td>

                  {/* Renewed Basic & PT */}
                  <td className="p-2.5 text-right font-mono text-slate-300">
                    {formatINR(m.renewedBasic)}
                  </td>
                  <td className="p-2.5 text-right font-mono text-cyan-300 border-r border-slate-800">
                    {formatINR(m.renewedPT)}
                  </td>

                  {/* Upgraded Basic & PT */}
                  <td className="p-2.5 text-right font-mono text-slate-300">
                    {formatINR(m.upgradedBasic)}
                  </td>
                  <td className="p-2.5 text-right font-mono text-cyan-300 border-r border-slate-800">
                    {formatINR(m.upgradedPT)}
                  </td>

                  {/* Store Sales */}
                  <td className="p-2.5 text-right font-mono text-amber-300 border-r border-slate-800">
                    {formatINR(m.storeSales)}
                  </td>

                  {/* Registration Fees */}
                  <td className="p-2.5 text-right font-mono text-purple-300 border-r border-slate-800">
                    {formatINR(m.registrationFees)}
                  </td>

                  {/* Total Monthly */}
                  <td className="p-3 text-right font-mono font-bold text-emerald-400 bg-emerald-950/20">
                    {formatINR(m.totalCollection)}
                  </td>
                </tr>
              ))}
            </tbody>

            {/* Grand Total Footer */}
            <tfoot>
              <tr className="bg-slate-950 border-t-2 border-emerald-500/50 font-bold text-xs">
                <td className="p-3.5 text-white uppercase tracking-wider border-r border-slate-800">
                  Annual Grand Total
                </td>

                <td className="p-3 text-right font-mono text-slate-100">
                  {formatINR(grandTotals.newBasic)}
                </td>
                <td className="p-3 text-right font-mono text-cyan-300 border-r border-slate-800">
                  {formatINR(grandTotals.newPT)}
                </td>

                <td className="p-3 text-right font-mono text-slate-100">
                  {formatINR(grandTotals.renewBasic)}
                </td>
                <td className="p-3 text-right font-mono text-cyan-300 border-r border-slate-800">
                  {formatINR(grandTotals.renewPT)}
                </td>

                <td className="p-3 text-right font-mono text-slate-100">
                  {formatINR(grandTotals.upgradeBasic)}
                </td>
                <td className="p-3 text-right font-mono text-cyan-300 border-r border-slate-800">
                  {formatINR(grandTotals.upgradePT)}
                </td>

                <td className="p-3 text-right font-mono text-amber-300 border-r border-slate-800">
                  {formatINR(grandTotals.store)}
                </td>

                <td className="p-3 text-right font-mono text-purple-300 border-r border-slate-800">
                  {formatINR(grandTotals.registration)}
                </td>

                <td className="p-3.5 text-right font-mono text-sm font-black text-emerald-400 bg-emerald-950/60">
                  {formatINR(grandTotals.total)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};
