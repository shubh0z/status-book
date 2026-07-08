import React from 'react';
import { Member } from '../types';
import { TrendingUp } from 'lucide-react';
import { getMemberPayments } from '../utils';


interface RevenueStatsProps {
  members: Member[];
  activeCount: number;
  dueCount: number;
  historicalRevenue?: number;
  simulatedToday?: string;
}

export function RevenueStats({ members, activeCount, dueCount, historicalRevenue = 0, simulatedToday }: RevenueStatsProps) {
  const refDate = simulatedToday ? new Date(simulatedToday + 'T00:00:00') : new Date();
  const currentMonth = refDate.getMonth();
  const currentYear = refDate.getFullYear();
  const monthName = refDate.toLocaleString('default', { month: 'long' });

  const isThisMonth = (dateStr?: string) => {
    if (!dateStr) return false;
    let d = new Date(dateStr);
    if (isNaN(d.getTime()) && dateStr.length === 10) {
      d = new Date(dateStr + 'T00:00:00');
    }
    return !isNaN(d.getTime()) && d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  };

  const monthlyCollectedFee = members.reduce((sum, m) => {
    const payments = getMemberPayments(m);
    const monthPaymentsSum = payments.reduce((pSum, p) => {
      return isThisMonth(p.date) ? pSum + p.amount : pSum;
    }, 0);
    const monthAdmFee = isThisMonth(m.createdAt || m.startDate) ? (m.admissionFee || 0) : 0;
    return sum + monthPaymentsSum + monthAdmFee;
  }, 0);

  const daysFeePot = members.reduce((sum, m) => {
    const payments = getMemberPayments(m);
    return sum + payments.reduce((pSum, p) => pSum + p.amount, 0);
  }, 0);
  const admFeePot = members.reduce((sum, m) => sum + m.admissionFee, 0);
  const overallPot = daysFeePot + admFeePot + historicalRevenue;

  const totalCount = members.length;

  return (
    <div className="space-y-4">
      {/* Mini charts */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-zinc-900/40 rounded-2xl p-4">
          <p className="text-zinc-500 text-xs font-bold uppercase">Month Collection</p>
          <p className="text-2xl font-extrabold text-blue-400 mt-1">₹{monthlyCollectedFee.toLocaleString()}</p>
          <p className="text-[10px] text-zinc-500 mt-1">Collected in {monthName}</p>
        </div>

        <div className="bg-zinc-900/40 rounded-2xl p-4">
          <p className="text-zinc-500 text-xs font-bold uppercase">Total Members</p>
          <p className="text-2xl font-extrabold text-teal-400 mt-1">{totalCount}</p>
          <p className="text-[10px] text-zinc-500 mt-1">Total registered users</p>
        </div>
      </div>

      {/* Primary summary bubble */}
      <div className="bg-gradient-to-br from-indigo-950/30 to-zinc-950 border border-indigo-900/30 rounded-2xl p-4 flex justify-between items-center">
        <div>
          <p className="text-zinc-400 text-xs font-bold">TOTAL REVENUE</p>
          <p className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-300 mt-1">
            ₹{overallPot.toLocaleString()}
          </p>
        </div>
        <TrendingUp size={28} className="text-indigo-400 opacity-60" />
      </div>
    </div>
  );
}


