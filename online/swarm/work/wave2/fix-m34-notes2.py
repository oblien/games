import sys
path = sys.argv[1]
t = open(path, encoding="utf-8").read()
def swap(old, new):
    global t
    assert t.count(old) == 1, (t.count(old), old[:70])
    t = t.replace(old, new)

swap("Measure on day one. Nearest 4 cars detailed", "Measure before adding anything. Nearest 4 cars detailed")
swap("Contact and spray start with the lights. First plough by 0:45.", "Bumping and spray start with the green light. First plough by 0:45.")
swap("trees return at 48.8 km, own music layer |", "trees return at 48.8 km, own sound layer |")
swap("7 to 15 per second, paced by `net.js`.", "7 to 15 per second, paced by `net.js`. With 12 players, 9 per second each plus the host's 15 makes 114 of the 120 messages a free room allows.")
swap("Neither number is measured.", "Neither number is measured. Started at 05:00, steps 1 and 2 would just fit before the 07:30 target, the rest would not.")
open(path, "w", encoding="utf-8").write(t)
print("ok", t.count("\n"), "lines")
