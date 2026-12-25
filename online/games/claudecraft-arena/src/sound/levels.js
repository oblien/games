// How loud and how important. The takes themselves are all levelled to about the same loudness, so these numbers are the mix.
// volume 0..1, priority 0..10 (who gives way when too much happens), max voices at once, gap seconds between two starts.
const many = (names, row) => Object.fromEntries(names.split(' ').map((n) => [n, row]));
export default {
  ...many('ork_angrep orkkvinne_angrep vandod_angrep gnom_angrep menneske_angrep', { volume: 0.4, priority: 3, max: 2, gap: 0.12, vary: [50, 0.15] }),
  ...many('ork_smerte orkkvinne_smerte vandod_smerte gnom_smerte menneske_smerte', { volume: 0.5, priority: 4, max: 2, gap: 0.15, vary: [60, 0.15] }),
  ...many('ork_stor orkkvinne_stor vandod_stor gnom_stor menneske_stor', { volume: 0.62, priority: 6, max: 2, gap: 0.1, vary: [40, 0.1] }),
  ...many('ork_dod orkkvinne_dod vandod_dod gnom_dod menneske_dod', { volume: 0.72, priority: 8, max: 2, vary: [40, 0.05] }),
  ...many('hugg_oks_laer hugg_hammer_laer hugg_kolle_laer', { volume: 0.72, priority: 5, max: 4 }), hugg_dolk_laer: { volume: 0.6, priority: 5, max: 4 }, treff_nattsnitt: { volume: 0.6, priority: 5, max: 3 },
  ...many('drag_tung', { volume: 0.3, priority: 2, max: 3 }), drag_lett: { volume: 0.24, priority: 2, max: 3 }, tyngde_tung: { volume: 0.75, priority: 6, max: 3 }, tyngde_lett: { volume: 0.55, priority: 5, max: 3 },
  ...many('steg_tung_sand steg_lett_sand steg_tung_stein steg_lett_stein steg_tung_sno steg_lett_sno', { volume: 0.3, priority: 1, max: 5, gap: 0.03, vary: [110, 0.3] }), ...many('drakt_plate drakt_laer', { volume: 0.12, priority: 0, max: 2, gap: 0.1, vary: [120, 0.4] }),
  ...many('slipp_lynbolt slipp_isbolt', { volume: 0.4, priority: 3, max: 3 }), ...many('treff_lynbolt treff_isbolt', { volume: 0.55, priority: 5, max: 3 }), treff_ildkule: { volume: 0.7, priority: 6 },
  ...many('avbrudd demp', { volume: 0.95, priority: 10 }), varsel_kort: { volume: 0.8, priority: 9, bus: 'ui', vary: [0, 0] }, ...many('drap venn_falt', { volume: 0.85, priority: 9, bus: 'ui', vary: [0, 0] }), krit2: { volume: 0.95, priority: 9 },
  ...many('tromme tromme_stor', { volume: 0.8, priority: 8, vary: [20, 0.05] }), horn: { volume: 0.75, priority: 9, vary: [0, 0] }, uttelling: { volume: 0.7, priority: 9, bus: 'ui', vary: [0, 0] },
  ...many('krigsrus_inn stormand_inn nattenstime_inn arkanglod_inn gyllenvrede_inn', { volume: 0.95, priority: 10, max: 2, vary: [0, 0] }), ...many('krigsrus_ut stormand_ut nattenstime_ut arkanglod_ut gyllenvrede_ut', { volume: 0.6, priority: 6, max: 2 }),
  ...many('skjelvslag slipp_tordenbrak treff_meteor', { volume: 0.95, priority: 8 }), dragepust: { volume: 0.85, priority: 7 }, reise_meteor: { volume: 0.7, priority: 7 }, treff_rettferd: { volume: 0.9, priority: 7 }, treff_innvoll: { volume: 0.85, priority: 7 },
  hone: { volume: 0.6, priority: 6, max: 4, gap: 0.08, vary: [180, 0.2] }, forvandling: { volume: 0.9, priority: 8 }, ladning: { volume: 0.75, priority: 6 },
  ...many('klan_jubel klan_skuffet', { volume: 0.5, bus: 'ambience', priority: 8, max: 2, gap: 0.8, vary: [60, 0.1] }),
  ...many('ui_klikk ui_bytt ui_ikkeklar ui_klar ui_bekreft ui_start', { volume: 0.5, priority: 8, bus: 'ui', vary: [15, 0.05] }), ui_start: { volume: 0.7, priority: 9, bus: 'ui', vary: [0, 0] },
  puls: { volume: 0.6, priority: 9, bus: 'ui', vary: [0, 0.05] }, fare: { volume: 0.6, priority: 9, bus: 'ui' }, tomt: { volume: 0.5, bus: 'ui' }, urorlig: { volume: 0.6 }, fri: { volume: 0.85, priority: 8 },
  ...many('port_opp port_ned', { volume: 0.8, priority: 8 }), ...many('land fall hopp', { volume: 0.55, priority: 4 }),
  amb_klan: { volume: 0.55, bus: 'ambience', priority: 9 }, amb_vind: { volume: 0.4, bus: 'ambience', priority: 7 }, amb_fyrfat: { volume: 0.5, bus: 'ambience', priority: 4 },
  ...many('lokke_krigsrus lokke_nattenstime', { volume: 0.22, priority: 6 }), ...many('lokke_stormand lokke_arkanglod lokke_gyllenvrede', { volume: 0.5, priority: 6 }), ...many('kast_forheks kast_kjedelyn kast_hellig', { volume: 0.75, priority: 7 }), virvel: { volume: 0.6, priority: 7 }, sone_brann: { volume: 0.7, bus: 'ambience', priority: 7 }, aura_brann: { volume: 0.5, priority: 5 },
};
