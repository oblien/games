import { svg } from '../ui.js';

const paths = {
  ghost:
    '<path d="M4 20V10a8 8 0 0 1 16 0v10l-4-3-4 3-4-3-4 3Z"/><circle cx="9" cy="10" r="1" fill="currentColor"/><circle cx="15" cy="10" r="1" fill="currentColor"/>',
  flag: '<path d="M4 21l3-18M7 4c5-3 8 3 14 0l-2 10c-6 3-9-3-14 0"/><path fill="currentColor" stroke="none" d="M7 4h5l-1 5H6zm4 5 5 1-1 5-5-1zm5 1 1-5 4-1-1 5z"/>',
  stamp:
    '<path d="M4 3h16v3q-3 2 0 4v4q-3 2 0 4v3H4v-3q3-2 0-4v-4q3-2 0-4zM8 16l3-5 2 3 1-1 2 3Z"/><circle cx="14" cy="8" r="1"/>',
  garage: '<path d="M2 20V8l10-5 10 5v12M6 20v-9h12v9M6 15h12M6 19h12"/>',
  ferry: '<path d="M4 17 2 11l10-3 10 3-3 6M6 9V5h12v4M10 5V2h4v3M12 9v7M2 20c4-3 6 3 10 0s6 3 10 0"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>',
  settings:
    '<path d="M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10"/><circle cx="9" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="9" cy="18" r="2"/>',
  reset: '<path d="M3 4v6h6M3 10a9 9 0 1 1 2 8"/>',
  horn: '<path d="M3 10h6l6-5v14l-6-5H3zM19 8q4 4 0 8M9 14l-1 6H5l1-6"/>',
  post: '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="m3 7 9 6 9-6"/>',
  trophy: '<path d="M7 4h10v5c0 8-10 8-10 0ZM7 6H3q0 7 5 6m9-6h4q0 7-5 6m-4 3v5m-4 1h8"/>',
  bolt: '<path fill="currentColor" d="M13 2 4 14h7l-1 8 10-13h-7Z"/>',
  up: '<path d="M12 21V4m-7 7 7-7 7 7"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  check: '<path d="m3 13 6 5L21 6"/>',
  go: '<path d="M3 12h18m-7-7 7 7-7 7"/>',
  pause: '<path stroke-width="4" d="M8 5v14M16 5v14"/>',
  sound: '<path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q6 7 0 14"/>',
  clover:
    '<path fill="currentColor" stroke="none" d="M11 11C-6 15 1 0 6 5 3-1 15-3 11 11Zm2 0C9-4 22 0 18 5c6-5 12 11-5 6ZM11 13C-4 9 0 22 6 18c-4 5 9 9 5-5Zm2 0c16-4 12 9 5 5 5 6-9 10-5-5Z"/>',
};
export const icon = (name) =>
  paths[name] ? '<svg aria-hidden="true" viewBox="0 0 24 24">' + paths[name] + '</svg>' : svg(name);
export const badge =
  '<svg class="cb-badge" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="25" fill="#ffedbc"/><circle cx="26" cy="26" r="22.5" fill="#95d8dd"/><circle cx="31" cy="17" r="9" fill="#ffce4d"/><path fill="#fff5cd" d="M8 16q5-6 11-4 6 1 7 4ZM6 30q19-19 39 1L41 40H10Z"/><path fill="#51a665" d="m5 30 10-9 11 8 8-3 10 9-8 9H15Z"/><path fill="#fffae5" d="m25 33 2-17h9l2 19Z"/><path fill="#ee5732" d="m26 24 11-3v5l-11 3Zm-2-8 7-7 8 7v2H24Z"/><path fill="#245b60" d="M30 18h3v3h-3Zm-3 14v4h5v-6h-3z"/><path fill="#167d83" d="M5 32q10-2 22 2t20-2a22 22 0 0 1-42 0Z"/><path fill="#7be8de" d="M10 39q6-3 16-1t17 0q-10 5-17 3T10 39Z"/></svg>';
