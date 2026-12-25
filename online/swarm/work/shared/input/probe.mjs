// Quick facts about Chromium inside an ONVO-like sandbox: pointer lock with and without permission, gamepad, vibrate.
import { withBrowser } from '/home/games/online/testkit/browser.mjs';
await withBrowser(async (browser) => {
  for (const sandbox of ['allow-scripts', 'allow-scripts allow-pointer-lock']) {
    const page = await browser.newPage({ viewport: { width: 600, height: 400 } });
    page.on('console', (m) => console.log('   console', m.type(), m.text().slice(0, 170)));
    await page.setContent(`<iframe id=game sandbox="${sandbox}" style="position:fixed;inset:0;width:100%;height:100%;border:0"></iframe>`);
    await page.evaluate(() => {
      const f = document.getElementById('game');
      f.srcdoc = `<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:"><body style="margin:0"><div id=s style="height:100vh;background:#234"></div><script>
        const log=[]; window.log=log;
        s.addEventListener('pointerdown', async (e)=>{ log.push('down '+e.pointerType+' '+e.isPrimary);
          try { const p=s.requestPointerLock(); log.push('returned '+(p&&p.constructor.name)); await p; log.push('ok'); } catch(err){ log.push('rejected '+err.name+': '+err.message); } });
        document.addEventListener('pointerlockchange',()=>log.push('change '+!!document.pointerLockElement));
        document.addEventListener('pointerlockerror',()=>log.push('error event'));
        for (const t of ['pointermove','mousemove','pointerup','mouseup','mousedown']) document.addEventListener(t,(e)=>log.push(t+' '+e.movementX+' b'+e.buttons));
        try { log.push('pads '+navigator.getGamepads().length); } catch(e){ log.push('pads '+e.name); }
      </script>`;
    });
    await page.waitForTimeout(1200);
    await page.mouse.move(100, 100);
    await page.mouse.down(); await page.waitForTimeout(150);
    await page.mouse.move(130, 110); await page.mouse.up();
    await page.mouse.move(180, 110); await page.mouse.down(); await page.waitForTimeout(100); await page.mouse.up();
    await page.waitForTimeout(150);
    const frame = page.frames()[1];
    console.log(sandbox, await frame.evaluate(() => window.log.join(' | ')));
    await page.close();
  }
}, { seconds: 40 });
