import React from 'react';
import { Play, Lightbulb, RotateCcw, Shuffle } from 'lucide-react';

const Controls = ({ 
  onSolve, 
  onHint,
  onGenerate, 
  onClear, 
  status
}) => {
  return (
    <div className="flex flex-col gap-4 bg-white/5 p-6 rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.3)] backdrop-blur-xl border border-white/10 relative overflow-hidden">
      {/* Decorative gradient orb */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/20 blur-3xl rounded-full"></div>

      <h2 className="text-xl font-black text-white flex items-center gap-2 mb-2 uppercase tracking-widest relative z-10">
        Controls
      </h2>
      
      <div className="flex flex-col gap-3 relative z-10">
        <button 
          onClick={onHint}
          disabled={status !== 'playing'}
          className="group flex relative items-center justify-center gap-3 bg-gradient-to-r from-amber-500/80 to-orange-500/80 hover:from-amber-400 hover:to-orange-400 text-white w-full px-4 py-3.5 rounded-xl font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(245,158,11,0.2)] overflow-hidden"
        >
          <div className="absolute inset-0 w-full h-full bg-white/20 transform -skew-x-12 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]"></div>
          <Lightbulb size={22} className="group-hover:animate-pulse" /> 
          <span>Get Hint <span className="opacity-60 font-normal ml-1">(-50 pts)</span></span>
        </button>

        <button 
          onClick={onSolve}
          disabled={status !== 'playing'}
          className="flex items-center justify-center gap-3 bg-white/10 hover:bg-white/20 border border-white/10 text-white w-full px-4 py-3.5 rounded-xl font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Play size={22} className="text-cyan-400" /> Auto Solve
        </button>
        
        <div className="grid grid-cols-2 gap-3 mt-2">
          <button 
            onClick={onClear}
            disabled={status !== 'playing'}
            className="flex items-center justify-center gap-2 bg-slate-800/50 hover:bg-slate-700/50 border border-white/5 text-slate-300 px-4 py-3 rounded-xl font-medium transition-all disabled:opacity-40"
          >
            <RotateCcw size={18} /> Reset
          </button>

          <button 
            onClick={onGenerate}
            disabled={status === 'fetching'}
            className="flex items-center justify-center gap-2 bg-indigo-500/30 hover:bg-indigo-500/50 border border-indigo-500/50 text-indigo-100 px-4 py-3 rounded-xl font-medium transition-all disabled:opacity-40 shadow-[0_0_15px_rgba(99,102,241,0.2)]"
          >
            <Shuffle size={18} /> New Game
          </button>
        </div>
      </div>
    </div>
  );
};

export default Controls;
