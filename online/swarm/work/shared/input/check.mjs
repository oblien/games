// Tiny checker: collects every failure instead of stopping at the first one.
export function checker(title) {
  let good = 0; const bad = [];
  const ok = (value, name, detail) => { if (value) good++; else { bad.push(name); console.log('  FAIL ' + name + (detail === undefined ? '' : '  ' + JSON.stringify(detail).slice(0, 420))); } };
  return {
    ok,
    near: (a, b, tol, name) => ok(Math.abs(a - b) <= tol, name, { got: a, want: b, tol }),
    eq: (a, b, name) => ok(JSON.stringify(a) === JSON.stringify(b), name, { got: a, want: b }),
    done() { console.log(`${title}: ${good} passed, ${bad.length} failed`); if (bad.length) process.exitCode = 1; },
  };
}
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
