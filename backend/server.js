const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { spawn } = require('child_process');
const path = require('path');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Java-based solver: compile `java-engine/Solver.java` with `javac` first.
const javaCmd = 'java';
const javaArgs = ['-cp', path.resolve(__dirname, '../java-engine'), 'Solver'];

function generatePuzzleWithSolution(difficulty) {
    let board = Array(9).fill(0).map(() => Array(9).fill(0));
    
    // Fill diagonal boxes
    for(let i = 0; i < 9; i += 3) {
        let nums = [1,2,3,4,5,6,7,8,9];
        nums.sort(() => Math.random() - 0.5);
        let n = 0;
        for(let r = 0; r < 3; r++) {
            for(let c = 0; c < 3; c++) {
                board[i+r][i+c] = nums[n++];
            }
        }
    }
    
    return new Promise((resolve) => {
        const proc = spawn(javaCmd, javaArgs);
        let inputStr = `2\n`; // Use fast Bitmask algorithm
        for(let r=0; r<9; r++) {
            for(let c=0; c<9; c++) {
                inputStr += `${board[r][c]} `;
            }
            inputStr += "\n";
        }
        
        proc.stdin.write(inputStr);
        proc.stdin.end();
        
        let output = '';
        proc.stdout.on('data', (data) => { output += data.toString(); });
        
        proc.stdout.on('end', () => {
            try {
                let parsed = JSON.parse(output);
                let solvedGrid = parsed.grid;
                // Deep copy to create playable grid
                let playableGrid = JSON.parse(JSON.stringify(solvedGrid));
                
                let k = difficulty === 'hard' ? 50 : 40;
                let count = k;
                while(count > 0) {
                    let r = Math.floor(Math.random() * 9);
                    let c = Math.floor(Math.random() * 9);
                    if (playableGrid[r][c] !== 0) {
                        playableGrid[r][c] = 0;
                        count--;
                    }
                }
                // Return payload including the master key
                resolve({ grid: playableGrid, solved: solvedGrid });
            } catch(e) {
                resolve({ grid: board, solved: board });
            }
        });
    });
}

function isValidSet(arr) {
    if (arr.length !== 9) return false;
    let set = new Set();
    for(let n of arr) {
        if (n < 1 || n > 9) return false;
        set.add(n);
    }
    return set.size === 9;
}

app.get('/generate', async (req, res) => {
    let result = await generatePuzzleWithSolution('medium');
    res.json(result);
});

app.post('/solve', (req, res) => {
    const board = req.body.board;
    const proc = spawn(javaCmd, javaArgs);
    
    let inputStr = `2\n`; 
    for(let r=0; r<9; r++) {
        for(let c=0; c<9; c++) {
            inputStr += `${board[r][c]} `;
        }
        inputStr += "\n";
    }
    
    proc.stdin.write(inputStr);
    proc.stdin.end();
    
    let output = '';
    proc.stdout.on('data', (data) => { output += data.toString(); });
    
    proc.on('close', () => {
        try {
            res.json(JSON.parse(output));
        } catch(e) {
            res.status(500).send("C++ Engine Error");
        }
    });
});

app.post('/validate-row', (req, res) => { res.json({ valid: isValidSet(req.body.array) }); });
app.post('/validate-column', (req, res) => { res.json({ valid: isValidSet(req.body.array) }); });
app.post('/validate-box', (req, res) => { res.json({ valid: isValidSet(req.body.array) }); });

app.listen(8000, () => {
    console.log('Node.js C++ Bridge Server running on port 8000');
});
