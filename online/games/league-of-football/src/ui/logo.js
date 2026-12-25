// Lettering and backdrop of the menus, drawn here so that they stay sharp on every screen. Owner: interface.
import { el } from './dom.js';

/** Every piece has a fixed width (textLength), so the ball always sits in the word. Needs the font family "LF Title". */
export const LOGO = `<svg viewBox="0 0 800 300" role="img"><defs>
<linearGradient id="lfg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbe6"/><stop offset=".42" stop-color="#ffd77a"/><stop offset=".56" stop-color="#d9962f"/><stop offset="1" stop-color="#ffe6a0"/></linearGradient>
<linearGradient id="lff" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4ae8ff" stop-opacity="0"/><stop offset=".7" stop-color="#4ae8ff" stop-opacity=".75"/><stop offset="1" stop-color="#fff"/></linearGradient>
<radialGradient id="lfb" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#e9f4ff"/><stop offset="1" stop-color="#5b8fc9"/></radialGradient>
<radialGradient id="lfh"><stop offset=".35" stop-color="#4ae8ff" stop-opacity=".85"/><stop offset="1" stop-color="#2e8bff" stop-opacity="0"/></radialGradient></defs>
<g font-family="LF Title,Barlow Condensed,Arial Narrow,sans-serif" font-weight="800" font-style="italic" paint-order="stroke" stroke-linejoin="round">
<text x="206" y="74" font-size="62" textLength="396" lengthAdjust="spacing" fill="#eaf6ff" stroke="#0a1020" stroke-width="12">LEAGUE OF</text>
<path d="M40 58H176L166 68H40ZM640 58H766L756 68H630Z" fill="url(#lfg)"/>
<path d="M92 236C150 190 196 172 262 176L258 208C196 206 146 218 92 236Z" fill="url(#lff)"/>
<g font-size="212" stroke="#0a1020" stroke-width="22"><text x="24" y="250" textLength="170" lengthAdjust="spacingAndGlyphs">FO</text><text x="312" y="250" textLength="462" lengthAdjust="spacingAndGlyphs">TBALL</text></g>
<g font-size="212" fill="url(#lfg)"><text x="24" y="250" textLength="170" lengthAdjust="spacingAndGlyphs">FO</text><text x="312" y="250" textLength="462" lengthAdjust="spacingAndGlyphs">TBALL</text></g></g>
<circle cx="250" cy="178" r="98" fill="url(#lfh)"/><circle cx="250" cy="178" r="63" fill="#0a1020"/><circle cx="250" cy="178" r="55" fill="url(#lfb)"/>
<g fill="#16305c"><path d="M250 152l22 16-8 26h-28l-8-26z"/><path d="M250 124l16 8-16 11-16-11zM301 160l3 18-16-4-3-17zM199 160l-3 18 16-4 3-17zM284 222l-16 9 1-17 15-9zM216 222l16 9-1-17-15-9z"/></g>
<path d="M250 152v-9M272 168l13-11M264 194l5 20M236 194l-5 20M228 168l-13-11" stroke="#16305c" stroke-width="4"/>
<g transform="translate(400 280)"><path d="M-250 -2H-52L-60 4H-250ZM52 -2H250V4H60Z" fill="url(#lfg)"/><path d="M-30 -10l10 10-10 10-10-10z" fill="#4ae8ff"/><path d="M0 -13l13 13-13 13-13-13z" fill="#fff"/><path d="M30 -10l10 10-10 10-10-10z" fill="#ff8a3d"/></g></svg>`;

/** Three slanted posters side by side. urls: { kira, nova, zane } with addresses of the asset loader. */
export function posters(urls) {
  return el('div.lf-posters', {}, ...['kira', 'nova', 'zane'].map((id, i) => {
    const n = el('i.lf-poster.lf-poster-' + id, { style: `--i:${i}` }, el('b'));
    if (urls[id]) n.firstChild.style.backgroundImage = `url("${urls[id]}")`;
    return n;
  }), el('i.lf-embers'));
}
