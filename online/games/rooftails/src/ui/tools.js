// Which buttons a player sees right now, where they sit and what they say. Pure: the HUD draws the list, the test reads it.
import { BLASTERS, GADGETS } from '../core/tables.js';
import { TEXT, fill } from '../strings.js';
import { keyFor } from './mapping.js';

const T = TEXT.tools;
/**
 * @param {import('../core/types.js').Me} me
 * @param {{phase:string, newcomer?:boolean, device?:string}} o newcomer = first round of a lifetime: Become, Lock and Jump only
 * @returns {{verb:string, slot:string, icon:string, label:string, key:string, wait:number, of:number, count:string, dim:boolean, glow:boolean, name:string, tone:string}[]}
 *   main button first. tone: role colour, empty = neutral. dim = pressing it does nothing right now
 */
export function toolset(me, { phase, newcomer = false, device = 'keyboard' }) {
  const out = [], tools = me.tools ?? {}, live = phase === 'hide' || phase === 'hunt' || phase === 'tail' || phase === 'lobby';
  // Every tool has its usual place. When that is taken it moves to the next free one, so nothing ever lies on top of something else
  const free = (slot) => [slot, 'C', 'D', 'E', 'F', 'G', 'H'].find((s) => !out.some((t) => t.slot === s)) ?? slot;
  const add = (slot, verb, icon, label, tool, more = {}) =>
    out.push({ verb, slot: free(slot), icon, label, key: keyFor(verb, me, device), wait: tool?.wait ?? 0, of: tool?.of ?? 1, count: tool?.max > 0 ? String(tool.left) : '', dim: !!tool && (!tool.ready || (tool.max > 0 && tool.left <= 0)), glow: false, name: '', tone: '', ...more });
  if (!live) return out;
  if (me.role === 'patrol') {
    if (tools.fire?.show !== false) add('A', 'main', BLASTERS[me.gear?.blaster]?.id ?? 'drizzler', T.fire, null, { count: me.tankMax ? me.tank + '/' + me.tankMax : '', dim: me.tank <= 0 || me.soaked > 0, tone: 'patrol', name: me.reload < 1 && me.tank <= 0 ? TEXT.hud.reload : '' });
    add('B', 'jump', 'jump', T.jump);
    if (tools.stomp?.show) add('C', 'stomp', 'stomp', T.stomp, tools.stomp);
    add('D', 'zoom', 'zoom', T.zoom);
    if (tools.gadget?.show) add('E', 'gadget', GADGETS[me.gear?.gadget]?.id ?? 'gadget', GADGETS[me.gear?.gadget]?.name ?? T.gadget, tools.gadget);
    if (tools.swat?.show) add('F', 'swat', 'swat', T.swat, tools.swat, { glow: tools.swat.ready });
  } else if (me.role === 'ghost') {
    const near = me.target;
    add('A', 'main', 'twitch', T.twitch, tools.twitch, { tone: 'ghost', name: near?.ok ? near.name : '', dim: !near?.ok || tools.twitch?.ready === false, glow: !!near?.ok });
    if (tools.hop?.show !== false) add('B', 'hop', 'hop', T.hop, tools.hop, { dim: !near?.ok || tools.hop?.ready === false });
    if (tools.whistle?.show !== false) add('C', 'whistle', 'whistle', T.whistle, tools.whistle, { dim: !near?.ok || tools.whistle?.ready === false });
    add('D', 'follow', 'follow', T.follow);
  } else if (me.role === 'hider' || me.role === 'yard') {
    const yard = me.role === 'yard', prop = me.kind >= 0, near = me.target, more = !newcomer || yard;
    const become = { name: near ? near.name : '', dim: !near?.ok || (!yard && tools.become?.ready === false), glow: !!near?.ok && !prop, count: phase === 'hide' || yard ? '' : tools.become?.max > 0 ? String(tools.become.left) : '' };
    if (!prop) add('A', 'main', 'become', T.become, tools.become, { tone: 'hider', ...become });
    else add('A', 'lock', me.locked ? 'unlock' : 'lock', me.locked ? T.unlock : T.lock, null, { tone: 'hider' });
    const jump = me.locked ? tools.bolt : null;
    add('B', 'jump', me.locked ? 'bolt' : 'jump', me.locked ? T.bolt : T.jump, jump, { dim: false });
    if (prop && !me.locked) add('C', 'main', 'become', T.become, tools.become, become);
    if (yard) add('C', 'stomp', 'squirt', T.squirt, null);
    if (more && (tools.taunt?.show || yard)) add(prop && !me.locked && !yard ? 'G' : 'C', 'taunt', 'taunt', T.taunt, tools.taunt);
    if (more && tools.decoy?.show) add('D', 'decoy', 'decoy', T.decoy, tools.decoy);
    if (more && tools.hairball?.show) add('E', 'hairball', 'hairball', T.hairball, tools.hairball);
    if (more && tools.swat?.show && !prop) add('F', 'swat', 'swat', T.swat, tools.swat, { glow: tools.swat.ready });
  } else add('A', 'follow', 'follow', T.follow, null, { tone: 'ghost' });
  if (!newcomer || me.role !== 'hider') add('S', 'say', 'say', T.say, null);
  return out;
}
/** Short reason under the crosshair, or '' */
export const whyNot = (me) => (me.target && !me.target.ok ? (TEXT.no[me.target.why] ?? '') : '');
export const bannerFor = (phase, role) => (phase === 'hide' ? (role === 'patrol' ? TEXT.caseThePlace : TEXT.hide.title) : phase === 'tail' ? TEXT.tail[role === 'patrol' ? 'patrol' : role === 'ghost' ? 'ghost' : 'me'] : '');
export { fill };
