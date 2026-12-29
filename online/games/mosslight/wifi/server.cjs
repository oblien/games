// Standalone, in-memory private matches on a trusted local network.
// This server is separate from the ONVO release.
const http = require('node:http'),
  os = require('node:os'),
  fs = require('node:fs'),
  path = require('node:path');
const { randomBytes } = require('node:crypto');
const { pipeline } = require('node:stream');
const { WebSocketServer } = require('ws');
const port = Number(process.env.PORT || 8097);
const addresses = Object.values(os.networkInterfaces())
  .flat()
  .filter((i) => i && i.family === 'IPv4' && !i.internal)
  .map((i) => i.address);
const local = process.env.MOSSLIGHT_LOCAL === '1';
let base;
const rooms = new Map();
const files = {
  '/index.html': ['index.html', 'text/html; charset=utf-8'],
  '/game.js': ['game.js', 'application/javascript'],
  '/play.js': ['play.js', 'application/javascript'],
};
const server = http.createServer((req, res) => {
  const url = req.url.split('?')[0];
  const file = files[url === '/' ? '/index.html' : url];
  if (!Array.isArray(file)) return res.writeHead(404).end();
  if (req.method !== 'GET' && req.method !== 'HEAD') return res.writeHead(405, { Allow: 'GET, HEAD' }).end();
  const name = path.join(__dirname, file[0]);
  fs.stat(name, (err, stat) => {
    if (err || !stat.isFile()) return res.writeHead(404).end();
    res.writeHead(200, {
      'Content-Type': file[1],
      'Content-Length': stat.size,
      'Referrer-Policy': 'no-referrer',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-store',
    });
    if (req.method === 'HEAD') return res.end();
    // Close the stream on a cancelled download without interrupting any rooms.
    pipeline(fs.createReadStream(name), res, () => {});
  });
});
const sockets = new WebSocketServer({
  server,
  path: '/play',
  maxPayload: 16000,
  perMessageDeflate: false,
  verifyClient: ({ origin, req }) =>
    origin === 'http://' + req.headers.host &&
    ['localhost', '127.0.0.1', '0.0.0.0', ...addresses].includes(req.headers.host.split(':')[0]),
});
function send(ws, msg) {
  if (ws.readyState === 1 && ws.bufferedAmount < 524288) ws.send(JSON.stringify(msg));
}
function roster(room) {
  const users = [...room.users].map((w) => [w.id, w.name]);
  for (const peer of room.users)
    send(peer, {
      op: 'room',
      users,
      self: peer.id,
      code: room.code,
      base,
      version: room.version,
      data: room.data,
    });
}
function leave(ws) {
  const room = ws.room;
  if (!room) return;
  ws.room = null;
  room.users.delete(ws);
  if (!room.users.size) rooms.delete(room.code);
  else roster(room);
}
sockets.on('connection', (ws) => {
  ws.id = randomBytes(10).toString('hex');
  ws.alive = true;
  ws.on('error', () => leave(ws));
  ws.on('close', () => leave(ws));
  ws.on('pong', () => (ws.alive = true));
  let count = 0,
    time = Date.now();
  ws.on('message', (raw) => {
    if (Date.now() - time >= 1000) {
      count = 0;
      time = Date.now();
    }
    if (++count > 115) return;
    let m;
    try {
      m = JSON.parse(raw.toString());
    } catch {
      return;
    }
    if (!m || typeof m !== 'object') return;
    if (m.op === 'leave') {
      leave(ws);
      send(ws, { op: 'closed' });
      return;
    }
    if (m.op === 'join' && !ws.room) {
      let r;
      if (m.code) {
        r = rooms.get(m.code);
        if (!r || r.users.size >= 8)
          return send(ws, { op: 'error', message: r ? 'This room is full.' : 'This invite has expired.' });
      } else {
        if (rooms.size >= 12) return send(ws, { op: 'error', message: 'All local rooms are busy.' });
        r = { code: randomBytes(12).toString('hex'), users: new Set(), data: m.data || null, version: 0 };
        rooms.set(r.code, r);
      }
      ws.name =
        String(m.name || '')
          .trim()
          .slice(0, 20) || 'Ranger ' + (r.users.size + 1);
      ws.room = r;
      r.users.add(ws);
      roster(r);
      return;
    }
    const r = ws.room;
    if (!r) return;
    const host = r.users.values().next().value;
    if (m.op === 'save' && ws === host && raw.length <= 16000) {
      r.data = m.data;
      r.version++;
      roster(r);
      return;
    }
    if (m.op !== 'sync' && m.op !== 'event' && m.op !== 'signal') return;
    if (m.op === 'sync') {
      if (typeof m.key !== 'string' || m.key.length > 52) return;
      if ((m.key === 'br.state' || m.key === 'br.mode') && ws !== host) return;
      if (m.key === 'br.input') m.to = host.id;
    }
    for (const peer of r.users)
      if (peer !== ws && (!m.to || peer.id === m.to))
        send(peer, { op: m.op, key: m.key, from: ws.id, data: m.data });
  });
});
setInterval(() => {
  for (const socket of sockets.clients) {
    if (!socket.alive) socket.terminate();
    else {
      socket.alive = false;
      socket.ping();
    }
  }
}, 20000).unref();
server.on('error', (err) => {
  process.exitCode = 1;
  console.error('Could not open port ' + port + '. Close another copy of the game or set PORT. ' + err.code);
});
server.listen(port, local ? '127.0.0.1' : '0.0.0.0', () => {
  const listening = server.address().port;
  base = 'http://' + (local ? '127.0.0.1' : addresses[0] || 'localhost') + ':' + listening;
  console.log(
    '\n  MOSSLIGHT    /    ISLAND ARENA + DRAGON HUNT\n\n  Play here   http://localhost:' +
      listening +
      '\n  Wi-Fi       ' +
      base +
      '\n\n  Keep this window open. Press Ctrl+C to stop the server.\n',
  );
});
