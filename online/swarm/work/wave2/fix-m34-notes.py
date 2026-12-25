import sys
path = sys.argv[1]
t = open(path, encoding="utf-8").read()
def swap(old, new):
    global t
    assert t.count(old) == 1, (t.count(old), old[:70])
    t = t.replace(old, new)

swap("Read-only study, 25 Dec 2026. Nothing was run: no browser, no build, no tests. Everything marked \"calculated\" is by hand, everything marked \"unknown\" still has to be checked.",
     "Read-only study, 25 Dec 2026. The game was not run: no browser, no build, no tests. Small scripts split the file for reading and measured the Too Close car models. \"Calculated\" means by hand, \"unknown\" still has to be checked.")

swap("- Time between catches: 170 s divided by the number of survivors at the start, kept between 18 and 45 s. The first catch comes no later than 0:45. With 6 cars somebody is taken about every 28 s.\n",
     "- Timing: the first catch comes no later than 0:45 and the last at about 3:00, spaced so that about a quarter of the cars can reach the shelter. That is one every 45 s with 6 cars and one every 17 s with 12. A catch by a plough resets the timer.\n")

swap("- Four-wheel drive and chains (engine power alone does nothing, grip is the limit), 2.2 times the mass, almost no drag in deep snow, limiter at 118 km/h.",
     "- Four-wheel drive and chains, 2.2 times the mass, almost no drag in deep snow, limiter at 118 km/h. More engine power would not help: up to about 85 km/h grip is the limit (calculated).")

swap("4. Contact, storm, catches, doors, points, awards.\n",
     "4. Contact, storm, catches, doors, points, awards. `advanceBody` skips every test within 3 m of the centre line. Rivals must be tested there too, in small substeps.\n")

swap("6. Slush (`scatter`), rival plumes (larger particle ring), fog words with new text, chase camera, rival engine and beacon sounds.",
     "6. More lamps for the wave round, turning red towards the shelter. The original has only about one lamp in seven there (`lampFixture`, calculated at 51.6 km).\n7. Slush (`scatter`), rival plumes (larger particle ring), fog words with new text, chase camera, rival engine and beacon sounds.")

swap("Loader: `too-close/game.js` 3358 to 3410.", "Loader: `too-close/game.js` 3358 to 3409.")
open(path, "w", encoding="utf-8").write(t)
print("ok", len(t.split()), "words", t.count("\n"), "lines")
