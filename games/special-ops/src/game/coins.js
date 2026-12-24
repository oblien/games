// coins.js: how coins look wherever they are shown.
//
// Exported API
//   coinIcon() -> <svg>                     the coin
//   coinText(n) -> '1 250'
//   price(n) -> <span class="c-coins">      the coin and the figure
//   payStrip({ coins, rows }) -> element    what a match paid, on the result's screen (armoury.js earn)

const NS = 'http://www.w3.org/2000/svg';

export function coinIcon() {
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('class', 'c-coin');
  s.setAttribute('aria-hidden', 'true');
  s.innerHTML = '<circle cx="12" cy="12" r="10.5" fill="#B9822B"/><circle cx="12" cy="11.4" r="9.9" fill="#FFD067"/><circle cx="12" cy="11.4" r="7.6" fill="none" stroke="#B9822B" stroke-width="1.1"/>'
    + '<path d="M12 6.4l4.3 2.4v4.2c0 2-1.8 3.2-4.3 4.2-2.500-1-4.300-2.200-4.300-4.200V8.800Z" fill="#B9822B"/><path d="M9.600 11.400l1.800 1.800 3.200-3.300" fill="none" stroke="#FFE7A8" stroke-width="1.500"/>';
  return s;
}

export const coinText = (n) => String(Math.max(0, Math.round(n || 0))).replace(/\B(?=(\d{3})+$)/g, ' ');

export function price(n) {
  const e = document.createElement('span');
  e.className = 'c-coins';
  const b = document.createElement('b');
  b.textContent = coinText(n);
  e.append(coinIcon(), b);
  return e;
}

export function payStrip(pay) {
  const e = document.createElement('div');
  e.className = 'c-pay';
  const head = document.createElement('div');
  head.className = 'hd';
  const l = document.createElement('span');
  l.textContent = 'Coins earned';
  const sum = price(pay.coins);
  sum.classList.add('sum');
  head.append(l, sum);
  const rows = document.createElement('ul');
  for (const [text, n] of pay.rows) {
    const li = document.createElement('li');
    const t = document.createElement('span');
    t.textContent = text;
    const b = document.createElement('b');
    b.textContent = '+' + coinText(n);
    li.append(t, b);
    rows.append(li);
  }
  e.append(head, rows);
  return e;
}
