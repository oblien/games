globalThis.Buffer ??= { byteLength: (s) => new TextEncoder().encode(s).length };
