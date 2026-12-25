// The ten wind-ups as people: one habit each that friends can learn, on both sides of the law. DESIGN.md 4.5 and 4.6. Pure data. Owner: core.

/**
 * Difficulty. react: ms until it does something about a body. memory: seconds it remembers where somebody was. job: factor on the typical time of a job.
 * vote: suspicion it needs to vote. wrong: chance to name the wrong room. lurk: ms a Lurker waits after the cooldown. risk: kills although somebody is 5 m or farther away.
 * open: uses a tunnel in plain sight. fake: how long a fake job lasts. lie: what a Lurker says. mercy: metres a first victim with a person inside counts farther away.
 * spy: chance to notice what a tense hand does (wet feet, a fast key).
 */
export const LEVELS = {
  easy: { react: [1500, 3000], memory: 20, job: 1.5, vote: 70, wrong: 0.2, lurk: [6000, 14000], risk: 0.15, open: 0.2, fake: [0.45, 0.7], lie: 'any', mercy: 9, spy: 0.25, late: 320 },
  normal: { react: [800, 1800], memory: 40, job: 1.2, vote: 60, wrong: 0.08, lurk: [2000, 8000], risk: 0.04, open: 0.06, fake: [0.6, 0.95], lie: 'safe', mercy: 6, spy: 0.6, late: 170 },
  hard: { react: [400, 1000], memory: 75, job: 1, vote: 52, wrong: 0.02, lurk: [0, 4000], risk: 0, open: 0.01, fake: [0.85, 1.15], lie: 'seen', mercy: 0, spy: 1, late: 80 },
};

/**
 * pace: walking speed. sway: how much it zigzags. near: chance to take the nearest job, 0 = always the farthest. idle: factor on pauses between jobs.
 * vote: shift of the vote threshold. talk: factor on the time before it speaks. chat: planned claims per meeting. fact: speaks and votes only with a fact worth this much.
 * space: metres it keeps from others. help: how gladly it runs to an alarm. button: suspicion at which it presses the button. join: how gladly it takes buddy jobs.
 * line: the habit in one sentence, for a "who is who" list.
 */
const PLAIN = { pace: 0.97, sway: 0.05, near: 0.75, idle: 1, vote: 0, talk: 1, chat: 2, fact: 0, space: 0, help: 1, button: 88, join: 1, line: '' };
export const FOLK = {
  plain: PLAIN,
  fizz: { ...PLAIN, sway: 0.42, vote: -10, talk: 0.4, chat: 3, line: 'Zigzags, panics, accuses first' },
  noodle: { ...PLAIN, idle: 1.2, line: 'Always ends up at the noodle pot' },
  biscuit: { ...PLAIN, join: 1.4, line: 'Has a favourite and defends them, whatever happened' },
  turnip: { ...PLAIN, pace: 0.76, idle: 1.8, talk: 1.8, chat: 1, line: 'Slow. Stops to look at fish. Votes last' },
  gadget: { ...PLAIN, near: 0, talk: 0.6, chat: 4, line: 'Takes the farthest job. Sure of everything, often wrong' },
  pearl: { ...PLAIN, space: 2.6, join: 0.4, fact: 50, line: 'Keeps her distance. Speaks only when she knows something' },
  rascal: { ...PLAIN, chat: 3, line: 'Stands in doorways. Makes one joke accusation per round' },
  crumb: { ...PLAIN, help: 9, talk: 0.8, chat: 4, button: 70, line: 'Hurries to every alarm. Asks everyone. Loves the button' },
  dot: { ...PLAIN, idle: 0.7, line: 'Copies whoever is closest. Votes with the crowd' },
  pickle: { ...PLAIN, line: 'Dances after every real job. No dance, no job' },
};
export const folkOf = (id) => FOLK[id] ?? PLAIN;
