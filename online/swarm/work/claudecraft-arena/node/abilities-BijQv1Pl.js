import {
  a as e,
  n as t,
  t as n
} from './lang-D9csGyPz.js';
var r = new Set(
    `brytfri.hogg.virvel.knekk.nadestot.sprekk.storm.nevestot.skjelvslag.steinhud.krigsbrol.krigsrus.lynbolt.kjedelyn.froststot.helbredelse.livstotem.andelop.vindstot.tordenbrak.jordskjold.forheks.stormand.nattsnitt.innvollsstikk.nyrestot.bakhold.strupegrep.skyggesteg.spark.snik.unnvik.oyestov.nattenstime.forsvinn.frostbolt.ildkule.arkanstorm.meteor.isfengsel.glimt.motformel.frostnova.isbarriere.dragepust.arkanglod.isblokk.korsslag.lysdom.innvigelse.helliglys.lysglimt.frihet.skjoldkast.rettferdshammer.gudeskjold.anger.gyllenvrede.vernendehand.kastoks.blodhogg.seiershogg.jordtramp.kjempesprang.dekkvenn.speilvern.oksevern.jernvilje.avvaepning.samlingsrop.krigsbanner.flammestot.lavaskudd.livsbolge.kjedehjelp.forfedre.rens.utrensk.lenketotem.vekketotem.slukertotem.rotgrep.andeskall.kastedolk.dvaletak.oregrep.blodspor.bladrytme.sargift.bladvirvel.kvikkfot.skyggekappe.roykteppe.blodeliksir.forvandling.isspyd.flammesmell.brennmerke.frostring.magirover.losne.tilbakespoling.speilbilder.nykraft.lyspil.vredeshammer.ridderspore.blendendelys.rensendelys.offerhand.vernesirkel.lysband.sistehap`.split(
      `.`,
    ),
  ),
  i = new Set([`iskjegle`, `helligskjerm`, `lysvirvel`]),
  a = new Set(
    `kastoks.blodhogg.seiershogg.jordtramp.kjempesprang.dekkvenn.speilvern.oksevern.jernvilje.avvaepning.samlingsrop.krigsbanner.flammestot.lavaskudd.livsbolge.kjedehjelp.forfedre.rens.utrensk.lenketotem.vekketotem.slukertotem.rotgrep.andeskall.kastedolk.dvaletak.oregrep.blodspor.bladrytme.sargift.bladvirvel.kvikkfot.skyggekappe.roykteppe.blodeliksir.forvandling.isspyd.flammesmell.brennmerke.iskjegle.frostring.magirover.losne.tilbakespoling.speilbilder.nykraft.lyspil.vredeshammer.lysvirvel.ridderspore.blendendelys.rensendelys.offerhand.vernesirkel.helligskjerm.lysband.sistehap`
    .split(`.`)
    .filter((e) => !i.has(e)),
  ),
  o = 1 / 30,
  s = 0.4,
  c = 4.2,
  l = 0.06,
  u = 1.6,
  d = (e) => String(Math.round(e)).replace(/\B(?=(\d{3})+(?!\d))/g, n ? `,` : ` `),
  f = (t) => e(Math.round(t * 10) / 10) + `\xA0s`,
  p = (e) => Math.round(e * 100) + (n ? `%` : `\xA0%`),
  m = (n) => {
    let r = e(+(1 + n).toFixed(1));
    return n >= 0.9 ?
      t(`${r} ganger så hardt`, `${r} times as hard`) :
      t(`${p(n)} hardere`, `${p(n)} harder`);
  },
  h = (t) => e(t) + `\xA0m`,
  g = (e, t, n = t + `s`) => `${e} ${e === 1 ? t : n}`,
  _ = {
    f: d,
    s: f,
    p,
    m: h
  },
  v = {
    target: `enemy`,
    range: c,
    moving: !0
  },
  y = {
    hogg: {
      klass: `orc-warrior`,
      name: t(`Hogg`, `Hew`),
      school: `fysisk`,
      ...v,
      cost: 27,
      cd: 5.5,
      gcd: 1.3,
      windup: 0.27,
      damage: 530,
      healCut: 0.25,
      healCutDur: 8,
      anim: {
        instant: `heavy`
      },
      text: (e) =>
        t(
          `Et tungt øksehogg som gjør ${d(e.damage)} skade og etterlater dype sår: målet får ${p(e.healCut)} mindre ut av helbredelse i ${f(e.healCutDur)}.`,
          `A heavy axe blow that deals ${d(e.damage)} damage and leaves deep cuts: the target receives ${p(e.healCut)} less healing for ${f(e.healCutDur)}.`,
        ),
    },
    storm: {
      klass: `orc-warrior`,
      name: t(`Stormløp`, `Charge`),
      school: `fysisk`,
      target: `enemy`,
      range: 25,
      minRange: 7,
      moving: !0,
      cost: 0,
      gain: 20,
      cd: 14,
      gcd: 0,
      windup: 0,
      chargeSpeed: 27,
      damage: 120,
      stun: 1.3,
      dr: `lam`,
      anim: {
        instant: `charge`
      },
      text: (e) =>
        t(
          `Stormer fram til målet, lammer det i ${f(e.stun)} og gir ${e.gain} raseri.`,
          `Charge your target, stunning it for ${f(e.stun)} and gaining ${e.gain} rage.`,
        ),
    },
    virvel: {
      klass: `orc-warrior`,
      name: t(`Virvel`, `Whirling Axe`),
      school: `fysisk`,
      target: `self`,
      range: 0,
      radius: 5.5,
      moving: !0,
      moveMult: 0.85,
      cost: 30,
      cd: 14,
      gcd: 1.3,
      channel: 2.4,
      ticks: 5,
      tickDamage: 145,
      anim: {
        channel: `whirlwind`
      },
      weapon: !0,
      text: (e) =>
        t(
          `Snurrer med øksa i ${f(e.channel)} og gjør ${d(e.tickDamage)} skade ${e.ticks} ganger på alle fiender innen ${h(e.radius)}. Du kan gå mens du snurrer.`,
          `Spin with your axe for ${f(e.channel)}, dealing ${d(e.tickDamage)} damage ${e.ticks} times to all enemies within ${h(e.radius)}. You can move while spinning.`,
        ),
    },
    knekk: {
      klass: `orc-warrior`,
      name: t(`Knekk`, `Hobble`),
      school: `fysisk`,
      ...v,
      cost: 10,
      cd: 0,
      gcd: 1.3,
      windup: 0.2,
      damage: 140,
      slow: 0.5,
      slowDur: 6,
      anim: {
        instant: `attack_2`
      },
      text: (e) =>
        t(
          `Hogger mot beina for ${d(e.damage)} skade og gjør målet ${p(e.slow)} saktere i ${f(e.slowDur)}.`,
          `Strike at the legs for ${d(e.damage)} damage, slowing the target by ${p(e.slow)} for ${f(e.slowDur)}.`,
        ),
    },
    nadestot: {
      klass: `orc-warrior`,
      name: t(`Nådestøt`, `Finishing Blow`),
      school: `fysisk`,
      ...v,
      cost: 25,
      cd: 4,
      gcd: 1.3,
      windup: 0.33,
      damage: 880,
      requires: {
        targetHpBelow: 0.25
      },
      anim: {
        instant: `attack_3`
      },
      text: (e) =>
        t(
          `Et dødelig hogg på ${d(e.damage)} skade. Kan bare brukes på mål under ${p(e.requires.targetHpBelow)} helse.`,
          `A deadly blow that deals ${d(e.damage)} damage. Can only be used on targets below ${p(e.requires.targetHpBelow)} health.`,
        ),
    },
    nevestot: {
      klass: `orc-warrior`,
      name: t(`Nevestøt`, `Jab`),
      school: `fysisk`,
      ...v,
      cost: 0,
      cd: 14,
      gcd: 0,
      windup: 0.1,
      damage: 54,
      interrupt: 4,
      anim: {
        instant: `attack_1`
      },
      text: (e) =>
        t(
          `Avbryter kastet til målet og sperrer den magiskolen i ${f(e.interrupt)}.`,
          `Interrupt the target's cast and lock out that spell school for ${f(e.interrupt)}.`,
        ),
    },
    krigsbrol: {
      klass: `orc-warrior`,
      name: t(`Krigsbrøl`, `War Roar`),
      school: `fysisk`,
      target: `self`,
      range: 0,
      radius: 6,
      moving: !0,
      cost: 0,
      cd: 60,
      gcd: 1.3,
      windup: 0.15,
      fear: 4.5,
      fearBreak: 1300,
      dr: `frykt`,
      anim: {
        instant: `shout`
      },
      text: (e) =>
        t(
          `Et brøl som får alle fiender innen ${h(e.radius)} til å flykte i ${f(e.fear)}. Mye skade bryter frykten.`,
          `A roar that makes all enemies within ${h(e.radius)} flee for ${f(e.fear)}. Heavy damage breaks the fear.`,
        ),
    },
    steinhud: {
      klass: `orc-warrior`,
      name: t(`Steinhud`, `Stoneskin`),
      school: `fysisk`,
      target: `self`,
      range: 0,
      moving: !0,
      cancelsCast: !0,
      cost: 0,
      cd: 60,
      gcd: 0,
      reduce: 0.4,
      absorb: 1250,
      dur: 8,
      usableWhile: [`stun`, `root`, `fear`],
      anim: {
        instant: `shout`
      },
      text: (e) =>
        t(
          `Huden blir til stein i ${f(e.dur)}: du tar ${p(e.reduce)} mindre skade, og de første ${d(e.absorb)} suges opp. Kan brukes mens du er lammet eller redd.`,
          `Your skin turns to stone for ${f(e.dur)}: you take ${p(e.reduce)} less damage, and the first ${d(e.absorb)} is absorbed. Can be used while stunned or feared.`,
        ),
    },
    krigsrus: {
      klass: `orc-warrior`,
      name: t(`Krigsrus`, `War Frenzy`),
      school: `fysisk`,
      target: `self`,
      range: 0,
      moving: !0,
      big: `angrep`,
      cost: 0,
      cd: 45,
      gcd: 0,
      dur: 8,
      power: 2.1,
      rageMult: 1.5,
      resets: [`storm`, `hogg`],
      breaks: [`slow`, `root`],
      usableWhile: [`root`],
      anim: {
        instant: `shout`
      },
      text: (e) =>
        t(
          `Blodet koker i ${f(e.dur)}: Stormløp er klart igjen, Hogg har ingen nedkjøling, du samler raseri ${p(e.rageMult - 1)} raskere, alt du gjør treffer ${m(e.power)}, og ingen kan sakke deg eller holde deg fast til bakken.`,
          `Your blood boils for ${f(e.dur)}: Charge is ready again, Hew has no cooldown, you build rage ${p(e.rageMult - 1)} faster, everything you do hits ${m(e.power)}, and you can't be slowed or rooted.`,
        ),
    },
    sprekk: {
      klass: `orc-warrior`,
      name: t(`Sprekk rustning`, `Crack Armor`),
      school: `fysisk`,
      ...v,
      cost: 15,
      cd: 22,
      gcd: 1.3,
      windup: 0.27,
      damage: 195,
      exposed: 0.2,
      exposedDur: 6,
      shatters: !0,
      anim: {
        instant: `attack_3`
      },
      text: (e) =>
        t(
          `Knuser alle skjold på målet og kløyver rustningen for ${d(e.damage)} skade. I ${f(e.exposedDur)} tar målet ${p(e.exposed)} mer fysisk skade fra alle.`,
          `Shatter all shields on the target and split its armor for ${d(e.damage)} damage. For ${f(e.exposedDur)}, it takes ${p(e.exposed)} more physical damage from everyone.`,
        ),
    },
    skjelvslag: {
      klass: `orc-warrior`,
      name: t(`Skjelvslag`, `Tremor Strike`),
      school: `fysisk`,
      target: `self`,
      range: 0,
      radius: 8,
      cone: 0.7,
      moving: !0,
      cost: 10,
      cd: 25,
      gcd: 1.3,
      windup: 0.27,
      damage: 85,
      stun: 2,
      dr: `lam`,
      anim: {
        instant: `heavy`
      },
      weapon: !0,
      text: (e) =>
        t(
          `Slår øksa i bakken så den skjelver ${h(e.radius)} foran deg. Alle fiender i kjeglen tar ${d(e.damage)} skade og lammes i ${f(e.stun)}.`,
          `Slam your axe into the ground for a tremor ${h(e.radius)} ahead of you. Enemies in the cone take ${d(e.damage)} damage and are stunned for ${f(e.stun)}.`,
        ),
    },
    kastoks: {
      klass: `orc-warrior`,
      name: t(`Kastøks`, `Axe Throw`),
      school: `fysisk`,
      target: `enemy`,
      range: 25,
      minRange: 8,
      moving: !0,
      cost: 10,
      cd: 15,
      gcd: 1.3,
      windup: 0.2,
      damage: 165,
      slow: 0.3,
      slowDur: 3,
      homing: !0,
      projectile: {
        speed: 34,
        kind: `kastoks`
      },
      anim: {
        instant: `throw`
      },
      weapon: !0,
      text: (e) =>
        t(
          `Kaster en øks fra ${h(e.minRange)} til ${h(e.range)}: ${d(e.damage)} skade, og målet går ${p(e.slow)} saktere i ${f(e.slowDur)}. Øksa finner målet også om det går i skjul, og river det ut av skyggene.`,
          `Throw an axe at a target ${h(e.minRange)} to ${h(e.range)} away for ${d(e.damage)} damage, slowing it by ${p(e.slow)} for ${f(e.slowDur)}. The axe finds it even in stealth and tears it out of the shadows.`,
        ),
    },
    blodhogg: {
      klass: `orc-warrior`,
      name: t(`Blodhogg`, `Bloody Hew`),
      school: `fysisk`,
      ...v,
      cost: 10,
      cd: 0,
      gcd: 1.3,
      windup: 0.2,
      damage: 55,
      dot: 24,
      dotDur: 12,
      reveal: !0,
      anim: {
        instant: `attack_1`
      },
      text: (e) =>
        t(
          `Åpner et sår: ${d(e.damage)} skade, og målet blør for ${d(e.dot)} i sekundet i ${f(e.dotDur)}. Blodet røper den som prøver å gjemme seg.`,
          `Open a wound: ${d(e.damage)} damage, and the target bleeds for ${d(e.dot)} per second for ${f(e.dotDur)}. The blood gives away anyone trying to hide.`,
        ),
    },
    seiershogg: {
      klass: `orc-warrior`,
      name: t(`Seiershogg`, `Victory Strike`),
      school: `fysisk`,
      ...v,
      cost: 10,
      cd: 25,
      gcd: 1.3,
      windup: 0.27,
      damage: 250,
      healPct: 0.05,
      anim: {
        instant: `attack_3`
      },
      text: (e) =>
        t(
          `Et hogg på ${d(e.damage)} skade som gir deg mot: du får tilbake ${p(e.healPct)} av livet når det treffer.`,
          `A blow for ${d(e.damage)} damage that gives you heart: you recover ${p(e.healPct)} of your health when it hits.`,
        ),
    },
    jordtramp: {
      klass: `orc-warrior`,
      name: t(`Jordtramp`, `Ground Stomp`),
      school: `fysisk`,
      target: `self`,
      range: 0,
      moving: !0,
      radius: 6,
      cost: 15,
      cd: 12,
      gcd: 1.3,
      windup: 0.2,
      damage: 100,
      slow: 0.4,
      slowDur: 5,
      anim: {
        instant: `heavy`
      },
      weapon: !0,
      text: (e) =>
        t(
          `Tramper så bakken gynger: alle fiender innen ${h(e.radius)} tar ${d(e.damage)} skade og går ${p(e.slow)} saktere i ${f(e.slowDur)}.`,
          `Stomp so hard the ground sways: all enemies within ${h(e.radius)} take ${d(e.damage)} damage and are slowed by ${p(e.slow)} for ${f(e.slowDur)}.`,
        ),
    },
    kjempesprang: {
      klass: `orc-warrior`,
      name: t(`Kjempesprang`, `Giant Leap`),
      school: `fysisk`,
      target: `ground`,
      range: 18,
      moving: !0,
      cost: 0,
      cd: 35,
      gcd: 0,
      leap: {
        dur: 0.8,
        up: 4
      },
      breaks: [`slow`],
      anim: {
        instant: `charge`
      },
      text: (e) =>
        t(
          `Hopper i en stor bue til et sted inntil ${h(e.range)} unna, også over hoder og hindringer. Bryter sakking.`,
          `Leap in a high arc to a spot up to ${h(e.range)} away, even over heads and obstacles. Breaks slows.`,
        ),
    },
    dekkvenn: {
      klass: `orc-warrior`,
      name: t(`Dekk venn`, `Cover Ally`),
      school: `fysisk`,
      target: `friend`,
      range: 25,
      moving: !0,
      cost: 0,
      cd: 25,
      gcd: 0,
      chargeSpeed: 27,
      dur: 6,
      anim: {
        instant: `charge`
      },
      text: (e) =>
        t(
          `Løper til en venn og stiller deg foran: det neste angrepet mot vennen innen ${f(e.dur)} treffer deg i stedet.`,
          `Rush to an ally and step in front: the next attack against them within ${f(e.dur)} hits you instead.`,
        ),
    },
    speilvern: {
      klass: `orc-warrior`,
      name: t(`Speilvern`, `Mirror Guard`),
      school: `fysisk`,
      target: `self`,
      range: 0,
      moving: !0,
      big: `forsvar`,
      cost: 0,
      cd: 40,
      gcd: 0,
      dur: 2,
      anim: {
        instant: `block_hit`
      },
      text: (e) =>
        t(
          `Holder øksa blank foran deg i ${f(e.dur)}: den neste magien som er rettet mot deg, kastes tilbake på den som sendte den.`,
          `Hold your gleaming axe before you for ${f(e.dur)}: the next spell aimed at you is thrown back at its caster.`,
        ),
    },
    oksevern: {
      klass: `orc-warrior`,
      name: t(`Øksevern`, `Axe Guard`),
      school: `fysisk`,
      target: `self`,
      range: 0,
      moving: !0,
      big: `forsvar`,
      cost: 0,
      cd: 120,
      gcd: 0,
      dur: 5,
      anim: {
        instant: `block_hit`
      },
      text: (e) =>
        t(
          `I ${f(e.dur)} parerer du alle fysiske angrep som kommer forfra. Det eneste svaret er å gå rundt deg.`,
          `For ${f(e.dur)}, you parry all physical attacks from the front. The only answer is to get around you.`,
        ),
    },
    jernvilje: {
      klass: `orc-warrior`,
      name: t(`Jernvilje`, `Iron Will`),
      school: `fysisk`,
      target: `self`,
      range: 0,
      moving: !0,
      big: `forsvar`,
      cost: 0,
      cd: 60,
      gcd: 0,
      dur: 4,
      breaks: [`fear`, `incap`],
      usableWhile: [`fear`, `incap`],
      anim: {
        instant: `shout`
      },
      text: (e) =>
        t(
          `Viljen din er av jern: løser deg fra frykt og alt som setter deg ut av spill, og holder det unna i ${f(e.dur)}. Hjelper ikke mot lammelse.`,
          `Your will is iron: break free of fear and anything that incapacitates you, and keep it away for ${f(e.dur)}. Does not help against stuns.`,
        ),
    },
    avvaepning: {
      klass: `orc-warrior`,
      name: t(`Avvæpning`, `Disarm`),
      school: `fysisk`,
      ...v,
      cost: 10,
      cd: 45,
      gcd: 1.3,
      windup: 0.2,
      disarm: 4,
      anim: {
        instant: `attack_2`
      },
      text: (e) =>
        t(
          `Slår våpenet ut av hånden på målet: ingen vanlige slag og ingen våpenevner i ${f(e.disarm)}.`,
          `Knock the weapon out of the target's hand: no auto attacks and no weapon abilities for ${f(e.disarm)}.`,
        ),
    },
    samlingsrop: {
      klass: `orc-warrior`,
      name: t(`Samlingsrop`, `Rallying Shout`),
      school: `fysisk`,
      target: `self`,
      range: 0,
      moving: !0,
      radius: 30,
      big: `forsvar`,
      cost: 0,
      cd: 120,
      gcd: 0,
      dur: 8,
      bonusHp: 0.06,
      anim: {
        instant: `shout`
      },
      text: (e) =>
        t(
          `Et rop som gir hele laget ${p(e.bonusHp)} mer liv i ${f(e.dur)}.`,
          `A shout that gives your whole team ${p(e.bonusHp)} more health for ${f(e.dur)}.`,
        ),
    },
    krigsbanner: {
      klass: `orc-warrior`,
      name: t(`Krigsbanner`, `War Banner`),
      school: `fysisk`,
      target: `self`,
      range: 0,
      moving: !0,
      radius: 10,
      cost: 10,
      cd: 60,
      gcd: 0,
      dur: 10,
      shorten: 0.4,
      zone: !0,
      stomp: 0.8,
      anim: {
        instant: `heavy`
      },
      text: (e) =>
        t(
          `Planter et banner som står i ${f(e.dur)}: kontrolltap på deg og venner innen ${h(e.radius)} varer ${p(e.shorten)} kortere. Fiender kan trampe det ned.`,
          `Plant a banner that stands for ${f(e.dur)}: loss of control on you and allies within ${h(e.radius)} is ${p(e.shorten)} shorter. Enemies can stomp it down.`,
        ),
    },
    lynbolt: {
      klass: `orc-shaman`,
      name: t(`Lynbolt`, `Lightning Bolt`),
      school: `natur`,
      target: `enemy`,
      range: 28,
      cost: 140,
      cd: 0,
      gcd: 1.4,
      cast: 1.7,
      damage: 690,
      projectile: {
        speed: 46,
        kind: `lynbolt`
      },
      anim: {
        cast: `cast_loop`,
        release: `cast_release`
      },
      text: (e) =>
        t(
          `Slynger et lyn som gjør ${d(e.damage)} skade.`,
          `Hurl lightning that deals ${d(e.damage)} damage.`,
        ),
    },
    kjedelyn: {
      klass: `orc-shaman`,
      name: t(`Kjedelyn`, `Chain Lightning`),
      school: `natur`,
      target: `enemy`,
      range: 28,
      cost: 240,
      cd: 7,
      gcd: 1.4,
      cast: 1.4,
      damage: 900,
      jumps: 2,
      jumpRange: 10,
      jumpMult: 0.9,
      jumpDelay: 0.13,
      anim: {
        cast: `cast_loop`,
        release: `cast_release`
      },
      text: (e) =>
        t(
          `Et lyn som gjør ${d(e.damage)} skade og hopper videre til ${e.jumps} fiender i nærheten med ${p(e.jumpMult)} av kraften for hvert hopp.`,
          `Lightning that deals ${d(e.damage)} damage and jumps to ${g(e.jumps, `more enemy`, `more enemies`)} nearby, keeping ${p(e.jumpMult)} of its power with each jump.`,
        ),
    },
    froststot: {
      klass: `orc-shaman`,
      name: t(`Froststøt`, `Frost Jolt`),
      school: `frost`,
      target: `enemy`,
      range: 22,
      moving: !0,
      cost: 200,
      cd: 6,
      gcd: 1.4,
      windup: 0.12,
      damage: 330,
      slow: 0.45,
      slowDur: 4.3,
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `Treffer straks med ${d(e.damage)} frostskade og gjør målet ${p(e.slow)} saktere i ${f(e.slowDur)}.`,
          `Strike at once for ${d(e.damage)} frost damage and slow the target by ${p(e.slow)} for ${f(e.slowDur)}.`,
        ),
    },
    vindstot: {
      klass: `orc-shaman`,
      name: t(`Vindstøt`, `Gust`),
      school: `natur`,
      target: `enemy`,
      range: 22,
      moving: !0,
      cancelsCast: !0,
      cost: 90,
      cd: 10,
      gcd: 0,
      windup: 0,
      interrupt: 2,
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `Et kast av vind som avbryter målet og sperrer den magiskolen i ${f(e.interrupt)}.`,
          `A blast of wind that interrupts the target and locks out that spell school for ${f(e.interrupt)}.`,
        ),
    },
    helbredelse: {
      klass: `orc-shaman`,
      name: t(`Helbredelse`, `Mend`),
      school: `natur`,
      target: `ally`,
      range: 30,
      cost: 420,
      cd: 0,
      gcd: 1.4,
      cast: 1.9,
      heal: 710,
      anim: {
        cast: `cast_loop`,
        release: `cast_release`
      },
      text: (e) =>
        t(`Helbreder deg eller en venn for ${d(e.heal)}.`, `Heal yourself or an ally for ${d(e.heal)}.`),
    },
    livstotem: {
      klass: `orc-shaman`,
      name: t(`Livstotem`, `Life Totem`),
      school: `natur`,
      target: `self`,
      range: 0,
      radius: 9,
      moving: !0,
      cost: 350,
      cd: 30,
      gcd: 1,
      dur: 10,
      tickEvery: 1,
      tickHeal: 230,
      cleanse: !0,
      zone: !0,
      anim: {
        instant: `cast_instant`
      },
      stomp: 0.8,
      text: (e) =>
        t(
          `Setter ned en totem som helbreder deg og venner innen ${h(e.radius)} for ${d(e.tickHeal)} i sekundet i ${f(e.dur)}, og renser gift ut av sårene. Fiender kan trampe den ned.`,
          `Place a totem that heals you and allies within ${h(e.radius)} for ${d(e.tickHeal)} per second for ${f(e.dur)} and cleanses poison from wounds. Enemies can stomp it down.`,
        ),
    },
    tordenbrak: {
      klass: `orc-shaman`,
      name: t(`Tordenbrak`, `Thundercrack`),
      school: `natur`,
      target: `self`,
      range: 0,
      radius: 7.5,
      moving: !0,
      cost: 180,
      cd: 21,
      gcd: 1.4,
      windup: 0.12,
      damage: 250,
      knock: {
        h: 8.2,
        v: 6.5
      },
      slow: 0.4,
      slowDur: 4,
      anim: {
        instant: `shout`
      },
      text: (e) =>
        t(
          `Et tordenslag som gjør ${d(e.damage)} skade, kaster fiender innen ${h(e.radius)} bakover og gjør dem saktere i ${f(e.slowDur)}.`,
          `A clap of thunder that deals ${d(e.damage)} damage, knocks back enemies within ${h(e.radius)} and slows them for ${f(e.slowDur)}.`,
        ),
    },
    andelop: {
      klass: `orc-shaman`,
      name: t(`Åndeløp`, `Spirit Run`),
      school: `natur`,
      target: `self`,
      range: 0,
      moving: !0,
      cost: 120,
      cd: 22,
      gcd: 0,
      speed: 0.45,
      dur: 5,
      breaks: [`slow`, `root`],
      usableWhile: [`root`],
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `Åndene bærer deg: ${p(e.speed)} raskere i ${f(e.dur)}. Fjerner sakking og røtter.`,
          `The spirits carry you: ${p(e.speed)} faster for ${f(e.dur)}. Removes slows and roots.`,
        ),
    },
    stormand: {
      klass: `orc-shaman`,
      name: t(`Stormånd`, `Storm Spirit`),
      school: `natur`,
      target: `self`,
      range: 0,
      moving: !0,
      big: `angrep`,
      cost: 0,
      cd: 45,
      gcd: 0,
      dur: 8,
      power: 2.2,
      echo: 1,
      echoSame: 0.1,
      echoDelay: 0.27,
      echoRange: 10,
      anim: {
        instant: `shout`
      },
      text: (e) =>
        t(
          `Stormen tar bolig i deg i ${f(e.dur)}: du kan kaste mens du går, og hvert lyn hopper videre til en fiende til med ${e.echo === 1 ? `full kraft` : `${p(e.echo)} av kraften`}. Står målet alene, slår lynet ned i det på nytt med ${p(e.echoSame)}. Alt du gjør, treffer ${m(e.power)}. Ingen kan fjerne den.`,
          `The storm lives in you for ${f(e.dur)}: you can cast while moving, and each lightning spell jumps to one more enemy at ${e.echo === 1 ? `full power` : `${p(e.echo)} power`}. If the target is alone, the lightning strikes it again at ${p(e.echoSame)}. Everything you do hits ${m(e.power)}. Can't be removed.`,
        ),
    },
    forheks: {
      klass: `orc-shaman`,
      name: t(`Forheks`, `Hex`),
      school: `natur`,
      target: `enemy`,
      range: 25,
      cost: 230,
      cd: 25,
      gcd: 1.4,
      cast: 1.5,
      incap: 6,
      dr: `fengsel`,
      anim: {
        cast: `cast_loop`,
        release: `cast_release`
      },
      text: (e) =>
        t(
          `Forhekser en fiende, som ikke kan gjøre noe i ${f(e.incap)}. All skade løser den. Bare ett mål om gangen.`,
          `Hex an enemy, leaving it unable to act for ${f(e.incap)}. Any damage breaks it. One target at a time.`,
        ),
    },
    jordskjold: {
      klass: `orc-shaman`,
      name: t(`Jordskjold`, `Earthen Shield`),
      school: `natur`,
      target: `ally`,
      range: 30,
      moving: !0,
      big: `forsvar`,
      cost: 250,
      cd: 45,
      gcd: 1,
      absorb: 1800,
      dur: 12,
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `Løfter et skjold av jord rundt deg eller en venn. Det suger opp ${d(e.absorb)} skade i løpet av ${f(e.dur)}.`,
          `Raise a shield of earth around yourself or an ally. It absorbs up to ${d(e.absorb)} damage over ${f(e.dur)}.`,
        ),
    },
    flammestot: {
      klass: `orc-shaman`,
      name: t(`Flammestøt`, `Flame Jolt`),
      school: `ild`,
      target: `enemy`,
      range: 22,
      moving: !0,
      cost: 170,
      cd: 6,
      shares: `froststot`,
      gcd: 1.4,
      windup: 0.13,
      damage: 175,
      dot: 47,
      dotDur: 12,
      burns: !0,
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `Setter fyr på målet: ${d(e.damage)} skade med en gang og ${d(e.dot)} i sekundet i ${f(e.dotDur)}. Åpner for Lavaskudd. Deler nedkjøling med Froststøt.`,
          `Set the target on fire: ${d(e.damage)} damage at once and ${d(e.dot)} per second for ${f(e.dotDur)}. Sets up Lava Shot. Shares its cooldown with Frost Jolt.`,
        ),
    },
    lavaskudd: {
      klass: `orc-shaman`,
      name: t(`Lavaskudd`, `Lava Shot`),
      school: `ild`,
      target: `enemy`,
      range: 28,
      cost: 220,
      cd: 8,
      gcd: 1.4,
      cast: 1.5,
      damage: 900,
      projectile: {
        speed: 34,
        kind: `lavaskudd`
      },
      anim: {
        cast: `cast_loop`,
        release: `cast_release`
      },
      text: (e) =>
        t(
          `Slynger glødende stein på ${d(e.damage)} skade. Treffer alltid kritisk når målet brenner.`,
          `Hurl molten rock for ${d(e.damage)} damage. Always crits when the target is burning.`,
        ),
    },
    livsbolge: {
      klass: `orc-shaman`,
      name: t(`Livsbølge`, `Life Wave`),
      school: `natur`,
      target: `ally`,
      range: 30,
      moving: !0,
      cost: 300,
      cd: 8,
      gcd: 1.4,
      heal: 165,
      hot: 58,
      hotDur: 9,
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `En bølge av liv: helbreder deg eller en venn for ${d(e.heal)} med en gang og ${d(e.hot)} i sekundet i ${f(e.hotDur)}. Kan brukes i fart.`,
          `A wave of life: heal yourself or an ally for ${d(e.heal)} at once and ${d(e.hot)} per second for ${f(e.hotDur)}. Can be used while moving.`,
        ),
    },
    kjedehjelp: {
      klass: `orc-shaman`,
      name: t(`Kjedehjelp`, `Chain Mend`),
      school: `natur`,
      target: `ally`,
      range: 30,
      cost: 480,
      cd: 0,
      gcd: 1.4,
      cast: 2,
      heal: 1200,
      jumps: 2,
      jumpRange: 14,
      jumpMult: 0.8,
      jumpDelay: 0.13,
      anim: {
        cast: `cast_loop`,
        release: `cast_release`
      },
      text: (e) =>
        t(
          `Helbreder en venn for ${d(e.heal)} og hopper videre til ${e.jumps} venner til, med ${p(e.jumpMult)} av kraften for hvert hopp.`,
          `Heal an ally for ${d(e.heal)}. The healing jumps to ${g(e.jumps, `more ally`, `more allies`)}, keeping ${p(e.jumpMult)} of its power with each jump.`,
        ),
    },
    forfedre: {
      klass: `orc-shaman`,
      name: t(`Forfedrenes råd`, `Ancestral Counsel`),
      school: `natur`,
      target: `self`,
      range: 0,
      moving: !0,
      cost: 0,
      cd: 60,
      gcd: 0,
      dur: 12,
      boost: 0.4,
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `Forfedrene står bak deg: den neste helbredelsen din går av med en gang og gir ${p(e.boost)} mer.`,
          `Your ancestors stand behind you: your next heal is instant and heals for ${p(e.boost)} more.`,
        ),
    },
    rens: {
      klass: `orc-shaman`,
      name: t(`Rens`, `Cleanse`),
      school: `natur`,
      target: `ally`,
      range: 30,
      moving: !0,
      cost: 150,
      cd: 8,
      gcd: 1.4,
      cleans: [`magi`],
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `Vasker bort én skadelig magi fra deg eller en venn, det verste først.`,
          `Wash one harmful magic effect off yourself or an ally, the worst first.`,
        ),
    },
    utrensk: {
      klass: `orc-shaman`,
      name: t(`Tærende vind`, `Withering Wind`),
      school: `natur`,
      target: `enemy`,
      range: 26,
      moving: !0,
      cost: 150,
      cd: 6,
      gcd: 1.4,
      purge: !0,
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `River bort én god magi fra en fiende, den største først: skjold, fart eller helbredelse over tid. De store angrepsevnene sitter fast.`,
          `Tear one beneficial magic effect off an enemy, the biggest first: shields, speed or healing over time. Major offensive abilities stay put.`,
        ),
    },
    lenketotem: {
      klass: `orc-shaman`,
      name: t(`Lenketotem`, `Shackle Totem`),
      school: `natur`,
      target: `self`,
      range: 0,
      moving: !0,
      radius: 9,
      cost: 200,
      cd: 25,
      gcd: 1,
      dur: 8,
      tickEvery: 0.5,
      slow: 0.5,
      zone: !0,
      stomp: 0.8,
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `Setter ned en totem som lenker fiender innen ${h(e.radius)} til bakken: de går ${p(e.slow)} saktere. Står i ${f(e.dur)}. Fiender kan trampe den ned.`,
          `Place a totem that shackles enemies within ${h(e.radius)} to the ground, slowing them by ${p(e.slow)}. Lasts ${f(e.dur)}. Enemies can stomp it down.`,
        ),
    },
    vekketotem: {
      klass: `orc-shaman`,
      name: t(`Vekketotem`, `Waking Totem`),
      school: `natur`,
      target: `self`,
      range: 0,
      moving: !0,
      radius: 14,
      cost: 200,
      cd: 45,
      gcd: 1,
      dur: 6,
      tickEvery: 2,
      wakes: !0,
      zone: !0,
      stomp: 0.8,
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `Setter ned en totem som hvert ${e.tickEvery}. sekund løser venner innen ${h(e.radius)} fra frykt og alt som setter dem ut av spill. Står i ${f(e.dur)}. Fiender kan trampe den ned.`,
          `Place a totem that frees allies within ${h(e.radius)} from fear and incapacitating effects every ${f(e.tickEvery)}. Lasts ${f(e.dur)}. Enemies can stomp it down.`,
        ),
    },
    slukertotem: {
      klass: `orc-shaman`,
      name: t(`Slukertotem`, `Devourer Totem`),
      school: `natur`,
      target: `self`,
      range: 0,
      moving: !0,
      radius: 14,
      cost: 180,
      cd: 25,
      gcd: 1,
      dur: 8,
      swallow: !0,
      zone: !0,
      stomp: 0.8,
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `Setter ned en totem som sluker den neste fiendtlige magien mot deg eller en venn innen ${h(e.radius)}. Står i ${f(e.dur)}. Fiender kan trampe den ned.`,
          `Place a totem that swallows the next enemy spell aimed at you or an ally within ${h(e.radius)}. Lasts ${f(e.dur)}. Enemies can stomp it down.`,
        ),
    },
    rotgrep: {
      klass: `orc-shaman`,
      name: t(`Røttenes grep`, `Root Grasp`),
      school: `natur`,
      target: `enemy`,
      range: 25,
      radius: 4,
      moving: !0,
      cost: 200,
      cd: 30,
      gcd: 1.4,
      windup: 0.13,
      root: 3,
      dr: `rot`,
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `Røtter skyter opp rundt målet og holder alle fiender innen ${h(e.radius)} fast i ${f(e.root)}.`,
          `Roots shoot up around the target and hold all enemies within ${h(e.radius)} in place for ${f(e.root)}.`,
        ),
    },
    andeskall: {
      klass: `orc-shaman`,
      name: t(`Åndeskall`, `Spirit Shell`),
      school: `natur`,
      target: `self`,
      range: 0,
      moving: !0,
      big: `forsvar`,
      cancelsCast: !1,
      cost: 0,
      cd: 75,
      gcd: 0,
      reduce: 0.4,
      dur: 6,
      usableWhile: [`stun`, `root`, `silence`],
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `Åndene legger seg rundt deg i ${f(e.dur)}: du tar ${p(e.reduce)} mindre skade. Virker også mens du er lammet.`,
          `The spirits wrap around you for ${f(e.dur)}: you take ${p(e.reduce)} less damage. Also works while stunned.`,
        ),
    },
    snik: {
      klass: `undead-rogue`,
      name: t(`Snik`, `Stealth`),
      school: `skygge`,
      target: `self`,
      range: 0,
      moving: !0,
      toggle: !0,
      cost: 0,
      cd: 6,
      gcd: 0,
      moveMult: 0.85,
      requires: {
        notInCombat: !0
      },
      anim: {
        instant: `stealth_idle`
      },
      text: (e) =>
        t(
          `Går i ett med skyggene. Fiender ser deg bare på kort hold, helst forfra. Du går ${p(1 - e.moveMult)} saktere. Bare utenfor kamp.`,
          `Blend into the shadows. Enemies only see you up close, mostly from the front. You move ${p(1 - e.moveMult)} slower. Only out of combat.`,
        ),
    },
    bakhold: {
      klass: `undead-rogue`,
      name: t(`Bakhold`, `Ambush`),
      school: `fysisk`,
      target: `enemy`,
      range: 4.8,
      moving: !0,
      cost: 40,
      cd: 0,
      gcd: 1,
      windup: 0.12,
      damage: 430,
      stun: 3.2,
      dr: `lam`,
      combo: 2,
      requires: {
        stealth: !0
      },
      anim: {
        instant: `attack_3`
      },
      weapon: !0,
      text: (e) =>
        t(
          `Fra skyggene: gjør ${d(e.damage)} skade, lammer målet i ${f(e.stun)} og gir ${e.combo} kombopoeng.`,
          `From the shadows: deal ${d(e.damage)} damage, stun the target for ${f(e.stun)} and gain ${g(e.combo, `combo point`)}.`,
        ),
    },
    nattsnitt: {
      klass: `undead-rogue`,
      name: t(`Nattsnitt`, `Night Cut`),
      school: `skygge`,
      ...v,
      cost: 35,
      cd: 0,
      gcd: 1,
      windup: 0.16,
      damage: 220,
      combo: 1,
      poison: !0,
      healCut: 0.15,
      anim: {
        instant: `attack_1`
      },
      text: (e) =>
        t(
          `Et raskt snitt på ${d(e.damage)} skade som gir ${e.combo} kombopoeng og smører gift i såret, som bremser og gjør målet ${p(e.healCut)} vanskeligere å helbrede.`,
          `A quick cut for ${d(e.damage)} damage that grants ${g(e.combo, `combo point`)} and poisons the wound: the target is slowed and receives ${p(e.healCut)} less healing.`,
        ),
    },
    innvollsstikk: {
      klass: `undead-rogue`,
      name: t(`Innvollsstikk`, `Gut Stab`),
      school: `fysisk`,
      ...v,
      cost: 30,
      cd: 0,
      gcd: 1,
      windup: 0.2,
      damage: 210,
      damagePerCombo: 260,
      requires: {
        combo: 1
      },
      finisher: !0,
      anim: {
        instant: `attack_2`
      },
      text: (e) =>
        t(
          `Avslutter som bruker alle kombopoeng: ${d(e.damage)} skade pluss ${d(e.damagePerCombo)} for hvert poeng.`,
          `Finisher that spends all combo points: ${d(e.damage)} damage plus ${d(e.damagePerCombo)} per point.`,
        ),
    },
    nyrestot: {
      klass: `undead-rogue`,
      name: t(`Nyrestøt`, `Kidney Strike`),
      school: `fysisk`,
      ...v,
      cost: 25,
      cd: 20,
      gcd: 1,
      windup: 0.14,
      damage: 160,
      stun: 1,
      stunPerCombo: 0.6,
      dr: `lam`,
      requires: {
        combo: 1
      },
      finisher: !0,
      anim: {
        instant: `attack_1`
      },
      text: (e) =>
        t(
          `Avslutter som lammer målet i ${f(e.stun + e.stunPerCombo)}, og ${f(e.stunPerCombo)} lenger for hvert kombopoeng etter det første.`,
          `Finisher that stuns the target for ${f(e.stun + e.stunPerCombo)}, plus ${f(e.stunPerCombo)} for each combo point after the first.`,
        ),
    },
    skyggesteg: {
      klass: `undead-rogue`,
      name: t(`Skyggesteg`, `Shadow Stride`),
      school: `skygge`,
      target: `enemy`,
      range: 22,
      moving: !0,
      cost: 0,
      cd: 26,
      gcd: 0,
      speed: 0.4,
      dur: 2,
      usableWhile: [`root`],
      breaks: [`root`],
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `Stiger gjennom skyggene og dukker opp bak målet. Du løper ${p(e.speed)} raskere i ${f(e.dur)}.`,
          `Step through the shadows and appear behind the target. You move ${p(e.speed)} faster for ${f(e.dur)}.`,
        ),
    },
    spark: {
      klass: `undead-rogue`,
      name: t(`Spark`, `Kick`),
      school: `fysisk`,
      ...v,
      cost: 10,
      cd: 14,
      gcd: 0,
      windup: 0.1,
      damage: 60,
      interrupt: 4,
      anim: {
        instant: `attack_2`
      },
      text: (e) =>
        t(
          `Et spark som avbryter målet og sperrer den magiskolen i ${f(e.interrupt)}.`,
          `A kick that interrupts the target and locks out that spell school for ${f(e.interrupt)}.`,
        ),
    },
    unnvik: {
      klass: `undead-rogue`,
      name: t(`Unnvik`, `Evade`),
      school: `fysisk`,
      target: `self`,
      range: 0,
      moving: !0,
      cost: 0,
      cd: 50,
      gcd: 0,
      dur: 5,
      dodge: 1,
      reduceMagic: 0.25,
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `I ${f(e.dur)} unnviker du alle nærkampangrep forfra og tar ${p(e.reduceMagic)} mindre skade av magi.`,
          `For ${f(e.dur)}, you dodge all melee attacks from the front and take ${p(e.reduceMagic)} less magic damage.`,
        ),
    },
    forsvinn: {
      klass: `undead-rogue`,
      name: t(`Forsvinn`, `Vanish`),
      school: `skygge`,
      target: `self`,
      range: 0,
      moving: !0,
      cost: 0,
      cd: 75,
      gcd: 0,
      hold: 1,
      breaks: [`slow`, `root`],
      usableWhile: [`root`],
      anim: {
        instant: `cast_instant`
      },
      text: () =>
        t(
          `Går rett i skyggene midt i kampen, fjerner sakking og røtter og får prosjektiler på vei mot deg til å bomme.`,
          `Slip straight into the shadows mid-fight, remove slows and roots, and make projectiles on their way to you miss.`,
        ),
    },
    nattenstime: {
      klass: `undead-rogue`,
      name: t(`Nattens time`, `Hour of Night`),
      school: `skygge`,
      target: `self`,
      range: 0,
      moving: !0,
      big: `angrep`,
      cost: 0,
      gain: 40,
      cd: 45,
      gcd: 0,
      dur: 6,
      power: 2.2,
      ambushStun: 1.6,
      extraCombo: 1,
      resets: [`skyggesteg`],
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `Natten følger deg i ${f(e.dur)}: Skyggesteg er klart igjen, hvert Nattsnitt gir ett kombopoeng til, og du får ${e.gain} energi. Ett Bakhold virker uten at du sniker, og lammer da i ${f(e.ambushStun)}. Alt du gjør, treffer ${m(e.power)}.`,
          `The night follows you for ${f(e.dur)}: Shadow Stride is ready again, each Night Cut grants one extra combo point, and you gain ${e.gain} energy. One Ambush works without stealth, stunning for ${f(e.ambushStun)}. Everything you do hits ${m(e.power)}.`,
        ),
    },
    strupegrep: {
      klass: `undead-rogue`,
      name: t(`Strupegrep`, `Throat Grip`),
      school: `fysisk`,
      ...v,
      cost: 30,
      cd: 22,
      gcd: 1,
      windup: 0.17,
      damage: 170,
      combo: 1,
      silence: 3,
      dr: `demp`,
      anim: {
        instant: `attack_3`
      },
      text: (e) =>
        t(
          `Griper målet om strupen: ${d(e.damage)} skade, ${e.combo} kombopoeng, og målet kan ikke kaste magi i ${f(e.silence)}.`,
          `Seize the target by the throat: ${d(e.damage)} damage, ${g(e.combo, `combo point`)}, and the target can't cast spells for ${f(e.silence)}.`,
        ),
    },
    oyestov: {
      klass: `undead-rogue`,
      name: t(`Øyestøv`, `Eye Dust`),
      school: `fysisk`,
      target: `enemy`,
      range: 7,
      moving: !0,
      cost: 20,
      cd: 90,
      gcd: 1,
      windup: 0.13,
      incap: 6,
      dr: `fengsel`,
      anim: {
        instant: `throw`
      },
      text: (e) =>
        t(
          `Kaster støv i øynene på en fiende, som famler i blinde i ${f(e.incap)}. All skade vekker den.`,
          `Throw dust in an enemy's eyes, leaving it fumbling blindly for ${f(e.incap)}. Any damage breaks it.`,
        ),
    },
    kastedolk: {
      klass: `undead-rogue`,
      name: t(`Kastedolk`, `Throwing Knife`),
      school: `fysisk`,
      target: `enemy`,
      range: 20,
      moving: !0,
      cost: 35,
      cd: 0,
      gcd: 1,
      windup: 0.13,
      damage: 115,
      slow: 0.4,
      slowDur: 4,
      projectile: {
        speed: 40,
        kind: `kastedolk`
      },
      anim: {
        instant: `throw`
      },
      weapon: !0,
      text: (e) =>
        t(
          `Kaster en dolk på ${d(e.damage)} skade som gjør målet ${p(e.slow)} saktere i ${f(e.slowDur)}.`,
          `Throw a knife that deals ${d(e.damage)} damage and slows the target by ${p(e.slow)} for ${f(e.slowDur)}.`,
        ),
    },
    dvaletak: {
      klass: `undead-rogue`,
      name: t(`Dvaletak`, `Sleeper Hold`),
      school: `fysisk`,
      target: `enemy`,
      range: 4.8,
      moving: !0,
      quiet: !0,
      cost: 30,
      cd: 0,
      gcd: 1,
      windup: 0.13,
      incap: 6,
      dr: `fengsel`,
      requires: {
        stealth: !0,
        sneaking: !0,
        targetCalm: !0
      },
      anim: {
        instant: `attack_1`
      },
      text: (e) =>
        t(
          `Fra skyggene: et tak rundt nakken setter en fiende som ikke er i kamp, ut av spill i ${f(e.incap)}. Du blir værende i skjul. All skade vekker den.`,
          `From the shadows: lock an arm around the neck of an enemy that isn't in combat, incapacitating it for ${f(e.incap)}. You stay in stealth. Any damage wakes it.`,
        ),
    },
    oregrep: {
      klass: `undead-rogue`,
      name: t(`Øregrep`, `Ear Twist`),
      school: `fysisk`,
      ...v,
      cost: 30,
      cd: 15,
      gcd: 1,
      windup: 0.13,
      incap: 3,
      combo: 1,
      dr: `fengsel`,
      requires: {
        facingMe: !0
      },
      anim: {
        instant: `attack_2`
      },
      text: (e) =>
        t(
          `Griper en fiende som ser mot deg, i øret: den er ute av spill i ${f(e.incap)}, og du får ${e.combo} kombopoeng. All skade vekker den.`,
          `Grab an enemy that is facing you by the ear: it is incapacitated for ${f(e.incap)}, and you gain ${g(e.combo, `combo point`)}. Any damage breaks it.`,
        ),
    },
    blodspor: {
      klass: `undead-rogue`,
      name: t(`Blodspor`, `Blood Trail`),
      school: `fysisk`,
      ...v,
      cost: 25,
      cd: 0,
      gcd: 1,
      windup: 0.2,
      damage: 45,
      dot: 100,
      dotDur: 3.5,
      dotPerCombo: 2.5,
      reveal: !0,
      requires: {
        combo: 1
      },
      finisher: !0,
      anim: {
        instant: `attack_3`
      },
      text: (e) =>
        t(
          `Avslutter som åpner et dypt sår: målet blør for ${d(e.dot)} i sekundet i ${f(e.dotDur + e.dotPerCombo)}, og ${f(e.dotPerCombo)} lenger for hvert kombopoeng etter det første.`,
          `Finisher that opens a deep wound: the target bleeds for ${d(e.dot)} per second for ${f(e.dotDur + e.dotPerCombo)}, plus ${f(e.dotPerCombo)} for each combo point after the first.`,
        ),
    },
    bladrytme: {
      klass: `undead-rogue`,
      name: t(`Bladrytme`, `Blade Rhythm`),
      school: `fysisk`,
      target: `self`,
      range: 0,
      moving: !0,
      cost: 25,
      cd: 0,
      gcd: 1,
      swingFast: 0.4,
      swingGain: 4,
      dur: 5,
      durPerCombo: 3,
      requires: {
        combo: 1
      },
      finisher: !0,
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `Avslutter som setter dolkene i takt: vanlige slag går ${p(e.swingFast)} raskere og gir ${e.swingGain} energi hver i ${f(e.dur + e.durPerCombo)}, og ${f(e.durPerCombo)} lenger for hvert kombopoeng etter det første.`,
          `Finisher that sets your daggers to a beat: auto attacks are ${p(e.swingFast)} faster and grant ${e.swingGain} energy each for ${f(e.dur + e.durPerCombo)}, plus ${f(e.durPerCombo)} for each combo point after the first.`,
        ),
    },
    sargift: {
      klass: `undead-rogue`,
      name: t(`Sårgift`, `Wound Venom`),
      school: `gift`,
      target: `self`,
      range: 0,
      moving: !0,
      cost: 0,
      cd: 25,
      gcd: 0,
      dur: 8,
      healCut: 0.25,
      cutDur: 5,
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `Smører dolkene med noe verre i ${f(e.dur)}: treffene dine gjør at målet får ${p(e.healCut)} mindre ut av helbredelse i ${f(e.cutDur)}.`,
          `Coat your daggers in something worse for ${f(e.dur)}: targets you hit receive ${p(e.healCut)} less healing for ${f(e.cutDur)}.`,
        ),
    },
    bladvirvel: {
      klass: `undead-rogue`,
      name: t(`Bladvirvel`, `Blade Whirl`),
      school: `fysisk`,
      target: `self`,
      range: 0,
      moving: !0,
      radius: 7,
      cost: 30,
      cd: 8,
      gcd: 1,
      windup: 0.13,
      damage: 170,
      combo: 1,
      anim: {
        instant: `whirlwind`
      },
      weapon: !0,
      text: (e) =>
        t(
          `Et belte av kniver treffer alle innen ${h(e.radius)} for ${d(e.damage)} skade, også dem som er i skjul. Gir ${e.combo} kombopoeng når det treffer.`,
          `A ring of knives hits everyone within ${h(e.radius)} for ${d(e.damage)} damage, even those in stealth. Grants ${g(e.combo, `combo point`)} when it hits.`,
        ),
    },
    kvikkfot: {
      klass: `undead-rogue`,
      name: t(`Kvikkfot`, `Quickfoot`),
      school: `fysisk`,
      target: `self`,
      range: 0,
      moving: !0,
      cost: 0,
      cd: 45,
      gcd: 0,
      speed: 0.5,
      dur: 5,
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `Du løper ${p(e.speed)} raskere i ${f(e.dur)}.`,
          `You move ${p(e.speed)} faster for ${f(e.dur)}.`,
        ),
    },
    skyggekappe: {
      klass: `undead-rogue`,
      name: t(`Skyggekappe`, `Shadow Cloak`),
      school: `skygge`,
      target: `self`,
      range: 0,
      moving: !0,
      big: `forsvar`,
      cost: 0,
      cd: 100,
      gcd: 0,
      dur: 3,
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `Svøper deg i skygge: all skadelig magi faller av, og ny magi biter ikke i ${f(e.dur)}.`,
          `Wrap yourself in shadow: all harmful magic falls off, and new magic can't touch you for ${f(e.dur)}.`,
        ),
    },
    roykteppe: {
      klass: `undead-rogue`,
      name: t(`Røykteppe`, `Smoke Screen`),
      school: `skygge`,
      target: `self`,
      range: 0,
      moving: !0,
      radius: 5,
      cost: 0,
      cd: 90,
      gcd: 0,
      dur: 5,
      zone: !0,
      smoke: !0,
      anim: {
        instant: `throw`
      },
      text: (e) =>
        t(
          `Røyk fyller ${h(e.radius)} rundt deg i ${f(e.dur)}. Fiender kan ikke sikte inn i den eller ut av den, heller ikke for å helbrede hverandre.`,
          `Smoke fills the area within ${h(e.radius)} of you for ${f(e.dur)}. Enemies can't target into or out of it, not even to heal each other.`,
        ),
    },
    blodeliksir: {
      klass: `undead-rogue`,
      name: t(`Blodeliksir`, `Blood Elixir`),
      school: `fysisk`,
      target: `self`,
      range: 0,
      moving: !0,
      cost: 0,
      cd: 60,
      gcd: 0,
      hotPct: 0.11,
      hotDur: 6,
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `Tømmer en flaske og får tilbake ${p(e.hotPct)} av livet i løpet av ${f(e.hotDur)}.`,
          `Drain a flask and recover ${p(e.hotPct)} of your health over ${f(e.hotDur)}.`,
        ),
    },
    frostbolt: {
      klass: `gnome-mage`,
      name: t(`Isbolt`, `Ice Bolt`),
      school: `frost`,
      target: `enemy`,
      range: 30,
      cost: 120,
      cd: 0,
      gcd: 1.4,
      cast: 1.6,
      damage: 840,
      slow: 0.48,
      slowDur: 5,
      projectile: {
        speed: 32,
        kind: `frostbolt`
      },
      anim: {
        cast: `cast_loop`,
        release: `cast_release`
      },
      text: (e) =>
        t(
          `En bolt av is på ${d(e.damage)} skade som gjør målet ${p(e.slow)} saktere i ${f(e.slowDur)}.`,
          `A bolt of ice that deals ${d(e.damage)} damage and slows the target by ${p(e.slow)} for ${f(e.slowDur)}.`,
        ),
    },
    ildkule: {
      klass: `gnome-mage`,
      name: t(`Ildkule`, `Fire Orb`),
      school: `ild`,
      target: `enemy`,
      range: 30,
      cost: 190,
      cd: 0,
      gcd: 1.4,
      cast: 2.1,
      damage: 970,
      dot: 42,
      dotDur: 4,
      projectile: {
        speed: 28,
        kind: `ildkule`
      },
      anim: {
        cast: `cast_loop`,
        release: `cast_release`
      },
      text: (e) =>
        t(
          `En flammende kule på ${d(e.damage)} skade som lar målet brenne for ${d(e.dot)} i sekundet i ${f(e.dotDur)}.`,
          `A flaming orb that deals ${d(e.damage)} damage and burns the target for ${d(e.dot)} per second for ${f(e.dotDur)}.`,
        ),
    },
    frostnova: {
      klass: `gnome-mage`,
      name: t(`Frostbølge`, `Frost Wave`),
      school: `frost`,
      target: `self`,
      range: 0,
      radius: 9,
      moving: !0,
      cost: 200,
      cd: 22,
      gcd: 1.2,
      windup: 0,
      damage: 140,
      root: 5,
      rootBreak: 1700,
      dr: `rot`,
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `Fryser alle fiender innen ${h(e.radius)} fast til bakken i ${f(e.root)}. Mye skade knuser isen.`,
          `Freeze all enemies within ${h(e.radius)} to the ground for ${f(e.root)}. Heavy damage shatters the ice.`,
        ),
    },
    glimt: {
      klass: `gnome-mage`,
      name: t(`Glimt`, `Blink`),
      school: `arkan`,
      target: `self`,
      range: 12,
      moving: !0,
      cancelsCast: !0,
      cost: 100,
      cd: 13,
      gcd: 0,
      blink: 12,
      breaks: [`stun`, `root`],
      usableWhile: [`stun`, `root`],
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `Flytter deg ${h(e.blink)} i løpsretningen på et blunk og river deg løs fra lammelser og røtter.`,
          `Instantly move ${h(e.blink)} in the direction you're running and break free of stuns and roots.`,
        ),
    },
    isfengsel: {
      klass: `gnome-mage`,
      name: t(`Isfengsel`, `Ice Prison`),
      school: `frost`,
      target: `enemy`,
      range: 28,
      cost: 230,
      cd: 10,
      gcd: 1.4,
      cast: 1.1,
      incap: 4,
      dr: `fengsel`,
      anim: {
        cast: `cast_loop`,
        release: `cast_release`
      },
      text: (e) =>
        t(
          `Stenger målet inne i is i ${f(e.incap)}. All skade knuser isen. Bare ett mål om gangen.`,
          `Encase the target in ice for ${f(e.incap)}. Any damage shatters the ice. One target at a time.`,
        ),
    },
    motformel: {
      klass: `gnome-mage`,
      name: t(`Motformel`, `Counterspell`),
      school: `arkan`,
      target: `enemy`,
      range: 28,
      moving: !0,
      cancelsCast: !0,
      cost: 90,
      cd: 24,
      gcd: 0,
      windup: 0,
      interrupt: 4.5,
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `Avbryter kastet til målet og sperrer den magiskolen i ${f(e.interrupt)}.`,
          `Interrupt the target's cast and lock out that spell school for ${f(e.interrupt)}.`,
        ),
    },
    arkanstorm: {
      klass: `gnome-mage`,
      name: t(`Arkanstorm`, `Arcane Storm`),
      school: `arkan`,
      target: `enemy`,
      range: 28,
      cost: 220,
      cd: 9,
      gcd: 1.2,
      channel: 2,
      ticks: 5,
      tickDamage: 250,
      projectile: {
        speed: 38,
        kind: `arkanstorm`
      },
      anim: {
        channel: `cast_channel`
      },
      text: (e) =>
        t(
          `Sender ${e.ticks} arkane piler mot målet i løpet av ${f(e.channel)}, hver på ${d(e.tickDamage)} skade.`,
          `Fire ${g(e.ticks, `arcane bolt`)} at the target over ${f(e.channel)}, each dealing ${d(e.tickDamage)} damage.`,
        ),
    },
    isblokk: {
      klass: `gnome-mage`,
      name: t(`Isblokk`, `Ice Block`),
      school: `frost`,
      target: `self`,
      range: 0,
      moving: !0,
      cancelsCast: !0,
      toggle: !0,
      cost: 0,
      cd: 90,
      gcd: 0,
      dur: 5,
      healPct: 0.16,
      breaks: [`root`, `slow`, `dot`],
      usableWhile: [`root`],
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `Kapsler deg inn i is i ${f(e.dur)}: ingenting biter på deg, og du får tilbake ${p(e.healPct)} helse, men du kan ikke gjøre noe. Trykk igjen for å bryte ut.`,
          `Encase yourself in ice for ${f(e.dur)}: nothing can harm you, and you recover ${p(e.healPct)} health, but you can't act. Press again to break out.`,
        ),
    },
    meteor: {
      klass: `gnome-mage`,
      name: t(`Meteor`, `Meteor`),
      school: `ild`,
      target: `ground`,
      range: 28,
      radius: 5.5,
      cost: 320,
      cd: 22,
      gcd: 1.4,
      cast: 0.9,
      fall: 1.25,
      damage: 1060,
      burn: 4,
      tickEvery: 0.5,
      tickDamage: 54,
      zone: !0,
      anim: {
        cast: `cast_loop`,
        release: `cast_release`
      },
      text: (e) =>
        t(
          `Kaller ned en meteor som slår ned etter ${f(e.fall)}, gjør ${d(e.damage)} skade innen ${h(e.radius)} og lar bakken brenne i ${f(e.burn)}.`,
          `Call down a meteor that lands after ${f(e.fall)}, deals ${d(e.damage)} damage within ${h(e.radius)} and leaves the ground burning for ${f(e.burn)}.`,
        ),
    },
    arkanglod: {
      klass: `gnome-mage`,
      name: t(`Arkan glød`, `Arcane Glow`),
      school: `arkan`,
      target: `self`,
      range: 0,
      moving: !0,
      big: `angrep`,
      cost: 0,
      cd: 45,
      gcd: 0,
      dur: 8,
      power: 1.7,
      instants: 2,
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `Krystallen lyser i ${f(e.dur)}: du kan kaste mens du går, og de neste ${e.instants} kastene av Isbolt eller Ildkule går av med en gang. Alt du gjør, treffer ${m(e.power)}. Ingen kan fjerne den.`,
          `The crystal shines for ${f(e.dur)}: you can cast while moving, and your next ${g(e.instants, `Ice Bolt or Fire Orb is`, `Ice Bolts or Fire Orbs are`)} instant. Everything you do hits ${m(e.power)}. Can't be removed.`,
        ),
    },
    dragepust: {
      klass: `gnome-mage`,
      name: t(`Dragepust`, `Drakefire Breath`),
      school: `ild`,
      target: `self`,
      range: 0,
      radius: 8.5,
      cone: 0.75,
      moving: !0,
      cost: 200,
      cd: 25,
      gcd: 1.2,
      windup: 0.13,
      damage: 260,
      incap: 2.5,
      dr: `frykt`,
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `Puster ild ${h(e.radius)} foran deg. Fiender i kjeglen tar ${d(e.damage)} skade og vakler forvirret rundt i ${f(e.incap)}. Mer skade vekker dem.`,
          `Breathe fire ${h(e.radius)} ahead of you. Enemies in the cone take ${d(e.damage)} damage and stagger around confused for ${f(e.incap)}. Further damage breaks it.`,
        ),
    },
    isbarriere: {
      klass: `gnome-mage`,
      name: t(`Isbarriere`, `Ice Barrier`),
      school: `frost`,
      target: `self`,
      range: 0,
      moving: !0,
      big: `forsvar`,
      cost: 220,
      cd: 30,
      gcd: 1.2,
      absorb: 1e3,
      dur: 12,
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `Et skall av is som suger opp ${d(e.absorb)} skade i løpet av ${f(e.dur)}.`,
          `A shell of ice that absorbs up to ${d(e.absorb)} damage over ${f(e.dur)}.`,
        ),
    },
    forvandling: {
      klass: `gnome-mage`,
      name: t(`Forvandling`, `Polymorph`),
      school: `arkan`,
      target: `enemy`,
      range: 28,
      cost: 220,
      cd: 12,
      gcd: 1.4,
      cast: 1.8,
      incap: 8,
      regen: 0.03,
      dr: `fengsel`,
      anim: {
        cast: `cast_loop`,
        release: `cast_release`
      },
      text: (e) =>
        t(
          `Gjør en fiende om til en høne i ${f(e.incap)}. Høna får tilbake ${p(e.regen)} av livet i sekundet, og all skade gjør den til seg selv igjen. Bare ett mål om gangen.`,
          `Turn an enemy into a chicken for ${f(e.incap)}. The chicken recovers ${p(e.regen)} of its health per second, and any damage turns it back. One target at a time.`,
        ),
    },
    isspyd: {
      klass: `gnome-mage`,
      name: t(`Isspyd`, `Ice Spear`),
      school: `frost`,
      target: `enemy`,
      range: 28,
      moving: !0,
      cost: 110,
      cd: 0,
      gcd: 1.4,
      windup: 0.13,
      damage: 195,
      frozenMult: 3,
      projectile: {
        speed: 44,
        kind: `isspyd`
      },
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `Et lite spyd på ${d(e.damage)} skade som kan kastes i fart. Gjør ${e.frozenMult} ganger så mye skade på mål som er frosset fast.`,
          `A small spear that deals ${d(e.damage)} damage and can be cast while moving. Deals ${e.frozenMult} times as much to targets frozen in place.`,
        ),
    },
    flammesmell: {
      klass: `gnome-mage`,
      name: t(`Flammesmell`, `Flame Snap`),
      school: `ild`,
      target: `enemy`,
      range: 20,
      moving: !0,
      cost: 180,
      cd: 15,
      gcd: 0,
      windup: 0.13,
      damage: 240,
      alwaysCrit: !0,
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `En smell av ild rett på målet for ${d(e.damage)} skade. Treffer alltid kritisk, og kan brukes mellom to kast.`,
          `A snap of fire right on the target for ${d(e.damage)} damage. Always crits, and can be used between two casts.`,
        ),
    },
    brennmerke: {
      klass: `gnome-mage`,
      name: t(`Brennmerke`, `Searing Brand`),
      school: `ild`,
      target: `enemy`,
      range: 28,
      moving: !0,
      cost: 220,
      cd: 12,
      gcd: 1.4,
      windup: 0.13,
      dot: 42,
      dotDur: 12,
      burns: !0,
      burst: 489,
      burstRadius: 5,
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `Et glødende merke brenner for ${d(e.dot)} i sekundet i ${f(e.dotDur)}. Når det går ut eller blir renset bort, eksploderer det for ${d(e.burst)} skade på alle fiender innen ${h(e.burstRadius)}.`,
          `A glowing brand burns for ${d(e.dot)} per second for ${f(e.dotDur)}. When it expires or is cleansed, it explodes for ${d(e.burst)} damage to all enemies within ${h(e.burstRadius)}.`,
        ),
    },
    iskjegle: {
      klass: `gnome-mage`,
      name: t(`Iskjegle`, `Cone of Ice`),
      school: `frost`,
      target: `self`,
      range: 0,
      moving: !0,
      radius: 9,
      cone: 0.75,
      cost: 180,
      cd: 12,
      gcd: 1.4,
      windup: 0.13,
      damage: 240,
      slow: 0.5,
      slowDur: 4,
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `Et kaldt vindkast ${h(e.radius)} foran deg: ${d(e.damage)} skade, og fiendene går ${p(e.slow)} saktere i ${f(e.slowDur)}.`,
          `A freezing gust ${h(e.radius)} ahead of you: ${d(e.damage)} damage, and enemies are slowed by ${p(e.slow)} for ${f(e.slowDur)}.`,
        ),
    },
    frostring: {
      klass: `gnome-mage`,
      name: t(`Frostring`, `Frost Ring`),
      school: `frost`,
      target: `ground`,
      range: 25,
      radius: 5,
      moving: !0,
      cost: 220,
      cd: 45,
      gcd: 1.4,
      dur: 8,
      arm: 0.8,
      root: 3,
      dr: `rot`,
      zone: !0,
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `Tegner en ring av is på bakken. Den står i ${f(e.dur)}, og fiender som krysser den, fryser fast i ${f(e.root)}.`,
          `Draw a ring of ice on the ground. It lasts ${f(e.dur)}, and enemies that cross it are frozen in place for ${f(e.root)}.`,
        ),
    },
    magirover: {
      klass: `gnome-mage`,
      name: t(`Magirøver`, `Spell Thief`),
      school: `arkan`,
      target: `enemy`,
      range: 28,
      moving: !0,
      cost: 180,
      cd: 8,
      gcd: 1.4,
      steal: !0,
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `Stjeler én god magi fra en fiende, den største først, og gir den til deg for tiden som er igjen. De store angrepsevnene kan ikke stjeles.`,
          `Steal one beneficial magic effect from an enemy, the biggest first, and keep it for the time it has left. Major offensive abilities can't be stolen.`,
        ),
    },
    losne: {
      klass: `gnome-mage`,
      name: t(`Løsne`, `Unbind`),
      school: `arkan`,
      target: `ally`,
      range: 30,
      moving: !0,
      cost: 120,
      cd: 8,
      gcd: 0,
      cleans: [`sakking`, `forbannelse`],
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `Fjerner én sakking eller forbannelse fra deg eller en venn.`,
          `Remove one slow or curse from yourself or an ally.`,
        ),
    },
    tilbakespoling: {
      klass: `gnome-mage`,
      name: t(`Tilbakespoling`, `Rewind`),
      school: `arkan`,
      target: `self`,
      range: 0,
      moving: !0,
      cancelsCast: !0,
      cost: 0,
      cd: 60,
      gcd: 0,
      rewind: 4,
      rewindMax: 0.2,
      usableWhile: [`root`],
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `Spoler deg ${f(e.rewind)} tilbake: til stedet du sto på og livet du hadde, men aldri mer enn ${p(e.rewindMax)} av livet på en gang.`,
          `Rewind ${f(e.rewind)}: back to where you stood and the health you had, but never more than ${p(e.rewindMax)} of your health at once.`,
        ),
    },
    speilbilder: {
      klass: `gnome-mage`,
      name: t(`Speilbilder`, `Mirror Images`),
      school: `arkan`,
      target: `self`,
      range: 0,
      moving: !0,
      big: `forsvar`,
      cost: 0,
      cd: 75,
      gcd: 0,
      dur: 8,
      images: 3,
      soften: 0.5,
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `Deler deg i ${e.images} bilder i ${f(e.dur)}. Fiendene mister deg som mål, og hvert bilde tar støyten for ett treff: det gjør ${p(e.soften)} mindre skade, og bildet knuses.`,
          `Split into ${g(e.images, `image`)} for ${f(e.dur)}. Enemies lose you as their target, and each image takes the brunt of one hit: ${p(e.soften)} less damage, and the image shatters.`,
        ),
    },
    nykraft: {
      klass: `gnome-mage`,
      name: t(`Nykraft`, `Renewed Power`),
      school: `arkan`,
      target: `self`,
      range: 0,
      cost: 0,
      cd: 45,
      gcd: 1.4,
      channel: 4,
      ticks: 4,
      manaPct: 0.1,
      anim: {
        channel: `cast_channel`
      },
      text: (e) =>
        t(
          `Trekker ny kraft ut av krystallen: du får tilbake ${p(e.manaPct * e.ticks)} av manaen i løpet av ${f(e.channel)}. Kan avbrytes.`,
          `Draw new power from the crystal: you recover ${p(e.manaPct * e.ticks)} of your mana over ${f(e.channel)}. Can be interrupted.`,
        ),
    },
    korsslag: {
      klass: `human-paladin`,
      name: t(`Korsslag`, `Cross Strike`),
      school: `fysisk`,
      ...v,
      cost: 60,
      cd: 3.5,
      gcd: 1.3,
      windup: 0.23,
      damage: 470,
      anim: {
        instant: `attack_2`
      },
      text: (e) =>
        t(
          `Et hardt hammerslag på ${d(e.damage)} skade.`,
          `A hard hammer blow that deals ${d(e.damage)} damage.`,
        ),
    },
    lysdom: {
      klass: `human-paladin`,
      name: t(`Lysdom`, `Light's Verdict`),
      school: `hellig`,
      target: `enemy`,
      range: 18,
      moving: !0,
      cost: 120,
      cd: 6,
      gcd: 1.3,
      windup: 0.15,
      damage: 480,
      slow: 0.35,
      slowDur: 3,
      anim: {
        instant: `throw`
      },
      text: (e) =>
        t(
          `Feller dom på avstand: ${d(e.damage)} hellig skade, og målet går ${p(e.slow)} saktere i ${f(e.slowDur)}.`,
          `Pass judgment from afar: ${d(e.damage)} holy damage, and the target is slowed by ${p(e.slow)} for ${f(e.slowDur)}.`,
        ),
    },
    helliglys: {
      klass: `human-paladin`,
      name: t(`Helliglys`, `Holy Light`),
      school: `hellig`,
      target: `ally`,
      range: 30,
      cost: 420,
      cd: 0,
      gcd: 1.3,
      cast: 2.1,
      heal: 1540,
      anim: {
        cast: `cast_loop`,
        release: `cast_release`
      },
      text: (e) =>
        t(
          `En langsom og kraftig helbredelse på ${d(e.heal)}.`,
          `A slow and powerful heal for ${d(e.heal)}.`,
        ),
    },
    lysglimt: {
      klass: `human-paladin`,
      name: t(`Lysglimt`, `Glint of Light`),
      school: `hellig`,
      target: `ally`,
      range: 30,
      cost: 380,
      cd: 0,
      gcd: 1.3,
      cast: 1.2,
      heal: 830,
      anim: {
        cast: `cast_loop`,
        release: `cast_release`
      },
      text: (e) =>
        t(
          `En rask helbredelse på ${d(e.heal)}. Koster mye mana for det den gir.`,
          `A quick heal for ${d(e.heal)}. Costs a lot of mana for what it gives.`,
        ),
    },
    rettferdshammer: {
      klass: `human-paladin`,
      name: t(`Rettferdshammer`, `Righteous Hammer`),
      school: `hellig`,
      target: `enemy`,
      range: 10,
      moving: !0,
      cost: 150,
      cd: 25,
      gcd: 1.3,
      windup: 0.12,
      stun: 3.2,
      dr: `lam`,
      anim: {
        instant: `throw`
      },
      text: (e) =>
        t(
          `En hammer av lys som lammer målet i ${f(e.stun)}.`,
          `A hammer of light that stuns the target for ${f(e.stun)}.`,
        ),
    },
    gudeskjold: {
      klass: `human-paladin`,
      name: t(`Gudeskjold`, `Divine Aegis`),
      school: `hellig`,
      target: `self`,
      range: 0,
      moving: !0,
      cancelsCast: !1,
      cost: 0,
      cd: 120,
      gcd: 0,
      dur: 6,
      damageMult: 0.5,
      hold: 2.5,
      breaks: [`stun`, `root`, `slow`, `fear`, `dot`, `silence`],
      usableWhile: [`stun`, `root`, `fear`, `incap`, `silence`],
      anim: {
        instant: `shout`
      },
      text: (e) =>
        t(
          `Et skjold av lys gjør deg urørlig i ${f(e.dur)}. Du gjør ${p(1 - e.damageMult)} mindre skade så lenge det varer. En fiende som er midt i det store angrepet sitt og har deg som mål, får ${f(e.hold)} til av det.`,
          `A shield of light makes you immune for ${f(e.dur)}. You deal ${p(1 - e.damageMult)} less damage while it lasts. If an enemy targeting you is in the middle of a major offensive ability, it lasts ${f(e.hold)} longer.`,
        ),
    },
    frihet: {
      klass: `human-paladin`,
      name: t(`Frihet`, `Freedom`),
      school: `hellig`,
      target: `ally`,
      range: 28,
      moving: !0,
      cost: 130,
      cd: 16,
      gcd: 0,
      dur: 5,
      speed: 0.25,
      usableWhile: [`root`],
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `Løser deg eller en venn fra røtter og sakking, holder dem unna i ${f(e.dur)} og gir ${p(e.speed)} mer fart.`,
          `Free yourself or an ally from roots and slows, keep them away for ${f(e.dur)} and grant ${p(e.speed)} more speed.`,
        ),
    },
    innvigelse: {
      klass: `human-paladin`,
      name: t(`Innvigelse`, `Hallowed Ground`),
      school: `hellig`,
      target: `self`,
      range: 0,
      radius: 5.5,
      moving: !0,
      cost: 220,
      cd: 14,
      gcd: 1.3,
      dur: 7,
      tickEvery: 1,
      tickDamage: 110,
      zone: !0,
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `Velsigner bakken under deg i ${f(e.dur)}. Fiender innen ${h(e.radius)} tar ${d(e.tickDamage)} hellig skade i sekundet.`,
          `Bless the ground beneath you for ${f(e.dur)}. Enemies within ${h(e.radius)} take ${d(e.tickDamage)} holy damage per second.`,
        ),
    },
    skjoldkast: {
      klass: `human-paladin`,
      name: t(`Skjoldkast`, `Shield Throw`),
      school: `hellig`,
      target: `enemy`,
      range: 22,
      moving: !0,
      cost: 200,
      cd: 16,
      gcd: 1.3,
      windup: 0.22,
      damage: 350,
      silence: 2.3,
      dr: `demp`,
      jumps: 2,
      jumpRange: 9,
      jumpMult: 0.8,
      interrupt: 2,
      projectile: {
        speed: 30,
        kind: `skjoldkast`
      },
      anim: {
        instant: `throw`
      },
      text: (e) =>
        t(
          `Kaster skjoldet, som spretter mellom opptil ${e.jumps + 1} fiender. Hver tar ${d(e.damage)} skade og kan ikke kaste magi i ${f(e.silence)}.`,
          `Throw your shield, which bounces between up to ${g(e.jumps + 1, `enemy`, `enemies`)}. Each takes ${d(e.damage)} damage and can't cast spells for ${f(e.silence)}.`,
        ),
    },
    gyllenvrede: {
      klass: `human-paladin`,
      name: t(`Gyllen vrede`, `Golden Wrath`),
      school: `hellig`,
      target: `self`,
      range: 0,
      moving: !0,
      big: `angrep`,
      cost: 0,
      cd: 45,
      gcd: 0,
      dur: 8,
      power: 1.6,
      share: 0.15,
      cleave: 7,
      anim: {
        instant: `shout`
      },
      text: (e) =>
        t(
          `Gyllent lys fyller deg i ${f(e.dur)}: Korsslag og Lysdom treffer også fiender innen ${h(e.cleave)} fra målet, Lysdom slår som om målet var lammet, og ${p(e.share)} av skaden din helbreder den på laget som har minst liv. Alt du gjør, treffer ${m(e.power)}. Ingen kan fjerne den.`,
          `Golden light fills you for ${f(e.dur)}: Cross Strike and Light's Verdict also hit enemies within ${h(e.cleave)} of the target, Light's Verdict hits as if the target were stunned, and ${p(e.share)} of your damage heals whoever on your team has the least health. Everything you do hits ${m(e.power)}. Can't be removed.`,
        ),
    },
    vernendehand: {
      klass: `human-paladin`,
      name: t(`Vernende hånd`, `Guarding Hand`),
      school: `hellig`,
      target: `ally`,
      range: 28,
      moving: !0,
      big: `forsvar`,
      cost: 150,
      cd: 90,
      gcd: 0,
      dur: 4,
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `En hånd av lys verner deg eller en venn i ${f(e.dur)}: fysiske angrep biter ikke. Magi går rett gjennom.`,
          `A hand of light guards you or an ally for ${f(e.dur)}: physical attacks do nothing. Magic goes right through.`,
        ),
    },
    anger: {
      klass: `human-paladin`,
      name: t(`Anger`, `Remorse`),
      school: `hellig`,
      target: `enemy`,
      range: 20,
      cost: 180,
      cd: 28,
      gcd: 1.3,
      cast: 1.2,
      incap: 4,
      dr: `fengsel`,
      anim: {
        cast: `cast_loop`,
        release: `cast_release`
      },
      text: (e) =>
        t(
          `Får en fiende til å knele i anger, ute av spill i ${f(e.incap)}. All skade avbryter den.`,
          `Make an enemy kneel in remorse, incapacitated for ${f(e.incap)}. Any damage breaks it.`,
        ),
    },
    lyspil: {
      klass: `human-paladin`,
      name: t(`Lyspil`, `Light Arrow`),
      school: `hellig`,
      target: `enemy`,
      range: 22,
      moving: !0,
      cost: 120,
      cd: 10,
      gcd: 1.3,
      windup: 0.13,
      damage: 330,
      far: 10,
      farBonus: 0.5,
      projectile: {
        speed: 46,
        kind: `lyspil`
      },
      anim: {
        instant: `throw`
      },
      text: (e) =>
        t(
          `En pil av lys på ${d(e.damage)} skade. Er målet mer enn ${h(e.far)} unna, gjør den ${p(e.farBonus)} mer.`,
          `An arrow of light for ${d(e.damage)} damage. Deals ${p(e.farBonus)} more if the target is over ${h(e.far)} away.`,
        ),
    },
    vredeshammer: {
      klass: `human-paladin`,
      name: t(`Vredeshammer`, `Wrath Hammer`),
      school: `hellig`,
      target: `enemy`,
      range: 25,
      moving: !0,
      cost: 100,
      cd: 6,
      gcd: 1.3,
      windup: 0.2,
      damage: 500,
      requires: {
        targetHpBelow: 0.25
      },
      projectile: {
        speed: 34,
        kind: `vredeshammer`
      },
      anim: {
        instant: `throw`
      },
      text: (e) =>
        t(
          `Slynger en hammer av lys på ${d(e.damage)} skade. Kan bare brukes på mål under ${p(e.requires.targetHpBelow)} helse.`,
          `Hurl a hammer of light for ${d(e.damage)} damage. Can only be used on targets below ${p(e.requires.targetHpBelow)} health.`,
        ),
    },
    lysvirvel: {
      klass: `human-paladin`,
      name: t(`Lysvirvel`, `Light Whirl`),
      school: `hellig`,
      target: `self`,
      range: 0,
      moving: !0,
      radius: 5,
      cost: 180,
      cd: 8,
      gcd: 1.3,
      windup: 0.2,
      damage: 290,
      share: 0.2,
      anim: {
        instant: `whirlwind`
      },
      weapon: !0,
      text: (e) =>
        t(
          `Svinger hammeren rundt deg i en bue av lys: alle fiender innen ${h(e.radius)} tar ${d(e.damage)} skade, og hele laget helbredes for ${p(e.share)} av den.`,
          `Swing your hammer in an arc of light: all enemies within ${h(e.radius)} take ${d(e.damage)} damage, and your whole team is healed for ${p(e.share)} of it.`,
        ),
    },
    ridderspore: {
      klass: `human-paladin`,
      name: t(`Ridderspore`, `Knight's Spur`),
      school: `hellig`,
      target: `self`,
      range: 0,
      moving: !0,
      cost: 80,
      cd: 40,
      gcd: 0,
      speed: 0.5,
      dur: 4,
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `Lyset bærer deg fram: du løper ${p(e.speed)} raskere i ${f(e.dur)}.`,
          `The light carries you forward: you move ${p(e.speed)} faster for ${f(e.dur)}.`,
        ),
    },
    blendendelys: {
      klass: `human-paladin`,
      name: t(`Blendende lys`, `Blinding Light`),
      school: `hellig`,
      target: `self`,
      range: 0,
      moving: !0,
      radius: 8,
      cost: 180,
      cd: 75,
      gcd: 1.3,
      windup: 0.17,
      incap: 3,
      dr: `fengsel`,
      anim: {
        instant: `shout`
      },
      text: (e) =>
        t(
          `Et lys så sterkt at alle fiender innen ${h(e.radius)} vakler blindt rundt i ${f(e.incap)}. All skade vekker dem.`,
          `A light so bright that all enemies within ${h(e.radius)} stagger around blindly for ${f(e.incap)}. Any damage breaks it.`,
        ),
    },
    rensendelys: {
      klass: `human-paladin`,
      name: t(`Rensende lys`, `Purifying Light`),
      school: `hellig`,
      target: `ally`,
      range: 30,
      moving: !0,
      cost: 150,
      cd: 8,
      gcd: 1.3,
      cleans: [`magi`, `gift`],
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `Brenner bort én skadelig magi eller gift fra deg eller en venn, det verste først.`,
          `Burn one harmful magic effect or poison off yourself or an ally, the worst first.`,
        ),
    },
    offerhand: {
      klass: `human-paladin`,
      name: t(`Offerhånd`, `Sacrificing Hand`),
      school: `hellig`,
      target: `friend`,
      range: 28,
      moving: !0,
      big: `forsvar`,
      cost: 120,
      cd: 60,
      gcd: 0,
      dur: 8,
      take: 0.3,
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `Binder deg til en venn i ${f(e.dur)}: du tar ${p(e.take)} av skaden vennen får.`,
          `Bind yourself to an ally for ${f(e.dur)}: you take ${p(e.take)} of the damage they receive.`,
        ),
    },
    vernesirkel: {
      klass: `human-paladin`,
      name: t(`Vernesirkel`, `Warding Circle`),
      school: `hellig`,
      target: `self`,
      range: 0,
      moving: !0,
      radius: 10,
      big: `forsvar`,
      cost: 150,
      cd: 90,
      gcd: 0,
      dur: 6,
      reduce: 0.3,
      anim: {
        instant: `shout`
      },
      text: (e) =>
        t(
          `En sirkel av lys følger deg i ${f(e.dur)}: du og venner innen ${h(e.radius)} tar ${p(e.reduce)} mindre skade.`,
          `A circle of light follows you for ${f(e.dur)}: you and allies within ${h(e.radius)} take ${p(e.reduce)} less damage.`,
        ),
    },
    helligskjerm: {
      klass: `human-paladin`,
      name: t(`Hellig skjerm`, `Holy Barrier`),
      school: `hellig`,
      target: `self`,
      range: 0,
      moving: !0,
      big: `forsvar`,
      cost: 0,
      cd: 60,
      gcd: 0,
      dur: 8,
      reduce: 0.3,
      usableWhile: [`stun`, `root`, `silence`],
      anim: {
        instant: `block_hit`
      },
      text: (e) =>
        t(
          `Løfter skjoldet i lys i ${f(e.dur)}: du tar ${p(e.reduce)} mindre skade. Virker også mens du er lammet.`,
          `Raise your shield in light for ${f(e.dur)}: you take ${p(e.reduce)} less damage. Also works while stunned.`,
        ),
    },
    lysband: {
      klass: `human-paladin`,
      name: t(`Lysbånd`, `Light Bond`),
      school: `hellig`,
      target: `friend`,
      range: 30,
      moving: !0,
      cost: 150,
      cd: 30,
      gcd: 0,
      dur: 15,
      share: 0.55,
      anim: {
        instant: `cast_instant`
      },
      text: (e) =>
        t(
          `Et bånd av lys til en venn i ${f(e.dur)}: når du helbreder noen andre, får vennen også ${p(e.share)} av det.`,
          `A bond of light to an ally for ${f(e.dur)}: when you heal someone else, the ally also receives ${p(e.share)} of it.`,
        ),
    },
    sistehap: {
      klass: `human-paladin`,
      name: t(`Siste håp`, `Last Hope`),
      school: `hellig`,
      target: `ally`,
      range: 30,
      moving: !0,
      cost: 0,
      cd: 0,
      once: !0,
      gcd: 0,
      healPct: 0.1,
      anim: {
        instant: `shout`
      },
      text: (e) =>
        t(
          `Gir deg eller en venn ${p(e.healPct)} av livet med en gang, uansett hvor sent det er i kampen. Kan bare brukes én gang i hver kamp.`,
          `Instantly restore ${p(e.healPct)} health to yourself or an ally, no matter how late in the match it is. Can only be used once per match.`,
        ),
    },
    brytfri: {
      klass: `alle`,
      name: t(`Bryt fri`, `Break Free`),
      school: `fysisk`,
      target: `self`,
      range: 0,
      moving: !0,
      big: `fri`,
      cost: 0,
      cd: 90,
      gcd: 0,
      requires: {
        controlled: !0
      },
      breaks: [`stun`, `fear`, `root`, `slow`, `silence`],
      usableWhile: [`stun`, `fear`, `root`, `incap`, `silence`],
      anim: {
        instant: `shout`
      },
      text: () =>
        t(
          `Du river deg løs fra alt som holder deg: lammelse, frykt, røtter, sakking, demping og det som setter deg ut av spill. Spar den til det farlige.`,
          `Tear yourself free from everything that holds you: stuns, fear, roots, slows, silences and anything that incapacitates you. Save it for real danger.`,
        ),
    },
  },
  b = [
    ...[1, 2, 3, 4, 5].map((e) => ({
      code: `Digit` + e,
      shift: !1,
      label: String(e)
    })),
    ...[`Q`, `E`, `R`, `F`, `G`].map((e) => ({
      code: `Key` + e,
      shift: !1,
      label: e
    })),
    ...[`Q`, `E`, `R`, `T`].map((e) => ({
      code: `Key` + e,
      shift: !0,
      label: `Shift+` + e
    })),
    ...[1, 2, 3, 4, 5].map((e) => ({
      code: `Digit` + e,
      shift: !0,
      label: `Shift+` + e
    })),
    ...[`T`, `Z`, `C`, `V`].map((e) => ({
      code: `Key` + e,
      shift: !1,
      label: e
    })),
    {
      code: `KeyF`,
      shift: !0,
      label: `Shift+F`
    },
  ],
  x = {
    'orc-warrior': [
      `hogg`,
      `virvel`,
      `knekk`,
      `nadestot`,
      `sprekk`,
      `storm`,
      `nevestot`,
      `skjelvslag`,
      `steinhud`,
      `brytfri`,
      `krigsbrol`,
      `krigsrus`,
      `kastoks`,
      `blodhogg`,
      `seiershogg`,
      `jordtramp`,
      `kjempesprang`,
      `dekkvenn`,
      `speilvern`,
      `oksevern`,
      `jernvilje`,
      `avvaepning`,
      `samlingsrop`,
      `krigsbanner`,
    ],
    'orc-shaman': [
      `lynbolt`,
      `kjedelyn`,
      `froststot`,
      `helbredelse`,
      `livstotem`,
      `andelop`,
      `vindstot`,
      `tordenbrak`,
      `jordskjold`,
      `brytfri`,
      `forheks`,
      `stormand`,
      `flammestot`,
      `lavaskudd`,
      `livsbolge`,
      `kjedehjelp`,
      `forfedre`,
      `rens`,
      `utrensk`,
      `lenketotem`,
      `vekketotem`,
      `slukertotem`,
      `rotgrep`,
      `andeskall`,
    ],
    'undead-rogue': [
      `nattsnitt`,
      `innvollsstikk`,
      `nyrestot`,
      `bakhold`,
      `strupegrep`,
      `skyggesteg`,
      `spark`,
      `snik`,
      `unnvik`,
      `brytfri`,
      `oyestov`,
      `nattenstime`,
      `forsvinn`,
      `kastedolk`,
      `dvaletak`,
      `oregrep`,
      `blodspor`,
      `bladrytme`,
      `sargift`,
      `bladvirvel`,
      `kvikkfot`,
      `skyggekappe`,
      `roykteppe`,
      `blodeliksir`,
    ],
    'gnome-mage': [
      `frostbolt`,
      `ildkule`,
      `arkanstorm`,
      `meteor`,
      `isfengsel`,
      `glimt`,
      `motformel`,
      `frostnova`,
      `isbarriere`,
      `brytfri`,
      `dragepust`,
      `arkanglod`,
      `isblokk`,
      `forvandling`,
      `isspyd`,
      `flammesmell`,
      `brennmerke`,
      `iskjegle`,
      `frostring`,
      `magirover`,
      `losne`,
      `tilbakespoling`,
      `speilbilder`,
      `nykraft`,
    ],
    'human-paladin': [
      `korsslag`,
      `lysdom`,
      `innvigelse`,
      `helliglys`,
      `lysglimt`,
      `frihet`,
      `skjoldkast`,
      `rettferdshammer`,
      `gudeskjold`,
      `brytfri`,
      `anger`,
      `gyllenvrede`,
      `vernendehand`,
      `lyspil`,
      `vredeshammer`,
      `lysvirvel`,
      `ridderspore`,
      `blendendelys`,
      `rensendelys`,
      `offerhand`,
      `vernesirkel`,
      `helligskjerm`,
      `lysband`,
      `sistehap`,
    ],
  },
  S = (e, t) => x[e]?.includes(t) ?? !1,
  C = (e) => x[e].filter((e) => r.has(e)),
  w = (e) => Math.round(e / o) * o,
  T = {
    hogg: t(`presse, svekke helbredelse`, `pressure, cut healing`),
    virvel: t(`treffe flere`, `hit several`),
    knekk: t(`holde følge`, `keep up`),
    nadestot: t(`avslutte`, `finish a kill`),
    sprekk: t(`slå gjennom skjold`, `break through shields`),
    storm: t(`komme fram`, `close the gap`),
    nevestot: t(`stoppe kast`, `stop a cast`),
    skjelvslag: t(`lamme flere, åpne`, `stun several, set up a kill`),
    steinhud: t(`overleve`, `survive`),
    krigsbrol: t(`puste, splitte laget`, `buy time, split their team`),
    brytfri: t(`bryte kontroll`, `break control`),
    krigsrus: t(`ditt store angrep`, `your burst window`),
    lynbolt: t(`jevnt press, lade opp`, `steady pressure, build charges`),
    kjedelyn: t(`treffe flere`, `hit several`),
    froststot: t(`holde avstand`, `keep your distance`),
    helbredelse: t(`redde liv`, `save a life`),
    livstotem: t(`helbrede over tid`, `heal over time`),
    andelop: t(`slippe unna`, `get away`),
    vindstot: t(`stoppe kast`, `stop a cast`),
    tordenbrak: t(`få vekk nærkampen`, `push melee away`),
    jordskjold: t(`verne mot støt`, `guard against burst`),
    forheks: t(`ta en ut av kampen`, `take one out`),
    stormand: t(`ditt store angrep`, `your burst window`),
    nattsnitt: t(`bygge kombo, svekke helbredelse`, `build combo, cut healing`),
    innvollsstikk: t(`avslutte`, `finish a kill`),
    nyrestot: t(`lamme, åpne`, `stun, set up a kill`),
    bakhold: t(`åpne fra skjul`, `open from stealth`),
    strupegrep: t(`stoppe magi`, `stop spells`),
    skyggesteg: t(`komme fram`, `close the gap`),
    spark: t(`stoppe kast`, `stop a cast`),
    snik: t(`velge øyeblikket`, `pick your moment`),
    unnvik: t(`overleve nærkamp`, `survive melee`),
    oyestov: t(`nullstille, ta en ut`, `reset, take one out`),
    nattenstime: t(`ditt store angrep`, `your burst window`),
    forsvinn: t(`slippe unna, åpne på nytt`, `get away, open again`),
    frostbolt: t(`jevnt press, holde avstand`, `steady pressure, keep distance`),
    ildkule: t(`stor skade med tid`, `big damage, given time`),
    arkanstorm: t(`presse over tid`, `pressure over time`),
    meteor: t(`straffe den som står`, `punish standing still`),
    isfengsel: t(`ta en ut av kampen`, `take one out`),
    glimt: t(`slippe unna`, `get away`),
    motformel: t(`stoppe kast`, `stop a cast`),
    frostnova: t(`holde fast, åpne`, `root, set up a kill`),
    isbarriere: t(`verne mot støt`, `guard against burst`),
    dragepust: t(`få vekk nærkampen`, `push melee away`),
    arkanglod: t(`ditt store angrep`, `your burst window`),
    isblokk: t(`overleve alt`, `survive anything`),
    korsslag: t(`jevnt press`, `steady pressure`),
    lysdom: t(`straffe den som er lammet`, `punish a stunned target`),
    innvigelse: t(`holde et sted`, `hold a spot`),
    helliglys: t(`redde liv`, `save a life`),
    lysglimt: t(`rask redning`, `quick rescue`),
    frihet: t(`bryte rot og sakking`, `break roots and slows`),
    skjoldkast: t(`stoppe kast på avstand`, `stop casts from range`),
    rettferdshammer: t(`lamme, åpne`, `stun, set up a kill`),
    gudeskjold: t(`overleve alt`, `survive anything`),
    anger: t(`ta en ut av kampen`, `take one out`),
    gyllenvrede: t(`ditt store angrep`, `your burst window`),
    vernendehand: t(`verne mot våpen`, `guard against weapons`),
    kastoks: t(`jage på avstand`, `chase from range`),
    blodhogg: t(`presse, røpe skjulte`, `pressure, reveal stealth`),
    seiershogg: t(`holde ut`, `hold out`),
    jordtramp: t(`bremse flere`, `slow several`),
    kjempesprang: t(`komme fram, komme vekk`, `get in, get out`),
    dekkvenn: t(`verne en venn`, `protect an ally`),
    speilvern: t(`snu en magi`, `reflect a spell`),
    oksevern: t(`overleve nærkamp`, `survive melee`),
    jernvilje: t(`bryte frykt og fengsel`, `break fear and incapacitation`),
    avvaepning: t(`stoppe et våpenvindu`, `stop a weapon burst`),
    samlingsrop: t(`redde laget`, `save the team`),
    krigsbanner: t(`holde et sted`, `hold a spot`),
    flammestot: t(`oppsett for Lavaskudd`, `set up Lava Shot`),
    lavaskudd: t(`uttelling på brann`, `punish burning targets`),
    livsbolge: t(`helbrede i fart`, `heal on the move`),
    kjedehjelp: t(`helbrede hele laget`, `heal the whole team`),
    forfedre: t(`redde i siste liten`, `last-second save`),
    rens: t(`bryte kontroll på venn`, `free an ally from control`),
    utrensk: t(`ta skjold og fart`, `strip shields and speed`),
    lenketotem: t(`flykte, holde`, `escape, pin down`),
    vekketotem: t(`vekke venner`, `wake your allies`),
    slukertotem: t(`sluke en magi`, `swallow a spell`),
    rotgrep: t(`holde flere fast`, `root several`),
    andeskall: t(`overleve, også lammet`, `survive, even stunned`),
    kastedolk: t(`jage på avstand`, `chase from range`),
    dvaletak: t(`åpne mot to`, `open against two`),
    oregrep: t(`stoppe kast, puste`, `stop a cast, buy time`),
    blodspor: t(`presse uten å stå inntil`, `pressure from a distance`),
    bladrytme: t(`bygge opp`, `build up`),
    sargift: t(`slå helbrederen`, `shut down the healer`),
    bladvirvel: t(`finne skjulte, treffe flere`, `find stealth, hit several`),
    kvikkfot: t(`jage, flykte`, `chase, escape`),
    skyggekappe: t(`riste av seg magi`, `shake off magic`),
    roykteppe: t(`låse helbreder ute`, `lock out the healer`),
    blodeliksir: t(`holde ut`, `hold out`),
    forvandling: t(`ta en ut av kampen`, `take one out`),
    isspyd: t(`uttelling på frosne`, `punish frozen targets`),
    flammesmell: t(`avslutte`, `finish a kill`),
    brennmerke: t(`presse, straffe rensing`, `pressure, punish cleansing`),
    iskjegle: t(`holde avstand`, `keep your distance`),
    frostring: t(`stenge et sted`, `close off a spot`),
    magirover: t(`snu en god magi`, `steal a good spell`),
    losne: t(`løse en venn`, `free an ally`),
    tilbakespoling: t(`angre`, `undo a mistake`),
    speilbilder: t(`bli borte som mål`, `drop off as a target`),
    nykraft: t(`mana sent i kampen`, `mana late in the match`),
    lyspil: t(`nå den som flykter`, `reach a fleeing target`),
    vredeshammer: t(`avslutte på avstand`, `finish from range`),
    lysvirvel: t(`presse flere, helbrede`, `pressure several, heal`),
    ridderspore: t(`komme fram`, `close the gap`),
    blendendelys: t(`redde helbreder, åpne`, `save the healer, set up a kill`),
    rensendelys: t(`bryte kontroll på venn`, `free an ally from control`),
    offerhand: t(`verne en venn`, `protect an ally`),
    vernesirkel: t(`redde laget`, `save the team`),
    helligskjerm: t(`overleve, også lammet`, `survive, even stunned`),
    lysband: t(`holde to i live`, `keep two alive`),
    sistehap: t(`redde i siste liten`, `last-second save`),
  },
  E = {};
for (let [e, t] of Object.entries(x))
  t.forEach((t, n) => {
    let i = y[t];
    if (!i || (i.klass !== e && i.klass !== `alle`))
      throw Error(`Evnen ${t} mangler eller har feil klasse`);
    if (E[t]) {
      if (E[t].slot !== n) throw Error(`Fellesevnen ${t} må ha samme plass hos alle`);
      return;
    }
    let {
      text: a,
      ...o
    } = i,
    s = {
      id: t,
      slot: n,
      key: b[n].label,
      cast: 0,
      channel: 0,
      ticks: 0,
      windup: 0,
      cost: 0,
      gain: 0,
      cd: 0,
      gcd: 1.4,
      range: 0,
      minRange: 0,
      radius: 0,
      cone: 0,
      moving: !1,
      damage: 0,
      heal: 0,
      combo: 0,
      projectile: null,
      requires: {},
      breaks: [],
      usableWhile: [],
      big: null,
      ready: r.has(t),
      answers: T[t],
      weapon: i.target === `enemy` && i.range === 4.2 && ![`nevestot`, `spark`, `oregrep`].includes(t),
      ...o,
    };
    for (let e of [`windup`, `jumpDelay`, `echoDelay`, `fall`, `stomp`, `arm`]) s[e] && (s[e] = w(s[e]));
    ((s.desc = a(s)), (s.offGcd = s.gcd === 0), (E[t] = s));
  });
var D = (e) => y[e.id].text(e),
  O = {
    ladning: {
      id: `ladning`,
      klass: `orc-shaman`,
      name: t(`Ladning`, `Storm Charge`),
      school: `natur`,
      with: `kjedelyn`,
      stacks: 3,
      dur: 15,
      desc: t(
        `Hver Lynbolt lader deg. Med tre ladninger går neste Kjedelyn av med en gang, også i fart.`,
        `Each Lightning Bolt charges you. At three charges, your next Chain Lightning is instant, even while moving.`,
      ),
    },
    splintre: {
      id: `splintre`,
      klass: `gnome-mage`,
      name: t(`Splintre`, `Splinter`),
      school: `frost`,
      with: `frostnova`,
      abilities: [`frostbolt`, `ildkule`],
      desc: t(
        `Den første Isbolten eller Ildkula på et mål som er frosset fast, treffer alltid kritisk.`,
        `The first Ice Bolt or Fire Orb on a target frozen in place always crits.`,
      ),
    },
    dom: {
      id: `dom`,
      klass: `human-paladin`,
      name: t(`Dom`, `Judgment`),
      school: `hellig`,
      with: `lysdom`,
      bonus: 0.5,
      desc: t(
        `Lysdom gjør 50\xA0% mer skade på mål som er lammet.`,
        `Light's Verdict deals 50% more damage to stunned targets.`,
      ),
    },
  },
  k = {
    lam: t(`Lammelse`, `Stuns`),
    frykt: t(`Frykt og forvirring`, `Fear and confusion`),
    rot: t(`Røtter`, `Roots`),
    fengsel: t(`Ute av spill`, `Incapacitates`),
    demp: t(`Demping`, `Silences`),
  },
  A = {
    hogg: {
      name: t(`Dype sår`, `Deep Cuts`),
      icon: `hogg`,
      harmful: !0,
      desc: t(`Får mindre ut av helbredelse.`, `Receives less healing.`),
    },
    storm: {
      name: t(`Lammet`, `Stunned`),
      icon: `storm`,
      harmful: !0,
      control: `stun`,
      dr: `lam`,
      desc: t(`Lammet av stormløpet.`, `Stunned by the charge.`),
    },
    knekk: {
      name: t(`Knekt`, `Hobbled`),
      icon: `knekk`,
      harmful: !0,
      control: `slow`,
      desc: t(`Løper saktere.`, `Moves slower.`),
    },
    krigsbrol: {
      name: t(`Skrekkslagen`, `Terrified`),
      icon: `krigsbrol`,
      harmful: !0,
      control: `fear`,
      dr: `frykt`,
      desc: t(`Flykter i panikk.`, `Fleeing in panic.`),
    },
    steinhud: {
      name: t(`Steinhud`, `Stoneskin`),
      icon: `steinhud`,
      harmful: !1,
      big: `forsvar`,
      desc: t(`Tar mindre skade.`, `Takes less damage.`),
    },
    virvel: {
      name: t(`Virvel`, `Whirling Axe`),
      icon: `virvel`,
      harmful: !1,
      hidden: !0,
      desc: t(`Snurrer med øksa.`, `Spinning with the axe.`),
    },
    froststot: {
      name: t(`Froststøt`, `Frost Jolt`),
      icon: `froststot`,
      harmful: !0,
      dispel: `magi`,
      control: `slow`,
      desc: t(`Løper saktere.`, `Moves slower.`),
    },
    livstotem: {
      name: t(`Livstotem`, `Life Totem`),
      icon: `livstotem`,
      harmful: !1,
      desc: t(`Helbredes av totemen.`, `Healed by the totem.`),
    },
    tordenbrak: {
      name: t(`Ør i hodet`, `Dazed`),
      icon: `tordenbrak`,
      harmful: !0,
      dispel: `magi`,
      control: `slow`,
      desc: t(`Løper saktere etter tordenslaget.`, `Moves slower after the thunderclap.`),
    },
    andelop: {
      name: t(`Åndeløp`, `Spirit Run`),
      icon: `andelop`,
      harmful: !1,
      dispel: `magi`,
      desc: t(`Løper raskere.`, `Moves faster.`),
    },
    snik: {
      name: t(`I skyggene`, `In the Shadows`),
      icon: `snik`,
      harmful: !1,
      desc: t(`Skjult for fiender.`, `Hidden from enemies.`),
    },
    bakhold: {
      name: t(`Overrumplet`, `Caught Off Guard`),
      icon: `bakhold`,
      harmful: !0,
      control: `stun`,
      dr: `lam`,
      desc: t(`Lammet av bakholdet.`, `Stunned by the ambush.`),
    },
    gift: {
      name: t(`Nattgift`, `Night Venom`),
      icon: `nattsnitt`,
      harmful: !0,
      dispel: `gift`,
      control: `slow`,
      school: `gift`,
      desc: t(
        `Tar giftskade, løper saktere og får mindre ut av helbredelse.`,
        `Takes poison damage, moves slower and receives less healing.`,
      ),
    },
    nyrestot: {
      name: t(`Nyrestøt`, `Kidney Strike`),
      icon: `nyrestot`,
      harmful: !0,
      control: `stun`,
      dr: `lam`,
      desc: t(`Lammet.`, `Stunned.`),
    },
    skyggesteg: {
      name: t(`Skyggesteg`, `Shadow Stride`),
      icon: `skyggesteg`,
      harmful: !1,
      desc: t(`Løper raskere.`, `Moves faster.`),
    },
    unnvik: {
      name: t(`Unnvik`, `Evade`),
      icon: `unnvik`,
      harmful: !1,
      big: `forsvar`,
      desc: t(
        `Unnviker nærkampangrep forfra og tar mindre skade av magi.`,
        `Dodges melee attacks from the front and takes less magic damage.`,
      ),
    },
    frostbolt: {
      name: t(`Forfrossen`, `Frostbitten`),
      icon: `frostbolt`,
      harmful: !0,
      dispel: `magi`,
      control: `slow`,
      desc: t(`Løper saktere.`, `Moves slower.`),
    },
    ildkule: {
      name: t(`I brann`, `On Fire`),
      icon: `ildkule`,
      harmful: !0,
      dispel: `magi`,
      school: `ild`,
      desc: t(`Tar ildskade hvert sekund.`, `Takes fire damage every second.`),
    },
    frostnova: {
      name: t(`Frosset fast`, `Frozen in Place`),
      icon: `frostnova`,
      harmful: !0,
      dispel: `magi`,
      control: `root`,
      dr: `rot`,
      desc: t(`Kan ikke flytte seg.`, `Can't move.`),
    },
    isfengsel: {
      name: t(`Isfengsel`, `Ice Prison`),
      icon: `isfengsel`,
      harmful: !0,
      dispel: `magi`,
      control: `incap`,
      dr: `fengsel`,
      breaks: `damage`,
      desc: t(`Innestengt i is. All skade knuser den.`, `Encased in ice. Any damage shatters it.`),
    },
    isblokk: {
      name: t(`Isblokk`, `Ice Block`),
      icon: `isblokk`,
      harmful: !1,
      big: `forsvar`,
      desc: t(`Urørlig, men kan ikke gjøre noe.`, `Immune, but can't act.`),
    },
    lysdom: {
      name: t(`Under dom`, `Under Judgment`),
      icon: `lysdom`,
      harmful: !0,
      dispel: `magi`,
      control: `slow`,
      desc: t(`Løper saktere.`, `Moves slower.`),
    },
    rettferdshammer: {
      name: t(`Dømt`, `Condemned`),
      icon: `rettferdshammer`,
      harmful: !0,
      dispel: `magi`,
      control: `stun`,
      dr: `lam`,
      desc: t(`Lammet av lyset.`, `Stunned by the light.`),
    },
    gudeskjold: {
      name: t(`Gudeskjold`, `Divine Aegis`),
      icon: `gudeskjold`,
      harmful: !1,
      big: `forsvar`,
      desc: t(`Urørlig. Gjør mindre skade.`, `Immune. Deals less damage.`),
    },
    frihet: {
      name: t(`Frihet`, `Freedom`),
      icon: `frihet`,
      harmful: !1,
      dispel: `magi`,
      desc: t(
        `Løper raskere og kan ikke sakkes eller festes til bakken.`,
        `Moves faster and can't be slowed or rooted.`,
      ),
    },
    skjoldkast: {
      name: t(`Dempet`, `Silenced`),
      icon: `skjoldkast`,
      harmful: !0,
      dispel: `magi`,
      control: `silence`,
      dr: `demp`,
      desc: t(`Kan ikke kaste magi.`, `Can't cast spells.`),
    },
    krigsrus: {
      name: t(`Krigsrus`, `War Frenzy`),
      icon: `krigsrus`,
      harmful: !1,
      big: `angrep`,
      desc: t(
        `Hogg har ingen nedkjøling, og ingen kan sakke eller holde figuren fast.`,
        `Hew has no cooldown, and slows and roots have no effect.`,
      ),
    },
    sprekk: {
      name: t(`Sprukket rustning`, `Cracked Armor`),
      icon: `sprekk`,
      harmful: !0,
      desc: t(`Tar mer fysisk skade.`, `Takes more physical damage.`),
    },
    skjelvslag: {
      name: t(`Rystet`, `Shaken`),
      icon: `skjelvslag`,
      harmful: !0,
      control: `stun`,
      dr: `lam`,
      desc: t(`Lammet av skjelvet.`, `Stunned by the tremor.`),
    },
    stormand: {
      name: t(`Stormånd`, `Storm Spirit`),
      icon: `stormand`,
      harmful: !1,
      big: `angrep`,
      desc: t(
        `Kaster i fart, og lynene hopper videre.`,
        `Casts while moving, and lightning jumps further.`,
      ),
    },
    ladning: {
      name: t(`Ladning`, `Storm Charge`),
      icon: `ladning`,
      harmful: !1,
      desc: t(
        `Med tre ladninger går neste Kjedelyn av med en gang.`,
        `At three charges, the next Chain Lightning is instant.`,
      ),
    },
    forheks: {
      name: t(`Forhekset`, `Hexed`),
      icon: `forheks`,
      harmful: !0,
      dispel: `forbannelse`,
      control: `incap`,
      dr: `fengsel`,
      breaks: `damage`,
      desc: t(
        `Kan ikke gjøre noe. All skade løser forheksingen.`,
        `Can't act. Any damage breaks the hex.`,
      ),
    },
    jordskjold: {
      name: t(`Jordskjold`, `Earthen Shield`),
      icon: `jordskjold`,
      harmful: !1,
      dispel: `magi`,
      big: `forsvar`,
      desc: t(`Skjoldet suger opp skade.`, `The shield absorbs damage.`),
    },
    nattenstime: {
      name: t(`Nattens time`, `Hour of Night`),
      icon: `nattenstime`,
      harmful: !1,
      big: `angrep`,
      desc: t(
        `Nattsnitt gir ett kombopoeng til. Tallet 1 betyr at Bakhold er klart uten å snike.`,
        `Night Cut grants one extra combo point. The number 1 means Ambush is ready without stealth.`,
      ),
    },
    strupegrep: {
      name: t(`Struping`, `Choked`),
      icon: `strupegrep`,
      harmful: !0,
      control: `silence`,
      dr: `demp`,
      desc: t(`Kan ikke kaste magi.`, `Can't cast spells.`),
    },
    oyestov: {
      name: t(`Blindet`, `Blinded`),
      icon: `oyestov`,
      harmful: !0,
      control: `incap`,
      dr: `fengsel`,
      breaks: `damage`,
      desc: t(`Famler i blinde. All skade vekker figuren.`, `Fumbling blindly. Any damage breaks it.`),
    },
    arkanglod: {
      name: t(`Arkan glød`, `Arcane Glow`),
      icon: `arkanglod`,
      harmful: !1,
      big: `angrep`,
      desc: t(
        `Kaster i fart. Tallet viser hvor mange kast som går av med en gang.`,
        `Casts while moving. The number shows how many casts are instant.`,
      ),
    },
    dragepust: {
      name: t(`Forvirret`, `Confused`),
      icon: `dragepust`,
      harmful: !0,
      dispel: `magi`,
      control: `incap`,
      dr: `frykt`,
      breaks: `damage`,
      desc: t(
        `Vakler forvirret rundt. All skade vekker figuren.`,
        `Staggering around confused. Any damage breaks it.`,
      ),
    },
    isbarriere: {
      name: t(`Isbarriere`, `Ice Barrier`),
      icon: `isbarriere`,
      harmful: !1,
      dispel: `magi`,
      big: `forsvar`,
      desc: t(`Isen suger opp skade.`, `The ice absorbs damage.`),
    },
    gyllenvrede: {
      name: t(`Gyllen vrede`, `Golden Wrath`),
      icon: `gyllenvrede`,
      harmful: !1,
      big: `angrep`,
      desc: t(
        `Treffer flere, og skaden helbreder den på laget som har minst liv.`,
        `Hits several enemies, and the damage heals whoever is lowest on health.`,
      ),
    },
    vernendehand: {
      name: t(`Vernende hånd`, `Guarding Hand`),
      icon: `vernendehand`,
      harmful: !1,
      dispel: `magi`,
      big: `forsvar`,
      desc: t(`Fysiske angrep biter ikke.`, `Physical attacks do nothing.`),
    },
    anger: {
      name: t(`Anger`, `Remorse`),
      icon: `anger`,
      harmful: !0,
      dispel: `magi`,
      control: `incap`,
      dr: `fengsel`,
      breaks: `damage`,
      desc: t(`Kneler i anger. All skade avbryter den.`, `Kneeling in remorse. Any damage breaks it.`),
    },
    kastoks: {
      name: t(`Øks i låret`, `Axe in the Thigh`),
      icon: `kastoks`,
      harmful: !0,
      control: `slow`,
      desc: t(`Løper saktere.`, `Moves slower.`),
    },
    blodhogg: {
      name: t(`Åpent sår`, `Open Wound`),
      icon: `blodhogg`,
      harmful: !0,
      desc: t(`Blør og kan ikke snike seg i skjul.`, `Bleeding and can't enter stealth.`),
    },
    jordtramp: {
      name: t(`Ustø`, `Unsteady`),
      icon: `jordtramp`,
      harmful: !0,
      control: `slow`,
      desc: t(`Løper saktere.`, `Moves slower.`),
    },
    dekkvenn: {
      name: t(`Dekket`, `Covered`),
      icon: `dekkvenn`,
      harmful: !1,
      desc: t(`Krigeren tar det neste angrepet.`, `The warrior takes the next attack.`),
    },
    speilvern: {
      name: t(`Speilvern`, `Mirror Guard`),
      icon: `speilvern`,
      harmful: !1,
      big: `forsvar`,
      desc: t(`Neste magi kastes tilbake.`, `The next spell is thrown back.`),
    },
    oksevern: {
      name: t(`Øksevern`, `Axe Guard`),
      icon: `oksevern`,
      harmful: !1,
      big: `forsvar`,
      desc: t(`Parerer alle fysiske angrep forfra.`, `Parries all physical attacks from the front.`),
    },
    jernvilje: {
      name: t(`Jernvilje`, `Iron Will`),
      icon: `jernvilje`,
      harmful: !1,
      big: `forsvar`,
      desc: t(`Kan ikke skremmes eller settes ut av spill.`, `Can't be feared or incapacitated.`),
    },
    avvaepning: {
      name: t(`Avvæpnet`, `Disarmed`),
      icon: `avvaepning`,
      harmful: !0,
      control: `disarm`,
      desc: t(
        `Uten våpen: ingen slag og ingen våpenevner.`,
        `No weapon: no auto attacks and no weapon abilities.`,
      ),
    },
    samlingsrop: {
      name: t(`Samlingsrop`, `Rallying Shout`),
      icon: `samlingsrop`,
      harmful: !1,
      big: `forsvar`,
      desc: t(`Har mer liv.`, `Has more health.`),
    },
    krigsbanner: {
      name: t(`Krigsbanner`, `War Banner`),
      icon: `krigsbanner`,
      harmful: !1,
      desc: t(`Kontrolltap varer kortere ved banneret.`, `Loss of control is shorter near the banner.`),
    },
    flammestot: {
      name: t(`I flammer`, `In Flames`),
      icon: `flammestot`,
      harmful: !0,
      school: `ild`,
      dispel: `magi`,
      desc: t(`Brenner. Lavaskudd treffer alltid kritisk.`, `Burning. Lava Shot always crits.`),
    },
    livsbolge: {
      name: t(`Livsbølge`, `Life Wave`),
      icon: `livsbolge`,
      harmful: !1,
      dispel: `magi`,
      desc: t(`Helbredes hvert sekund.`, `Healed every second.`),
    },
    forfedre: {
      name: t(`Forfedrenes råd`, `Ancestral Counsel`),
      icon: `forfedre`,
      harmful: !1,
      dispel: `magi`,
      desc: t(
        `Neste helbredelse går av med en gang og er sterkere.`,
        `The next heal is instant and stronger.`,
      ),
    },
    lenketotem: {
      name: t(`Lenket`, `Shackled`),
      icon: `lenketotem`,
      harmful: !0,
      control: `slow`,
      desc: t(`Løper saktere nær totemen.`, `Moves slower near the totem.`),
    },
    rotgrep: {
      name: t(`Røttenes grep`, `Root Grasp`),
      icon: `rotgrep`,
      harmful: !0,
      control: `root`,
      dr: `rot`,
      dispel: `magi`,
      desc: t(`Kan ikke flytte seg.`, `Can't move.`),
    },
    andeskall: {
      name: t(`Åndeskall`, `Spirit Shell`),
      icon: `andeskall`,
      harmful: !1,
      big: `forsvar`,
      desc: t(`Tar mindre skade.`, `Takes less damage.`),
    },
    kastedolk: {
      name: t(`Kutt i leggen`, `Cut Calf`),
      icon: `kastedolk`,
      harmful: !0,
      control: `slow`,
      desc: t(`Løper saktere.`, `Moves slower.`),
    },
    dvaletak: {
      name: t(`I dvale`, `Slumbering`),
      icon: `dvaletak`,
      harmful: !0,
      control: `incap`,
      dr: `fengsel`,
      breaks: `damage`,
      desc: t(`Ute av spill. All skade vekker figuren.`, `Incapacitated. Any damage breaks it.`),
    },
    oregrep: {
      name: t(`Øregrep`, `Ear Twist`),
      icon: `oregrep`,
      harmful: !0,
      control: `incap`,
      dr: `fengsel`,
      breaks: `damage`,
      desc: t(`Ute av spill. All skade vekker figuren.`, `Incapacitated. Any damage breaks it.`),
    },
    blodspor: {
      name: t(`Blodspor`, `Blood Trail`),
      icon: `blodspor`,
      harmful: !0,
      desc: t(`Blør og kan ikke snike seg i skjul.`, `Bleeding and can't enter stealth.`),
    },
    bladrytme: {
      name: t(`Bladrytme`, `Blade Rhythm`),
      icon: `bladrytme`,
      harmful: !1,
      desc: t(`Slår raskere.`, `Attacks faster.`),
    },
    sargift: {
      name: t(`Sårgift`, `Wound Venom`),
      icon: `sargift`,
      harmful: !1,
      desc: t(`Treffene svekker helbredelse på målet.`, `Hits weaken healing on the target.`),
    },
    verkende: {
      name: t(`Verkende sår`, `Aching Wound`),
      icon: `sargift`,
      harmful: !0,
      dispel: `gift`,
      desc: t(`Får mye mindre ut av helbredelse.`, `Receives much less healing.`),
    },
    kvikkfot: {
      name: t(`Kvikkfot`, `Quickfoot`),
      icon: `kvikkfot`,
      harmful: !1,
      desc: t(`Løper mye raskere.`, `Moves much faster.`),
    },
    skyggekappe: {
      name: t(`Skyggekappe`, `Shadow Cloak`),
      icon: `skyggekappe`,
      harmful: !1,
      big: `forsvar`,
      desc: t(`Magi biter ikke.`, `Magic has no effect.`),
    },
    blodeliksir: {
      name: t(`Blodeliksir`, `Blood Elixir`),
      icon: `blodeliksir`,
      harmful: !1,
      desc: t(`Får tilbake liv hvert sekund.`, `Recovers health every second.`),
    },
    forvandling: {
      name: t(`Høne`, `Chicken`),
      icon: `forvandling`,
      harmful: !0,
      control: `incap`,
      dr: `fengsel`,
      breaks: `damage`,
      dispel: `magi`,
      desc: t(
        `Klukk. Får tilbake liv, men kan ikke gjøre noe. All skade løser forvandlingen.`,
        `Cluck. Recovers health but can't act. Any damage breaks the polymorph.`,
      ),
    },
    brennmerke: {
      name: t(`Brennmerke`, `Searing Brand`),
      icon: `brennmerke`,
      harmful: !0,
      school: `ild`,
      dispel: `magi`,
      desc: t(
        `Brenner og eksploderer når det går ut eller renses.`,
        `Burning, and explodes when it expires or is cleansed.`,
      ),
    },
    iskjegle: {
      name: t(`Gjennomfrossen`, `Chilled Through`),
      icon: `iskjegle`,
      harmful: !0,
      control: `slow`,
      dispel: `magi`,
      desc: t(`Løper mye saktere.`, `Moves much slower.`),
    },
    frostring: {
      name: t(`Fastfrosset`, `Frozen Solid`),
      icon: `frostring`,
      harmful: !0,
      control: `root`,
      dr: `rot`,
      dispel: `magi`,
      desc: t(`Kan ikke flytte seg.`, `Can't move.`),
    },
    speilbilder: {
      name: t(`Speilbilder`, `Mirror Images`),
      icon: `speilbilder`,
      harmful: !1,
      big: `forsvar`,
      desc: t(
        `Tallet er bilder igjen. Hvert bilde tar støyten for ett treff.`,
        `The number is images left. Each image takes the brunt of one hit.`,
      ),
    },
    ridderspore: {
      name: t(`Ridderspore`, `Knight's Spur`),
      icon: `ridderspore`,
      harmful: !1,
      dispel: `magi`,
      desc: t(`Løper raskere.`, `Moves faster.`),
    },
    blendendelys: {
      name: t(`Blendet`, `Dazzled`),
      icon: `blendendelys`,
      harmful: !0,
      control: `incap`,
      dr: `fengsel`,
      breaks: `damage`,
      dispel: `magi`,
      desc: t(
        `Vakler blindt rundt. All skade vekker figuren.`,
        `Staggering around blindly. Any damage breaks it.`,
      ),
    },
    offerhand: {
      name: t(`Offerhånd`, `Sacrificing Hand`),
      icon: `offerhand`,
      harmful: !1,
      big: `forsvar`,
      dispel: `magi`,
      desc: t(`Ridderen tar en del av skaden.`, `The paladin takes part of the damage.`),
    },
    vernesirkel: {
      name: t(`Vernesirkel`, `Warding Circle`),
      icon: `vernesirkel`,
      harmful: !1,
      big: `forsvar`,
      desc: t(`Du og venner i nærheten tar mindre skade.`, `You and nearby allies take less damage.`),
    },
    helligskjerm: {
      name: t(`Hellig skjerm`, `Holy Barrier`),
      icon: `helligskjerm`,
      harmful: !1,
      big: `forsvar`,
      desc: t(`Tar mindre skade.`, `Takes less damage.`),
    },
    lysband: {
      name: t(`Lysbånd`, `Light Bond`),
      icon: `lysband`,
      harmful: !1,
      dispel: `magi`,
      desc: t(`Får en del av ridderens helbredelse.`, `Receives part of the paladin's healing.`),
    },
    medvind: {
      name: t(`Medvind`, `Tailwind`),
      icon: `glimt`,
      harmful: !1,
      dispel: `magi`,
      desc: t(`Løper raskere.`, `Moves faster.`),
    },
    skolesperre: {
      name: t(`Skolesperre`, `School Lockout`),
      icon: null,
      harmful: !0,
      control: `lock`,
      desc: t(
        `Den avbrutte magiskolen er sperret. Ikonet er evnen som avbrøt.`,
        `The interrupted spell school is locked. The icon is the ability that interrupted it.`,
      ),
    },
  },
  j = {
    id: `auto`,
    name: t(`Slag`, `Auto Attack`),
    school: `fysisk`
  },
  M = {
    cooldown: t(`Ikke klar ennå`, `Not ready yet`),
    gcd: t(`Ikke klar ennå`, `Not ready yet`),
    resource: t(`Ikke nok ressurs`, `Not enough resource`),
    range: t(`For langt unna`, `Too far away`),
    tooClose: t(`For nær`, `Too close`),
    los: t(`Målet er ikke i sikte`, `No line of sight`),
    facing: t(`Du må se mot målet`, `You must face the target`),
    noTarget: t(`Du har ikke noe mål`, `You have no target`),
    badTarget: t(`Ugyldig mål`, `Invalid target`),
    moving: t(`Kan ikke kastes i fart`, `Can't cast while moving`),
    casting: t(`Du holder på med noe annet`, `You're busy with something else`),
    stunned: t(`Du er lammet`, `You're stunned`),
    feared: t(`Du er skrekkslagen`, `You're feared`),
    silenced: t(`Du kan ikke kaste nå`, `You can't cast right now`),
    locked: t(`Magiskolen er sperret`, `Spell school locked out`),
    rooted: t(`Du sitter fast`, `You're rooted`),
    stealth: t(`Krever at du sniker`, `Requires stealth`),
    combat: t(`Ikke mens du er i kamp`, `Not while in combat`),
    combo: t(`Krever kombopoeng`, `Requires combo points`),
    hp: t(`Målet har for mye helse`, `Target has too much health`),
    phase: t(`Kampen har ikke begynt`, `The match hasn't started`),
    disarmed: t(`Du har ikke noe våpen`, `You have no weapon`),
    nomagic: t(`Ingen magi å ta`, `No magic to take`),
    nothing: t(`Ingenting å fjerne`, `Nothing to remove`),
    friend: t(`Krever en venn`, `Requires an ally`),
    calm: t(`Målet er i kamp`, `Target is in combat`),
    facingMe: t(`Målet må se mot deg`, `Target must face you`),
    used: t(`Brukt i denne kampen`, `Already used this match`),
    smoke: t(`Røyk i veien`, `Smoke in the way`),
    dead: t(`Du er død`, `You're dead`),
    immune: t(`Urørlig`, `Immune`),
    free: t(`Ingenting holder deg fast`, `Nothing is holding you`),
  };

function N(e) {
  let n = E[e.by]?.name;
  return e.type === `dodge` ?
    n ?
    t(`Unnveket: `, `Dodged: `) + n :
    t(`Unnveket`, `Dodged`) :
    e.type === `parry` ?
    n ?
    t(`Parert: `, `Parried: `) + n :
    t(`Parert`, `Parried`) :
    e.type === `reflect` ?
    t(`Kastet tilbake: `, `Reflected: `) + n :
    e.type === `swallow` ?
    t(`Slukt: `, `Swallowed: `) + n :
    e.type === `intercept` ?
    t(`Tatt imot: `, `Intercepted: `) + n :
    e.reason === `immune` ?
    e.by === `dr` ?
    t(`Avtakende virkning: `, `Diminishing returns: `) + k[e.cat] :
    e.stopped === `slow` ?
    t(`Kan ikke sakkes: `, `Can't be slowed: `) + n :
    e.stopped === `root` ?
    t(`Kan ikke holdes fast: `, `Can't be rooted: `) + n :
    n ?
    t(`Urørlig: `, `Immune: `) + n :
    t(`Urørlig`, `Immune`) :
    ({
      range: t(`Utenfor rekkevidde`, `Out of range`),
      stealth: t(`Forsvunnet`, `Vanished`),
      pillar: t(`Søylen tok den`, `Hit the pillar`),
      nocast: t(`Ingenting å avbryte`, `Nothing to interrupt`),
    } [e.reason] ?? t(`Bom`, `Miss`));
}
var P = Object.fromEntries(
    Object.entries({
      'orc-warrior': [
        `steinhud`,
        `oksevern`,
        `speilvern`,
        `jernvilje`,
        `samlingsrop`,
        `krigsbrol`,
        `skjelvslag`,
        `brytfri`,
      ],
      'orc-shaman': [
        `jordskjold`,
        `andeskall`,
        `forfedre`,
        `slukertotem`,
        `livstotem`,
        `tordenbrak`,
        `forheks`,
        `brytfri`,
      ],
      'undead-rogue': [`unnvik`, `skyggekappe`, `forsvinn`, `blodeliksir`, `oyestov`, `brytfri`],
      'gnome-mage': [
        `isblokk`,
        `isbarriere`,
        `tilbakespoling`,
        `speilbilder`,
        `glimt`,
        `frostnova`,
        `dragepust`,
        `brytfri`,
      ],
      'human-paladin': [
        `gudeskjold`,
        `helligskjerm`,
        `sistehap`,
        `vernendehand`,
        `rettferdshammer`,
        `brytfri`,
      ],
    }).map(([e, t]) => [e, t.filter((e) => r.has(e))]),
  ),
  F = {
    raseri: t(`Ikke nok raseri`, `Not enough rage`),
    mana: t(`Ikke nok mana`, `Not enough mana`),
    energi: t(`Ikke nok energi`, `Not enough energy`),
  };
export {
  a as S,
  S as _,
  s as a,
  w as b,
  k as c,
  _ as d,
  O as f,
  D as g,
  l as h,
  j as i,
  M as l,
  o as m,
  P as n,
  x as o,
  F as p,
  A as r,
  u as s,
  E as t,
  c as u,
  N as v,
  r as x,
  C as y,
};