// shared runner for the behaviour tests
import { withBrowser } from '/home/games/online/testkit/browser.mjs';
import { build } from '/home/games/node_modules/esbuild/lib/main.js';
const HERE = '/tmp/claude-0/s/473610495019/scratchpad/work/shared/stage/b';
let html;
export async function page(fn, { width = 1280, height = 720, touch = false, seconds = 58, label = 'stage-behave', context = {}, csp, all } = {}) {
  if (!html) {
    const out = await build({ entryPoints: [HERE + '/page.js'], bundle: true, format: 'iife', write: false, target: 'es2022', logLevel: 'error', absWorkingDir: '/' });
    html = (csp) => '<!doctype html><meta charset="utf-8">' + (csp ? '<meta http-equiv="Content-Security-Policy" content="' + csp + '">' : '') + '<meta name="viewport" content="width=device-width,initial-scale=1"><body style="margin:0;overflow:hidden;background:#456"><canvas id="scene" style="position:fixed;inset:0;width:100%;height:100%"></canvas><div id="root" style="position:fixed;inset:0"></div><script>' + out.outputFiles[0].text.replace(/<\/script/g, '<\\/script') + '</script>';
  }
  const problems = [];
  await withBrowser(async (browser) => {
    const open = async (o = {}) => {
      const ctx = await browser.newContext({ viewport: { width: o.width ?? width, height: o.height ?? height }, hasTouch: o.touch ?? touch, isMobile: o.touch ?? touch, ...context, ...o.context });
      const p = await ctx.newPage();
      p.on('pageerror', (e) => problems.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
      p.on('console', (m) => ['error', 'warning'].includes(m.type()) && problems.push('CONSOLE ' + m.text()));
      await p.setContent(html(o.csp ?? csp));
      return p;
    };
    if (all) await fn(open, browser);
    else await fn(await open(), browser);
  }, { seconds, label });
  return problems;
}
let failed = 0, passed = 0;
export function check(name, ok, detail = '') {
  ok ? passed++ : failed++;
  console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok && !detail ? '' : detail ? '  ' + (typeof detail === 'string' ? detail : JSON.stringify(detail)) : ''));
}
export function finish(problems = []) {
  for (const p of [...new Set(problems)]) console.log('PROBLEM', p.slice(0, 400));
  console.log(passed + ' passed, ' + failed + ' failed, ' + problems.length + ' page problems');
  if (failed || problems.length) process.exitCode = 1;
}
