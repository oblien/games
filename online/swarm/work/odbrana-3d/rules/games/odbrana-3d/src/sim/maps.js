// Maps. Campaign rows (roads, waves, weather, money, bosses) are the 48 of the original, the six Feud maps come from docs/DESIGN.md 3.3.
// loadMap(ref, options) is the only entry other modules need.
import { createRandom, dist, vec } from './math.js';
import { Path, nearestRoad } from './path.js';
import { COOP, SIDES, WAVE_TITLES } from './data.js';

export const FEUD_SIZE = { width: 1480, height: 800 };
export const RIVER = { x: 740, half: 44 };
export const STONES = vec(740, 400);
/** Half width of the water, half length of the dry strip of a bridge and of the stepping stones, and where people climb out */
export const WATER = { half: RIVER.half, bridge: 24, stones: 30, bank: 58 };

/** name, terrain, weather, money, roads, waves, boss, [width, height, pads, strength] | 0 */
const CAMPAIGN = [
  ["Old mill",0,"sun",225,"0,264 165,264 235,114 446,114 434,434 663,493 760,295 981,295","l sl ll lsll","",0],
  ["Stone wall",0,"sun",235,"0,148 198,148 270,428 453,492 640,368 544,160 776,108 866,297 980,297","ls ll lsl gl lsls","",0],
  ["Under the lime tree",0,"rain",235,"0,323 157,323 207,485 393,473 393,132 637,104 792,194 667,425 980,419","sl ll ssll gl slgl","",0],
  ["Two fields",0,"wind",255,"0,396 132,398 266,142 436,106 577,331 413,453 677,525 840,201 980,198","ll hs lls gll hhsl","",0],
  ["Caravan road",0,"heat",260,"0,222 198,209 286,102 404,236 270,470 554,473 572,156 763,147 809,357 980,357","ls hl gll lhl lhgs sglh","",0],
  ["Grahovo",0,"sun",275,"0,301 145,304 226,145 405,105 484,254 315,449 466,503 641,444 654,211 801,145 857,308 980,308","ll lsl hsh lgl shgl bl","ram",0],
  ["Stone tooth",3,"wind",270,"0,198 164,198 274,500 434,373 407,130 658,131 610,398 785,495 980,278","sl llh slgs ghsl gfl","",0],
  ["Crossroads",3,"sun",290,"0,118 165,125 254,298 441,296 534,473 731,458 738,146 912,226 981,293|2:0,463 133,479","ll/s s/ll l/hsl gl/ls hl/gl fls/hl","",0],
  ["Shadow slope",3,"mist",285,"0,444 158,441 260,110 434,155 509,360 300,471 587,512 781,92 980,190","hsl slsl glgl fsll shgs ggshl","",0],
  ["Hollow",0,"sun",300,"0,200 128,131 317,150 416,390 620,484 761,310 632,119 852,156 981,350|3:0,507 239,488","ls/ls h/slh gs/ll hl/gsl gls/fl hfg/sh","",0],
  ["Gale",3,"wind",300,"0,324 171,311 271,459 501,443 465,172 717,101 809,300 711,478 980,423|2:0,115 170,125","hl/s lh/hs shh/gl gf/ll hh/ghl fsgh/lh","",0],
  ["Black Horn",3,"rain",320,"0,148 190,150 327,297 508,284 557,122 801,177 656,471 894,462 980,375|2:0,444 210,513","ll/ls hs/hl gls/fh gh/gs fgg/sh lhfl/hh b/ssl","drummer",0],
  ["Waterwheel",1,"sun",300,"0,394 190,438 222,133 397,110 466,318 622,318 706,149 861,187 764,448 980,407","sll hlsh gfll shgl lfgh hsggs","",0],
  ["Three willows",1,"rain",310,"0,240 117,135 320,158 198,450 397,439 467,318 616,318 719,483 889,417 757,129 980,168","gsl hllh gghl sfll hhgsl ghgfs","",0],
  ["Green pool",1,"mist",325,"0,142 162,122 308,276 469,318 620,318 705,112 905,183 762,464 981,461|2:0,441 187,466","hl/ls gls/hl fg/ll slgh/hh gh/ggl hfg/lsl","",0],
  ["High bridge",1,"wind",325,"0,417 188,430 315,311 468,318 619,318 678,493 858,491 773,204 887,134 980,202|2:0,106 186,151","sh/lh hh/sfl hgg/ls llh/ghh hfg/gll ghh/fgh","",0],
  ["The narrows",1,"heat",335,"0,282 169,285 242,97 403,129 466,318 624,318 683,129 882,182 751,487 980,395|4:0,474 185,494 353,432","sl/hl gls/hh hg/ffl lhgl/gsl ghl/hlg hhgs/fll hgl/gfg","",0],
  ["Bišina",1,"mist",355,"0,131 155,117 241,286 455,318 625,318 701,490 881,405 736,167 897,109 980,213|2:0,457 172,483","ls/llh gs/lhs hll/gg fgl/ghs hggh/hhl ghf/fgl b/hgl","shade",0],
  ["First camp",2,"night",340,"0,213 210,162 114,412 380,474 488,233 628,94 792,182 659,439 980,394","lslh ghls shhgl flgsl ggghl sshhgl fgghls","",0],
  ["Watchfire",2,"night",350,"0,124 212,103 321,292 478,383 718,383 651,130 885,207 868,466 980,472|2:0,468 130,371","gs/lh hh/llh fg/gls slg/ghs lgh/fgh ghgs/gls hhgf/ghh","",0],
  ["Messengers",0,"rain",345,"0,323 130,478 322,448 397,146 603,105 727,334 591,446 822,489 980,245|2:0,147 201,150","ls/hls hgs/gsl shg/lf hgl/ggh sgs/lfgh fhgg/hsl ggsh/hsg","",0],
  ["Quiet road",2,"night",365,"0,394 147,443 299,333 487,318 521,474 716,460 709,127 857,146 980,285|2:0,138 171,170","sl/gg gl/fsh ghl/ssh hhg/ggl fgh/gfs shhl/hgf lggg/flhh","",0],
  ["Three fires",2,"night",370,"0,121 131,134 296,293 482,270 591,458 792,411 682,121 874,171 980,340|2:0,310 140,309|2:0,501 128,492","l/s/ll hl/hl/s gs/g/lh fh/ls/gg gl/hsl/fh hgs/lg/gh fgg/sl/hgs","",0],
  ["Vrbica",2,"night",385,"0,197 189,95 325,301 560,166 773,172 676,411 438,505 793,507 980,361|2:0,454 169,490","gl/lsl hgl/lsh slgl/fhh hgs/fgg lgh/gslh slgh/ghgs b/fgll","rider",0],
  ["Stone slabs",3,"sun",380,"0,110 186,169 237,309 439,422 599,384 552,144 791,116 830,400 980,358|2:0,453 191,505","gll/hl hl/ggs shfg/gl ggh/ssl glh/fhg glls/ghgg hggg/fsgl","",0],
  ["White ravine",3,"mist",395,"0,210 173,137 349,287 514,134 754,113 619,359 818,482 980,304|2:0,465 187,475","ss/ghl fgh/hsl sgsl/ggl hhh/gfg gfg/gsh hlgg/hhsl ggfg/hlgg","",0],
  ["Tracks",3,"wind",470,"0,108 141,111 362,300 498,473 705,473 587,121 793,118 866,306 980,298|2:0,262 171,331|2:0,468 199,500","gs/l/hh sh/hh/gs hg/gl/fhl hhs/gg/hl ghh/fl/ghs hsg/gs/fgh hhgg/fg/hsl","",0],
  ["Plateau",0,"heat",405,"0,447 216,488 386,315 482,110 711,137 537,460 799,477 876,240 980,211|2:0,152 239,116","gls/hh ghsl/fg hgs/ggl lhhf/ggs hgg/gghh gghh/sggh hgfg/hhgl b/glh","banner",0],
  ["First light",3,"mist",420,"0,124 189,104 267,276 447,335 561,469 778,464 655,165 796,134 980,314|2:0,315 116,282|3:0,507 198,479","ll/hl/gs ghl/s/hl shg/sg/fhl fh/slh/ghg ghg/fgh/ghl hggl/gl/hfh ggfg/hhs/fll","",0],
  ["Wolf Valley",3,"sun",440,"0,106 155,134 318,292 491,291 578,137 799,102 667,433 832,459 980,252|2:0,326 179,306|3:0,507 271,501","gl/sl/hl lh/ggh/sl hgh/gs/fhl fhh/ggl/gh ggl/ghh/shg ghgl/hgg/fhl gggh/hhg/fsl b/fhl/ghh","marshal",0],
  ["Border post",0,"rain",300,"0,328 148,480 358,385 238,159 554,119 631,380 812,454 790,275 980,145","gls llhgl hsfll gghh glfgs fghgh","",0],
  ["Red stone",3,"wind",345,"0,229 124,119 336,145 232,420 470,474 653,305 778,111 913,206 980,400|3:0,499 108,447","ss/llh gg/hls ghl/fhh hgl/ggl gggh/hfg hghf/lggs","",0],
  ["Grahovac",0,"sun",385,"0,174 136,159 312,345 478,149 705,123 572,431 841,472 980,239|2:0,391 183,487","glh/hl hgl/gls ggh/hlh lggs/ghs hggh/fgh fggl/ghgs b/hll","ram",0],
  ["Snow road",3,"frost",335,"0,143 216,221 134,440 329,467 545,102 697,183 636,493 857,467 980,251","ssh lghl gllh ggsfh fghls ghhgfl","",0],
  ["Ramparts",1,"rain",365,"0,150 158,130 283,291 462,318 617,318 655,475 893,477 766,127 980,222|2:0,439 185,488","llh/gl glh/hlf ggl/gsh gflh/ghh ggfh/ghls ghlg/fghh","",0],
  ["Nikšić",2,"night",410,"0,126 185,116 331,291 516,314 544,476 797,449 655,135 904,161 980,332|2:0,282 179,308|3:0,460 212,502","gls/l/hh hf/gl/lsh hgh/gh/fg ggs/ghl/hhg lgs/ggh/fhg ggfh/hhl/ghl b/fgs/hhs","drummer",0],
  ["The landing",0,"rain",310,"0,192 202,191 336,619 647,662 800,368 604,158 1072,127 1225,421 1412,421|2:0,664 210,647","sl/ll h/ssl ls/gl gl/hs fhl/gl ghlf/hsl slgs/hh","",[1440,810,16,1.72]],
  ["Vineyard road",3,"heat",335,"0,415 165,420 346,177 494,368 348,620 644,652 762,317 982,104 1204,285 1012,525 1224,681 1410,446|2:0,87 185,84","hs/ls ss/ll hgl/sl gll/hf gls/hhl ghhl/lsg flgh/ggh","",[1440,810,16,2.16]],
  ["Reed beds",0,"mist",375,"0,151 182,168 369,418 552,177 821,137 1072,356 956,644 760,444 648,636 1148,735 1270,391 1410,391|2:0,637 201,645|3:0,352 200,323 411,90","sl/s/l hh/ll/h g/sl/sf gh/lhl/sg gsl/g/lf fgl/hh/g ggfl/hls/h b/gh/sls","shade",[1440,810,17,2.42]],
  ["Lake wind",3,"wind",385,"0,393 161,395 268,162 590,134 660,536 442,658 904,671 852,250 1130,129 1290,377 1124,601 1415,629|1:0,95 147,151|5:0,682 230,684","hl/h/l hs/hh/sl hll/hs/f ghs/gh/h hhl/hl/gg hfh/ghl/l ggfh/hhh/gg","",[1440,810,18,2.71]],
  ["Night crossing",2,"night",410,"0,101 214,123 350,361 211,606 556,721 763,661 900,266 677,147 1174,96 1241,373 1048,611 1414,583|2:0,653 133,639|6:0,382 178,382 386,145 496,320 796,397","sl/l/sl ls/h/gl gsl/hl/ls gls/gs/hf hg/sll/hg hgf/hhl/gl ggh/fhs/gh ggfl/ggs/hh","",[1440,810,17,2.94]],
  ["Lights of Vir",2,"night",445,"0,167 199,164 389,398 568,126 782,162 688,523 449,690 842,725 1129,499 919,344 1066,126 1242,175 1313,419 1416,417|2:0,678 145,681 285,429|3:0,388 155,375 340,102","l/ls/s ls/fh/ll ghs/sg/gl gl/ghs/lh hfgl/sl/gs ggl/fsh/hg gfh/gls/lg gghh/ggh/fg bgh/gfh/hgl","banner",[1440,810,18,3.16]],
  ["Under the pines",0,"wind",355,"0,282 216,276 350,691 672,798 893,599 673,250 831,111 1160,209 1088,712 1339,780 1450,441 1570,441|2:0,802 193,811","ls/ll hll/ls gls/hs hlgs/gh hlfh/sgh ggsl/hhfg hhhg/ggls","",[1600,940,18,2.28]],
  ["The drovers' path",3,"sun",390,"0,172 197,190 314,406 432,151 742,151 615,527 350,699 628,829 995,705 1150,333 985,134 1368,152 1376,640 1578,665|2:0,741 105,731 174,477|4:0,408 130,382 338,101","sl/h/l sh/hl/g gls/hs/f hlh/gg/ss gsf/gh/hh hfh/ghs/gg ggfh/gg/hhh","",[1600,940,18,2.53]],
  ["Wolf tracks",3,"mist",405,"0,488 210,472 412,144 750,193 810,451 575,391 410,720 846,810 1008,580 1126,151 1359,265 1245,686 1441,743 1570,478|1:0,110 168,138|6:0,801 223,822","s/l/ll lls/h/gs gh/ls/hf hsl/gl/g hlh/ghf/h ggfl/hgh/gs fhlh/gg/lg bgl/fgh/hh","rider",[1600,940,19,2.81]],
  ["Ice wind",2,"frost",450,"0,140 290,158 514,461 604,170 1110,119 939,409 648,701 1066,808 1117,506 1348,221 1393,536 1563,554|2:0,779 198,807 383,614|2:0,437 221,475 329,325","sl/ll/l hl/sg/l lgs/fh/hg gg/hll/gs hgf/ggl/hs gghh/fgs/hg hhgf/gg/hsg hggl/ghh/fgh","",[1600,940,19,3.12]],
  ["Snow gate",3,"frost",490,"0,95 200,145 372,475 265,757 636,829 838,491 563,139 992,115 1104,387 986,712 1251,779 1434,484 1284,184 1574,194|2:0,455 178,396|3:0,764 136,775","l/ls/s gll/l/ss lhf/hh/gs gs/ghl/hf ghl/hfs/lgs ggh/ghh/hll ghhf/ggg/hg sggg/ggh/ghf bgh/hgf/hhs","ram",[1600,940,20,3.26]],
  ["Watch at the Saddle",2,"night",510,"0,183 169,153 396,436 542,156 804,112 1006,401 799,509 554,741 952,844 1194,528 1143,148 1401,119 1395,543 1573,525|2:0,771 216,767|3:0,462 174,434 421,105|7:0,585 183,559 372,793","sl/l/s/l ls/h/ls/s gls/h/gg/ls hgl/g/fs/hh gg/hh/gs/hf ghf/gh/sgl/gh hfg/ghh/gg/sgh ghgl/gg/gfh/hhl ggfh/gg/hhg/fhs bgh/fhh/gg/hgl","marshal",[1600,940,20,3.4]],
];
/** first map, last map, title, text */
export const CHAPTERS = [
  { from: 0, to: 5, name: "The First Fields", text: "Straw men on the mill road. Somebody left the barn open." },
  { from: 6, to: 11, name: "Black Horn", text: "The roads meet on the ridge. So do the straw men." },
  { from: 12, to: 17, name: "The Way Home", text: "Bridges, puddles and a very wet straw army." },
  { from: 18, to: 23, name: "Night Fires", text: "It is dark and something rustles. Build a Belfry." },
  { from: 24, to: 29, name: "Wolf Valley", text: "The largest barn in the valley has opened its doors." },
  { from: 30, to: 32, name: "The Old Border", text: "Grandfather says he won here. Prove him right." },
  { from: 33, to: 35, name: "Snow and Ramparts", text: "Frozen straw is still straw." },
  { from: 36, to: 41, name: "Lake Skadar", text: "They came over the lake. Nobody knows who taught them to row." },
  { from: 42, to: 47, name: "Durmitor", text: "The flocks come down from the high pastures. Bring them all." },
];
/** Left half only, the right half is the point mirror (width - x, height - y) */
export const FEUD_MAPS = [
  { key: "bridges", name: "Two Bridges", text: "No tricks. Just neighbours.", weather: "sun", toy: "bell", gate: "26,420", pen: "80,240", barn: "604,688",
    roads: ["872,196 740,196 600,196 500,100 320,104 236,240 360,380 500,400 480,560 330,690 170,610 120,440 26,420"],
    pads: "410,237 329,518 190,388 609,79 62,564 183,117 510,283 567,514 439,715 187,718 224,505 622,277 176,266 560,394" },
  { key: "market", name: "Market Day", text: "Two roads, one merchant, thirsty heroes.", weather: "heat", toy: "merchant", gate: "26,400", pen: "120,150", barn: "604,688",
    roads: ["872,196 740,196 600,196 470,104 280,116 150,250 126,400 26,400","872,196 740,196 600,196 530,322 380,420 430,590 290,690 150,600 126,400 26,400"],
    pads: "304,494 637,109 408,233 82,240 207,390 541,464 65,524 449,727 299,280 204,724 205,91 486,569 329,391 79,661" },
  { key: "mill", name: "The Old Mill", text: "The longest road in the valley. It rains.", weather: "rain", toy: "sluice", gate: "26,400", pen: "56,318", barn: "604,734",
    roads: ["872,150 740,150 620,150 552,292 400,300 424,112 240,92 130,220 250,386 440,440 456,640 290,700 130,610 110,430 26,400"],
    pads: "299,274 284,562 505,139 550,409 199,474 67,91 429,368 498,677 141,365 68,725 636,284 630,76 523,548 65,213" },
  { key: "rocks", name: "Goat Rocks", text: "Short roads, big stones.", weather: "wind", toy: "boulder", gate: "26,400", pen: "90,220", barn: "604,664",
    roads: ["872,220 740,220 590,220 430,320 260,312 126,400 26,400","872,220 740,220 590,220 566,410 430,540 470,690 270,700 160,560 126,400 26,400"],
    pads: "467,396 86,565 623,141 328,578 229,427 460,208 119,312 355,417 349,232 204,734 220,245 520,107 105,672" },
  { key: "snow", name: "First Snow", text: "The river is frozen. Sheep thieves love it.", weather: "frost", toy: "horn", gate: "26,700", pen: "250,590", barn: "604,704",
    roads: ["872,180 740,180 600,180 500,90 330,90 296,250 470,330 484,486 300,470 140,372 112,560 220,690 26,700"],
    pads: "325,359 622,84 467,227 253,725 561,279 215,83 220,294 465,557 550,461 68,379 343,552 188,195 92,259 354,675" },
  { key: "lantern", name: "Lantern Night", text: "Who carries that lantern? Whose sheep is that?", weather: "night", toy: "beacon", gate: "26,480", pen: "250,580", barn: "604,688",
    roads: ["872,196 740,196 600,196 460,92 260,110 232,290 420,430 400,640 200,664 110,520 26,480","872,196 740,196 600,196 530,322 380,322 220,430 110,520 26,480"],
    pads: "278,487 424,217 327,262 638,285 145,390 481,418 633,104 63,633 372,721 112,107 153,284 482,603 162,704 554,506" },
];
/** Letters of the original wave scripts: [kind, count, gap] */
const LETTERS = { l: ['line', 4, 0.8], s: ['scout', 4, 0.61], g: ['guard', 2, 1.05], h: ['horse', 3, 0.78], f: ['standard', 1, 1], b: ['chief', 1, 1] };

const points = (text) => text.split(' ').map((p) => p.split(',').map(Number));
const point = (text) => vec(...text.split(',').map(Number));

/** "a|n:b" = main road a, second road b that joins a at corner n */
function campaignRoads(text) {
  const [first, ...more] = text.split('|'), main = points(first);
  return [new Path(main), ...more.map((t) => {
    const [at, own] = t.split(':');
    return new Path([...points(own), ...main.slice(+at)]);
  })];
}
/** Waves as groups [road, kind, count, gap, start] */
function campaignWaves(text) {
  return text.split(' ').map((wave, i) => ({
    title: WAVE_TITLES[i % WAVE_TITLES.length],
    groups: wave.split('/').flatMap((letters, road) => [...letters].map((letter, k) => {
      const [kind, count, gap] = LETTERS[letter];
      return [road, kind, count, gap, k ? 0.52 : road * 1.25];
    })),
  }));
}
/** Building sites, the generator of the original (dense = false) or a tighter one for more players */
export function makePads(roads, { width, height, count, seed, river = false, dense = false, big = false }) {
  const rng = createRandom(2381 + seed), found = [], gap = dense ? (big ? 118 : 106) : 134;
  const [near, far, tries] = dense ? [74, 170, 2600] : [76, 166, big ? 1300 : 630];
  for (let i = 0; i < tries; i++) {
    const p = vec(73 + Math.round(rng() * (width - 159)), 83 + Math.round(rng() * (height - 159)));
    let away = Infinity;
    for (const road of roads) away = Math.min(away, dist(road.closest(p), p));
    if (away < near || away > far || (river && Math.abs(p.x - 530) < 86)) continue;
    if (dense ? roads.some((r) => dist(p, r.at(r.length)) < 120) : dist(p, roads[0].at(roads[0].length)) < 128) continue;
    let cover = 0;
    for (const road of roads) for (let d = 0; d < road.length; d += 34) if (dist(p, road.at(d)) < 178) cover++;
    found.push({ p, value: Math.min(dense ? 24 : 20, cover) + rng() * 3 });
  }
  const pads = [];
  const pick = (space) => {
    let best = -Infinity, at = null;
    for (const { p, value } of found) {
      let free = 370;
      for (const q of pads) free = Math.min(free, dist(p, q));
      if (free < space) continue;
      const v = value + free * (pads.length % 2 ? 0.065 : 0.022);
      if (v > best) {
        best = v;
        at = p;
      }
    }
    if (at) pads.push(at);
    return !!at;
  };
  while (pads.length < count && (pick(gap) || (dense && pick(100))));
  return pads;
}

/**
 * The field a battle is fought on. The view reads the same object.
 * @typedef {object} Field
 * @property {string} key 'feud:0' or 'map:12', same key = same scenery
 * @property {number} id @property {string} name @property {string} text @property {number} chapter
 * @property {'sun'|'wind'|'rain'|'night'|'frost'|'mist'|'heat'} weather
 * @property {number} terrain 0 meadow, 1 river, 2 night forest, 3 rocks (as in the original)
 * @property {{width:number,height:number}|undefined} size undefined = 1000 x 600
 * @property {number} width @property {number} height
 * @property {boolean} duel two villages
 * @property {number} river x of the river, 0 = none (terrain 1 has its own at x 530)
 * @property {{y:number,half:number}[]|null} crossings bridge of side 0, bridge of side 1, stepping stones. null = walk anywhere (Campaign, First Snow)
 * @property {Path[]} roads each with .side
 * @property {number[]} gates first road of every side
 * @property {{x:number,y:number,side:number}[]} sites
 * @property {{x:number,y:number}} start hero start in co-op
 * @property {{gate:{x,y},pen:{x,y},barn:{x,y},bridge:{x,y},center:{x,y}}[]} village one per side
 * @property {{x:number,y:number,d:number}|null} flock Campaign: where the three sheep graze, d = place on road 0 where a thief leaves the road
 * @property {string|null} toy @property {string|null} boss
 * @property {{title:string,groups:any[]}[]} waves empty in a Feud
 * @property {number} money @property {number} strength health factor of the map
 */
const cache = new Map();

// ---- the river of a Feud: two bridges and the stepping stones, everything else is wet ------------------------------------------
/** Is this point in the water? Never on First Snow and never in the Campaign */
export function wet(f, p) {
  if (!f.crossings || Math.abs(p.x - f.river) >= WATER.half) return false;
  for (const c of f.crossings) if (Math.abs(p.y - c.y) <= c.half) return false;
  return true;
}
/** Push a point out of the water, to the nearest edge of a bank or a bridge. Changes and returns p */
export function dryUp(f, p) {
  if (!wet(f, p)) return p;
  let best = WATER.half - Math.abs(p.x - f.river), x = f.river + (p.x < f.river ? -WATER.half : WATER.half), y = p.y;
  for (const c of f.crossings) {
    const d = Math.abs(p.y - c.y) - c.half;
    if (d < best) {
      best = d;
      x = p.x;
      y = c.y + (p.y < c.y ? -c.half : c.half);
    }
  }
  p.x = x;
  p.y = y;
  return p;
}
/** Like dryUp, but always to the bank: for things that fell into the river. Changes and returns p */
export function ashore(f, p) {
  if (wet(f, p)) p.x = f.river + (p.x < f.river ? -WATER.bank : WATER.bank);
  return p;
}
/** -1 left bank, 1 right bank, 0 on a crossing. Fields without water are one bank */
export const bank = (f, p) => (!f.crossings || Math.abs(p.x - f.river) < WATER.half ? 0 : p.x < f.river ? -1 : 1);
/** Way points for somebody who walks from one dry point to another. Empty = straight on */
export function route(f, from, to) {
  if (!f.crossings) return [];
  const a = bank(f, from), b = bank(f, to), at = (side, c) => vec(f.river + side * WATER.bank, c.y);
  if (a === b && a) return [];
  const near = (p) => f.crossings.reduce((best, c) => (Math.abs(p.y - c.y) < Math.abs(p.y - best.y) ? c : best));
  if (!a && !b) {
    const c = near(from), d = near(to);
    if (c === d) return [];
    const side = from.x + to.x < 2 * f.river ? -1 : 1;
    return [at(side, c), at(side, d)];
  }
  if (!a) return [at(b, near(from))];
  if (!b) return [at(a, near(to))];
  let best = Infinity, way = null;
  for (const c of f.crossings) {
    const p = at(a, c), q = at(b, c), d = dist(from, p) + dist(q, to);
    if (d < best) {
      best = d;
      way = [p, q];
    }
  }
  return way;
}

/** @param {{mode:'feud'|'campaign'|'night', map:number, sizes:number[]}} cfg sizes: players per side (bots count) @returns {Field} */
export function loadMap({ mode, map, sizes }) {
  const key = (mode === 'feud' ? 'feud:' : 'map:') + map + ':' + sizes.join('-');
  if (!cache.has(key)) cache.set(key, mode === 'feud' ? feudField(map, sizes) : campaignField(map, sizes[0]));
  return cache.get(key);
}
function feudField(index, sizes) {
  const m = FEUD_MAPS[index], { width, height } = FEUD_SIZE, turn = (p) => vec(width - p.x, height - p.y), flip = (list) => list.map(([x, y]) => [width - x, height - y]);
  const single = sizes[0] === 1 && sizes[1] === 1 && m.roads.length > 1; // 1v1: a hay cart closes the shorter road
  let texts = m.roads.map(points);
  if (single) texts = [texts.map((t) => [new Path(t).length, t]).sort((a, b) => b[0] - a[0])[0][1]];
  const road = (corners, side) => Object.assign(new Path(corners), { side });
  const roads = [...texts.map((t) => road(t, 0)), ...texts.map((t) => road(flip(t), 1))];
  const pads = points(m.pads), sites = [];
  for (const side of [0, 1]) for (const [x, y] of pads.slice(0, SIDES[sizes[side] - 1].pads)) sites.push({ ...(side ? turn(vec(x, y)) : vec(x, y)), side });
  const left = { gate: point(m.gate), pen: point(m.pen), barn: point(m.barn), bridge: vec(740, texts[0][1][1]), center: vec(370, 400) };
  const right = Object.fromEntries(Object.entries(left).map(([k, p]) => [k, turn(p)]));
  return { key: 'feud:' + index + (single ? ':1' : ''), id: 48 + index, name: m.name, text: m.text, chapter: m.weather === 'frost' ? 8 : 0, weather: m.weather, terrain: m.weather === 'frost' ? 3 : 0, size: { ...FEUD_SIZE, strength: 1, pads: sites.length }, width, height, duel: true,
    river: RIVER.x, roads, gates: [0, texts.length], sites, start: roads[0].at(roads[0].length - 160), village: [left, right], toy: m.toy, boss: null, waves: [], money: 300, strength: m.roads.length > 1 ? (single ? 0.9 : 0.65) : 1, frozen: m.weather === 'frost', flock: null,
    crossings: m.weather === 'frost' ? null : [{ y: left.bridge.y, half: WATER.bridge }, { y: right.bridge.y, half: WATER.bridge }, { y: STONES.y, half: WATER.stones }] };
}
function campaignField(id, players) {
  const [name, terrain, weather, money, roadText, waveText, boss, big] = CAMPAIGN[id], row = COOP[players - 1];
  const roads = campaignRoads(roadText).map((r) => Object.assign(r, { side: 0 })), [width, height] = big || [1000, 600];
  const chapter = Math.max(0, CHAPTERS.findIndex((c) => id <= c.to)), count = big ? (row.bigPads ?? big[2]) : row.pads;
  const sites = makePads(roads, { width, height, count, seed: id, river: terrain === 1, dense: players > 1, big: !!big }).map((p) => ({ ...p, side: 0 }));
  const end = roads[0], gate = end.at(end.length), flock = flockPlace(roads, sites, width, height);
  return { key: 'map:' + id, id, name, text: CHAPTERS[chapter].text, chapter, weather, terrain, size: big ? { width, height, pads: count, strength: big[3] } : undefined, width, height, duel: false,
    river: 0, roads, gates: [0], sites, start: nearestRoad(roads, end.at(end.length - 163)), village: [{ gate, pen: vec(flock.x, flock.y), barn: gate, bridge: end.at(0), center: end.at(end.length * 0.6) }], toy: null, boss: boss || null, waves: campaignWaves(waveText), money,
    strength: big ? big[3] : id < 30 ? 0.85 + 0.078 * id + (id > 11 ? 0.28 : 0) : [1.86, 2.46, 3.18, 2.18, 2.84, 3.16][id - 30], frozen: false, flock, crossings: null };
}
/** Where the three sheep of a campaign map graze: beside the main road, about halfway, clear of roads and building sites. d = where a thief leaves the road */
function flockPlace(roads, sites, width, height) {
  const main = roads[0];
  let best = -Infinity, out = null;
  for (let i = 0; i < 9; i++)
    for (const side of [-1, 1])
      for (const away of [58, 74]) {
        const d = main.length * (0.46 + 0.02 * i), p = main.at(d, side * away);
        if (p.x < 60 || p.y < 60 || p.x > width - 60 || p.y > height - 50) continue;
        let clear = 90;
        for (const r of roads) clear = Math.min(clear, dist(r.closest(p), p) - 6);
        for (const s of sites) clear = Math.min(clear, dist(s, p) - 24);
        clear -= Math.abs(i - 4) * 0.5;
        if (clear > best) {
          best = clear;
          out = { x: Math.round(p.x), y: Math.round(p.y), d };
        }
      }
  return out ?? { ...main.at(main.length * 0.55), d: main.length * 0.55 };
}
export const campaignName = (id) => CAMPAIGN[id][0];
export const campaignInfo = (id) => ({ id, name: CAMPAIGN[id][0], weather: CAMPAIGN[id][2], waves: CAMPAIGN[id][5].split(' ').length, boss: CAMPAIGN[id][6] || null, big: !!CAMPAIGN[id][7] });
export const CAMPAIGN_COUNT = CAMPAIGN.length;
