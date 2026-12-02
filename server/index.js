import http from "node:http";
import https from "node:https";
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

/* ---------- catbox upload ---------- */

// the browser cannot post a file to catbox itself: catbox answers without the
// headers a cross-origin request needs. the room server relays the file instead
// and hands back the link, so a mail only ever shows the picture
const UPLOAD_LIMIT = 8 * 1024 * 1024;

function uploadToCatbox(name, type, buffer) {
  return new Promise(function (resolve) {
    const boundary = "----uwu" + crypto.randomBytes(10).toString("hex");
    const safeName = String(name || "picture").replace(/[\r\n"]/g, "").slice(0, 120) || "picture";
    const head = Buffer.from(
      "--" + boundary + "\r\n" +
        'Content-Disposition: form-data; name="reqtype"\r\n\r\n' +
        "fileupload\r\n" +
        "--" + boundary + "\r\n" +
        'Content-Disposition: form-data; name="fileToUpload"; filename="' + safeName + '"\r\n' +
        "Content-Type: " + (type || "application/octet-stream") + "\r\n\r\n"
    );
    const tail = Buffer.from("\r\n--" + boundary + "--\r\n");
    const body = Buffer.concat([head, buffer, tail]);

    const asked = https.request(
      {
        hostname: "catbox.moe",
        path: "/user/api.php",
        method: "POST",
        headers: {
          "content-type": "multipart/form-data; boundary=" + boundary,
          "content-length": body.length,
          "user-agent":
            "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0 Mobile Safari/537.36",
          referer: "https://catbox.moe/",
          origin: "https://catbox.moe",
        },
      },
      function (answer) {
        let text = "";
        answer.on("data", function (chunk) {
          text += chunk;
        });
        answer.on("end", function () {
          resolve({ status: answer.statusCode || 0, text: text.trim() });
        });
      }
    );
    asked.on("error", function (error) {
      resolve({ status: 0, text: String((error && error.message) || error) });
    });
    asked.setTimeout(25000, function () {
      asked.destroy(new Error("timeout"));
    });
    asked.end(body);
  });
}

function collectBody(req, done) {
  const chunks = [];
  let size = 0;
  let stopped = false;
  req.on("data", function (chunk) {
    if (stopped) return;
    size += chunk.length;
    if (size > UPLOAD_LIMIT) {
      stopped = true;
      done({ tooBig: true }, null);
      return;
    }
    chunks.push(chunk);
  });
  req.on("end", function () {
    if (stopped) return;
    done(null, Buffer.concat(chunks));
  });
  req.on("error", function () {
    if (stopped) return;
    stopped = true;
    done({ failed: true }, null);
  });
}

const server = http.createServer(function (req, res) {
  const url = new URL(req.url || "/", "http://localhost");

  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "access-control-allow-origin": "*",
      "access-control-allow-headers": "content-type, x-file-name",
      "access-control-allow-methods": "GET,POST,OPTIONS",
    });
    res.end();
    return;
  }

  if (url.pathname === "/health" || url.pathname === "/") {
    json(res, 200, { ok: true, rooms: ROOMS.size });
    return;
  }

  if (req.method === "POST" && url.pathname === "/upload") {
    collectBody(req, function (problem, buffer) {
      if (!buffer || !buffer.length) {
        json(res, 400, { ok: false, error: "nothing came through" });
        return;
      }
      const name = decodeURIComponent(url.searchParams.get("name") || req.headers["x-file-name"] || "picture");
      uploadToCatbox(name, req.headers["content-type"], buffer).then(function (answer) {
        const link = (answer.text || "").trim();
        if (answer.status === 200 && /^https:\/\//.test(link)) {
          json(res, 200, { ok: true, url: link });
          return;
        }
        json(res, 502, { ok: false, error: link.slice(0, 120) || "catbox said no" });
      });
    });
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
