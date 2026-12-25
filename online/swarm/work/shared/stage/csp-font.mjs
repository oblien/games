import { withBrowser } from '/home/games/online/testkit/browser.mjs';
import { readFileSync } from 'node:fs';
const ttf = readFileSync('/usr/share/fonts/truetype/freefont/FreeMonoBold.ttf').toString('base64');
const code = `
(async()=>{
  const out = {};
  const bin = Uint8Array.from(atob('${ttf}'), c=>c.charCodeAt(0));
  try { const f = new FontFace('BufFont', bin.buffer); await f.load(); document.fonts.add(f); out.buffer = f.status + ' ' + document.fonts.check('20px BufFont'); } catch(e){ out.buffer = 'ERR '+e; }
  try { const f = new FontFace('UrlFont', 'url(data:font/ttf;base64,${ttf.slice(0, 40)})'); await f.load(); out.data = f.status; } catch(e){ out.data = 'ERR '+e; }
  const s = document.createElement('span'); s.textContent='WWWiii'; s.style.cssText='font:40px BufFont,serif;position:absolute'; document.body.append(s);
  const t = document.createElement('span'); t.textContent='WWWiii'; t.style.cssText='font:40px serif;position:absolute'; document.body.append(t);
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  out.widths = [s.offsetWidth, t.offsetWidth];
  try { const sh = new CSSStyleSheet(); sh.replaceSync('body{color:red}'); document.adoptedStyleSheets=[sh]; out.adopted = getComputedStyle(document.body).color; } catch(e){ out.adopted='ERR '+e; }
  try { const st = document.createElement('style'); st.textContent='body{background:rgb(1,2,3)}'; document.head.append(st); out.style = getComputedStyle(document.body).backgroundColor; } catch(e){ out.style='ERR '+e; }
  const im = new Image(); im.src='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"><rect width="9" height="9"/></svg>'); await im.decode().then(()=>out.svg=im.width).catch(e=>out.svg='ERR '+e);
  parent.postMessage(out,'*');
})();`;
await withBrowser(async (browser) => {
  const page = await browser.newPage();
  page.on('console', m => console.log('console', m.text()));
  const res = await page.evaluate((code) => new Promise((done) => {
    window.addEventListener('message', (e) => done(e.data));
    const f = document.createElement('iframe'); f.setAttribute('sandbox', 'allow-scripts');
    const key = 'abc123';
    f.srcdoc = '<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'nonce-' + key + '\'; style-src \'unsafe-inline\'; img-src data:; connect-src \'none\'; base-uri \'none\'; form-action \'none\'"><body style="margin:0"><script nonce="' + key + '">' + code + '<' + '/script>';
    document.body.append(f);
  }), code);
  console.log(res);
}, { seconds: 40 });
