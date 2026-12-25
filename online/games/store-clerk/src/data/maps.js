// Stores as text. One character is one metre, a column is +x, a row is +z. The camera looks from the bottom right,
// so the top left corner of the text is the far corner of the store. src/sim/layout.js turns a grid into a Layout.
//
// # wall   . floor   1-8 shelf (4 cells, product = goods[digit - 1])   T till   t clerk spot   q head of the queue
// E door and EXIT mat   D delivery door   B office door   P pallet   K stock floor   M mop   C cart   F freezer (fish)
// V melon bin   Y ketchup pyramid   H hatch counter   X timed door   ~ ice   w shop window   = street   o spawn
// Break Room only: A apron rack   k time clock   U bin to score in   J television
//
// twist: gate (X opens 5 s every 16 s) | ice | waves | power (cuts) | bus | shared (one stockroom for both teams)

export const MAPS = {
  'break-room': {
    name: "Break Room", short: "Break", theme: 'break', twist: null, modes: [],
    news: "",
    goods: ["cereal"],
    grid: `
##############
#AAAA..kk..U.#
#............#
#.PP..oooo...#
#.PP..oooo.CC#
#............E
#..1111......E
#........J...#
##############`,
  },
  'corner-shop': {
    name: "Corner Shop", short: "Corner", theme: 'corner', twist: null, modes: ["team","month"],
    news: "A small shop. What could go wrong?",
    goods: ["milk","cereal","jam","tp","soda"],
    grid: `
##D##########B####
#PKPP#...........#
#KKKK#.1111.2222.#
#PKKK............#
#KKKK............#
#M.###.3333.4444.#
#................#
#.t..............#
#TTTq............#
E......5555..VV..#
E............VV.M#
#.t....oooo......#
#TTTq.........CCC#
##################`,
  },
  'big-box': {
    name: "Big Box", short: "Big Box", theme: 'retail', twist: null, modes: ["team","month"],
    news: "Eight aisles. Two metres apart. Nobody measured.",
    goods: ["milk","cereal","eggs","jam","soda","tp","cheese","chips"],
    grid: `
###D###########B##########
#PPKPP#.FFFF...FFFF......#
#KKKKK#..................#
#PKKKK...1..2..3...4..VV.#
#KKKKK...1..2..3...4..VV.#
#PKKKK...1..2..3...4.....#
###.##...1..2..3...4.....#
#M.......................#
#.t......................#
#TTTq....................#
#........5..6..7...8..YY.#
E........5..6..7...8..YY.#
E........5..6..7...8.....#
#.t......5..6..7...8....M#
#TTTq....................#
#.........oooooooo.......#
#.t..................CCCC#
#TTTq.....YY.............#
#.........YY.............#
##########################`,
  },
  'the-hatch': {
    name: "The Hatch", short: "Hatch", theme: 'arcade', twist: "gate", modes: ["team","month"],
    news: "The stockroom door opens when it feels like it. Throw things.",
    goods: ["milk","eggs","cereal","soda","cheese","tp"],
    grid: `
##D####D########B#####
#PKPPPPKP#...........#
#KKKKKKKK#.1111.2222.#
#PKKKKKKP#...........#
#KKKKKKKKH...........#
#KKKKKKKKH.3333.4444.#
#KMKKKKKKH...........#
###HHHH#X#...........#
#..........5555.6666.#
#.t..................#
#TTTq..............VV#
E.......YY.........VV#
E.t.....YY..oooo....M#
#TTTq................#
#.............CCC....#
######################`,
  },
  'deep-freeze': {
    name: "Deep Freeze", short: "Freeze", theme: 'ice', twist: "ice", modes: ["team","month"],
    news: "The floor is ice. The ice is a floor. Good luck.",
    goods: ["milk","soda","jam","cereal","eggs","tp"],
    grid: `
##D###########B#######
#PKPP#.FFFFFFFF......#
#KKKK#...............#
#PKKK..~~~~~~~~..1...#
#KKKK..~~~~~~~~..1...#
#M.....~~2222~~..1...#
####...~~~~~~~~..1...#
#......~~~~~~~~......#
#.t....~~3333~~..4...#
#TTTq..~~~~~~~~..4...#
E......~~~~~~~~..4...#
E.t....~~5555~~..4...#
#TTTq..~~~~~~~~......#
#...........oooo..VV.#
#.CCC...6666......VVM#
######################`,
  },
  'the-ferry': {
    name: "The Ferry", short: "Ferry", theme: 'sea', twist: "waves", modes: ["team","month"],
    news: "Shelves are bolted down. You are not.",
    goods: ["cereal","soda","milk","cheese","tp","jam"],
    grid: `
####D##########B########
#PPPKP#...............M#
#KKKKK#.1111.2222.3333.#
#KKKKK.................#
#KKKKK.................#
#M.....................#
#.t.....4444..5555.....#
#TTTq..................#
E......................#
E.t.....6666..VV.YY....#
#TTTq.........VV.YY.CC.#
#.......oooo........CC.#
#......................#
########################`,
  },
  'night-shift': {
    name: "Night Shift", short: "Night", theme: 'night', twist: "power", modes: ["team","month"],
    news: "The lights have been \"fixed\".",
    goods: ["soda","chips","milk","cereal","cheese","tp"],
    grid: `
###D#########B######
#PPKP#.FFFF.......M#
#KKKK#.............#
#PKKK...1..2..3....#
#KKKK...1..2..3..VV#
###.#...1..2..3..VV#
#M......1..2..3....#
#.t................#
#TTTq..............#
#.......4..5..6....#
E.......4..5..6....#
E.......4..5..6....#
#.t.....4..5..6..YY#
#TTTq............YY#
#......oooo...CCC..#
####################`,
  },
  'main-street': {
    name: "Main Street", short: "Main St", theme: 'street', twist: "bus", modes: ["rival"],
    news: "Henrietta's and Foxley's. One street. No mercy.",
    goods: ["milk","cereal","eggs","soda","tp"],
    grid: `
##D###########========###########D##
#PKPP.1111...w========w...1111.PPKP#
#KKKK........w========w........KKKK#
#PKKK..2222..w========w..2222..KKKP#
#KKKK......t.w========w.t......KKKK#
#........qTTTw========wTTTq........#
#............E========E............#
#.3333.......E========E.......3333.#
#..........t.w========w.t..........#
#........qTTTw========wTTTq........#
#.4444.......w========w.......4444.#
#............w========w............#
#.5555.oooo..w========w..oooo.5555.#
#............w========w............#
#M.CC.......Mw========wM.......CC.M#
##############========##############`,
  },
  'twin-mall': {
    name: "Twin Mall", short: "Mall", theme: 'mall', twist: "shared", modes: ["rival"],
    news: "One stockroom for two stores. Head office calls it synergy.",
    goods: ["milk","jam","cereal","cheese","soda"],
    grid: `
###############D##D###############
#............HPKPPKPH............#
#.1111.2222..HPKKKKPH..2222.1111.#
#.............KKKKKK.............#
#.............KKKKKK.............#
#.3333.......HPKKKKPH.......3333.#
#............HKKMMKKH............#
#.....4444...########...4444.....#
#................................#
#.........t..w======w..t.........#
#.......qTTT.w======w.TTTq.......#
#............E======E............#
#.5555.......E======E.......5555.#
#.........t..w======w..t.........#
#.......qTTT.w======w.TTTq.......#
#.oooo..CC...w======w...CC..oooo.#
##############======##############`,
  },
};
export const MAP_IDS = Object.keys(MAPS);
