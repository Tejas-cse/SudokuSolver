import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { twMerge } from 'tailwind-merge';

const SudokuGrid = ({ 
  board, 
  originalBoard, 
  onChange, 
  highlightCell, 
  readOnly,
  validations,
  conflictingCells = []
}) => {
  const [hoveredCell, setHoveredCell] = useState(null);
  const [focusedCell, setFocusedCell] = useState(null);

  const handleChange = (r, c, e) => {
    const val = e.target.value.replace(/[^1-9]/g, '');
    onChange(r, c, val ? parseInt(val[0]) : 0);
  };

  return (
    <div 
      className="sudoku-grid-container grid grid-cols-9 p-1.5 rounded-2xl shadow-black/40 shadow-2xl bg-slate-900/40 backdrop-blur-md w-[min(90vw,520px)] h-[min(90vw,520px)] border-[3px] border-white/20"
      onMouseLeave={() => setHoveredCell(null)}
    >
      {board.map((row, r) =>
        row.map((val, c) => {
          const isOriginal = originalBoard[r][c] !== 0;
          const boxIndex = Math.floor(r / 3) * 3 + Math.floor(c / 3);
          
          const isHoveredRow = hoveredCell?.r === r;
          const isHoveredCol = hoveredCell?.c === c;
          const isFocusedRow = focusedCell?.r === r;
          const isFocusedCol = focusedCell?.c === c;
          const isCrosshair = (isHoveredRow || isHoveredCol || isFocusedRow || isFocusedCol);
          
          const rowStatus = validations?.rows?.[r];
          const colStatus = validations?.cols?.[c];
          const boxStatus = validations?.boxes?.[boxIndex];
          
          const isHighlighted = highlightCell && highlightCell.row === r && highlightCell.col === c;
          const isConflict = conflictingCells.find(x => x.r === r && x.c === c);
          
          // Base colors - Glassmorphism UI
          let bgColor = "bg-white/5";
          let textColor = "text-slate-200";
          
          if (isOriginal) {
            bgColor = "bg-black/20";
            textColor = "text-white font-black";
          } else if (val !== 0) {
            textColor = "text-cyan-300 font-bold drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]";
          }
          
          if (!isOriginal && isCrosshair) bgColor = "bg-indigo-500/20";
          if (isOriginal && isCrosshair) bgColor = "bg-indigo-950/40";

          // Validation Overrides
          if (rowStatus === 'green' || colStatus === 'green' || boxStatus === 'green') bgColor = "bg-emerald-500/20";
          if (rowStatus === 'red' || colStatus === 'red' || boxStatus === 'red') bgColor = "bg-red-500/30";

          // Score / Hint Interactions
          if (isHighlighted) {
             if (highlightCell.type === 'error') bgColor = "bg-red-500/70 shadow-[inset_0_0_20px_rgba(239,68,68,0.8)]";
             else if (highlightCell.type === 'hint') bgColor = "bg-amber-400/50 shadow-[inset_0_0_20px_rgba(251,191,36,0.8)]";
          }
          
          // Constraint Conflicts (Overrrides everything except direct highlights)
          if (isConflict && !isOriginal && !isHighlighted) {
             bgColor = "bg-red-600/50 shadow-[inset_0_0_20px_rgba(239,68,68,0.6)]";
             textColor = "text-red-300 font-bold drop-shadow-[0_0_8px_rgba(239,68,68,0.8)]";
          } else if (isConflict && isOriginal) {
             bgColor = "bg-red-950/60 shadow-[inset_0_0_20px_rgba(153,27,27,0.4)]";
             textColor = "text-red-400 font-bold";
          }

          if (focusedCell?.r === r && focusedCell?.c === c && !isConflict) {
             bgColor = "bg-cyan-500/30 shadow-[inset_0_0_15px_rgba(34,211,238,0.4)]";
          }

          let borderStyles = "border border-white/10";
          if (r % 3 === 2 && r !== 8) borderStyles += " border-b-2 border-b-white/30";
          if (c % 3 === 2 && c !== 8) borderStyles += " border-r-2 border-r-white/30";

          return (
            <div 
              key={`${r}-${c}`} 
              className={twMerge("sudoku-cell-wrap flex items-center justify-center relative", borderStyles)}
              onMouseEnter={() => setHoveredCell({ r, c })}
            >
              <motion.input
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={val === 0 ? '' : val}
                onChange={(e) => handleChange(r, c, e)}
                onFocus={() => setFocusedCell({ r, c })}
                onBlur={() => setFocusedCell(null)}
                readOnly={readOnly || isOriginal}
                className={twMerge(
                  "sudoku-cell w-full h-full text-center text-xl sm:text-3xl outline-none cursor-default selection:bg-transparent transition-all duration-300",
                  bgColor,
                  textColor,
                  !readOnly && !isOriginal ? "hover:bg-white/10 cursor-text" : ""
                )}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ 
                  opacity: 1, 
                  scale: (isHighlighted && highlightCell.type === 'hint') ? [1, 1.2, 1] : 
                         (isHighlighted && highlightCell.type === 'error') ? [1, 0.9, 1.1, 1] : 1,
                  backgroundColor: bgColor === "bg-white/5" ? undefined : "" 
                }}
                transition={{ duration: 0.2 }}
              />
            </div>
          );
        })
      )}
    </div>
  );
};

export default SudokuGrid;
