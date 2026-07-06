import React, { useState, useEffect } from 'react';
import axios from 'axios';
import confetti from 'canvas-confetti';
import SudokuGrid from './components/SudokuGrid';
import Controls from './components/Controls';
import Dashboard from './components/Dashboard';

const EMPTY_BOARD = Array(9).fill(0).map(() => Array(9).fill(0));

function App() {
  const [board, setBoard] = useState(EMPTY_BOARD);
  const [originalBoard, setOriginalBoard] = useState(EMPTY_BOARD);
  const [solvedBoard, setSolvedBoard] = useState(EMPTY_BOARD);
  const [status, setStatus] = useState('idle'); // idle, fetching, playing, solved
  
  // Game State
  const [score, setScore] = useState(1000);
  const [timeInSeconds, setTimeInSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  
  const [highlightCell, setHighlightCell] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [validations, setValidations] = useState({ rows: {}, cols: {}, boxes: {} });
  
  // Real-time Constraint Conflicts
  const [conflictingCells, setConflictingCells] = useState([]);
  const [toastMsg, setToastMsg] = useState(null);

  // Timer Effect
  useEffect(() => {
    let interval = null;
    if (isTimerRunning && status === 'playing') {
      interval = setInterval(() => {
        setTimeInSeconds(t => t + 1);
        // Deduct 1 point every 10 seconds
        if (timeInSeconds > 0 && timeInSeconds % 10 === 0) {
            setScore(s => Math.max(0, s - 1));
        }
      }, 1000);
    } else if (!isTimerRunning) {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, status, timeInSeconds]);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const fetchPuzzle = async () => {
    try {
      setStatus('fetching');
      setHighlightCell(null);
      setMetrics(null);
      setValidations({ rows: {}, cols: {}, boxes: {} });
      setScore(1000);
      setTimeInSeconds(0);
      setHintsUsed(0);
      setMistakes(0);
      setConflictingCells([]);
      setToastMsg(null);
      
      const res = await axios.get(`http://127.0.0.1:8000/generate`);
      setBoard(res.data.grid);
      setOriginalBoard(JSON.parse(JSON.stringify(res.data.grid)));
      setSolvedBoard(res.data.solved);
      
      setStatus('playing');
      setIsTimerRunning(true);
    } catch (err) {
      console.error(err);
      setStatus('idle');
    }
  };

  useEffect(() => {
    fetchPuzzle();
  }, []);

  const validateGroup = async (type, index, array) => {
     // Simplified local checks without slamming the api
    if (array.includes(0)) {
       setValidations(prev => {
         const next = { ...prev, [type]: { ...prev[type] } };
         delete next[type][index];
         return next;
       });
       return;
    }
    const endpoint = type === 'rows' ? 'validate-row' : type === 'cols' ? 'validate-column' : 'validate-box';
    try {
      const res = await axios.post(`http://127.0.0.1:8000/${endpoint}`, { array });
      setValidations(prev => ({
        ...prev,
        [type]: {
          ...prev[type],
          [index]: res.data.valid ? 'green' : 'red'
        }
      }));
    } catch(e) { console.error(e); }
  };

  const checkCompletion = (curBoard) => {
      let isComplete = true;
      for(let r=0; r<9; r++) {
         for(let c=0; c<9; c++) {
             if (curBoard[r][c] !== solvedBoard[r][c]) {
                 isComplete = false;
                 break;
             }
         }
      }
      if (isComplete) {
          setStatus('solved');
          setIsTimerRunning(false);
          // Bonus Points
          if (hintsUsed === 0) setScore(s => s + 250);
          confetti({
              particleCount: 150,
              spread: 70,
              origin: { y: 0.6 }
          });
      }
  };

  const getAllConflicts = (boardData) => {
    const conflicts = [];
    const addConflict = (r, c) => {
        if (!conflicts.find(x => x.r === r && x.c === c)) conflicts.push({r, c});
    };

    for (let r=0; r<9; r++) {
      for (let c=0; c<9; c++) {
        const val = boardData[r][c];
        if (val === 0) continue;
        
        let isConflict = false;
        // row
        for (let i=0; i<9; i++) {
           if (i !== c && boardData[r][i] === val) { isConflict = true; addConflict(r, i); }
        }
        // col
        for (let i=0; i<9; i++) {
           if (i !== r && boardData[i][c] === val) { isConflict = true; addConflict(i, c); }
        }
        // box
        const rStart = Math.floor(r / 3) * 3;
        const cStart = Math.floor(c / 3) * 3;
        for (let i=0; i<3; i++) {
           for (let j=0; j<3; j++) {
               const rr = rStart + i;
               const cc = cStart + j;
               if (rr !== r && cc !== c && boardData[rr][cc] === val) { 
                   isConflict = true; addConflict(rr, cc); 
               }
           }
        }
        if (isConflict) addConflict(r, c);
      }
    }
    return conflicts;
  };

  const handleCellChange = (r, c, val) => {
    const newBoard = [...board];
    newBoard[r] = [...newBoard[r]];
    newBoard[r][c] = val;
    
    // Check constraints instantly
    const newConflicts = getAllConflicts(newBoard);
    setConflictingCells(newConflicts);
    
    if (newConflicts.length > 0 && val !== 0) {
        if (newConflicts.find(x => x.r === r && x.c === c)) {
            // Deduct penalty only on new mistakes
            if (!conflictingCells.find(x => x.r === r && x.c === c)) {
               setScore(s => Math.max(0, s - 20));
               setMistakes(m => m + 1);
            }
            setToastMsg("Duplicate value in row/column/box");
            setTimeout(() => setToastMsg(null), 3000);
        }
    }
    
    setBoard(newBoard);
    
    // Check Row
    validateGroup('rows', r, newBoard[r]);
    // Check Col
    const colArray = newBoard.map(row => row[c]);
    validateGroup('cols', c, colArray);
    // Check Box
    const bIdx = Math.floor(r / 3) * 3 + Math.floor(c / 3);
    const rStart = Math.floor(r / 3) * 3;
    const cStart = Math.floor(c / 3) * 3;
    let boxArray = [];
    for(let i=0; i<3; i++) {
       for(let j=0; j<3; j++) { boxArray.push(newBoard[rStart+i][cStart+j]); }
    }
    validateGroup('boxes', bIdx, boxArray);
    
    checkCompletion(newBoard);
  };

  const clearBoard = () => {
    setBoard(JSON.parse(JSON.stringify(originalBoard)));
    setHighlightCell(null);
    setValidations({ rows: {}, cols: {}, boxes: {} });
    setConflictingCells([]);
    setToastMsg(null);
    setScore(s => Math.max(0, s - 100)); // Resetting subtracts points
  };

  const getHint = async () => {
      if (status !== 'playing') return;
      
      let emptyCells = [];
      for (let r=0; r<9; r++) {
          for (let c=0; c<9; c++) {
              if (board[r][c] === 0) emptyCells.push({r, c});
          }
      }
      if (emptyCells.length === 0) return;
      
      // Deduct points
      setScore(s => Math.max(0, s - 50));
      setHintsUsed(h => h + 1);
      
      let target = emptyCells[Math.floor(Math.random() * emptyCells.length)];
      let ans = solvedBoard[target.r][target.c];
      
      const newBoard = [...board];
      newBoard[target.r] = [...newBoard[target.r]];
      newBoard[target.r][target.c] = ans;
      
      setBoard(newBoard);
      setHighlightCell({ row: target.r, col: target.c, type: 'hint' });
      
      setTimeout(() => {
          setHighlightCell(prev => (prev?.row === target.r && prev?.col === target.c ? null : prev));
      }, 2000);
      
      handleCellChange(target.r, target.c, ans);
  };

  const solveSudoku = async () => {
    try {
      setStatus('fetching');
      setBoard(JSON.parse(JSON.stringify(originalBoard)));
      
      const res = await axios.post('http://127.0.0.1:8000/solve', { board: originalBoard });
      setBoard(res.data.grid);
      setMetrics({
        executionTime: res.data.execution_time_ms,
        recursiveCalls: res.data.recursive_calls,
      });
      setStatus('solved');
      setIsTimerRunning(false);
      setConflictingCells([]);
      setToastMsg(null);
      setScore(0); // Handing it over zeroes score
      confetti({
          particleCount: 150,
          spread: 70,
          origin: { y: 0.6 }
      });
    } catch (err) {
      console.error(err);
      setStatus('idle');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-purple-900 to-blue-900 text-slate-200 p-4 md:p-8 font-sans selection:bg-purple-500/30">
      <div className="max-w-5xl mx-auto backdrop-blur-xl bg-slate-900/40 p-6 md:p-10 rounded-3xl border border-white/10 shadow-2xl relative overflow-hidden">
        
        {/* Glow Effects */}
        <div className="absolute top-[-20%] left-[-10%] w-96 h-96 bg-purple-600/30 blur-[120px] rounded-full pointer-events-none"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-96 h-96 bg-blue-600/30 blur-[120px] rounded-full pointer-events-none"></div>

        {/* Header HUD */}
        <header className="flex flex-col md:flex-row justify-between items-center mb-8 relative z-10 gap-6">
          <div>
            <h1 className="text-4xl font-black bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent transform md:-rotate-2 inline-block">
              LogicSquare
            </h1>
            <p className="text-slate-300 font-medium tracking-wide text-sm mt-1">Train your brain. Master the grid.</p>
          </div>
          
          <div className="flex items-center gap-6 bg-slate-950/50 p-4 rounded-2xl border border-white/5 backdrop-blur-md">
             <div className="text-center">
               <span className="block text-xs uppercase tracking-widest text-slate-400 font-bold">Time</span>
               <span className={`text-2xl font-mono font-bold ${isTimerRunning ? 'text-white' : 'text-slate-500'}`}>{formatTime(timeInSeconds)}</span>
             </div>
             <div className="w-px h-10 bg-white/10"></div>
             <div className="text-center">
               <span className="block text-xs uppercase tracking-widest text-slate-400 font-bold">Score</span>
               <span className="text-2xl font-mono font-bold text-amber-400">{score.toLocaleString()}</span>
             </div>
          </div>
         </header>

         {/* Toast Notification */}
         {toastMsg && (
            <div className="absolute top-10 left-1/2 transform -translate-x-1/2 bg-red-500 text-white px-6 py-2 rounded-full shadow-[0_0_20px_rgba(239,68,68,0.6)] font-bold z-50 animate-in fade-in slide-in-from-top-4">
              {toastMsg}
            </div>
         )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 relative z-10 mt-6">
          
          {/* Left Column: Board */}
          <div className="lg:col-span-7 flex justify-center shadow-lg">
            <SudokuGrid 
              board={board} 
              originalBoard={originalBoard} 
              onChange={handleCellChange}
              highlightCell={highlightCell}
              validations={validations}
              conflictingCells={conflictingCells}
              readOnly={status !== 'playing'}
            />
          </div>

          {/* Right Column: Controls & Analytics */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <Controls 
              status={status}
              onSolve={solveSudoku}
              onHint={getHint}
              onGenerate={fetchPuzzle}
              onClear={clearBoard}
            />

            {(status === 'fetching') && (
              <div className="animate-pulse flex items-center justify-center p-4 bg-slate-800/80 rounded-2xl border border-white/10 backdrop-blur-md">
                <div className="h-5 w-5 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mr-3"></div>
                Processing Algorithms...
              </div>
            )}

            <Dashboard metrics={metrics} />
            
            {/* Win Overlay Modal */}
            {status === 'solved' && (
               <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
                  <div className="bg-gradient-to-b from-indigo-900 to-purple-900 p-8 rounded-3xl border border-white/20 shadow-2xl text-center max-w-sm w-full transform scale-100 transition-transform animate-in zoom-in duration-300">
                     <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-amber-500 mb-2">Victory!</h2>
                     <p className="text-slate-300 mb-6 font-medium">You dominated the grid.</p>
                     
                     <div className="space-y-3 mb-8 text-lg font-mono">
                       <div className="flex justify-between border-b border-white/10 pb-2">
                          <span className="text-slate-400">Final Time:</span>
                          <span className="text-white font-bold">{formatTime(timeInSeconds)}</span>
                       </div>
                       <div className="flex justify-between border-b border-white/10 pb-2">
                          <span className="text-slate-400">Total Score:</span>
                          <span className="text-amber-400 font-bold">{score}</span>
                       </div>
                       <div className="flex justify-between pb-2">
                          <span className="text-slate-400 text-sm">Mistakes:</span>
                          <span className="text-red-400 font-bold text-sm">{mistakes}</span>
                       </div>
                     </div>
                     
                     <button 
                       onClick={fetchPuzzle}
                       className="w-full bg-white text-purple-900 font-bold text-lg py-4 rounded-2xl hover:bg-slate-200 transition-colors shadow-[0_0_20px_rgba(255,255,255,0.3)]"
                     >
                       Play Again
                     </button>
                  </div>
               </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
