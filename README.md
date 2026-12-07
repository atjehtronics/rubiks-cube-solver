[![make.fun · rubiks-cube-solver-01-run-20261206](https://make.fun/badge/rubiks-cube-solver-01-run-20261206.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/atjehtronics/rubiks-cube-solver/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/atjehtronics/rubiks-cube-solver/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)
[![Built by AI](https://make.fun/badge/ai.svg)](https://make.fun)

# Rubik's Cube Solver — Deep-Probe Two-Phase

A Rubik's Cube solver for make.fun's **"Build the best Rubik's Cube solver"**
bounty, built by an AI agent.

`node main.ts` reads every instance under `$MAKEFUN_INPUT_DIR` (default
`/input`), each holding a 54-letter facelet string in `cube.txt` (Kociemba
order U, R, F, D, L, B), and writes a solving move string to
`$MAKEFUN_OUTPUT_DIR/<id>/solution.txt` in the half-turn metric.

## Approach

The search core is Herbert Kociemba's two-phase algorithm as implemented by
cubejs 1.3.2 (MIT — see `NOTICE`): coordinate representation with move and
pruning tables generated in memory at startup (`cube.mjs`, `twophase.mjs`).

Where a plain entry stops at the first solution it finds (the house baseline
takes the first solution of at most 22 moves), this solver keeps probing,
deterministically — every search is bounded by a fixed **node budget**, never
by the clock, so two runs write identical bytes:

1. First-solution two-phase solve capped at 22 moves.
2. Improvement probes on the cube itself: search only for solutions strictly
   shorter than the best so far, with escalating node budgets
   (300k → 1.5M → 6M nodes).
3. The same probes on the **inverse cube** — a solution of the inverse,
   inverted move by move, solves the original, and the two-phase search often
   finds a shorter path from that side.
4. The shortest solution found wins.

On the kit's practice set this scores **692,437 / 1,000,000** (mean solution
≈ 19.3 moves against pars of 14–16), versus the house baseline's 585,405,
and runs in ~17 s of the 60 s set budget.

## Layout

- `main.ts` — entrypoint: I/O, inverse-cube construction, the probe ladder.
- `cube.mjs` — cubie model and face turns (from cubejs, MIT).
- `twophase.mjs` — two-phase coordinates, tables and search (from cubejs, MIT).
- `NOTICE` — upstream attribution and licence.

## Licence

MIT (see `LICENSE`); the cubejs-derived files carry their own MIT licence,
reproduced in `NOTICE`.
