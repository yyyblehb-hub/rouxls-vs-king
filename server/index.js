import http from "node:http";
import crypto from "node:crypto";
import { WebSocketServer } from "ws";

const PORT = Number(process.env.PORT) || 8080;
const ROOM_TTL_MS = 1000 * 60 * 60;

const ROOMS = new Map();

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function makeCode() {
  const bytes = crypto.randomBytes(4);
  let code = "";
  for (const byte of bytes) code += ALPHABET[byte % ALPHABET.length];
  return code;
}

function freshCode() {
  let code = makeCode();
  while (ROOMS.has(code)) code = makeCode();
  return code;
}

function json(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(payload),
    "access-control-allow-origin": "*",
    "access-control-allow-headers": "content-type",
    "access-control-allow-methods": "GET,POST,OPTIONS",
    "cache-control": "no-store",
  });
  res.end(payload);
}

function send(ws, message) {
  if (ws && ws.readyState === ws.OPEN) ws.send(JSON.stringify(message));
}

function sendTo(room, slot, message) {
  if (!room) return;
  send(room.players[slot], message);
}

function sendOther(room, slot, message) {
  if (!room) return;
  send(room.players[slot === 0 ? 1 : 0], message);
}

function roomSummary(room) {
  return {
    code: room.code,
    players: room.players.map(function (ws) {
      return ws ? ws.slot + 1 : 0;
    }),
    full: room.players.every(Boolean),
  };
}

const server = http.createServer(function (req, res) {
  const url = new URL(req.url || "/", "http://localhost");

  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "access-control-allow-origin": "*",
      "access-control-allow-headers": "content-type",
      "access-control-allow-methods": "GET,POST,OPTIONS",
    });
    res.end();
    return;
  }

  if (url.pathname === "/health" || url.pathname === "/") {
    json(res, 200, { ok: true, rooms: ROOMS.size });
    return;
  }

  if (req.method === "POST" && url.pathname === "/room") {
    const code = freshCode();
    ROOMS.set(code, { code: code, players: [null, null], touched: Date.now() });
    json(res, 200, { code: code });
    return;
  }

  if (url.pathname === "/room") {
    const code = (url.searchParams.get("code") || "").toUpperCase();
    const room = ROOMS.get(code);
    if (!room) {
      json(res, 404, { ok: false, error: "no-room" });
      return;
    }
    json(res, 200, { ok: true, room: roomSummary(room) });
    return;
  }

  json(res, 404, { ok: false, error: "not-found" });
});

const wss = new WebSocketServer({ server: server, maxPayload: 64 * 1024 });

wss.on("connection", function (ws, req) {
  const url = new URL(req.url || "/", "http://localhost");
  const code = (url.searchParams.get("room") || "").toUpperCase();
  const room = ROOMS.get(code);

  if (!room) {
    ws.close(4004, "no room");
    return;
  }

  const slot = room.players.indexOf(null);
  if (slot === -1) {
    ws.close(4001, "room full");
    return;
  }

  room.players[slot] = ws;
  room.touched = Date.now();
  ws.slot = slot;
  ws.code = code;
  ws.alive = true;

  send(ws, {
    type: "joined",
    from: -1,
    slot: slot,
    room: roomSummary(room),
  });
  sendOther(room, slot, { type: "peer", from: slot, joined: true, room: roomSummary(room) });

  ws.on("pong", function () {
    ws.alive = true;
  });

  ws.on("message", function (raw) {
    let message;
    try {
      message = JSON.parse(raw.toString());
    } catch {
      return;
    }
    if (!message || typeof message !== "object" || typeof message.type !== "string") return;
    if (message.type === "ping") {
      send(ws, { type: "pong", from: -1 });
      return;
    }
    room.touched = Date.now();
    sendOther(room, slot, Object.assign({}, message, { from: slot }));
  });

  ws.on("close", function () {
    if (room.players[slot] === ws) room.players[slot] = null;
    sendOther(room, slot, { type: "peer", from: slot, joined: false, room: roomSummary(room) });
    if (!room.players.some(Boolean)) ROOMS.delete(code);
  });

  ws.on("error", function () {
    try {
      ws.terminate();
    } catch {}
  });
});

const heartbeat = setInterval(function () {
  wss.clients.forEach(function (ws) {
    if (ws.alive === false) {
      ws.terminate();
      return;
    }
    ws.alive = false;
    try {
      ws.ping();
    } catch {}
  });
  const cutoff = Date.now() - ROOM_TTL_MS;
  ROOMS.forEach(function (room, code) {
    if (!room.players.some(Boolean) && room.touched < cutoff) ROOMS.delete(code);
  });
}, 25000);

wss.on("close", function () {
  clearInterval(heartbeat);
});

server.listen(PORT, "0.0.0.0", function () {
  console.log("rouxls rooms listening on " + PORT);
});
