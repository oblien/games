const a = `<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute;pointer-events:none">
  <!-- One set of dies for the roster, the chosen school and the battle seal.
       The raised motifs have broad cuts so they still read at 32px. -->
  <defs>
    <linearGradient id="mp-brass" x1=".2" y1="0" x2=".7" y2="1">
      <stop stop-color="#fff4be"/><stop offset=".22" stop-color="#d9a357"/>
      <stop offset=".42" stop-color="#795125"/><stop offset=".57" stop-color="#edcf85"/>
      <stop offset=".82" stop-color="#936030"/><stop offset="1" stop-color="#ffd987"/>
    </linearGradient>
    <linearGradient id="mp-gold" x1=".2" y1="0" x2=".65" y2="1">
      <stop stop-color="#fff5b9"/><stop offset=".25" stop-color="#fff6d9"/>
      <stop offset=".53" stop-color="#ffcd64"/><stop offset=".82" stop-color="#b56620"/>
      <stop offset="1" stop-color="#f2ba58"/>
    </linearGradient>
    <linearGradient id="mp-silver" x1=".18" y1="0" x2=".7" y2="1">
      <stop stop-color="#f9ffff"/><stop offset=".38" stop-color="#e6f4ff"/>
      <stop offset=".8" stop-color="#8eb1c8"/><stop offset="1" stop-color="#ffefd9"/>
    </linearGradient>
    <linearGradient id="mp-jade" x1="0" y1=".1" x2=".6" y2="1">
      <stop stop-color="#fbffd3"/><stop offset=".36" stop-color="#c8f577"/>
      <stop offset=".82" stop-color="#53b966"/><stop offset="1" stop-color="#cef998"/>
    </linearGradient>
    <linearGradient id="mp-rose" x2=".32" y2="1">
      <stop stop-color="#fffde8"/><stop offset=".54" stop-color="#ffc9df"/>
      <stop offset="1" stop-color="#cc4083"/>
    </linearGradient>
    <radialGradient id="mp-glaze" cx=".42" cy=".38" r=".62">
      <stop stop-color="#fff4bc" stop-opacity=".12"/><stop offset=".38" stop-color="#101521" stop-opacity=".2"/>
      <stop offset=".8" stop-color="#020712" stop-opacity=".78"/><stop offset="1" stop-color="#03060c"/>
    </radialGradient>
    <path id="mp-clasp" d="M29 10Q39 4 45 5L50 1 55 5Q62 4 71 10L56 8 50 14 44 8Z" fill="url(#mp-brass)" stroke="#372006" stroke-width="1.3"/>
    <g id="mp-medallion">
      <circle cx="50" cy="50" r="46" fill="currentColor" stroke="#0b0909" stroke-width="5"/>
      <circle cx="50" cy="50" r="46" fill="url(#mp-glaze)" stroke="url(#mp-brass)" stroke-width="3.2"/>
      <g fill="none" stroke="#ffda8d">
        <circle cx="50" cy="50" r="42" stroke-opacity=".68" stroke-width="1.6" stroke-dasharray="1 2.3"/>
        <circle cx="50" cy="50" r="40" stroke-opacity=".55" stroke-width="1.2"/>
        <path opacity=".22" d="M15 35q9-22 35-14l18 6q7 2 12-2M12 43q6-12 17-9t-2 7q-6-2 0-4M85 65Q76 87 50 79l-18-6q-7-2-12 2m68-18q-6 12-17 9t2-7q6 2 0 4"/>
      </g>
      <use href="#mp-clasp"/><use href="#mp-clasp" transform="rotate(180 50 50)"/>
      <path fill="url(#mp-brass)" d="M1 50 6 43 11 50 6 57ZM89 50 94 43 99 50 94 57Z"/>
      <path fill="#fff5bf" d="m49 6 1-3 2 3-2 3zm0 88 1-3 2 3-2 3z"/>
    </g>
  </defs>

  <!-- Cái Bang • knotted wine gourd -->
  <symbol id="mp-caibang" viewBox="0 0 100 100">
    <use href="#mp-medallion" color="#9c5e15"/>
    <g transform="rotate(23 50 50)">
      <path fill="url(#mp-gold)" stroke="#311502" stroke-width="2" d="M43 14H57L55 21C68 27 65 38 57 43V47C84 57 73 83 50 83S16 57 43 47V43C35 38 32 27 45 21Z"/>
      <path fill="#874516" d="M47 23Q35 32 48 42 54 40 58 34 49 37 47 23M32 61Q31 82 54 79L64 74Q42 81 32 61"/>
      <path fill="#fff8cf" d="M46 14H56V17H46ZM53 24Q64 28 58 36ZM39 66Q36 56 49 52L42 59ZM38 55Q42 49 49 48L40 55Z"/>
      <path fill="none" stroke="#99521b" stroke-width="2" d="M28 66Q47 76 72 64M41 22H59"/>
      <path fill="#c03519" stroke="#60170b" stroke-width="1.4" d="M40 41H60V47H40ZM58 44Q69 49 77 35L76 43 85 38Q78 54 59 47ZM61 45Q72 44 80 55L70 53Z"/>
      <path fill="#ffe294" d="M40 42H59V44H40ZM60 40 65 45 60 50 55 45Z"/>
    </g>
  </symbol>

  <!-- Thiếu Lâm • bronze monastery bell -->
  <symbol id="mp-thieulam" viewBox="0 0 100 100">
    <use href="#mp-medallion" color="#bd4216"/>
    <path fill="none" stroke="url(#mp-gold)" stroke-width="5" d="M43 28V23C43 14 57 14 57 23V28"/>
    <path fill="url(#mp-gold)" stroke="#4e210e" stroke-width="2" d="M29 42C29 20 71 20 71 42L73 61Q74 68 81 68V75Q50 84 19 75V68Q26 68 27 61Z"/>
    <path fill="#93400d" d="M29 45Q51 42 71 45V49Q51 45 29 49ZM28 61Q50 65 72 61L76 66H24ZM30 42Q33 29 45 28L39 41ZM32 50H38L37 61H30ZM60 41 55 27Q64 31 66 41ZM62 49H68L70 61H63Z"/>
    <path fill="#fff3b5" d="M25 40Q50 36 75 40V44Q50 40 25 44ZM19 68Q50 72 81 68V72Q50 76 19 72ZM43 36 48 27 47 36Z"/>
    <circle cx="50" cy="55" r="8" fill="#893610" stroke="#f9c465" stroke-width="1.5"/>
    <circle cx="50" cy="55" r="4" fill="url(#mp-gold)"/>
  </symbol>

  <!-- Võ Đang • taiji and the eight trigrams -->
  <symbol id="mp-vodang" viewBox="0 0 100 100">
    <use href="#mp-medallion" color="#33518e"/>
    <g fill="none" stroke="#f8d68e" stroke-width="2.5">
      <path d="M42 14H58M42 18H58M42 22H58M42 86H48M52 86H58M42 82H48M52 82H58M42 78H48M52 78H58"/>
      <path transform="rotate(45 50 50)" d="M42 14H58M42 18H58M42 22H48M52 22H58M42 86H48M52 86H58M42 82H48M52 82H58M42 78H58"/>
      <path transform="rotate(90 50 50)" d="M42 14H48M52 14H58M42 18H58M42 22H48M52 22H58M42 86H58M42 82H48M52 82H58M42 78H58"/>
      <path transform="rotate(135 50 50)" d="M42 14H48M52 14H58M42 18H58M42 22H58M42 86H58M42 82H48M52 82H58M42 78H48M52 78H58"/>
    </g>
    <circle cx="50" cy="50" r="25" fill="#0b1321" stroke="url(#mp-gold)" stroke-width="2.6"/>
    <path fill="url(#mp-silver)" d="M50 25a25 25 0 0 0 0 50 12.5 12.5 0 0 0 0-25 12.5 12.5 0 0 1 0-25Z"/>
    <circle cx="50" cy="62.5" r="5" fill="#071329"/><circle cx="50" cy="37.5" r="5" fill="#fff7d0"/>
  </symbol>

  <!-- Nga Mi • lotus on still water -->
  <symbol id="mp-ngami" viewBox="0 0 100 100">
    <use href="#mp-medallion" color="#a32266"/>
    <g id="mp-petals" fill="url(#mp-rose)" stroke="#4a0f31" stroke-linejoin="round" stroke-width="1.8">
      <path d="M50 67Q23 76 13 44Q36 43 50 67Z"/>
      <path d="M50 67Q24 65 24 28Q44 34 50 67Z"/>
      <path fill="#fff0dc" stroke="none" d="M27 32Q30 50 44 60L34 46ZM17 46Q26 60 39 62L28 54Z"/>
    </g>
    <use href="#mp-petals" transform="translate(100 0) scale(-1 1)"/>
    <path fill="url(#mp-rose)" stroke="#48102c" stroke-width="2.2" d="M50 15C65 36 65 46 50 66C35 46 35 36 50 15Z"/>
    <path fill="#fff8e2" d="M50 20V57Q34 40 50 20Z"/>
    <path fill="url(#mp-gold)" d="M21 68Q50 73 79 68L66 74H34ZM37 78H63L50 83Z"/>
  </symbol>

  <!-- Ngũ Độc • jade scorpion -->
  <symbol id="mp-ngudoc" viewBox="0 0 100 100">
    <use href="#mp-medallion" color="#286d30"/>
    <g id="mp-pincer" fill="url(#mp-jade)">
      <path d="M40 42Q22 39 23 25L31 30 32 18Q45 21 38 34L44 38Z"/>
      <path d="M39 44 26 40 17 49 26 45 39 50ZM39 51 22 50 18 59 25 55 40 57ZM42 58 29 60 27 69 33 64 46 63Z"/>
    </g>
    <use href="#mp-pincer" transform="translate(100 0) scale(-1 1)"/>
    <path d="M50 58Q49 82 66 77 78 74 75 63" stroke="#163713" stroke-width="11" fill="none"/>
    <path d="M50 58Q49 82 66 77 78 74 75 63" stroke="url(#mp-jade)" stroke-width="7" stroke-dasharray="7 1.5" fill="none"/>
    <path fill="url(#mp-jade)" stroke="#12260c" stroke-width="1.6" d="M50 31C64 32 65 61 50 66 35 61 36 32 50 31ZM69 67 77 54 81 68Z"/>
    <path fill="#20501d" d="M42 43Q50 47 58 43L58 47 50 50 42 47ZM43 52 50 55 57 52V55L50 59 43 55Z"/>
    <path fill="#fff3a1" d="M50 34 54 39 50 44 46 39Z"/>
  </symbol>

  <!-- Thiên Vương • the Dongting breaker -->
  <symbol id="mp-thienvuong" viewBox="0 0 100 100">
    <use href="#mp-medallion" color="#006c79"/>
    <path fill="#33b3b0" d="M16 62Q34 15 65 24C42 54 59 66 82 62L71 74Q31 85 16 62Z"/>
    <path fill="url(#mp-silver)" d="M13 58C31 49 27 21 59 19L55 23Q75 18 82 40L75 36Q79 47 65 53L68 45 59 47C66 33 48 39 47 57Q47 66 63 71L32 74Q39 69 35 58L29 66 29 55 23 65Z"/>
    <path fill="#076377" d="M25 55Q35 25 62 26 45 29 37 43L43 40 36 51 36 45ZM38 70Q37 47 52 39 38 56 47 69Z"/>
    <path fill="url(#mp-silver)" d="M18 65Q32 72 51 68T85 58Q83 71 61 73L47 74 63 77Q38 83 18 65ZM65 61Q71 54 80 54L74 59Z"/>
    <circle fill="#cafffb" cx="27" cy="34" r="3.4"/>
  </symbol>

  <!-- Hoa Sơn • a jian in the cleft of the peaks -->
  <symbol id="mp-hoason" viewBox="0 0 100 100">
    <use href="#mp-medallion" color="#6542a8"/>
    <g id="mp-summit">
      <path fill="url(#mp-silver)" d="M14 62 26 43 31 51 41 29V77L23 71Z"/>
      <path fill="#756d9e" d="M18 61 26 49 24 62 29 59 23 69ZM26 71 41 37 36 61 41 55 41 75Z"/>
    </g>
    <use href="#mp-summit" transform="translate(100 0) scale(-1 1)"/>
    <path fill="url(#mp-gold)" d="M47 17H53V31H47ZM29 22Q50 31 71 22L62 32 50 37 38 32Z"/>
    <path fill="#fff6c7" d="M45 15 50 11 55 15 50 20ZM45 33H55V70L50 86 45 70Z"/>
    <path fill="#c48536" d="M50 35 55 33V70L50 86Z"/>
    <path fill="#fff" d="M24 24 40 28 50 26 60 28 76 24 60 31 50 34 40 31Z"/>
  </symbol>

  <!-- Thanh Thành • painted opera mask -->
  <symbol id="mp-thanhthanh" viewBox="0 0 100 100">
    <use href="#mp-medallion" color="#9d1f23"/>
    <path fill="#351017" stroke="url(#mp-gold)" stroke-width="3" d="M50 17Q86 16 77 51 73 73 50 83 27 73 23 51 14 16 50 17Z"/>
    <g id="mp-brow">
      <path fill="url(#mp-silver)" d="M47 48Q43 32 35 33L37 23Q22 29 26 40L17 34Q20 55 42 53L37 60 43 70 32 62Q33 72 50 78V60L45 62Z"/>
      <path fill="#c7271a" d="M44 42Q21 34 24 24L18 27Q19 42 44 46ZM34 55 26 54 29 60 35 60Z"/>
      <path fill="#150e16" d="M24 42 44 47Q39 56 24 42Z"/>
      <path fill="url(#mp-gold)" d="M27 36Q35 22 46 37L39 32Z"/>
    </g>
    <use href="#mp-brow" transform="translate(100 0) scale(-1 1)"/>
    <path fill="url(#mp-gold)" d="M50 18 58 29 50 42 42 29ZM50 44 54 58 50 56 46 58Z"/>
    <path fill="#501421" d="M40 65 50 68 60 65 50 73Z"/>
  </symbol>
</svg>
`,
  d = `<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute;pointer-events:none">
  <!-- One 64-unit die per item in items.js. Keep the upper left and lower
       right clear for hotkeys and quantities. The sockets supply the light. -->
  <defs>
    <linearGradient id="it-brass" x1=".1" x2=".88" y2=".68">
      <stop stop-color="#8d4d18"/><stop offset=".11" stop-color="#fad382"/>
      <stop offset=".23" stop-color="#fff5b7"/><stop offset=".42" stop-color="#c48132"/>
      <stop offset=".54" stop-color="#6f3413"/><stop offset=".7" stop-color="#dda64c"/>
      <stop offset=".87" stop-color="#ffe394"/><stop offset="1" stop-color="#89511e"/>
    </linearGradient>
    <linearGradient id="it-gilt" x2=".24" y2="1">
      <stop stop-color="#fffbd9"/><stop offset=".2" stop-color="#ffe191"/>
      <stop offset=".46" stop-color="#d8842b"/><stop offset=".75" stop-color="#82411c"/>
      <stop offset="1" stop-color="#ffcf6b"/>
    </linearGradient>
    <linearGradient id="it-steel" x1=".12" x2=".94" y2=".33">
      <stop stop-color="#6983a2"/><stop offset=".21" stop-color="#f6ffff"/>
      <stop offset=".38" stop-color="#b8dbec"/><stop offset=".53" stop-color="#465a79"/>
      <stop offset=".72" stop-color="#202f49"/><stop offset=".94" stop-color="#82a3bc"/>
      <stop offset="1" stop-color="#d6f6ff"/>
    </linearGradient>
    <linearGradient id="it-ivory" x2=".88" y2=".76">
      <stop stop-color="#925e3c"/><stop offset=".23" stop-color="#fff1c7"/>
      <stop offset=".45" stop-color="#ffffeb"/><stop offset=".7" stop-color="#d7b589"/>
      <stop offset="1" stop-color="#65351f"/>
    </linearGradient>
    <radialGradient id="it-ruby" cx=".4" cy=".39" r=".65">
      <stop stop-color="#ff9b58"/><stop offset=".23" stop-color="#ff3e19"/>
      <stop offset=".59" stop-color="#c50517"/><stop offset=".82" stop-color="#570018"/>
      <stop offset=".96" stop-color="#f93529"/><stop offset="1" stop-color="#ffb743"/>
    </radialGradient>
    <radialGradient id="it-sky" cx=".37" cy=".31" r=".7">
      <stop stop-color="#f5ffff"/><stop offset=".23" stop-color="#7df6ff"/>
      <stop offset=".55" stop-color="#219ee7"/><stop offset=".82" stop-color="#183982"/>
      <stop offset="1" stop-color="#80eaff"/>
    </radialGradient>
    <radialGradient id="it-jade" cx=".33" cy=".27" r=".74">
      <stop stop-color="#f1ffca"/><stop offset=".27" stop-color="#93efa0"/>
      <stop offset=".53" stop-color="#28b783"/><stop offset=".79" stop-color="#02534e"/>
      <stop offset="1" stop-color="#6ee488"/>
    </radialGradient>
    <radialGradient id="it-amber" cx=".32" cy=".27" r=".77">
      <stop stop-color="#fff"/><stop offset=".27" stop-color="#fff8ad"/>
      <stop offset=".55" stop-color="#ffbb2c"/><stop offset=".82" stop-color="#ba3906"/>
      <stop offset="1" stop-color="#ffd154"/>
    </radialGradient>
    <linearGradient id="it-silk" x2=".87" y2=".53">
      <stop stop-color="#470d13"/><stop offset=".23" stop-color="#e03d22"/>
      <stop offset=".49" stop-color="#9f0b18"/><stop offset=".8" stop-color="#fa5441"/><stop offset="1" stop-color="#54071b"/>
    </linearGradient>
    <linearGradient id="it-shade" x2=".3" y2="1">
      <stop stop-color="#fffdd4" stop-opacity=".46"/><stop offset=".32" stop-color="#122132" stop-opacity="0"/>
      <stop offset=".78" stop-color="#080b17" stop-opacity=".55"/><stop offset="1" stop-color="#080e15" stop-opacity=".8"/>
    </linearGradient>
    <path id="it-spark" fill="#fffbdc" d="M0-8 1.2-1.3 6 0 1.2 1.3 0 8-1.2 1.3-6 0-1.2-1.3Z"/>
    <g id="it-knot">
      <path fill="url(#it-silk)" d="M0 0Q4 10-8 18L-7 14-12 16Q-3 10-2 0ZM1 1Q9 7 6 16L3 12 1 15Q3 7-2 1Z"/>
      <circle r="4" fill="url(#it-brass)" stroke="#531b11"/><circle r="1.8" fill="#ffc65d"/>
    </g>
    <g id="it-leaf">
      <path fill="url(#it-jade)" stroke="#18472e" d="M0 0C-8-4-10-14-3-25 4-17 10-9 0 0Z"/>
      <path fill="#36752a" d="M0 0Q-3-7-3-24 4-9 0 0Z"/><path fill="#dfff9b" d="M0 0Q-4-11-3-23L-1-12 3-16-1-9Z"/>
    </g>
  </defs>

  <!-- Apothecary -->
  <symbol id="goods-hpPot" viewBox="0 0 64 64">
    <path fill="url(#it-brass)" stroke="#311b12" d="M24 5 28 2H37L40 6 38 16H26Z"/>
    <path d="M26 11H38V21C60 29 55 58 32 59S4 29 26 21Z" fill="#4a2629" stroke="url(#it-steel)" stroke-width="2.8"/>
    <path d="M26 13H37V23L46 29Q29 27 16 38 17 29 27 23Z" fill="url(#it-steel)" opacity=".8"/>
    <path fill="url(#it-ruby)" d="M15 34Q22 29 32 32T49 31C59 62 5 68 15 34Z"/>
    <path d="M15 34Q21 29 32 32T48 31" fill="none" stroke="#ffb964" stroke-width="2"/>
    <path fill="#ffdc81" d="M20 49Q34 60 47 44 43 55 32 55 25 55 20 49Z"/>
    <path fill="#fff" d="M18 40Q16 30 27 26L23 32 21 40Z"/><circle cx="22" cy="43" r="1.7" fill="#ffedc3"/>
    <path fill="url(#it-brass)" stroke="#5b2b13" d="M22 9H42L40 15H24ZM23 17H41L42 21 32 24 22 20Z"/>
    <path fill="url(#it-silk)" d="M23 14 41 13Q47 12 55 19L48 18 53 25 40 17 23 18Z"/>
    <path d="M32 20V28" stroke="#ffbf4e" stroke-width="2"/>
    <path fill="url(#it-gilt)" d="M32 26 37 31 32 38 27 31Z"/>
    <use href="#it-spark" x="21" y="30"/>
  </symbol>
  <symbol id="goods-mpPot" viewBox="0 0 64 64">
    <circle cx="32" cy="32" r="21" fill="url(#it-sky)" stroke="#90e7fd" stroke-width="1.5"/>
    <path fill="#003d8d" d="M13 32C20 16 44 18 44 31S25 44 26 33Q26 27 34 29C28 31 32 36 35 34 45 26 23 22 13 40Z"/>
    <path fill="#d5feff" d="M2 45Q6 32 22 25C-5 43 12 51 41 36Q54 29 54 24C55 18 48 18 44 17Q72 17 51 34 26 55 2 45Z"/>
    <path fill="#8befff" d="M15 53Q47 48 61 25C61 37 31 55 15 53Z"/>
    <ellipse cx="24" cy="19" rx="7" ry="3.5" fill="#fff" transform="rotate(-30 24 19)"/>
    <use href="#it-spark" x="47" y="11"/><use href="#it-spark" x="11" y="32"/>
  </symbol>
  <symbol id="goods-cure" viewBox="0 0 64 64">
    <path fill="none" stroke="#cbc363" stroke-width="3" d="M16 60Q31 38 39 21"/>
    <use href="#it-leaf" transform="translate(32 31) rotate(38) scale(1.25)"/>
    <use href="#it-leaf" transform="translate(28 40) rotate(-17) scale(1.18)"/>
    <use href="#it-leaf" transform="translate(29 39) rotate(79) scale(1.2)"/>
    <use href="#it-leaf" transform="translate(24 48) rotate(-53) scale(1 .88)"/>
    <use href="#it-leaf" transform="translate(22 50) rotate(85) scale(.88 .82)"/>
    <path fill="url(#it-silk)" d="M18 45 30 50 26 54 16 49ZM24 51 39 54 31 58 41 60Q27 63 24 51Z"/>
    <circle cx="14" cy="50" r="8" fill="url(#it-ivory)" stroke="#694421"/>
    <circle cx="12" cy="47" r="2.5" fill="white"/><use href="#it-spark" x="37" y="17"/>
  </symbol>
  <symbol id="goods-recall" viewBox="0 0 64 64">
    <g transform="rotate(17 32 32)">
      <path fill="url(#it-silk)" d="M16 10 39 4Q43 27 56 51L48 46 43 55Z"/>
      <path fill="url(#it-ivory)" stroke="#f4cc6b" stroke-width="1.5" d="M17 6H45Q39 26 47 56L39 54 36 59 33 56 19 59Q14 31 17 6Z"/>
      <path fill="none" stroke="#c6541a" d="M20 9H41Q37 27 43 52H22Q17 26 20 9Z"/>
      <path fill="none" stroke="#b8250c" stroke-width="2.6" d="M22 15 39 13M24 14V20M30 11V23L24 28 26 31 36 22 32 39 24 33M35 14V19M21 24 39 40M22 41 38 33"/>
      <path fill="#c22a12" d="M28 43H38V51H28Z"/><path stroke="#ffe288" d="M30 45H36V49H34V46M31 45V49"/>
      <path fill="url(#it-brass)" stroke="#6f4117" d="M14 4H48V9H14Z"/>
    </g>
  </symbol>
  <symbol id="goods-elixir" viewBox="0 0 64 64">
    <path fill="url(#it-gilt)" d="M16 42 13 59H19L25 47H40L47 59H52L47 42ZM17 22Q4 15 5 29L14 42 17 36Q3 23 17 27ZM47 22Q60 15 59 29L50 42 47 36Q61 23 47 27Z"/>
    <path fill="#33251f" stroke="url(#it-brass)" stroke-width="3.5" d="M13 29H51Q57 53 32 53T13 29Z"/>
    <path fill="url(#it-brass)" d="M9 26Q31 22 55 26L52 33H12ZM18 35 26 39 32 34 38 39 46 35 44 42 32 49 20 42Z"/>
    <path fill="url(#it-ruby)" d="M32 36 37 41 32 47 27 41Z"/>
    <path fill="#fc8421" d="M18 26Q14 20 22 11L22 20Q30 17 31 1L38 14 44 9Q51 21 44 26Z"/>
    <circle cx="32" cy="16" r="10" fill="url(#it-amber)" stroke="#fff5ad" stroke-width="2"/>
    <path fill="#ffffc6" d="M12 27Q32 23 52 27L32 29Z"/><use href="#it-spark" x="26" y="10"/>
  </symbol>
  <symbol id="goods-revive" viewBox="0 0 64 64">
    <path fill="#c357a3" stroke="#ffc7f1" d="M9 22Q25 24 32 43 39 24 55 22 53 46 32 50 11 46 9 22Z"/>
    <circle cx="32" cy="19" r="13" fill="url(#it-ruby)" stroke="#ffb89b" stroke-width="2"/>
    <path fill="#ff96b8" d="M2 35Q21 31 32 50 43 31 62 35 49 57 32 51 15 57 2 35Z"/>
    <path fill="#ffdee9" d="M12 28Q26 29 32 50 38 29 52 28 48 49 32 51 16 49 12 28Z"/>
    <path fill="#b82a62" d="M17 33Q26 36 32 50 38 36 47 33 43 48 32 50 21 48 17 33Z"/>
    <path fill="#fff4d6" d="M32 24Q48 41 32 51 16 41 32 24Z"/><path fill="#ef79a4" d="M32 29Q42 41 32 49Z"/>
    <path fill="url(#it-gilt)" d="M11 52Q23 52 32 49 41 52 53 52 30 66 11 52Z"/>
    <use href="#it-spark" x="25" y="12"/><use href="#it-spark" x="49" y="12"/>
  </symbol>

  <!-- Scripture Hall. Dyed silk, thread binding, ivory page block.
       Each cover carries a distinct mark as well as a different dye. -->
  <defs>
    <g id="it-manual" transform="rotate(11 32 32)">
      <path fill="url(#it-ivory)" stroke="#48321b" stroke-width="2" d="M12 8H54V58H12Z"/>
      <path stroke="#754d27" fill="none" d="M52 11V56H13M49 14V54H13"/>
      <path fill="currentColor" stroke="#17161b" stroke-width="2" d="M10 5H50V53H10Z"/>
      <path fill="url(#it-shade)" d="M10 5H50V53H10Z"/>
      <path fill="none" stroke="#ffde94" stroke-width="1.35" d="M12 7H48V51H12Z"/>
      <path fill="#1b1413" fill-opacity=".65" d="M42 6H50V52H42Z"/>
      <path fill="none" stroke="#ffe3a5" stroke-width="2.1" d="M44 10V48M43 11H53M43 20H53M43 29H53M43 38H53M43 47H53"/>
      <path fill="url(#it-gilt)" d="M14 17V9H22L18 12H21V15H17ZM40 17V9H32L36 12H33V15H37ZM14 41V49H22L18 46H21V43H17ZM40 41V49H32L36 46H33V43H37Z"/>
      <circle cx="27" cy="29" r="13" fill="#110b0c" fill-opacity=".55" stroke="#f1ba67" stroke-width="1.2"/>
      <path fill="#fce6ae" d="M24 13 27 10 30 13 27 16ZM24 45 27 42 30 45 27 48Z"/>
      <path fill="#db361e" d="M18 54H24V64L21 60 18 64Z"/>
    </g>
  </defs>
  <symbol id="goods-bookAtk" viewBox="0 0 64 64">
    <use href="#it-manual" color="#bc3e18"/>
    <path fill="url(#it-gilt)" stroke="#471a0a" d="M17 26 19 19 23 19V25L25 17H29L28 25 30 18 34 20 32 26 35 21 38 23 35 30 31 34 30 38 20 37V34Z"/>
    <path fill="#fff1bc" stroke="#7b3816" stroke-width="1.5" d="M18 33 16 27 20 24 30 26 28 30 24 30 26 35Z"/>
  </symbol>
  <symbol id="goods-bookHp" viewBox="0 0 64 64">
    <use href="#it-manual" color="#a31944"/>
    <path fill="url(#it-ruby)" stroke="#fff5bc" stroke-width="2" d="M27 38C8 25 20 13 28 23 36 14 45 27 27 38Z"/>
    <path fill="#ffd4b7" d="M20 26 22 22 26 23Z"/>
  </symbol>
  <symbol id="goods-bookSpd" viewBox="0 0 64 64">
    <use href="#it-manual" color="#376780"/>
    <path fill="url(#it-ivory)" stroke="#fffbdc" d="M17 21 38 19 33 24 20 25ZM15 29 34 25 30 30 19 32ZM20 35 30 32 27 37Z"/>
  </symbol>
  <symbol id="goods-bookCrit" viewBox="0 0 64 64">
    <use href="#it-manual" color="#8c4d93"/>
    <path fill="#ffe894" d="M33 15 31 25 39 26 29 30 24 41 23 31 15 31 25 25Z"/>
    <path fill="#fffceb" d="M18 18 27 25 36 20 31 28 37 36 27 31 18 37 23 28Z"/>
  </symbol>
  <symbol id="goods-bookQi" viewBox="0 0 64 64">
    <use href="#it-manual" color="#1947a0"/>
    <path fill="#8ee4ff" stroke="#e5ffff" d="M18 33C13 19 35 12 37 26 32 19 24 22 27 27 33 37 36 27 38 26 39 38 21 44 20 31 23 35 29 35 27 31 24 26 20 25 18 33Z"/>
  </symbol>
  <symbol id="goods-bookStep" viewBox="0 0 64 64">
    <use href="#it-manual" color="#148566"/>
    <path fill="#b9ffcc" stroke="#f2ffef" d="M15 31Q24 30 27 17L29 24 36 29 29 30Q26 39 17 36L26 31Z"/>
    <path fill="#fff" d="M27 38 37 31 37 35Z"/>
  </symbol>
  <symbol id="goods-bookDef" viewBox="0 0 64 64">
    <use href="#it-manual" color="#59637b"/>
    <path fill="url(#it-steel)" stroke="#fffce5" stroke-width="1.8" d="M18 22 28 18 37 23Q37 32 26 38 17 32 18 22Z"/>
    <path fill="#183253" d="M28 21 34 24Q34 30 26 35Z"/>
  </symbol>

  <!-- Armoury -->
  <defs>
    <g id="it-hilt">
      <path fill="#792623" stroke="#351311" stroke-width="2" d="M5 55 21 39 26 44 10 60Z"/>
      <path stroke="url(#it-brass)" stroke-width="2" d="M7 53 12 58M10 50 15 55M13 47 18 52M16 44 21 49M19 41 24 46"/>
      <path fill="url(#it-brass)" stroke="#7d4112" d="M3 53 7 51 14 58 12 62H6L3 59Z"/>
      <path fill="#fff7b1" d="M5 54 9 54 6 58Z"/>
    </g>
  </defs>
  <symbol id="goods-sword" viewBox="0 0 64 64">
    <use href="#it-hilt"/>
    <path fill="url(#it-steel)" stroke="#c3f5ff" stroke-width="1.8" d="M16 37 46 8 61 3 55 18 27 48Z"/>
    <path fill="#e9ffff" d="M17 36 46 9 60 4 20 44Z"/>
    <path fill="#4f8baa" d="M22 39 46 13 59 5 40 25Z"/>
    <path fill="#23466c" d="M25 41 59 5 46 23 29 43Z"/>
    <path fill="#c1f8ff" d="M29 43 55 16 27 47Z"/>
    <path fill="url(#it-brass)" stroke="#703a11" stroke-width="1.4" d="M8 24 21 35 31 33 29 43 41 56 29 53 20 46 11 36Z"/>
    <path fill="#fff3ac" d="M10 27 20 37 17 38ZM27 47 36 53 28 51Z"/>
    <circle cx="22" cy="42" r="5" fill="url(#it-sky)" stroke="#5c390e" stroke-width="1.8"/>
    <use href="#it-spark" transform="translate(42 14) scale(1.2)"/>
  </symbol>
  <symbol id="goods-mace" viewBox="0 0 64 64">
    <use href="#it-hilt"/>
    <path fill="url(#it-brass)" stroke="#431f10" stroke-width="1.5" d="M13 44 49 8 56 15 20 51Z"/>
    <path fill="url(#it-steel)" stroke="#1b1622" d="M19 20 35 6 49 9 59 3 56 16 58 29 45 44 32 44 19 32Z"/>
    <path fill="url(#it-brass)" stroke="#583314" stroke-width="1.5" d="M18 14 31 15 36 4 44 6 49 16 60 20 60 29 49 36 50 46 36 40 27 31Z"/>
    <path fill="#724425" d="M21 17 32 18 38 8 33 30 26 32ZM39 35 57 24 47 35 47 42Z"/>
    <path fill="url(#it-steel)" stroke="#ffe4a2" stroke-width="1.6" d="M22 37 35 17 51 12 48 27 28 43Z"/>
    <path fill="#fff1cf" d="M23 37 36 18 50 13 38 23Z"/>
    <path fill="url(#it-brass)" stroke="#53260f" d="M17 29 24 30 36 41 36 49 26 45 18 37Z"/>
    <use href="#it-spark" x="34" y="16"/>
  </symbol>
  <symbol id="goods-fang" viewBox="0 0 64 64">
    <path fill="none" stroke="url(#it-silk)" stroke-width="5" d="M26 21C9 30 8 4 34 8Q55 5 48 31L42 40"/>
    <path fill="url(#it-ivory)" stroke="#f7c283" stroke-width="1.4" d="M22 19 49 30C47 49 21 59 6 58 19 48 26 34 22 19Z"/>
    <path fill="#9e1719" d="M6 58Q14 53 19 43L18 49 29 42 16 55Z"/>
    <path fill="#876045" d="M16 54Q34 44 34 27L45 31Q40 47 16 54Z"/>
    <path fill="url(#it-brass)" stroke="#5d2619" stroke-width="1.4" d="M21 23 23 12 31 12 39 6 43 14 54 17 48 33 37 31 29 36 26 27Z"/>
    <path fill="#712119" d="M25 16 31 19 35 30 30 27ZM49 20 45 29 40 29Z"/>
    <path fill="url(#it-ruby)" stroke="#ffe6b4" stroke-width="1.6" d="M32 19 41 13 46 22 36 29Z"/>
    <path fill="url(#it-ruby)" stroke="#ff8e62" d="M46 37C44 43 36 51 46 53 55 51 49 43 46 37Z"/>
    <use href="#it-spark" x="36" y="17"/>
  </symbol>
  <symbol id="goods-bell" viewBox="0 0 64 64">
    <g transform="rotate(18 32 32)">
      <circle cx="32" cy="10" r="6" fill="none" stroke="url(#it-brass)" stroke-width="4"/>
      <use href="#it-knot" transform="translate(39 15) rotate(-73) scale(1.18)"/>
      <path fill="url(#it-brass)" stroke="#713813" stroke-width="1.8" d="M9 45C20 33 10 16 29 14H35C54 16 44 33 55 45L32 52Z"/>
      <path fill="#7b3611" d="M17 29Q30 23 47 29V34Q33 29 17 34Z"/>
      <path fill="#ffec95" d="M18 28Q32 22 46 28L32 26ZM17 34Q32 28 47 34L32 32Z"/>
      <path fill="url(#it-jade)" stroke="#623812" stroke-width="1.6" d="M32 24 38 30 32 38 26 30Z"/>
      <ellipse cx="32" cy="46" rx="23" ry="6" fill="#3b2215" stroke="url(#it-brass)" stroke-width="3.5"/>
      <circle cx="32" cy="51" r="6.5" fill="url(#it-amber)" stroke="#703d14"/>
      <path fill="url(#it-gilt)" d="M24 11H40V17H24Z"/>
      <use href="#it-spark" x="23" y="22"/>
    </g>
  </symbol>
  <symbol id="goods-charm" viewBox="0 0 64 64">
    <path stroke="url(#it-silk)" stroke-width="4" d="M27 20 26 9Q33-3 38 9L37 20" fill="none"/>
    <use href="#it-knot" transform="translate(32 46) scale(.98)"/>
    <circle cx="32" cy="30" r="20" fill="url(#it-jade)" stroke="url(#it-brass)" stroke-width="3"/>
    <circle cx="32" cy="30" r="11" fill="#07443c" stroke="#dcffcd" stroke-width="2"/>
    <path fill="none" stroke="#edbd6d" stroke-width="2" d="M32 15 23 42 46 25H18L41 42Z"/>
    <g stroke="#50280c" stroke-width="1.5">
      <circle cx="32" cy="15" r="5" fill="url(#it-ruby)"/>
      <circle cx="17" cy="25" r="4.6" fill="url(#it-ivory)"/>
      <circle cx="47" cy="25" r="4.6" fill="url(#it-amber)"/>
      <circle cx="23" cy="42" r="4.6" fill="url(#it-sky)"/>
      <circle cx="41" cy="42" r="4.6" fill="url(#it-jade)"/>
    </g>
    <use href="#it-spark" x="20" y="16"/>
  </symbol>
  <symbol id="goods-armor" viewBox="0 0 64 64">
    <path fill="url(#it-silk)" stroke="#c47237" d="M11 16 25 7 32 17 39 7 53 16 48 41 54 55 32 61 10 55 16 41Z"/>
    <path fill="url(#it-brass)" stroke="#4a240b" d="M9 19 23 9 32 16 41 9 55 19 46 42 32 49 18 42Z"/>
    <path fill="#6f2615" d="M16 18 31 25 48 17 44 36 32 43 20 36Z"/>
    <path fill="url(#it-amber)" d="M14 22 32 28 50 22 46 30 32 36 18 30ZM17 32 32 38 47 32 45 37 32 44 19 37Z"/>
    <path fill="url(#it-brass)" stroke="#5a3617" stroke-width="1.5" d="M3 28 9 12 23 7 20 19 12 28ZM61 28 55 12 41 7 44 19 52 28ZM14 40 32 44 50 40 49 47 32 51 15 47Z"/>
    <path fill="#fce8a2" d="M6 21 9 14 20 9 16 14ZM58 21 55 14 44 9 48 14ZM25 7 32 14 39 7 41 13 32 21 23 13Z"/>
    <path fill="url(#it-brass)" d="M13 50 19 51 18 56 10 54ZM22 52 30 53 30 60 21 58ZM35 53 42 52 43 58 35 60ZM45 51 51 50 54 54 46 56Z"/>
    <path fill="url(#it-ruby)" stroke="#ffe298" stroke-width="2" d="M32 22 39 29 32 38 25 29Z"/>
    <use href="#it-spark" x="17" y="12"/>
  </symbol>
  <symbol id="goods-thorn" viewBox="0 0 64 64">
    <path fill="url(#it-steel)" stroke="#34203a" d="M11 28 3 13 17 18 20 3 31 18 45 3 47 18 61 13 53 30 63 32 50 38 48 54 32 60 16 54 14 38 1 32Z"/>
    <path fill="#43306c" stroke="#c899ff" stroke-width="1.6" d="M11 24 20 14 32 22 44 14 53 24 45 40 47 52 32 58 17 52 19 40Z"/>
    <path fill="url(#it-steel)" d="M17 28 32 37 47 28 44 35 32 45 20 35ZM17 39 32 47 47 39 45 46 32 52 19 46ZM16 50 32 54 48 50 46 55 32 59 18 55Z"/>
    <path fill="url(#it-steel)" stroke="#d2d2f6" stroke-width="1.2" d="M6 29 15 17 25 21 20 33ZM58 29 49 17 39 21 44 33Z"/>
    <path fill="#edf5ff" d="M10 23 6 15 16 21ZM16 18 20 6 22 20ZM54 23 58 15 48 21ZM48 18 44 6 42 20Z"/>
    <path fill="#7e4eda" stroke="#dce5fc" stroke-width="2" d="M32 20 41 27 32 38 23 27Z"/>
    <path fill="#ffcfff" d="M32 21 25 26 33 31Z"/>
  </symbol>
  <symbol id="goods-boots" viewBox="0 0 64 64">
    <path fill="url(#it-steel)" stroke="#102737" stroke-width="2" d="M21 8H48L42 38 27 49H7Q5 41 18 37L25 31Z"/>
    <path fill="#155265" d="M25 15H42L29 41 9 45 16 40 27 33Z"/>
    <path fill="#112c40" stroke="#b9f1ff" stroke-width="1.6" d="M33 9 57 11 48 36 50 52 40 56 37 53Q13 63 7 52L9 46Q19 49 33 34Z"/>
    <path fill="url(#it-sky)" d="M38 18 53 15 45 35 35 38Z"/>
    <path fill="url(#it-steel)" d="M34 24 51 21 49 26 34 29ZM32 31 49 29 47 33 31 36ZM9 47 19 46 25 54 15 55Z"/>
    <path fill="url(#it-brass)" stroke="#442e0d" d="M31 8 59 10 56 17 32 15ZM27 38 33 34 48 36 47 41 36 40 31 45Z"/>
    <path fill="#8bebff" d="M5 25Q17 31 33 25L25 30 10 29ZM1 34 22 32 15 36Z"/>
    <path fill="#eddb93" d="M8 52Q19 57 49 48L50 53 41 56 37 54Q18 63 8 55Z"/>
    <use href="#it-spark" x="39" y="15"/>
  </symbol>
  <symbol id="goods-vase" viewBox="0 0 64 64">
    <path fill="url(#it-sky)" stroke="#bafaf8" stroke-width="1.5" d="M21 6H43Q31 18 44 27 58 41 40 55H24Q6 41 20 27 33 18 21 6Z"/>
    <path fill="url(#it-brass)" stroke="#66341d" d="M20 4H44V9H20ZM24 16H40V20H24ZM20 26Q32 23 44 26L47 30Q32 27 17 30ZM22 54H42L45 59H19Z"/>
    <path fill="#e2fff8" d="M16 33Q32 30 48 33C53 52 11 57 16 33Z"/>
    <path fill="#195492" d="M20 44Q26 45 31 37L28 32 34 35Q41 33 43 37L35 38 36 43 32 40Q28 46 20 44Z"/>
    <path fill="#fff" d="M23 29 29 20 27 28ZM17 42Q15 34 23 32L20 43Z"/>
    <use href="#it-knot" transform="translate(39 18) rotate(-38) scale(1.15)"/>
    <use href="#it-spark" x="23" y="29"/>
  </symbol>
  <symbol id="goods-basin" viewBox="0 0 64 64">
    <path fill="url(#it-brass)" stroke="#713915" stroke-width="2" d="M20 48H44L48 57H16ZM5 29H59Q55 53 32 53T5 29Z"/>
    <ellipse cx="32" cy="29" rx="28" ry="8" fill="#663013" stroke="url(#it-gilt)" stroke-width="3"/>
    <g fill="url(#it-amber)" stroke="#9b4c0a" stroke-width="1.4">
      <circle cx="19" cy="24" r="9"/><circle cx="34" cy="20" r="10"/><circle cx="47" cy="25" r="8"/>
    </g>
    <path fill="#b55d13" d="M15 22 21 20 23 26 17 28ZM30 17H37V24H30ZM44 21 51 24 49 30 42 27Z"/>
    <path fill="url(#it-gilt)" d="M10 28Q18 32 27 27L38 26 48 31 55 29Q48 36 32 35T10 28Z"/>
    <path fill="#681b09" d="M10 37 26 40 32 37 38 40 54 37 47 45 33 50 17 45Z"/>
    <path fill="url(#it-amber)" stroke="#fff29f" d="M23 29Q31 18 40 29L39 33H24ZM25 44 32 38 39 44 32 50Z"/>
    <use href="#it-spark" transform="translate(39 12) scale(1.4)"/><use href="#it-spark" x="17" y="24"/>
  </symbol>
  <symbol id="goods-gourd" viewBox="0 0 64 64">
    <g transform="rotate(22 32 32)">
      <path fill="url(#it-brass)" stroke="#783b0d" d="M26 2H38L37 10H27Z"/>
      <circle cx="32" cy="19" r="12" fill="url(#it-jade)" stroke="#acb349" stroke-width="1.7"/>
      <ellipse cx="32" cy="42" rx="18" ry="17" fill="url(#it-jade)" stroke="#d4ce6a" stroke-width="1.7"/>
      <path fill="url(#it-silk)" d="M18 25Q32 30 46 25V32Q32 37 18 32Z"/>
      <path fill="url(#it-brass)" d="M23 6H41V10H23ZM21 26Q32 28 44 26L42 29H22ZM19 49Q32 59 47 48 33 64 19 49Z"/>
      <path fill="#174c30" stroke="#fae895" stroke-width="1.6" d="M23 42 32 34 41 42 32 52Z"/>
      <path fill="#e5ffae" d="M28 42Q33 41 37 37L33 45 28 47Z"/>
      <use href="#it-knot" transform="translate(44 29) rotate(-36) scale(1.2)"/>
      <use href="#it-spark" x="24" y="16"/>
    </g>
  </symbol>
</svg>
`,
  r = '/assets/reliefs-8kR63rma.webp';
const p = [
    'mp-caibang',
    'mp-thieulam',
    'mp-vodang',
    'mp-ngami',
    'mp-ngudoc',
    'mp-thienvuong',
    'mp-hoason',
    'mp-thanhthanh',
    'goods-hpPot',
    'goods-mpPot',
    'goods-cure',
    'goods-recall',
    'goods-elixir',
    'goods-revive',
    'goods-bookAtk',
    'goods-bookHp',
    'goods-bookSpd',
    'goods-bookCrit',
    'goods-bookQi',
    'goods-bookStep',
    'goods-bookDef',
    'goods-sword',
    'goods-mace',
    'goods-fang',
    'goods-bell',
    'goods-charm',
    'goods-armor',
    'goods-thorn',
    'goods-boots',
    'goods-vase',
    'goods-basin',
    'goods-gourd',
    'caibang-0',
    'caibang-1',
    'caibang-2',
    'caibang-3',
    'caibang-4',
    'caibangBong-0',
    'caibangBong-1',
    'caibangBong-2',
    'caibangBong-3',
    'caibangBong-4',
    'thieulam-0',
    'thieulam-1',
    'thieulam-2',
    'thieulam-3',
    'thieulam-4',
    'thieulamQuyen-0',
    'thieulamQuyen-1',
    'thieulamQuyen-2',
    'thieulamQuyen-3',
    'thieulamQuyen-4',
    'vodang-0',
    'vodang-1',
    'vodang-2',
    'vodang-3',
    'vodang-4',
    'vodangKhi-0',
    'vodangKhi-1',
    'vodangKhi-2',
    'vodangKhi-3',
    'vodangKhi-4',
    'ngami-0',
    'ngami-1',
    'ngami-2',
    'ngami-3',
    'ngami-4',
    'ngamiKiem-0',
    'ngamiKiem-1',
    'ngamiKiem-2',
    'ngamiKiem-3',
    'ngamiKiem-4',
    'ngudoc-0',
    'ngudoc-1',
    'ngudoc-2',
    'ngudoc-3',
    'ngudoc-4',
    'ngudocDao-0',
    'ngudocDao-1',
    'ngudocDao-2',
    'ngudocDao-3',
    'ngudocDao-4',
    'thienvuong-0',
    'thienvuong-1',
    'thienvuong-2',
    'thienvuong-3',
    'thienvuong-4',
    'thienvuongThuong-0',
    'thienvuongThuong-1',
    'thienvuongThuong-2',
    'thienvuongThuong-3',
    'thienvuongThuong-4',
    'hoason-0',
    'hoason-1',
    'hoason-2',
    'hoason-3',
    'hoason-4',
    'hoasonKhi-0',
    'hoasonKhi-1',
    'hoasonKhi-2',
    'hoasonKhi-3',
    'hoasonKhi-4',
    'thanhthanh-0',
    'thanhthanh-1',
    'thanhthanh-2',
    'thanhthanh-3',
    'thanhthanh-4',
    'thanhthanhXoa-0',
    'thanhthanhXoa-1',
    'thanhthanhXoa-2',
    'thanhthanhXoa-3',
    'thanhthanhXoa-4',
    'dash',
  ],
  s = new URLSearchParams(location.search).get('hud') !== 'gold',
  h = new Map(p.map((t, o) => [t, `${(100 * (o % 11)) / 10}% ${(100 * Math.floor(o / 11)) / 10}%`]));
function c(t, o) {
  const l = t.firstElementChild,
    e = h.get(o);
  !s || !l || !e || (l.classList.add('relief'), l.style.setProperty('--cell', e));
}
const i = new Map(),
  f = new Map();
function M(t) {
  if ((t.classList.toggle('iron', s), s)) {
    const o = new Image();
    ((o.onload = () => {
      (t.style.setProperty('--reliefs', `url("${r}")`),
        t.style.setProperty('--sheet-size', '1100% 1100%'),
        t.classList.add('cast'));
    }),
      (o.src = r));
  }
  t.insertAdjacentHTML('afterbegin', a + d);
  for (const { id: o } of t.querySelectorAll('symbol[id^="mp-"]'))
    i.set(o.slice(3), `<use href="#${o}" width="32" height="32"/>`);
  for (const { id: o } of t.querySelectorAll('symbol[id^="goods-"]'))
    f.set(
      o.slice(6),
      `<svg class="it-svg" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><use href="#${o}" width="64" height="64"/></svg>`,
    );
}
function u(t) {
  return i.get(t);
}
function b(t) {
  return f.get(t);
}
const n = {
  easy: 'M11 12Q6 10 8 4L12 8Z',
  hard: 'M12 10C6 11 3 8 1 4Q0 15 11 15Z',
  vhard: 'M12 11L7 7 3 1Q0 11 9 16L8 11Z',
};
function m(t) {
  if (!Object.hasOwn(n, t)) return '';
  const o = t === 'vhard',
    l = `
    <path fill="#ffdf93" stroke="#251505" stroke-width="1" d="${n[t]}"/>
    <path fill="#e6b962" d="M10 13 2 12Q3 18 10 18L13 26 16 28V8L11 9Z"/>
    <path fill="#704222" d="M16 8 10 12 14 18 16 23Z"/>
    <path fill="#110e0d" d="M9 14 15 16 13 19 10 17Z"/>
    <path fill="${o ? '#ff6331' : '#fff4c9'}" d="M10.5 15.5 14 16.4 13 17.4Z"/>`;
  return `<svg class="diff-svg" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
    ${l}<g transform="translate(32 0) scale(-1 1)">${l}</g>
    <path fill="#fff1b5" d="M16 7 19 11 16 15 13 11Z"/>
    <path fill="#362216" stroke="#edc77d" stroke-width="1.6" d="M12 21Q16 19 20 21L21 25 16 28 11 25Z"/>
    <path fill="#ffdf96" d="M12 22 15 23 14 24ZM20 22 17 23 18 24Z"/>
    ${o ? '<circle cx="16" cy="27" r="3.5" fill="none" stroke="#ffed9d" stroke-width="1.8"/><path fill="#fff1b5" d="M8 20 10 28 12 23ZM24 20 22 28 20 23ZM13 5 16 1 19 5 16 7Z"/>' : ''}
  </svg>`;
}
export { u as crest, m as diffIconSVG, s as iron, b as itemIconSVG, M as mount, c as relief };
