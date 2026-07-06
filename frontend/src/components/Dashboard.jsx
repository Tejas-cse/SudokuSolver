import React from 'react';
import { Activity } from 'lucide-react';

const Dashboard = ({ metrics }) => {
  if (!metrics) return null;

  return (
    <div className="bg-white/5 p-5 rounded-2xl border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.3)] backdrop-blur-xl mt-4 relative overflow-hidden">
      <div className="absolute top-[-50%] right-[-10%] w-32 h-32 bg-blue-500/10 blur-3xl rounded-full"></div>

      <h3 className="text-xs font-bold text-slate-300 flex items-center gap-2 mb-4 uppercase tracking-widest relative z-10">
        <Activity size={16} className="text-cyan-400" /> C++ Analytics Output
      </h3>
      
      <div className="grid grid-cols-2 gap-4 relative z-10">
        <div className="bg-black/20 border border-white/5 rounded-xl p-3 flex flex-col items-center justify-center shadow-inner">
          <div className="text-slate-400 text-[10px] font-bold mb-1 uppercase tracking-widest">Comp. Time</div>
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-black text-cyan-300 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]">{metrics.executionTime.toFixed(3)}</span>
            <span className="text-slate-500 text-xs">ms</span>
          </div>
        </div>

        <div className="bg-black/20 border border-white/5 rounded-xl p-3 flex flex-col items-center justify-center shadow-inner">
          <div className="text-slate-400 text-[10px] font-bold mb-1 uppercase tracking-widest">Recursions</div>
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-black text-emerald-400 drop-shadow-[0_0_8px_rgba(16,185,129,0.5)]">{metrics.recursiveCalls?.toLocaleString() || 0}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
