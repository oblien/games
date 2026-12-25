import sys
p = sys.argv[1]
s = open(p, encoding='utf8').read()
def r(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:70])
    s = s.replace(a, b)
r("| Why bother | The collection has no shooter yet. Undertow already covers hidden roles and Rooftails covers prop hunt, so neither mode is proposed here |",
  "| Why bother | None of the online games in progress is first person or uses guns. The closest is Archery (third person, bows). Undertow (folder `nightfall`) already covers hidden roles and Rooftails covers prop hunt, so neither mode is proposed here |")
r("11 guns with fitted parts, five levels of bots and three modes", "11 guns with fitted parts, bots at four selectable levels and three modes")
r("Convert to 1024 px. The game itself already loads 1024 px on most desktops and 512 px on phones (`main.js:3174-3177`) |",
  "Convert to 1024 px. The game loads full size only on the high and ultra tiers, 1024 px on low and medium, 512 px on phones (`main.js:3174-3177`). Loss: slightly softer soldiers close up on strong desktops |")
r("About 7,300 lines leave the bundle", "About 8,400 lines leave the bundle [computed]")
r("Hits leave paint in the shooter's colour. Blood decals already carry a colour per vertex (`bCol` in `game/fx.js`), so this is a re-tint with a neutral picture in `engine/blood.js`. Bodies flop over and fade after 2 s.",
  "Hits leave paint in the shooter's colour. Blood decals already carry a colour per vertex (`bCol` in `game/fx.js`), so this is a re-tint with a neutral picture in `engine/blood.js`. Bodies flop over and fade after about 2 s.")
r("- Each kill gives you the next gun at once:", "- Ladder works on all five maps. You are back after 2 s instead of 3 s.\n- Each kill gives you the next gun at once:")
r("**The first minute.** Load, 3 s drop-in, first contact after about 5 more seconds: half of the longest map is 30 m and sprint is 5.74 m/s [computed].",
  "**The first minute.** Load, 3 s drop-in, first contact after about 5 to 6 more seconds: half of Night Terminal is 30 m, half of Qanat 34 m, and sprint is 5.74 m/s [computed].")
r("Last place picks the next map through the vote that exists (`mt_voteOptions`).",
  "Last place picks the next map: `mt_newRound` already takes one seat's wish (`state.next`, today always seat 1, `match.js:1563`).")
r("| `broadcast` | Tagged, spawned, round, charge, camera out, lights out | 1 to 2 per second |",
  "| `broadcast` | Tagged, spawned, round, charge, camera out, lights out | 1 to 2 per second [estimate] |")
r("**298 characters typical, 432 worst case** for 12 people. The limit is 1.7 KB [computed] |",
  "**298 characters typical, 432 worst case** for 12 people, plus about 12 for marks and desk seats. The limit is 1.7 KB [computed] |")
r("**Contract on day one:** the view keeps", "**Contract before anybody starts:** the view keeps")
r("Hook `mt_kill`, use `mt_refit` (`:1524`) to change the gun of a living player, refuse shots from the other slot in `mt_shot`, same for bots.",
  "Hook `mt_kill`. Change the gun of a living player with a variant of `mt_refit` (`:1524`), because the original goes back to slot 0 and trims the kit to the supply points. The four pistols and small guns sit in slot 1. Refuse shots from the other slot in `mt_shot`, same for bots. Respawn 2 s.")
r("shorter bomb times, sites for two maps.", "shorter bomb times, sites for two maps, result phase 8 s instead of 25 s (`MT_OVER_MS`).")
r("Keep 1 fallen body per player instead of 5 (`CORPSE_KEEP`), which also saves draw calls.",
  "Fallen bodies fade after about 2 s instead of lying there for five lives (`CORPSE_KEEP`, `actors/soldier.js:2216`), which also saves draw calls.")
r("all three maps load from the package, and `stats()`", "all five maps load from the package, and `stats()`")
r("4. Round end 8 s instead of 25 s (`MT_OVER_MS`), next map built during the result.", "4. Line-up of the best three inside the 8 s result, next map built in the background meanwhile.")
r("First online match after about 90 minutes. The last hour is for playing, balancing and fixing.", "First online match after about 90 minutes [estimate]. The last hour is for playing, balancing and fixing.")
r("The game has its own phone tiers and speed control. Cap phones at 8 bodies.", "The game has its own phone tiers and speed control. With a phone in the room, bots fill only to 8 bodies.")
r("Bots go to marks and see less in the dark.", "Bots go to marks and see less far in the dark.")
open(p, 'w', encoding='utf8').write(s)
print('ok', len(s))
