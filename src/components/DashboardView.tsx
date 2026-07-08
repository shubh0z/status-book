import React from 'react';
import { Member } from '../types';
import { Users, Clock } from 'lucide-react';
import { RevenueStats } from './DashboardExtensions';

interface DashboardViewProps {
  members: Member[];
  activeCount: number;
  dueCount: number;
  simulatedToday: string;
  onNavigate: (tab: any) => void;
  historicalRevenue?: number;
}

export default function DashboardView({
  members,
  activeCount,
  dueCount,
  simulatedToday,
  onNavigate,
  historicalRevenue = 0
}: DashboardViewProps) {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Upper header actions section (hidden on mobile since unified in Status Book row) */}
      <div className="hidden md:flex justify-between items-center gap-4">
        {/* Compact system date box for big screens */}
        <div className="flex-1 max-w-md flex items-center justify-between text-xs font-mono bg-zinc-950/80 border border-zinc-800/60 rounded-2xl py-2 px-4 shadow-md">
          <span className="text-zinc-500">SYSTEM DATE:</span>
          <div className="text-zinc-300 font-bold bg-zinc-900/50 border border-zinc-800/60 px-2.5 py-1 rounded-lg">
            {simulatedToday}
          </div>
        </div>
      </div>

      {/* Date overlay state indicator attached to mobile header and flush with edges (hidden on desktop) */}
      <div className="md:hidden bg-zinc-950/80 border-b border-zinc-800/60 border-x-0 border-t-0 py-2 px-6 sm:px-8 flex items-center justify-between text-xs font-mono -mt-6 -mx-4 sm:-mx-6 shadow-md">
        <span className="text-zinc-500">SYSTEM DATE:</span>
        <div className="text-zinc-300 font-bold bg-zinc-900/50 border border-zinc-800/60 px-2.5 py-1 rounded-lg">
          {simulatedToday}
        </div>
      </div>

      {/* Grid for Active & Due cards exactly matching visual colors in screenshot */}
      <div className="grid grid-cols-2 gap-4">
        {/* Active Members Card - Royal/Electric Blue */}
        <div 
          onClick={() => onNavigate('active')}
          className="relative overflow-hidden cursor-pointer rounded-[32px] bg-blue-600 p-6 min-h-[170px] shadow-lg hover:shadow-blue-900/30 transition-transform active:scale-98 transition duration-200"
        >
          {/* Large dynamic Active Counter */}
          <div className="text-5xl font-extrabold text-white mt-1">{activeCount}</div>
          
          {/* Subtexts */}
          <div className="mt-6">
            <p className="text-white text-lg font-bold leading-tight">Active</p>
          </div>

          {/* Watermark Logo background opacity */}
          <Users size={120} className="absolute -right-6 -bottom-6 text-white opacity-10 pointer-events-none transform rotate-12" />
        </div>

        {/* Due Members Card - Deep Red */}
        <div 
          onClick={() => onNavigate('due')}
          className="relative overflow-hidden cursor-pointer rounded-[32px] bg-red-600 p-6 min-h-[170px] shadow-lg hover:shadow-red-900/30 transition-transform active:scale-98 transition duration-200"
        >
          {/* Large dynamic Due Counter */}
          <div className="text-5xl font-extrabold text-white mt-1">{dueCount}</div>
          
          {/* Subtexts */}
          <div className="mt-6">
            <p className="text-white text-lg font-bold leading-tight">Due</p>
          </div>

          {/* Watermark Clock background opacity */}
          <Clock size={120} className="absolute -right-6 -bottom-6 text-white opacity-10 pointer-events-none transform -rotate-12" />
        </div>
      </div>

      <div className="mt-6">
        <RevenueStats members={members} activeCount={activeCount} dueCount={dueCount} historicalRevenue={historicalRevenue} simulatedToday={simulatedToday} />
      </div>

    </div>
  );
}
