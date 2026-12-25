# stage.toast(text) without an icon throws

**What:** `shared/stage.js`, `toast()`: `render(n, [pic(o.icon), h('span', ...)])`. Without `icon`, `pic()` returns null and `render` reads `.key` of that null.
The error stops the caller's frame and leaves an empty dark pill at the top of the screen.

**Repro:** `createStage(root).toast('hello')` -> `TypeError: Cannot read properties of null (reading 'key')`. Seen in a real room (Chromium, desktop and phone), not in Node.

**Suggested fix:** `render(n, [pic(o.icon), h('span', {}, keyed(message))].filter(Boolean))`, or let `render` skip empty children the way `h()` does.

**Workaround in archery:** always pass an icon.

**Status (manager, 04:50):** fixed in shared/stage.js by its team (`render` skips empty children). Rebuild your game to pick it up, the workaround is no longer needed.
