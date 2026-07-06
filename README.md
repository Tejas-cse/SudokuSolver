<<<<<<< HEAD
# Sudoku Solver Pro (Java Engine)

A full-stack algorithmic Visualization platform using a Java-based solver engine for portability and easy local builds.

## 🚀 The Architecture
Rather than using basic interpreted languages, the solver engine runs as a natively compiled C++ binary executable leveraging raw memory and integer logic. The architecture consists of:
1. **Frontend**: React.js / Vite. Handes animations and stepwise visual demonstrations.
2. **Backend**: Express.js (Node.js). Acts purely as a robust Bridge.
3. **Java Engine**: The `java-engine/Solver.java` class. The Node server spawns the `java` process and runs the `Solver` class, parsing JSON via `stdout` and `stdin`.

## 🧠 Solvers & Time / Space Complexity

### 1. Standard Backtracking
- **Logic**: Naive Depth First Search algorithm. Eagerly places numbers `1-9` in empty spots and verifies rows/columns dynamically using loops.
- **Time Complexity**: `O(9^(M))` where `M` is the amount of missing cells.
- **Space Complexity**: `O(M)` recursive calls stack.
- **Performance Characteristics**: High recursive call stack counter.

### 2. Bitmask Optimization (Highly Optimized)
- **Logic**: Integers are utilized explicitly to bypass loop validations. 9 bits representing numbers 1-9 are shifted left. An `AND` mask is done against constraints immediately identifying which bits (numbers) are eligible internally at O(1) inside CPU clock cycles. 
- **Time Complexity**: Also `O(9^(M))` bounded, but its underlying constant CPU cycle factor is virtually obliterated compared to standard backtracking. 
- **Space Complexity**: `O(M)`.
- **C++ Advantage**: Because there is no integer boxing limits, the C++ Bitwise operations execute nearly momentarily (`~0.01 ms` for medium difficulties compared to `0.5+ ms` in interpreted languages). 
- **Performance Characteristics**: Exceedingly sharp dropoff on total ms timing while Recursive Tree tracking calls remain pruned optimally.

## 🏃 Running The Project Locally

### 1. Compiling the Java Engine
Compile the Java solver before running the Node server. From project root:
```bash
javac java-engine/Solver.java
```
This produces `java-engine/Solver.class`. The Node server will run it using `java -cp java-engine Solver`.

### 2. Bootstrapping Servers
```bash
# In Terminal 1 (Node.js REST Bridge)
cd backend
npm install
node server.js

# In Terminal 2 (React UI)
cd frontend
npm install
npm run dev
```

Have fun solving ultra-fast!
=======
# SudokuSolver
made a sudoku solver game 
>>>>>>> 377f83fcef14ba897e560a8e9b35c3a77f7d335f
