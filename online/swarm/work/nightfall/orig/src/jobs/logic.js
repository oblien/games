// The rule side of the solo jobs: what the host deals and how it checks the answer. Pure: no DOM. Used by the panel and by the conductor. Owner: jobs.
// SKELETON: every kind counts steps. The jobs package replaces deal/check per kind (order of the ticket, symbols of the wires, heartbeat times ...).
import { JOBS } from '../data/jobs.js';
import { createRng } from '../../../../shared/rng.js';

/** What the panel needs to draw this job. Always the same for one kind and seed. @returns {{kind:string, steps:number, seed:number, spots:{x:number,y:number,v:number}[]}} */
export function deal(kind, seed) {
  const rng = createRng(seed), job = JOBS[kind];
  return { kind, steps: job.steps, seed, spots: Array.from({ length: job.steps }, () => ({ x: rng.range(0.1, 0.9), y: rng.range(0.12, 0.88), v: rng.int(0, 5) })) };
}
/** Is this answer complete and right? The conductor checks the time (JOBS[kind].min) and the place on its own. @param {any} proof small JSON from the panel */
export function check(kind, seed, proof) {
  return !!proof && proof.n >= deal(kind, seed).steps;
}
