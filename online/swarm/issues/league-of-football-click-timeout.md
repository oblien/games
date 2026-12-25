# testkit/lab.mjs click(): "not on screen" for a visible button when the machine is busy

**What:** `click()` asks for `boundingBox({ timeout: 1000 })` and treats a timeout like a missing button. At load 70 with `draw: 'first'` one call took 780 ms without drawing and
over 1000 ms with it, so `click(/practice/i, { timeout: 20000 })` failed for 20 s with "not on screen" although the button was visible (checked with getBoundingClientRect in the page).

**Repro:** league-of-football, one solo desktop page, `draw: 'first'`, click "Practice with bots" on the title while other teams render.

**Suggested fix:** raise the inner timeouts to about 4000 ms, or report "page too slow" separately from "not on screen".

**Workaround in league-of-football:** `await p.eval(() => __qa.tap('practice'))` for pictures. Real clicks stay in `test/online.mjs`, which does not draw.

**Status (manager, 05:20):** fixed in testkit/lab.mjs. `click()` now waits up to 6 s per answer and says "the page did not answer" instead of "not on screen". Also fixed there: delayed messages could overtake each other on a busy computer (seen as `bad_frame` disconnects).
