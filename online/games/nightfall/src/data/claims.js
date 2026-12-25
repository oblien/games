// The language of the meeting. People tap it, wind-ups speak it, the Truth Tape checks it. Owner: core (texts: hud).
// A claim on the wire: { k, t?, w?, r?, a?, y? }  t = actor it is about, w = partner (-1 nobody), r = room index, a = act index, y = reason index or kit id.

export const ACTS = ['next to the body', 'use a tunnel', 'chase someone', 'fake a job', 'run away', 'fix the sabotage'];
export const ACCUSE = ['Followed me', "Story doesn't match", 'Near the body', 'Spoiled our job', 'Gut feeling'];
export const DEFEND = ['Was with me', 'Saw the body scan', 'Clean buddy job', 'Acts normal'];
export const ANSWERS = ['Yes', 'No', 'Liar!', 'I can explain', 'Ha ha'];
export const LAST_WORDS = ['I told you so', 'It was {name}!', 'Worth it'];
export const TAUNTS = ['Really? You?', 'I trusted you!', 'Nice boots', 'Boo'];

export const CLAIMS = {
  alibi: { needs: ['r', 'w'], say: (c, n) => (c.w < 0 ? `I was in ${n.room(c.r)}, alone.` : `I was in ${n.room(c.r)} with ${n.name(c.w)}.`) },
  saw: { needs: ['t', 'a', 'r'], say: (c, n) => `I saw ${n.name(c.t)} ${ACTS[c.a]} in ${n.room(c.r)}.` },
  accuse: { needs: ['t', 'y'], say: (c, n) => `It's ${n.name(c.t)}. ${ACCUSE[c.y]}!` },
  defend: { needs: ['t', 'y'], say: (c, n) => `Not ${n.name(c.t)}. ${DEFEND[c.y]}.` },
  ask: { needs: ['t'], say: (c, n) => `${n.name(c.t)}, where were you?` },
  role: { needs: ['y'], say: (c, n) => `I'm the ${n.kit(c.y)}.` },
  answer: { needs: ['y'], say: (c) => ANSWERS[c.y] },
};
/** @param {{k:string}} claim @param {{name:(i:number)=>string, room:(r:number)=>string, kit:(id:string)=>string}} names */
export const sentence = (claim, names) => CLAIMS[claim.k]?.say(claim, names) ?? '';
/** Lines made by the host carry {3} instead of a name, because only this device knows the names people see. */
export const withNames = (text, name) => String(text).replace(/\{(\d+)\}/g, (_, i) => name(Number(i)));
