import java.util.*;

public class Solver {
    static int recursive_calls = 0;
    static int[][] board = new int[9][9];
    static int max_steps = 10000;
    static StringBuilder steps_json = new StringBuilder("[");

    static void add_step(String type, int row, int col, int val) {
        if (recursive_calls < max_steps) {
            if (steps_json.length() > 1) steps_json.append(",");
            steps_json.append("{\"type\":\"").append(type).append("\",")
                      .append("\"row\":").append(row).append(",")
                      .append("\"col\":").append(col).append(",")
                      .append("\"val\":").append(val).append("}");
        }
    }

    static boolean isValid(int r, int c, int num) {
        for (int i = 0; i < 9; ++i) {
            if (board[r][i] == num) return false;
            if (board[i][c] == num) return false;
        }
        int startRow = r - r % 3;
        int startCol = c - c % 3;
        for (int i = 0; i < 3; ++i) {
            for (int j = 0; j < 3; ++j) {
                if (board[startRow + i][startCol + j] == num) return false;
            }
        }
        return true;
    }

    static boolean solveBacktracking() {
        recursive_calls++;
        for (int r = 0; r < 9; ++r) {
            for (int c = 0; c < 9; ++c) {
                if (board[r][c] == 0) {
                    for (int num = 1; num <= 9; ++num) {
                        if (isValid(r, c, num)) {
                            board[r][c] = num;
                            add_step("try", r, c, num);
                            if (solveBacktracking()) return true;
                            board[r][c] = 0;
                            add_step("backtrack", r, c, 0);
                        }
                    }
                    return false;
                }
            }
        }
        return true;
    }

    static int[] rows = new int[9];
    static int[] cols = new int[9];
    static int[] boxes = new int[9];
    static ArrayList<int[]> emptyCells = new ArrayList<>();

    static boolean solveBitmask(int idx) {
        recursive_calls++;
        if (idx == emptyCells.size()) return true;

        int r = emptyCells.get(idx)[0];
        int c = emptyCells.get(idx)[1];
        int b = (r / 3) * 3 + (c / 3);

        int available = (~(rows[r] | cols[c] | boxes[b])) & 0x3FE;

        for (int num = 1; num <= 9; ++num) {
            int bit = 1 << num;
            if ((available & bit) != 0) {
                board[r][c] = num;
                rows[r] |= bit;
                cols[c] |= bit;
                boxes[b] |= bit;

                add_step("try", r, c, num);

                if (solveBitmask(idx + 1)) return true;

                board[r][c] = 0;
                rows[r] &= ~bit;
                cols[c] &= ~bit;
                boxes[b] &= ~bit;

                add_step("backtrack", r, c, 0);
            }
        }
        return false;
    }

    public static void main(String[] args) throws Exception {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int algo_choice = sc.nextInt();

        for (int i = 0; i < 9; ++i) {
            for (int j = 0; j < 9; ++j) {
                if (sc.hasNextInt()) board[i][j] = sc.nextInt();
                else board[i][j] = 0;
            }
        }

        long start = System.nanoTime();
        boolean solved = false;

        if (algo_choice == 2) {
            for (int i = 0; i < 9; ++i) {
                for (int j = 0; j < 9; ++j) {
                    if (board[i][j] != 0) {
                        int bit = 1 << board[i][j];
                        rows[i] |= bit;
                        cols[j] |= bit;
                        boxes[(i / 3) * 3 + (j / 3)] |= bit;
                    } else {
                        emptyCells.add(new int[] { i, j });
                    }
                }
            }
            solved = solveBitmask(0);
        } else {
            solved = solveBacktracking();
        }

        long end = System.nanoTime();
        double time_taken = (end - start) / 1e6; // ms

        steps_json.append("]");

        StringBuilder out = new StringBuilder();
        out.append("{").append("\n");
        out.append("\"solved\": ").append(solved ? "true" : "false").append(",\n");
        out.append("\"recursive_calls\": ").append(recursive_calls).append(",\n");
        out.append("\"execution_time_ms\": ").append(time_taken).append(",\n");

        out.append("\"grid\": [");
        for (int i = 0; i < 9; ++i) {
            out.append("[");
            for (int j = 0; j < 9; ++j) {
                out.append(board[i][j]);
                if (j != 8) out.append(",");
            }
            out.append("]");
            if (i != 8) out.append(",");
        }
        out.append("],\n");
        out.append("\"steps\": ").append(steps_json.toString()).append("\n");
        out.append("}");

        System.out.println(out.toString());
    }
}
