import React from 'react';
import { Trophy, TrendingUp, Calendar, ArrowUpRight } from 'lucide-react';
import { useGym } from '../../context/GymContext';
import { formatINR } from '../../utils/formatters';

export const MonthlyBreakdownGrid: React.FC = () => {
  const { monthlyFinancials } = useGym();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between bg-slate-900 p-4 rounded-2xl border border-slate-800 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-white tracking-wide">
              Monthly P&L & Performance Ranking (FY 2026-27)
            </h2>
            <p className="text-xs text-slate-400">
              Month-by-month financial health cards with net profit, revenue collections, expenses & performance rank
            </p>
          </div>
        </div>
      </div>

      {/* 12 Individual Monthly Performance Cards in INR */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
        {monthlyFinancials.map((m) => {
          let rankBadge = (
            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
              Rank #{m.rank}
            </span>
          );
          if (m.rank === 1) {
            rankBadge = (
              <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1">
                <Trophy className="w-3 h-3 text-amber-400" />
                Rank #1
              </span>
            );
          } else if (m.rank === 2) {
            rankBadge = (
              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-slate-200/20 text-slate-200 border border-slate-300/30">
                Rank #2
              </span>
            );
          } else if (m.rank === 3) {
            rankBadge = (
              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-amber-700/20 text-amber-500 border border-amber-700/30">
                Rank #3
              </span>
            );
          }

          return (
            <div
              key={m.month}
              className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-4 shadow-xl transition-all space-y-3"
            >
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5">
                <span className="font-bold text-sm text-white">{m.month}</span>
                {rankBadge}
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                  Net Profit (EBITDA)
                </span>
                <span className="text-xl font-black text-emerald-400 font-mono tracking-tight">
                  +{formatINR(m.netProfitLoss)}
                </span>
              </div>

              <div className="space-y-1.5 text-xs text-slate-300 pt-1">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Total Collection:</span>
                  <span className="font-mono font-bold text-slate-100">
                    {formatINR(m.totalCollection)}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Total Expense:</span>
                  <span className="font-mono text-rose-400">
                    -{formatINR(m.totalExpense)}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Remaining Dues:</span>
                  <span className="font-mono text-amber-300">
                    {formatINR(m.remainingDues)}
                  </span>
                </div>

                <div className="flex justify-between items-center pt-1 border-t border-slate-800/60 text-[11px]">
                  <span className="text-slate-500">Retail Supplement Sales:</span>
                  <span className="font-mono text-teal-300">{formatINR(m.storeSales)}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
