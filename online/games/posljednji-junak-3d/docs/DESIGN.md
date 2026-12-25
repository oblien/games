# Posljednji Junak · The Last Hero — online design

Binding for code, art, bots and tests. Distances use the original world unit **u** (hero radius 14 u, hero height about 61 u,
map 1870 x 1280 u). Times are seconds. **(O)** = value taken from the captured client, everything else is new for online.
Every number here lives in one file, `src/sim/tune.js`, under a readable name.

Contents: 0 decision · 1 pitch · 2 rules, netfeel, combined moves · 3 modes, maps, heroes, weapons, gifts, foes, bosses · 4 bots · 5 first 60 seconds ·
6 screens and controls · 7 art, sound, juice · 8 joining and leaving · 9 scoring and progression · 10 build order and checks

## 0. The decision

### 0.1 Three concepts weighed (score 1-5)

| | A. Four Against the Horde | B. Sabre Brawl | **C. One Company, One Sabre** (picked) |
|---|---|---|---|
| What | Co-op campaign only | PvP arena brawler only | Co-op missions. Between missions the same friends fight each other for the Golden Sabre, and the winner carries it into the next mission |
| Shouting and laughing | 3 | 5 | 5 |
| Players need each other | 3 | 1 | 5 |
| Reason to press rematch | 2 (stars) | 4 (revenge) | 5 (the sabre changes hands and the road goes on) |
| Keeps the original's identity | 5 | 2 | 5 |
| Works with 2, with 8, on a phone | 3 | 4 | 4 |
| Main risk | Parallel solo play | Whole game hangs on PvP parry over the internet | More systems. Answer: one shared combat core, build order in 10.1 |
| **Total** | 16 | 16 | **24** |

### 0.2 What we build

A company of up to four heroes clears a campaign mission together. Then the same friends step onto a round stone threshing
floor and fight each other for the **Golden Sabre**. The winner carries it into the next mission, where soldiers go for the
holder first. If the holder falls, **whoever revives them takes the sabre**. Three missions make a road. At the end of the road
one player is named the Last Hero.

Six signature moments. If one of these does not make a test group react, fix it before adding content.

| Moment | What happens | Why people shout |
|---|---|---|
| **Kolo** (circle dance) | 2-4 heroes link arms and spin as one ring. The ring moves by the *average* of everyone's sticks | "LEFT! No, MY left!" Arrows on the ring show who pulls the wrong way |
| **Last Hero** | Everyone is down but one. Time dips, that name fills every screen, the downed hammer CHEER to charge the rally that lifts them all | The whole room yells at one person |
| **Megdan** (duel) | Ring-out brawl between missions, 30-60 s | Your medic just threw you into the hay |
| **Boost** | Dash into a friend who is bracing and they throw you 330 u | They choose the direction. There is a river |
| **Together!** | A boss's golden swing breaks only if two heroes parry the same blow | Shared timing, shared blame |
| **Inat** (proud stubbornness) | Losing makes you stronger and lets you pick the next round's twist | Last place grins |

### 0.3 Keep, change, drop

- **Keep (O):** painterly 3/4 diorama look, strike-strike-finisher chain, gold-flash parry and counter, stamina, dash, rally,
  yatagan / pistol / long gun with two paths each, gifts and fusions, six mission types, all 24 maps with their coordinates,
  Vuk, Jela, Novak, Milica, six specialist soldiers, hidden seals, weather, place names, wordmark, Vollkorn + Source Sans.
- **Change:** one-hero missions with 24-115 s pars become 3-4.5 minute company missions. Enemy wind-ups get longer.
  Star/XP pickups go away, gifts come at fixed moments for everybody. Rally and Parry get a second use when held.
- **Drop online:** permanent stat upgrades (talents, gear stats, hero unlocks). A first-time guest is as strong as a veteran.
  The old gear names return as cosmetics (9.4).

### 0.4 Tone and content rules

Folk tale, not a history lesson. The opponents are "the garrison", "soldiers", "the commander". No nationality, religion or
slur in any string. No blood, no corpses: a beaten soldier loses his cap, sits down dizzy and fades into dust. No alcohol.
Bosses are invented characters. Local words kept as names: Kolo, Megdan, Inat. Everything else is short English.

## 1. Pitch

**One sentence:** Fight the horde arm in arm with your friends, then throw those same friends into a haystack for the golden
sabre.

**Fantasy:** you are a mountain hero from a painted folk tale. One clean parry stops a charging officer, and your name is
sung when you are the last one standing.

**Better with friends:** the strongest moves need two people (Kolo, Boost, Together, shared fusions). A downed friend is
never out, and every helpful act has a cheeky side: you aim the throw, you steer the ring, you can take the sabre by being kind.

**Makes people laugh:** four people steering one spinning ring, being thrown into a river, eliminated players lobbing
cabbages, sheep in the duel ring, a huge drum rolling over the whole company, awards like "Ground Inspector".

**Makes them press rematch:** the button says **"Take the sabre from Ana"**. The next road is already on screen, last place has
an Inat bonus waiting, and one leg is only five minutes.

## 2. Loop, structure, rules

### 2.1 Loop

| Span | What you do |
|---|---|
| 3 s | Read a gold flash, parry, counter. Or dash out and start a three-beat chain |
| 30 s | Fight around an objective: one carries, one braces, one runs to a downed friend, a Kolo clears the yard |
| 5 min | One **leg**: mission, Megdan, camp (gift, weapon path, sabre changes hands) |
| 15 min | One **road**: three legs, boss, Crown Megdan, awards |

### 2.2 Combat core

Five buttons: **Strike, Parry, Dash, Weapon, Rally**. No sixth button. While you carry something, Strike becomes Throw.
Reviving, lighting and lifting happen by standing still in the ring.

**Against the garrison (co-op).** Values are (O) unless marked N.

| Action | Stamina | Contact after press | Busy until | Damage | Reach, half-angle | Notes |
|---|---|---|---|---|---|---|
| Strike 1 / 2 | 11 | 0.117 | 0.39 | 25 / 31 | 91 u, 62° | On-beat bonus below |
| Finisher (3rd) | 11 | 0.184 | 0.566 | 59 | 110 u, 98° | Stuns 0.27 s (not leaders), pushes 183 |
| Counter | 0 | 0.117 | 0.398 | 92 | 123 u, 112° | Within 0.84 s after a parry. Stuns 0.66 s, pushes 254 |
| Parry (tap) | 13 | at once | 0.33 | - | front 83° | Good from 0.26 s before contact to 0.06 s after (N). Success: +42 stamina, +12 rally, foe stunned 0.97 s (leader 0.63). Next parry after 0.69 s, 0.32 s after a success |
| Brace (hold Parry 0.25 s) N | 12/s | - | - | - | front 83° | Front damage -50%. Friends can Boost off you |
| Dash | 18 | at once | 0.275 | 0 | about 190 u | Safe for 0.42 s, passes through foes, cooldown 1.8 s (N, was 2.6) |
| Weapon | 23 | 0.184 | 0.566 | see 3.6 | see 3.6 | Own reload |
| Rally (tap at 100%) | 0 | on release | 0.19 | 42 | 263 u circle | Stuns 1.05 s, safe 1.1 s, heals 5, plus the hero's effect |
| Link arms (hold Rally at 50%+) N | 0 | 0.25 hold | - | - | 110 u | Starts a Kolo, see 2.4 |

- Base hero (O): 100 health, 183 u/s, 100 stamina, +33 stamina/s after 0.29 s of rest. Speed is 48% while striking, 46% while
  parrying or bracing, 72% while recovering. After being hit you are safe for 0.72 s.
- On-beat (O): land the next strike 0.30-0.61 s after the last one for +16% damage and +10 stamina. The diamond over the blade lights.
- Rally charge (O): starts at 35, +4.8 per foe, +12 per parry, +36 per leader. New: +10 per objective for everyone, and a player's
  first match starts at 50 so the first Kolo comes early.
- Friends never damage friends in co-op. Finishers, sweeps and landings **shove** friends 60 u. A shove never cancels their action.

**Megdan clock (hero against hero).** Slower first beats so a person 80 ms away can answer.

| Action | Contact | Busy until | Damage | Push at full health | If parried |
|---|---|---|---|---|---|
| Strike 1 / 2 | 0.24 | 0.52 | 9 / 11 | 30 | Attacker stunned 0.55 s |
| Finisher | 0.42, blade glows gold throughout | 0.95 | 20 | 110 | Stunned 0.90 s |
| Counter | 0.16 | 0.45 | 24 | 150 | Cannot be parried |
| Dash | - | 0.275 | 0 | 60 shove | - |
| Rally | 0.30 | 0.60 | 12 | 140 in 180 u | Parry works |
| Parry | window 0.26 | whiff costs 0.55 | - | - | - |

- **Push x (1 + 1.5 x missing health share).** At 40% health a finisher throws you 209 u. Low health means you fly.
- Feint: Parry or Dash in the first 0.20 s of a finisher cancels it for 8 stamina.
- **Teeter:** as your heels touch the stone lip, press Dash within 0.35 s to cling on, arms windmilling. Once per round.
- After a hit you cannot be hit again for 0.45 s. No infinite chains.
- Rally charge here: +10 per hit landed, +15 per parry, +10 when a finisher lands on you.

### 2.3 Crisp online: the contract

1. **Your press answers in the same frame.** Animation, sound, movement and trail start locally. Nothing waits for the host.
2. **One shared clock.** The host sends every wind-up with its contact time. A late client starts the telegraph late and plays
   it faster. It never *ends* late.
3. **Nothing hits without warning.** Shortest enemy wind-up is 0.60 s. The gold flash starts 0.30 s before contact.
4. **The defender's screen wins.** Presses carry shared-clock stamps. The host holds damage to a remote hero for up to 140 ms,
   waiting for a parry or dash stamped before contact. Stamps older than the measured round trip (max 200 ms) are clamped.
5. **The attacker's eyes count.** For hero strikes the host rewinds foes to what the attacker saw (max 200 ms) with 12 u tolerance.
   A predicted hit that the host rejects is not rolled back on screen, the health bar just does not move.
6. **Megdan ties go to the defender.** The host's own inputs wait for the median guest one-way delay (0-60 ms), so hosting is no edge.
7. **Hit-stop is a picture, not a pause.** Only the poses of attacker and target freeze (7.6), then catch up within 80 ms. Real slow
   motion exists in three places (Last Hero, broken guard, match-winning KO) as a scheduled start time and duration on the shared clock.
8. **Others are shown 100 ms behind** (adaptive 80-160), extrapolated for at most 120 ms, then held. Their attack starts are
   compressed so contact lines up.
9. **Rates:** simulation 60 Hz, soldier decisions 10 Hz staggered by id, snapshots 15 Hz, inputs 15 Hz (12 Hz with 7-8 seats). Every
   input frame repeats the last 4 presses with ids, so a lost frame never eats a parry.
10. **Reliable events** only for phase change, objective, down/revive, gift pick, sabre change, KO, results. Under 10/s per room.

### 2.4 Combined moves

**Kolo**
- Hold Rally with 50+ charge: your hero raises an arm and a 110 u ring appears. A friend inside with 50+ charge presses Rally to
  link. Each pays 50. If you let go alone at 100 you do your normal rally, below 100 nothing is spent.
- 2 / 3 / 4 heroes: lasts 4 / 5 / 6 s, ring radius 62 / 78 / 95 u. Others can dash in while it spins (+1 s).
- Speed = 165 u/s x average stick. Opposite sticks stand still. Each player's pull is an arrow in their colour on the ring.
- Everything touched takes 22 damage and 120 push every 0.3 s (bosses half). Bullets bounce off. Dancers take half damage and
  cannot be downed.
- **Hop!** Three pulses in the last 1.5 s, 0.5 s apart, on the beat of the music. Everyone presses Strike on the third (±0.18 s). Each hit adds 40 damage in
  220 u **plus that hero's rally effect**. All on time = Perfect Hop: downed friends in 220 u stand up with 40 health.
  Nobody on time = the whole ring falls on its backside for 0.8 s.
- Afterwards 0.5 s dizzy. A boss slam breaks the ring and scatters the dancers. In team Megdan a parry breaks it too.

**Boost**
- A bracing hero is a springboard. A friend who dashes into them flies 0.55 s and 330 u **where the bracer aims**, over walls and
  water, safe in the air. Landing: 70 damage in 95 u, 0.8 s stun. Same pair again after 3 s.
- Landing in water, hay or the cabbage cart does no damage, only shame: 1.2 s to climb out.

**Relay** (letters, logs, the flag)
- Carriers cannot strike but can parry, dash and Throw 320 u. A throw snaps to a friend within 70 u of the landing point.
  A clean catch gives the catcher +20% speed for 2 s. A dropped item can be grabbed by a soldier after 2 s.

**Together!**
- Every 9 s or so a leader or boss winds up the **golden swing** (1.10 s, 150 u, front 100°, 34 damage). It must be parried by two
  heroes standing in front of it. Then his guard breaks: 4 s helpless, +50% damage taken, +1 s per extra parry. With one hero
  alive, one parry is enough for 2 s.

**Gold thread**
- A fusion (3.7) needs two gifts. If you have one and a friend within 260 u has the other, a gold thread appears between you and
  both get the fusion until you part.

### 2.5 Down, Last Hero, candles

- **Down** at 0 health. You crawl at 45 u/s, can trip a soldier within 60 u every 6 s (Strike), and call for help. Time to be saved:
  20 s, then 15, then 10 within one mission. Foes ignore downed heroes.
- **Revive:** stand within 70 u for 2.0 s (O). Two helpers 1.1 s, Jela 1.2 s. The friend stands up with 45 health.
- **Time runs out:** you are carried to the company flag and return with 60 health at the next objective, at most 25 s later.
- **Last Hero** triggers when a company of 2+ has exactly one hero standing. At most once per 60 s.
  1. The simulation runs at 35% for 0.6 s. Banner on all screens: LAST HERO · ANA.
  2. Soldiers step back for 1.5 s.
  3. For 15 s: +35% damage, stamina never drops, parry window +0.08 s, revives take 1.0 s.
  4. The downed get one big **CHEER** button. Each tap adds 1% rally to the Last Hero, at most 12% per second in total.
     From 30% charge that takes about 14 s with one friend cheering, 7 s with two, 6 s with three.
  5. At 100% the next rally is the **Oath Rally**: every downed friend within 263 u stands up with 30 health.
- **Candles:** a road starts with 3. Nobody standing = one candle goes out, the company stands up at the last checkpoint with
  **Inat** (+10% damage, +10% max health, up to 3 times). A hidden seal lights one more (max 4).
- **No candles left:** the road ends here. Main button: "Try this leg again" (keeps gifts, 1 candle). Failure is never a dead end.

### 2.6 Match structure

| Phase of a leg | Length | Everyone can |
|---|---|---|
| Road vote (two maps, tap one) | 8 s | Vote. Tie: sabre holder decides |
| Mission | 2:50-4:40 | Play. Late joiners drop in |
| Tally | 8 s | See who did what, emote |
| Megdan for the sabre | up to 60 s (3+ fighters: one round. Two people: best of 3) | Fight, or throw cabbages |
| Camp | 15 s | Pick a gift, pick a weapon path (after leg 1), change hero |

A road = opener, middle, finale (boss) + **Crown Megdan** (counts double) + results 25 s. About 15 minutes. After each leg the group can
stop, the road is remembered in the room and the results screen offers "Continue the road" with a 12 s auto-start.

### 2.7 Winning and coming back

| Mode | Win | Lose |
|---|---|---|
| Expedition | Finish the finale. Personal win: most Glory on the road = title "The Last Hero" | All candles out |
| Until Dawn | The fire still burns at 6:00 | Fire dead for 12 s, or 2 candles out |
| Megdan | Rule set target (3.4) | - |

Comebacks: Last Hero and Oath Rally. Inat after a lost candle. In Megdan each lost round adds an **ember** over your head (max 3): +6%
damage and -8% push taken per ember, cleared by a win. Last place picks the next twist. The last fighter of an interlude enters the next
mission with +8% damage and +10 health. Crown Megdan pays double. The sabre can always be stolen by a revive.

### 2.8 How players depend on and disturb each other

| Situation | Need | Mischief |
|---|---|---|
| Golden Sabre holder (+20% damage, +25% Glory, foes target them twice as often) | Bodyguards | Reviving them takes the sabre |
| Boost | Someone must brace | The bracer aims |
| Kolo | Agreement | Averaged steering |
| Letters, logs | Escort, catcher | Bad throws, a friend's shove |
| Apples (18 health, one per 21 foes) | The hurt one should get it | Anyone can eat it, and there is an award for that |
| Captains (seats 5-8) | Heroes need to work together | Your friend leads the garrison |

## 3. Content

### 3.1 Modes

| Mode | People | Length | With 2 | Alone |
|---|---|---|---|---|
| **Expedition** (default) | 1-4 heroes, seats 5-8 are captains | 5 min per leg, 3 legs | Full rules, Kolo and Together for two, best-of-3 duel between missions | 2 bot friends |
| **Until Dawn** | same | 6:00 | One guards, one fetches wood | 2 bot friends |
| **Megdan** | 2-8 | 3-5 min | **Duel, first to 5**, about 3 min | 1-7 bots |

Room options (host): mode, book, difficulty (Story / Company / Heroic), bots (fill to 3 / fill to 4 / off), captains (auto / 1 / 2 / off),
Megdan between missions (on), friendly shoves (on), Megdan rule set and arena (vote / fixed). Everyone sees them.

### 3.2 Expedition

Every book has exactly one map per mission type (O), so each road is a real choice: 2 openers x 3 middles x 4 books = **24 routes over
all 24 maps**. All books are open from the start.

| Book | Opener: letters or fires | Middle: caravan, scouts or defend | Finale: summit | Boss |
|---|---|---|---|---|
| 1 Road to Vučji do | Grahovo "Letters for the camp" (clear) / Crni kuk "Ridge fires" (mist, night) | Bišina "The last caravan" (rain) / Klanac "Missing scouts" (wind) / Vrbica "Night watch" (night) | Vučji do "The highland flag" (wind) | The Commander |
| 2 Across the Morača | Rijeka Crnojevića "Three seals" (mist) / Fundina "Southern lights" (mist, night) | Zeta "Wait at the bridge" (rain) / Medun "Three voices" (rain) / Morača "Under the cliffs" (wind) | Sinjajevina "Keeper of the mist" (mist, night) | Keeper of the Mist |
| 3 White peaks | Kolašin "Thin ice" (snow) / Durmitor "Three fires in the night" (snow, night) | Bjelasica "Shelter from the wind" (snow) / Biogradska gora "Whispers in the forest" (mist) / Tara "Echo of the canyon" (wind) | Lovćen "When dawn breaks" (snow, night) | Frost Marshal |
| 4 The Salt Road | Njeguši "The stone door" (mist) / Lovćen "Lights below the peak" (rain, night) | Ivanova korita "The last sack" (wind) / Krstac "Missing watch" (wind) / Dubovik "Four roads" (clear) | Cetinje "Homecoming" (clear) | The Great Drummer |

Weather has one rule each. Mist: foes beyond 420 u are only lantern glows. Rain: mud patches slow by 30%. Wind: thrown things drift 40 u the way
flags blow. Snow: a dash slides 40% further. Springs, embers and bogs from the original maps stay (O).

**Mission scripts.** Points are enemy budget for one hero (costs in 3.8, scaling in 3.11).

| Mission | Beats | Points | Company hook | Funny failure |
|---|---|---|---|---|
| **Letters** 2:55 | Three guarded letters must be *carried* to the tower (330-1465 u). Each delivery raises an alarm. After two, an outrider snatches the third if nobody holds it and laps the road at 150 u/s. Then hold the tower yard 25 s | 12 / 16 / 20, alarms 14 / 18, yard 40 | Relay throws, escort the carrier | Letter lands in the well and must be fished out (3 s) |
| **Fires** 3:00 | Light three fires by standing in the ring: 14 / 8 / 6 / 5 s with 1 / 2 / 3 / 4 heroes. A foe in the ring pauses it. A fire burns 75 s, soldiers with buckets come to douse it. All three must burn together for 20 s | 12 / 14 / 16, ignition 18 / 22 / 26, signal 24 | Split up or stay together | Bucket soldier soaks a hero: 3 s of squelching steps |
| **Caravan** 3:25 | Cart walks 1820-2107 u at 26 u/s, stops when foes are within 90 u or nobody is near. Pushers (stand behind it) make it 36 / 44 / 50 u/s. Three ambushes, two mud holes. Food 100% | 10, ambushes 28 / 34 / 40, mud 8 / 8 | **Heave!** all press Strike on the same pulse (±0.25 s), 3 good heaves per mud hole | Cheese wheels roll downhill, bring one back for +5% |
| **Scouts** 3:20 | Three cages (120-health lock). A freed scout follows whoever freed him, copies their emotes and can be downed. Then break through the pass | 18 / 22 / 26, reinforcements 8 each, pass 40 | Each hero has someone to protect | Scout copies your dash into a hut |
| **Defend** 3:30 | Flag (100) on a crossroads, four waves from called roads, 10 s breaks. Leader in wave 4 | 26 / 32 / 38 / 44 + leader | A Kolo around the flag repairs 30. Cover two roads at once | Sapper's bomb is kicked into your own flag |
| **Summit** 4:10-4:40 | Field fight, two camps 1140-1290 u apart with a leader each. Take them together (safe) or split 2+2 (saves about 40 s, bonus 6 Glory each). Then the boss | 14, camps 20 + 20 + leaders, 10 per boss phase | Split decision, Together! | See bosses |

A hidden seal lies off the road on each map (O coordinates): rally to 100% for all, one candle, 12 Glory for the finder.
Mission stars: finished, seal found, no candle lost.

### 3.3 Until Dawn

One map per book (Vrbica, Morača, Tara, Dubovik), play area 560 u around a **bonfire**. Keep it burning from night to sunrise.

- Fuel starts at 100 and burns 0.70 / 0.85 / 1.00 / 1.15 per second with 1 / 2 / 3 / 4 heroes. A log gives 18. Three woodpiles lie 420-520 u out in the dark.
- Light radius = 160 + 2.4 x fuel. Inside: revives twice as fast, stamina +25%. Outside: foes 15% faster. The picture itself is the health bar.
- Fuel 0: the embers glow for 12 s. Any log saves it.
- A gift pick after each of the first four watches.

| Time | Watch | Points |
|---|---|---|
| 0:00 | First watch: soldiers, runners | 36 |
| 1:10 | Drums in the dark: drummers, guards | 44 |
| 2:20 | The knock: a camp leader | 34 + leader |
| 3:30 | Fog: sappers, sharpshooters, medics. Sight 300 u | 58 |
| 4:40 | The long hour: a boss at 60% health | 36 + boss |
| 5:40 | First light: heroes deal double damage, soldiers start to run. 6:00 the sun is up. A boss still standing runs too, without a bonus | - |

After a win: "Stay another night" (+25% points per night). Best night is the record.

### 3.4 Megdan

The arena is the **guvno**, a round stone threshing floor with a knee-high lip and hay behind it. Knock-out by health 0 or by leaving the ring.

| Rule set | People | Rules | Expected length |
|---|---|---|---|
| **Duel** | 2 | First to 5 rounds | about 2:45 |
| **Last Hero Standing** | 3-8 | Last three get 3 / 2 / 1, each KO +1 (last hit within 4 s counts). First to 15, or best after 7 rounds | 2:30-4:00 |
| **Companies** | 4-8, two teams | First to 4 rounds. Last one alive against 2+ becomes Last Hero for 8 s: +25% damage, -40% push | about 3:40 |
| **Hold the Flag** | 3-8 | Hold it 40 s in total (teams 60 s). The holder can only dash, brace and throw it. Out = back in after 3 s | up to 3:00 |

- Ring radius: 260 / 280 / 300 / 320 / 350 u for 2 / 3 / 4 / 5-6 / 7-8 fighters. After 20 + 3 x fighters seconds the hay catches fire and the edge
  creeps in at 7 u/s.
- **From the hay:** the knocked-out throw a cabbage every 4 s. 1.1 s lob with a growing shadow, 34 u, no damage, 70 push. It can be parried back:
  the thrower wears a leaf on their screen for 1 s.
- From round 2 **last place picks the twist** from three cards (5 s, then random).

| Arena | Special |
|---|---|
| Threshing floor, Grahovo | Clean ring, hay all around |
| Old bridge, Morača | 760 x 130 u, river on both sides, always two directions to fly |
| Black lake, Durmitor | Ice, 25% grip, five plates crack one after another |
| Market, Rijeka Crnojevića | Awnings bounce you back in once, a cart crosses every 12 s |
| Tower roof, Kolašin | 420 x 420 u, gusts of 1.5 s announced by the flag |
| Sheepfold, Sinjajevina | Wooden fence breaks after three bodies, sheep inside |

| Twist | Effect |
|---|---|
| Sheep crossing | 8 sheep wander through and carry off whoever they bump |
| Thin ice | 25% grip |
| Big moustaches | Everyone 1.4x size, reach 1.3x, speed 0.8x |
| Glass sabres | 30 health |
| To the drum | Strikes only count within 0.12 s of the drum beat (every 0.5 s) |
| Storm stone | Lightning circle every 3 s, 1.0 s warning, 15 damage, 140 push |
| One pistol | A single loaded pistol drops in the middle every 8 s: one shot, 300 push |
| Strong wind | 70 u/s push, turns every 8 s, flag shows it 1.5 s early |
| Cabbage rain | Cabbages fall all round long |
| Tied together | Pairs share a 160 u rope. Even numbers only. Build last |

### 3.5 Heroes

Six heroes. Duplicates are allowed, the seat colour identifies the person. Hero can change in every camp.

| Hero | Role | Health | Speed | Passive | Rally effect (also added to the Hop) |
|---|---|---|---|---|---|
| **Vuk**, courier from Grahovo (O) | Runner, striker | 100 | 190 | Swings 13.5% faster. Carries at full speed (others 85%) | Dashes of everyone in range are ready again, +15% speed for 4 s |
| **Jela**, herbalist from Kuči (O) | Healer | 100 | 183 | Friends within 220 u regain 2 health per 5 s. Revives in 1.2 s | Heals 22, repairs flag, cart or fire by 13 |
| **Novak**, warden of Banjani (O) | Guardian | 125 | 172 | Brace blocks 80% and covers friends standing behind him | Freezes foes in range 2 s, bosses 0.7 s |
| **Milica**, falconer from Rudine (O) | Hunter | 90 | 186 | Her falcon dives after her hits every 1.4 s for 45. Struck foes take +10% for 3 s | Three falcons, 53 damage each |
| **Krsto**, blacksmith from Njeguši | Breaker | 120 | 168 | Hammer: finishers ignore shields and push 40% further. Swings 10% slower | 25-health iron shield for everyone in range, 8 s |
| **Stana**, shepherd from Sinjajevina | Trickster | 95 | 183 | Dog **Garo** bites the nearest foe (12 per 0.9 s), fetches dropped letters and logs, licks downed friends awake at half speed | Three dogs hold the three strongest foes for 2.5 s |

Vuk, Jela and Milica start with rank 1 of Quick hands, Mountain tea and Grey falcon, Novak with Heart of steel (O). Their cards for that gift begin at rank 2.

In Megdan the passives are trimmed: Jela heals only herself, Milica's falcon does 6, Garo tugs an opponent 60 u every 6 s, Novak has 110 health,
Krsto 105, Milica 95, others 100.

### 3.6 Weapons

Pick one with your hero. The path is chosen in the first camp (Until Dawn: after watch 2) by everyone at the same time.

| Weapon | Base (O) | Path A (O) | Path B (O) | In Megdan |
|---|---|---|---|---|
| **Yatagan** sweep | 34 damage, 155 u, front half, reload 1.8 s. Knocks bullets away, interrupts charges | *Whirlwind*: two full circles, 168 u | *Red trail*: 68 damage, a dash readies the next sweep | 14 damage, push 90, contact 0.36 s |
| **Ledenica** pistol | Three shots in a fan, 19 each, 327 u, reload 1.16 s | *Swallows*: five shots, each bounces once | *Matched pair*: second fan behind you, each shot stuns 0.39 s | 0.35 s aim line, 3 x 5 damage, push 22 each. Parry sends them back |
| **Džeferdar** long gun | 46 damage through three foes, 526 u, reload 1.67 s | *Wildfire*: first hit bursts for 30 in 99 u and burns 2 s | *Eagle flight*: 40% faster reload, passes through seven | 0.70 s aim line, 22 damage, push 130. Parry sends it back |

### 3.7 Gifts and fusions

One gift at the second objective of a mission and one in camp: five by the finale. Three cards, 12 s, you can keep moving. No pick = first card. Three ranks. Falcon,
circle and thunder wake up when your strikes land (O). Gifts belong to the hero slot, so late joiners inherit them.

| Gift | Rank 1 / 2 / 3 |
|---|---|
| Grey falcon | 45 / 58 / 71 damage every 1.4 / 1.2 / 1.05 s |
| Golden circle | 2 / 3 / 4 orbiting stars, 19 / 23 / 27 damage |
| Thunder of Lovćen | 3 / 5 / 7 foes, 39 / 54 / 69 damage, every 2.65 / 2.44 / 2.23 s |
| Embers | Dash leaves fire for 2.2 / 2.6 / 3.0 s, 26 / 32 / 38 per 0.32 s |
| Giant | +22% damage per rank |
| Quick hands | -13.5% swing time per rank |
| Wide sweep | +16 u reach and +18° per rank |
| Mountain wind | +16 u/s and -0.27 s dash cooldown per rank |
| Heart of steel | +25 max health per rank, heals 45 now |
| Mountain tea | You and friends within 220 u regain 2 health per 5 s per rank |
| Echo | Rally charges 26% faster and heals 8 more per rank |
| Guiding star (new effect) | Revives 30% faster per rank, the friend stands up with +15 health per rank |

| Fusion (first gift rank 2 + second gift, or a gold thread at rank 1 + 1) | Effect (O) |
|---|---|
| Twin shadows: falcon + wide sweep | Second falcon on a distant foe every 1.85 s, 53 damage |
| Tempest: thunder + quick hands | Thunder returns twice as fast |
| Ring of fire: embers + mountain wind | Ring of flames where a dash ends |
| Sun wheel: circle + guiding star | Light wave every 3 s, 192 u, 42 damage |
| Living water: heart + tea | Regain every 2 s, 2 s shield when falling to half health |
| Mountain voice: echo + giant | Rally repeats after 1 s, 256 u, 56 damage |

### 3.8 The garrison

At most **two soldiers attack one hero at a time** (three on Heroic) and one aim line per hero, three in total. The rest circle, shout and stumble.
This is what keeps 64 soldiers readable. Health, damage and speed are the 3D edition's (O), warnings are longer than there.

| Foe | Points | Health | Damage | Speed | Warning | Answer |
|---|---|---|---|---|---|---|
| Soldier | 1 | 21 | 15 | 64 | 0.60 slash, diamond turns gold | Parry or strike first |
| Runner | 1.5 | 16 | 18 | 101 | 0.65, then charges 157 u | Parry, sidestep |
| Guard | 3 | 55 | 20 | 51 | 0.70 heavy slash | Parry + counter |
| Sharpshooter | 3 | 21 | 12 | 64 | 1.04 red line that locks for the last 0.30 | Cover, or parry it back for 46 |
| Sapper | 3 | 21 | 17 | 64 | 1.96 orange disc, 79 u | Leave. A finisher kicks the bomb 240 u. It hurts foes for 34 in 93 u |
| Outrider | 3 | 16 | 18 | 129 | Circles, then 0.65 charge | Sidestep. Steals letters |
| Drummer | 4 | 21 | 15 | 64 | Yellow ring 177 u every 4.6 s: nearby soldiers rush | Silence him first |
| Field medic | 4 | 21 | 15 | 64 | Green ring 177 u every 5 s: heals up to 22 | Second target |
| Shield bearer | 4 | 65 | 20 | 43 | Shield glints. Front hits do 35% | He faces one hero, friends hit the back |

Mix per leg: 70 / 55 / 45% soldiers, 15% runners, 10 / 12 / 15% guards, the rest specialists (2 / 4 / 6 kinds, as in the original).

**Camp leader** (health 800, 25 damage): rush 0.85 s wind-up, 227 u. One of three signatures (O): calls three runners, a line of three shells, or a ring of shells
(22 damage each, orange discs that fill for 1.4-1.9 s). Golden swing every 9 s.

### 3.9 Captains (seats 5 to 8)

Four heroes is the limit, so in co-op modes the extra friends **lead the garrison**. Volunteers first, otherwise the lowest of the last Megdan. Whoever was captain is a hero
in the next leg. All captain attacks have a wind-up of 0.60 s or more and can be parried. They cannot hurt downed heroes. Out = back with the next wave after 10 s.

| Captain | Health / speed | Strike | Weapon | Rally button |
|---|---|---|---|---|
| Drummer | 150 / 160 | Drumstick 12 | *March!* soldiers in 177 u rush, 6 s | *Drumroll*: heroes in 220 u lose 20 stamina, 18 s |
| Shield bearer | 220 / 140 | Shove 10, push 120 | Front immune 3 s, 7 s | *Wall*: five soldiers line up beside you, 20 s |
| Sharpshooter | 110 / 165 | Butt 12 | Aimed shot 18, 1.04 s line, 4 s | *Smoke* 160 u for 5 s, 18 s |
| Sapper | 120 / 165 | Spade 12 | Bomb 17, 1.96 s, can be kicked back, 5 s | *Barrel* rolls 300 u and pushes everyone 160, 20 s |

Captains earn Glory on the same scale: 1 per 25 damage, 5 per hero downed, 15 each if a candle goes out. They fight in every Megdan and can win the sabre.

### 3.10 Bosses

Three phases at 100 / 66 / 33%. Golden swing (Together!) in each. 10 points of soldiers at each phase change. Base health 3400, +8% per book.

| Boss | Moves | Twist | Comic beat |
|---|---|---|---|
| **The Commander** | Rush, three shells in a line, golden swing | Phase 2: reserves on both wings. Phase 3: double rush | First broken guard knocks his hat off. He fights on bald and furious |
| **Keeper of the Mist** | Horn ring that grows from him (dash through it), three shadows of himself | Only the real one's breath steams. Lighting two braziers clears the mist for 12 s | Hitting a shadow makes it stick out its tongue and vanish |
| **Frost Marshal** | Ice shield always faces the sabre holder, slams freeze the floor, avalanche in 3 lanes (1.6 s) | The others hit his back. In phase 3 the sun rises and the shield melts | He slips on his own ice |
| **The Great Drummer** | Shock ring on every fourth beat, soldiers march in step | Dash on the beat to pass. A Kolo ignores the drum | Phase 3: the drum breaks loose and rolls around the field. Flat for 1.5 s if it gets you |

### 3.11 Scaling

| Heroes | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| Wave points | x1.0 | x1.7 | x2.3 | x2.75 |
| Soldiers alive at once | 28 | 40 | 52 | 64 |
| Leader health | x1.0 | x1.6 | x2.1 | x2.5 |
| Boss health | x1.0 | x1.83 | x2.6 | x3.33 |

Common soldiers never get more health, so one clean hit always counts. Legs: points x1.0 / 1.15 / 1.3. A bot hero counts as 0.6. Each captain removes 12% of the points.
Scaling changes at the next wave, never in the middle of one.

| Difficulty | Points | Enemy damage | Other |
|---|---|---|---|
| Story | x0.75 | x0.6 | Gold flash comes 0.10 s earlier and the parry window is 0.10 s longer |
| Company (default) | x1 | x1 | - |
| Heroic | x1.25 | x1.25 | Foe health x1.42, speed x1.18 (O) |

## 4. Bots

Bots press the same five buttons through the same input path, see only what a player sees, and get the same shared-clock telegraphs.

| | Recruit | Fighter (default) | Veteran |
|---|---|---|---|
| Reaction | 420 ± 90 ms | 300 ± 70 ms | 220 ± 50 ms |
| Tries to parry / succeeds | 35% / 50% | 60% / 65% | 80% / 80% |
| Falls for a feint | 70% | 45% | 25% |
| Aim error | 18° | 10° | 5° |
| Decision step | 250 ms | 180 ms | 120 ms |

**As friends:** stay within 320 u of the nearest human. Priorities: revive, Last Hero duties, objective, protect the carrier, fight. Link into a Kolo within
1.2 s and steer with the human at 80% strength (20% sideways, so it still wobbles). Brace on the "Boost me!" emote. Leave apples to anyone under 60%. They stand in objective rings but
**humans decide**: a bot starts an objective alone only after 12 s without a human nearby. Downed bots cheer at 3 taps/s.

**As opponents (Megdan):** pick the nearest target, switch if hit by someone else, never more than two bots on one human.

**Readable mistakes, on purpose:** after two landed strikes they go for the glowing finisher 60% of the time, which you can parry. Near the edge they panic-dash to the
centre. After a KO they pose for 0.8 s. Recruits announce a sweep with a shout 0.3 s early. Veterans feint twice, then always attack.

A lone human who loses two rounds in a row faces bots one level lower. Names: Mirko, Pavle, Savo, Zorka, Ljubica, Dunja, Luka, Vera, with a small leaf icon.
No input for 25 s: a bot plays your hero until you touch anything.

## 5. The first 60 seconds (invite link, phone)

The lobby is a **playable camp**: bonfire, a scarecrow that swings on a 2.4 s rhythm with the gold flash, a small chalk ring for friendly fights, a hay cart to be thrown into.

| Time | On screen | You do | You learn |
|---|---|---|---|
| 0-3 s | A grey sketch of the camp fills with paint as files load | Wait | The look, and that it is working |
| 3 s | Your hero runs up the road into the camp. Friends turn, their names in their colours. "Ana, Ivo and Mia are here" | Nothing | You are in the right place |
| 5 s | A ghost thumb slides on the left. One word: **Move** | Walk | Stick. First lantern over your name lights |
| 9 s | The scarecrow waves. Strike pulses: **Strike x3** | Tap tap tap | Chain, on-beat click. Straw flies. Second lantern |
| 16 s | The scarecrow swings, the diamond turns gold: **Parry on gold** | Tap Parry | Bell, freeze, flash, his head spins. Third lantern |
| 22 s | Three lanterns rise. A friend dashes into you or throws you into the hay | Laugh | People here touch each other |
| 25 s | Hero strip (six portraits, one line each) and a big **Ready** | Tap a face, tap Ready | Role in five words: "Jela · heals, revives fast" |
| 32 s | 3-2-1. The camera swoops along the road into the map. Banner: **Bring 3 letters to the tower** | - | The goal in one sentence |
| 38 s | First three soldiers, slow and polite. A gold arrow to the letter | Strike, parry | It works on real foes |
| 48 s | Someone grabs the letter. Your Strike button now says **Throw** | Protect or catch | You need each other |
| 60 s | First alarm. Two people hold Rally, "Link arms!" pops up | Press Rally | First Kolo |

- **Link opened during a mission:** no menu. After loading you run in beside the nearest friend within 5 s, taking over a bot's slot with its gifts, playing the hero you used last (Vuk the first time).
  Prompts appear next to the button when the situation comes up.
- **During a Megdan:** you start in the hay with a cabbage in your hand.
- First match ever: damage taken x0.5 and telegraphs against you 0.25 s longer for 90 s. The three lanterns are stored and never shown again.
- No text block anywhere. Prompts have at most four words and vanish when done. "How to play" is six looping pictures in the pause menu.

## 6. Screens and controls

### 6.1 Wireframes (everything stays inside the `viewport` insets)

Co-op, desktop
```
+--------------------------------------------------------------------------------+
| (o)Ana  ======  S      II · BIŠINA · 2:14                      candles  i i i  |
| (o)Ivo  ===---         Escort the cart · 62%                   Glory      64   |
| (o)Mia  DOWN 14        [==========------]                                      |
| (b)Savo ======                      ^ gold arrow at screen edge = goal         |
|  <(o)Mia  edge chip with distance, red pulse while down                        |
|                        own hero: foot ring = seat colour, its arc = stamina    |
| +---------+         (HEALTH) [Strike][Parry][Weapon][Dash][Rally] (RALLY)      |
| | minimap |            82     J LMB   K RMB  L Q    Space   E       64%        |
| +---------+         gifts: falcon 2 · embers 1 · thread to Ivo                 |
+--------------------------------------------------------------------------------+
```
Co-op, phone landscape and portrait (sizes in CSS px)
```
+------------------------------------------------+   +--------------------------+
| (o)(o)(o)(b)  Escort the cart · 62%  iii  2:14 |   | (o)(o)(o)(b)  iii  2:14  |
| rings = health                                 |   | Escort the cart · 62%    |
|  <(o)                                          |   |   <(o)                   |
|                                  [Rally 56]    |   |     hero at 42% height   |
|                            [Weapon 56]         |   |                [Rally]   |
|                      [Dash 64]   [Parry 64]    |   |          [Weapon]        |
|  ( floating stick )        [ STRIKE 88 ]       |   | (stick) [Dash]  [Parry]  |
+------------------------------------------------+   |           [ STRIKE ]     |
                                                     +--------------------------+
```
Camp (lobby), phone portrait · Down · Megdan
```
+--------------------------+ +--------------------------+ +--------------------------+
| THE LAST HERO    3 here  | | colours fade to 35%      | |  Ana ***--  R4  *---- Ivo|
| Expedition · Book 1 [..] | |                          | |       THIN ICE           |
|                          | |   LAST HERO · ANA        | |                          |
|   playable camp scene    | |   rally [=====---] 64%   | |      round stone ring    |
|   names + ready ticks    | |                          | |  health arc under feet   |
| [Vuk][Jel][Nov][Mil][>]  | |                          | |                          |
| Yatagan · Pistol · Long  | |     [   C H E E R   ]    | | out: [ CABBAGE ]         |
| [ Invite ]   [ READY ]   | |  crawl with the stick    | | last place: 3 twist cards|
+--------------------------+ +--------------------------+ +--------------------------+
```
Results of a leg
```
+--------------------------------------------------------------------------------+
|  BIŠINA HELD    * * o          road:  I done · II done · III Vučji do          |
|  +-----------+ +-----------+ +-----------+ +-----------+                       |
|  | Ana   112 | | Ivo    96 | | Mia    88 | | Savo   40 |  heroes stand on the  |
|  | Human     | | Apple     | | Everyone's| | Ground    |  wall and can emote   |
|  | Cannonball| | Thief     | | Auntie    | | Inspector |                       |
|  +-----------+ +-----------+ +-----------+ +-----------+                       |
|  Golden Sabre: Ana, 2 in a row           Your new cape: Wool cloak             |
|  [ Take the sabre from Ana · 12 ]    [ Change mode ]    [ Back to camp ]       |
+--------------------------------------------------------------------------------+
```
Solo start screen: painting, wordmark, two buttons: **Play with friends** (`game.openRoom()`) and **Start with bots**. Small: Megdan practice, Heroes, Wardrobe.

Spectating (carried off, or only watching): camera follows the nearest friend, tap left/right to switch, Cheer and emotes still work, a line says when you return.

### 6.2 Controls

| Action | Keyboard + mouse | Touch | Gamepad |
|---|---|---|---|
| Move | WASD or arrows | Floating stick, left half | Left stick |
| Aim | Mouse. Without mouse input: the nearest foe within 210 u, or move direction | Automatic. Drag from Strike, Weapon or Parry to aim | Right stick |
| Strike / Throw | J or left click | Big button | RT |
| Parry, hold = brace | K, F or right click | Button | LT |
| Weapon | L or Q | Button, hold to aim, release to fire | RB |
| Dash | Space | Button. Goes where the stick points | A |
| Rally, hold = link arms | E | Button | X |
| Gift 1-3 | 1 2 3 | Tap card | D-pad left, up, right |
| Emote wheel | T | Tap own portrait | D-pad down |
| Score / map | Tab / M | Tap the objective line | Y |

Rally fires on release if held under 0.25 s, so tap and hold never conflict. The arm goes up on press, so it still feels instant. Presses are buffered 0.14 s (O).
All touch targets are at least 56 px, 10 px apart. Left-handed mirror and button size in settings. On 320 x 568 buttons shrink to 80%, never below 48 px.

Emotes: Over here! (places a 4 s marker) · Boost me! · Link arms! · Thanks, auntie · Cabbage! · twirl moustache (everyone has one ready).

### 6.3 Strings (one file, `src/ui/strings.js`)

LAST HERO · {name} — Link arms! — Hop! — PERFECT HOP — Together! — Guard broken — Heave! — {name} is down — {name} took the Golden Sabre — {name} is in the hay — A candle goes out. Inat! —
The fire is dying — Bring wood — The sun is up — Last place picks the twist — You lead the garrison this time — Holding the road for {name} · {s} — {name} is back.

## 7. Art, sound, juice

### 7.1 Direction

Start from the 3D edition's own renderer and kit: the brushed material (grain, worn stone, timber), the diorama camera, haze, bloom, the figure outline
that shows heroes behind roofs, and the sculpted heroes, soldiers, huts, towers, wells, stalls, carts, lanterns, pines and bridges are already there in code (MIT). The upgrade is light, motion, crowd and ceremony.

- **Camera:** orthographic 3/4 as in the original. View width 900 u on landscape screens, 520 u in portrait (never under 480). Looks 60 u ahead of your aim. Eases out to 1040 u for bosses and Kolo.
  Megdan frames the whole ring + 60 u, in portrait it follows at 620 u. Each player has their own camera.
- **Shape language of danger:** red-orange disc or lane that **fills up and is full at contact** = leave. White diamond that turns gold = parry. Thin red line = shot. Yellow ring = drummer. Purple = slow. Mint = heal.
  Shape and fill carry the meaning, colour only supports it.
- **Friend from foe:** heroes are warm and larger (scale 1.12), have a cape or bag that moves, and a foot ring. Soldiers are blue-coated with red caps, darker by 15%, no ring.

### 7.2 Palette

| Use | Colours |
|---|---|
| Ink, panels | #16242A, #101C25 at 82% |
| Gold (goal, sabre, parry) | #FFD368, #FABC37 |
| Cream text | #FFF6CA |
| Danger | #E2471B, dark #B12519 |
| Heal / slow | #65DEF5 / #AC82C6 |
| Hero trims (O) | Vuk #BC3420, Jela #15745C, Novak #354E79, Milica #A86A1E. New: Krsto #4A4E57 with copper, Stana #7A4B8C |
| Seats 1-8, each with a symbol | sun #FFC94A, wave #58D3F7, leaf #A7D84B, star #B07CF0, heart #FF8FC0, moon #F4F1E6, pine #1FA58E, horseshoe #C98A4B |

### 7.3 Light per book

| Book | Light |
|---|---|
| 1 | Late gold: sun #FFD9A0 low from the left, blue shade, warm windows. Finale at a red dusk |
| 2 | Wet silver: soft sun #DDE6E8, mist layers sliding between pines, lanterns with halos |
| 3 | Snow blue: sun #FFE8D0 on #B9D2EA snow, long violet shadows. Finale starts at night and ends in sunrise |
| 4 | Clear morning: sun #FFF1D0, white limestone, deep green, cloud shadows crossing the field |
| Until Dawn | Fire is the key light. The world is as bright as the fuel. The last 20 s sweep from night to sunrise |

### 7.4 Figures and motion

- Silhouettes at 40 px: Vuk cap + short red cape, Jela braid + herb bag, Novak broad fur collar, Milica falcon on the arm, Krsto hammer + apron, Stana crook + big pale dog.
- Every attack has three held poses: wind-up, contact, follow-through. Contact is held during hit-stop. Blade trails are ribbons built from the real blade path.
- Heroes animate at display rate. Soldiers step at 20 poses per second, which looks hand-painted and is cheap.
- New poses: link arms and spin, brace, thrown and landing roll, crawl, carry, throw, lift a friend, teeter, sit in hay with straw in the hair, pancake, moustache twirl, victory line on the wall.
- Soldiers have manners: they gasp when the Last Hero stands alone, salute the Commander, look for lost caps, run away in a line at dawn.

### 7.5 Sound and music

| Sound | Source |
|---|---|
| Swing, impact, hurt, dash | wav-19, wav-06/07/08, wav-20, wav-02 (O) |
| Rally, wave horn, leader arrives, seal | wav-10, wav-13, wav-01, wav-03 (O) |
| Steps, shots, falcon, thunder, pickup, chime | wav-14 to 17, wav-04, wav-05, wav-11, wav-12, wav-18 (O) |
| New, from the shared synth | Parry bell (rises 2 semitones per parry in a row, up to 8), guard break, teeter creak, hay thump, cabbage splat, sheep, dog, cheese wheel, drum roll, crowd "ooh" and "hej" |

Music: `track.mp3` (O) in camp and on the road. Combat adds a hand-drum layer that follows the number of soldiers nearby. Kolo switches to a 120 bpm clap-and-pipe loop whose last three beats are the Hop pulses. Last Hero:
everything stops except a single bowed string and a heartbeat. Megdan: drum and clapping crowd that speeds up when the hay burns. Dawn: full theme with voices. Changes land on the bar.

### 7.6 Juice list

| Event | Pose freeze | Shake | Picture | Extra |
|---|---|---|---|---|
| Strike lands | 40 ms | 1.5 u | 6 sparks, cloth dust | Target squashes 8% |
| Finisher | 80 ms | 4 u | Wide arc, dust ring, bodies fly | Low drum, 15 ms buzz |
| **Parry** | 110 ms | 3 u along the blow | White cross flash 90 ms, gold ring 140 u | Bell, 30 ms buzz, music ducks 200 ms |
| Counter | 120 ms | 5 u | Gold line through the foe, cap spins off | Crowd "hej" |
| Foe beaten | - | - | Cap flies, sits down, dust in 0.53 s | Pitch climbs with the streak |
| Dash | - | - | 3 after-images in seat colour, 0.24 s | Cape snaps back |
| Hurt | 60 ms | 5 u | Red edge 0.3 s | Music filtered 0.3 s |
| Downed | 120 ms | 6 u | Own screen fades to 35% colour | Drums stop |
| **Last Hero** | time at 35% for 0.6 s | - | Gold edge, name banner, soldiers step back | Bowed string |
| Revive | - | - | Ring fills, a real pull-up by the arm, mint flash | Chime |
| Kolo pulse / Hop | - / 140 ms | 1 u / 7 u | Dust spiral, caps thrown, 220 u wave | Clap / full chord |
| Boost landing | 90 ms | 5 u | Rising whistle, crater dust | Thrower salutes |
| Ring-out | 160 ms | 4 u | Camera leads 0.4 s, 40 straws, one shoe stays on the edge | "Ooh" + thump |
| Teeter | - | - | Arms windmill, pebbles fall | Heartbeat |
| Cabbage hit | 40 ms | 1 u | 5 leaves | Splat |
| Sabre changes hands | - | - | It flies in an arc for 0.7 s, name banner | Choir note |
| **Guard broken** | time at 40% for 0.5 s | 7 u | Names of the heroes who parried, hat falls | Cymbal |
| Fire lit / log on fire | - | 1 u | Light wave rolls 400 u outward | Whoomp |
| Sunrise | - | - | 8 s sweep, shadows turn, birds, soldiers drop drums and run | Full theme |

Shake is camera translation only, capped at 7 u, with a setting (off / half / full). No damage numbers. Health bars only on guards and above, and only after the first hit.

### 7.7 Budgets

Phone: 60 fps goal, 30 floor, at most 110 draw calls, 250k triangles, one 1024 shadow map, pixel ratio capped at 1.5 and dropping to 1.0, 600 particles. Desktop: 220 draw calls, 700k triangles, 2048 shadow, 1800 particles.
Soldiers are instanced per body type with baked poses, tinted per instance. Static scenery is merged per 470 u tile. Compile all materials behind the loading picture. Package under 12 MB (the original audio is 2.6 MB).
Quality never changes telegraphs, sight distance or the simulation.

## 8. Joining, leaving, odd numbers

The lasting unit is the **slot** (hero, weapon, path, gifts, health, Glory). People and bots move in and out of slots.

| Event | What people see | What the host does |
|---|---|---|
| Join in camp | Hero runs in from the road | New slot |
| Join during a mission, fewer than 4 people as heroes | In play within 5 s next to a friend, 10 s of half damage | Bot slot changes hands, gifts stay. No bot: new slot at the flag with as many random gifts as the group's lowest |
| Join during a mission, 4 people as heroes | "You lead the garrison": captain with the next wave, within 10 s | New captain slot |
| Join during Megdan | In the hay with a cabbage, fights next round | New slot, points = lowest in the room |
| Connection lost | Broken-link icon, the hero fights on | A bot plays it at once. Seat is held 15 s by the platform, the person gets the same slot back at the next snapshot |
| Leaves for good | "{name} left. Savo fights on" | Bot keeps the slot until the next camp, then bot settings decide |
| Sabre holder leaves | Sabre drops where they stood | First to touch it |
| **Host lost** | Last picture stays, "Holding the road for Ana · 47". You can still swing in place, nothing counts | Nothing runs. Same host returns within 60 s: play resumes after 3-2-1 |
| **Host changed** | 3-2-1, "The road goes on" | New host rebuilds from the checkpoint: last objective, positions, health, candles, boss health, points left in the wave. Soldiers are placed again 300+ u away |
| Tab hidden on host | Nothing | Simulation keeps stepping |

**Checkpoint** (`game.save`, every 3 s and at each objective, under 2.5 KB): version, phase and its end time, seed, mode options, road (book, legs, votes, stars), candles, Inat, objective state, wave index and points left, boss health and
phase, 8 slots (seat, hero, weapon, path, gifts, health, x, y, Glory, counters for awards), sabre holder, Megdan score, arena, twist, last picker. Soldiers and shots are never saved.

**Uneven teams:** in Companies bots fill the smaller side (default). Bots off: each fighter of the smaller side gets +20% health per missing friend, and Last Hero triggers as usual.

**Two people:** Kolo is a pair spin, Together needs both, Last Hero triggers whenever one falls, bots fill to 3 heroes unless switched off, Megdan is a best-of-3 duel, votes that tie go to the sabre holder.

**Full room (8):** four heroes and four captains swap sides completely each leg, everyone fights in the Megdan. Inputs drop to 12 Hz: 15 + 7 x 12 = 99 of 120 motion messages per second. The largest snapshot (4 heroes, 4 captains,
64 soldiers, 24 shots) is about 1.2 KB of the 2 KB limit.

**One left in the room:** play goes on with bots. An invite button appears under the pause icon.

## 9. Scoring, awards, progression

### 9.1 Glory (computed by the host, shown live, same scale for all modes)

| Deed | Glory | Deed | Glory |
|---|---|---|---|
| Parry | 3 | Letter delivered / last pass | 8 / 3 |
| Counter lands | 2 | Fire lit, shared by those in the ring | 6 |
| Finisher hits 3+ | 3 | Log on the fire | 3 |
| 5 foes beaten | 1 | Scout freed / brought home | 4 / 4 |
| Revive | 10 | Good Heave (each) | 2 |
| Boost landing that hits (both) | 4 | Leader / boss (each who hit it) | 8 / 15 |
| On-time Hop | 8 | Hidden seal | 12 |
| Together parry (each) | 6 | Lifted by Oath Rally: the Last Hero gets, per friend | 15 |
| Cheer, per 10 taps, max 5 per down | 1 | Megdan 1st / 2nd / 3rd, per KO | 20 / 12 / 6, 4 |

Kills are worth little on purpose. A typical leg brings about 90-100. The sabre holder earns 25% more. Crown Megdan counts double. Most Glory on the road wears the title until the next road ends, and their banner hangs in everyone's camp.

### 9.2 Awards

Everyone gets exactly one. For each award compute value / par, hand out the highest ratios first, never the same award twice.

| Award | For (par) | Award | For (par) |
|---|---|---|---|
| Iron Moustache | Parries (10) | Everyone's Auntie | Revives (3) |
| Human Cannonball | Times thrown (4) | Bad Aim, Good Friend | Friends thrown into water or hay (1) |
| Own Idea of North | Seconds steering the Kolo against the others (3) | Dance Master | On-time Hops (3) |
| Hay Inspector | Ring-outs suffered (2) | Cabbage Artillery | Cabbage hits (4) |
| Ground Inspector | Seconds spent down (25) | Too Polite | Seconds with a full unused rally (40) |
| Apple Thief | Apples eaten above 80% health (2) | Postman of the Year | Letters delivered (2) |
| Loudest Voice | Cheer taps (60) | Walked Into It | Orange discs taken (4) |
| Firewood Union | Logs (5) | Pure Inat | From last to first in a Megdan (1) |
| Drum Critic | Drummers silenced (4) | Fashionably Late | Joined late (1) |
| Sabre Kidnapper | Sabre taken by revive (1) | Brought the Cheese | Fallback |

### 9.3 Levels

Total Glory gives a level. Level n to n+1 costs 100 + 20 x n. At 94 Glory per leg: level 5 after about 6 legs, level 10 after 19, level 20 after 61, level 30 after 124. **Levels never change strength.**

### 9.4 Cosmetics

| Slot | Items (level or deed) |
|---|---|
| Cape | Company red (start), Wool cloak 2, Broadcloth 5, Gold thread 9, Snow cape 14, Raven 20, Dawn 28 |
| Hat | Own cap (start), Laurel 3, Straw hat 7, Commander's lost hat (beat him), Cabbage (30 cabbage hits), Crown of hay (10 ring-outs suffered) |
| Moustache, for everyone | Neat (start), Handlebar 4, Walrus 8, Grandfather 13, Double 18, Legendary 25 |
| Blade trail | Steel (start), Embers 6, Falcon feathers 11, Snow 16, Lightning 22, Gold 30 |
| Emblem on your banner | Wolf, falcon, double eagle, wing, bell, storm stone, pine, sheep (1 per 3 levels) |
| Throwable | Cabbage (start), Pumpkin 10, Cheese wheel 15, Old shoe 21 |
| Garo's collar | Rope (start), Bell 12, Red scarf (play Stana 5 legs) |
| Title | 24 map titles such as "Courier of Grahovo" (all three stars), "The Last Hero" (win a road), "Out Till Dawn" (Until Dawn on Heroic) |

### 9.5 Storage (`game.storage`, one record per key)

- `profile` (under 2 KB): version, glory, unlock bits, stars (24 x 3 bits), titles, counters used above, last hero and weapon, worn items, lanterns done.
- `best` (under 1 KB): Until Dawn nights and score per map, longest parry streak, Megdan wins per rule set.
- `settings` (under 0.5 KB): button size, left-handed, shake, volumes, reduced flashes, colour symbols.

Written after each leg and on wardrobe changes, not more than once per 2 s. Counters merge by maximum. Each client credits itself from the host's result event, capped at 400 Glory per leg. Account and device mode both work,
and if storage fails the game plays on with starter cosmetics and says so once in the wardrobe.

## 10. Building it

### 10.1 Order and cut line

1. **Combat core in Node** (2.2, 2.3) with bots, then the camp with scarecrow and chalk ring. Do not go on until parry feels right at 150 ms round trip.
2. **Megdan**: Duel and Last Hero Standing, threshing floor, ring-outs, teeter, cabbages.
3. **Company**: down, revive, Last Hero, Kolo, Boost, Together. Until Dawn as the first co-op mode, because it needs one place and no travel.
4. **Expedition**: six mission scripts on Book 1, then Books 2-4 (data), four bosses, gifts, paths, sabre, results, awards.
5. **Captains**, remaining arenas, twists, Companies, Hold the Flag, cosmetics.
6. Balance with bot matches, phone pass, cover.

If time runs short, cut from the end: Tied together, Hold the Flag, arenas 5-6, sapper and shield captains. **Never cut:** six signature moments, late join, host change, touch layout.

### 10.2 Checks the design must pass

| Check | Target |
|---|---|
| Fighter bots, 200 duels in Node | Median round 14-22 s, 45-70% ring-outs, neither seat wins more than 55% |
| Four Fighter bots, each mission script, 50 seeds | 2:45-4:45 in 80% of runs, a candle lost in 20-50% |
| Parry at 150 ms round trip, 30 ms jitter, 2% loss | A press inside the local window is accepted at least 97% of the time |
| Worst snapshot | Under 1.5 KB. 8-seat room under 110 motion messages/s |
| Late join in a mission | Controls a hero within 5 s of the first frame |
| Host change in a boss fight | Resumes within 3 s + countdown, same candles, boss health within 2% |
| 320 x 568, 390 x 844, 844 x 390 | No overlapping touch targets, hero and next goal visible |
| Full road with 2 real clients | No uncaught error, sabre changes hands at least once |

### 10.3 What these numbers rest on

Read from the captured client: every value marked (O), map coordinates, route lengths, mission types and weather of all 24 maps. Estimated with a small arithmetic and Monte Carlo model, **not playtested**: mission lengths, boss times,
duel rounds (median 17 s for two, 30 s for four, 39 s for eight, ring-outs 62 / 48 / 34%, the eight-player run used a 380 u ring, 350 u is chosen to get
more ring-outs), snapshot size, level pace. A first set with twice the push ended duels in 8 s and was thrown out, so **push and ring size are the first dials to turn**.

### 10.4 Manifest

`game` posljednji-junak-3d · `title` Posljednji Junak · The Last Hero · `category` action · `online` true · `guests` true · `capacity` 8 · `min_players` 1 · `pointer_lock` false · `player` immersive, any, fresh · package format `html`.
Keep the original MIT notice (Stevan Bogosavljević), the OFL notices for Vollkorn and Source Sans and the three.js licence in the package.
