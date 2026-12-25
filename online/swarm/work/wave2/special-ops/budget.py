# Byte and rate arithmetic for the ONVO wire format of special-ops. No game code is run here.
import math, os, glob, sys
def b85(bits):
    by = math.ceil(bits / 8); full, rest = divmod(by, 4)
    return by, full * 5 + (rest + 1 if rest else 0)
rng = lambda a, b, s: max(1, math.ceil(math.log2(math.ceil((b - a) / s) + 1)))
# widest map in x: qanat -35..35, z: -25..25; y -1..14
x, y, z = rng(-35.5, 35.5, .01), rng(-1.5, 14.5, .01), rng(-25.5, 25.5, .01)
actor = 12 + x + y + z + 10 + 8 + 7 + 4     # flags, position, yaw, pitch, health 0..100, weapon
own = 8 + 6 + 6 + 7 + 3 + 4 + 6 + 10        # shot ack, two magazines, plates, fix no, spawn no, hits landed (count+zone), hurt by (slot+amount)
head = 24 + 2 + 17 + 10 + 8 + 60            # clock, phase, time left, camera bits, leader+mark, charge (place, carrier, fuse)
shot = 8 + 4 + 4 + x + y + z + 2 + 4 + 2    # id, slot, weapon, end point, what, surface, muzzle
print('bits: position', x, y, z, '| actor', actor, '| own', own, '| head', head, '| shot', shot)
for people, shots in ((12, 4), (12, 18), (8, 4), (4, 3)):
    actors = max(people, 8)
    bits = actors * actor + people * own + head + shots * shot
    by, ch = b85(bits)
    print(f'{people:2d} people, {actors:2d} bodies, {shots:2d} shots: {by} bytes, {ch} characters, {ch*15/1024:.1f} KB/s to each guest')
frame = 10 + x + y + z + 14 + 12 + 8 + 1 + 3 + 3 + 6
hit = 10 + 1 + 3 * 7 + x + y + z + 4
for n in (0, 4, 10, 24):
    print('input with', n, 'unacknowledged rounds:', *b85(frame + n * hit), '(bytes, characters)')
for n in (2, 4, 6, 7, 8, 10, 12):
    hz = max(4, min(15, 15, (120 * .95 - 15) / max(1, n - 1)))
    wait = 1000 / hz
    # age of the target the shooter saw when the claim reaches the rules: drawing delay + down + up + waiting for the next frame + room tick
    draw = max(100, 1000 / 15 + 45)
    mean, worst = draw + 45 + 45 + wait / 2 + 25, draw + 45 + 40 + 45 + 40 + wait + 50
    print(f'{n:2d} players: input {hz:4.1f}/s, room {(n-1)*hz+15:5.1f} motion messages/s, age of a hit claim mean {mean:.0f} ms, bad {worst:.0f} ms')
base = sys.argv[1]
def size(*pats): return sum(os.path.getsize(f) for p in pats for f in glob.glob(os.path.join(base, p)))
MB = 1048576
tot = sum(os.path.getsize(os.path.join(d, f)) for d, _, fs in os.walk(base) for f in fs)
n = sum(len(fs) for _, _, fs in os.walk(base))
print('whole folder', n, 'files', round(tot / MB, 1), 'MB (sum of sizes)')
sold = ['recon', 'scout', 'jungle', 'entry', 'police', 'beret']
print('soldiers .soi', round(size(*[f'assets/models/{s}.soi' for s in sold]) / MB, 1), 'webp', round(size(*[f'assets/models/{s}_*.webp' for s in sold]) / MB, 1))
print('guns + hand .soi', round(size('assets/models/gun_*.soi', 'assets/models/hand.soi') / MB, 1), 'webp', round(size('assets/models/gun_*.webp', 'assets/models/hand_*.webp') / MB, 1))
print('music', round(size('assets/music/*') / MB, 1), 'previews', round(size('assets/previews/*') / MB, 1), 'webp previews', round(size('assets/previews/*.webp') / MB, 1))
aud = 'assets/audio/'
print('audio all', round(size(aud + '*') / MB, 1), 'open voices', round(size(*[aud + f'vo_{v}.mp3' for v in ('k', 't', 'd', 'x', 'hq')]) / MB, 1), 'military pack', round(size(*[aud + f'vo_{v}.mp3' for v in ('e1', 'e2', 'e3', 'e4')]) / MB, 1), 'kit recordings', round(size(aud + 'gun_*.mp3', aud + 'imp_*.mp3', aud + 'f_*.mp3', aud + 'steps_*.mp3', aud + 'shells.mp3', aud + 'ui_*.mp3') / MB, 1))
print('three', round(size('vendor/mindblown/*/*') / MB, 1))
