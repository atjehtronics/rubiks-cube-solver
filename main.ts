// Rubik's Cube solver: Kociemba two-phase search (cube.mjs + twophase.mjs, derived from cubejs 1.3.2, MIT —
// see NOTICE) driven harder than a first-solution search. Deterministic by construction: every search is
// bounded by a fixed NODE budget, never by the clock, so two runs write identical bytes.
//
// Strategy per cube (all budgets fixed constants):
//   1. a first-solution two-phase solve capped at 22 moves (always succeeds for these scrambles);
//   2. repeated improvement probes on the cube itself: search only for solutions strictly shorter than
//      the best so far, with escalating node budgets;
//   3. the same probes on the INVERSE cube — a solution of the inverse, inverted move by move, solves the
//      original, and the two-phase search often finds a shorter path from that side;
//   4. keep the shortest solution found.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** The inverse cube: solving it and inverting the moves solves the original. */
function inverseCube(c) {
  const inv = new Cube();
  for (let i = 0; i < 8; i++) {
    inv.cp[c.cp[i]] = i;
    inv.co[c.cp[i]] = (3 - c.co[i]) % 3;
  }
  for (let i = 0; i < 12; i++) {
    inv.ep[c.ep[i]] = i;
    inv.eo[c.ep[i]] = c.eo[i];
  }
  return inv;
}

/** Move inverse: same face, quarter <-> counter-quarter, half unchanged. */
const invMove = (m) => (m % 3 === 1 ? m : m - (m % 3) + (2 - (m % 3)));
const invertSolution = (moves) => moves.slice().reverse().map(invMove);

// Fixed probe ladder (node budgets). Total worst-case work per cube is bounded and identical across runs.
const PROBES = [300_000, 1_500_000, 6_000_000];

function solveCube(cube) {
  let best = solve(cube, { maxLength: 22, first: true }).moves;
  if (!best) throw new Error('no first solution');
  const inv = inverseCube(cube);
  for (const budget of PROBES) {
    if (best.length <= 14) break;
    const r = solve(cube, { maxLength: best.length - 1, nodes: budget, first: false });
    if (r.moves && r.moves.length < best.length) best = r.moves;
    if (best.length <= 14) break;
    const ri = solve(inv, { maxLength: best.length - 1, nodes: budget, first: false });
    if (ri.moves) {
      const cand = invertSolution(ri.moves);
      if (cand.length < best.length) best = cand;
    }
  }
  return best;
}

initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  const moves = solveCube(cube);
  if (!cube.clone().apply(moves).isSolved()) throw new Error(`${id}: internal check failed`);
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), moves.map(moveName).join(' ') + '\n');
}
