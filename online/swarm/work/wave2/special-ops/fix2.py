import sys
p = sys.argv[1]
s = open(p, encoding='utf8').read()
for a, b in [
    ("Split into the ONVO channels (section 5)", "Split into the ONVO channels (section 6)"),
    ("(my three small scripts: `soi_info.py`, `webp_dims.py`, `budget.py`)", "(my small scripts, mainly `soi_info.py`, `webp_dims.py` and `budget.py`)"),
    ("The original does nothing more with this, and it is the best idea in the game.", "In the original the dead can only look. Letting them act is the best opening for an online version."),
    ("Two sound packs have none given |", "Two sound packs come without a stated licence |"),
    ("A winner at 1.5 to 2 times that needs 2 to 2.5 minutes for 11 kills, plus setbacks.", "A winner at 1.5 to 2 times that needs about 1.8 to 2.4 minutes for 11 kills, plus setbacks."),
]:
    assert s.count(a) == 1, a
    s = s.replace(a, b)
open(p, 'w', encoding='utf8').write(s)
