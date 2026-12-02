/* ============================================================
   rooms — two players, one code, one match
   ============================================================ */

var NET = (function () {
  const params = new URLSearchParams(location.search);
  const HTTP = params.get("rooms") || "https://rouxls-vs-king-rooms.onrender.com";
  const WS = HTTP.replace(/^http/, "ws");

  const handlers = {};
  let socket = null;
  let pingTimer = 0;
  // a phone that locks its screen or loses signal for a moment drops the
  // socket. The room keeps the empty seat, so walking back into it puts the
  // match where it was instead of ending it
  let wanted = false;
  let retries = 0;
  let retryTimer = 0;

  const net = {
    online: false,
    code: null,
    slot: null,
    peerHere: false,
    lastError: "",
  };

  function on(type, handler) {
    (handlers[type] = handlers[type] || []).push(handler);
  }

  function emit(type, message) {
    (handlers[type] || []).forEach(function (handler) {
      try {
        handler(message);
      } catch (error) {
        console.error(error);
      }
    });
    (handlers["*"] || []).forEach(function (handler) {
      try {
        handler(message);
      } catch (error) {
        console.error(error);
      }
    });
  }

  async function createRoom() {
    const response = await fetch(HTTP + "/room", { method: "POST" });
    if (!response.ok) throw new Error("could not make a room");
    const payload = await response.json();
    return payload.code;
  }

  function connect(code) {
    return new Promise(function (resolve, reject) {
      const rejoining = net.rejoining === true;
      net.rejoining = false;
      close();
      wanted = true;
      net.code = String(code || "").toUpperCase();
      net.peerHere = false;
      net.lastError = "";

      let settled = false;
      const ws = new WebSocket(WS + "/?room=" + encodeURIComponent(net.code));
      socket = ws;

      const fail = function (reason) {
        if (settled) return;
        settled = true;
        net.online = false;
        net.lastError = reason;
        reject(new Error(reason));
      };

      ws.addEventListener("open", function () {
        clearInterval(pingTimer);
        pingTimer = setInterval(function () {
          if (ws.readyState === 1) ws.send(JSON.stringify({ type: "ping" }));
        }, 20000);
      });

      ws.addEventListener("message", function (event) {
        let message;
        try {
          message = JSON.parse(event.data);
        } catch {
          return;
        }
        if (!message || typeof message.type !== "string") return;

        if (message.type === "joined") {
          net.online = true;
          net.slot = message.slot === 0 ? "p1" : "p2";
          net.peerHere = !!(message.room && message.room.full);
          retries = 0;
          if (!settled) {
            settled = true;
            resolve({ slot: net.slot, code: net.code, peerHere: net.peerHere });
            if (rejoining) emit("reconnected", { slot: net.slot });
          }
        }

        if (message.type === "peer") {
          net.peerHere = !!message.joined;
        }

        emit(message.type, message);
      });

      ws.addEventListener("close", function (event) {
        clearInterval(pingTimer);
        const wasOnline = net.online;
        net.online = false;
        net.peerHere = false;
        if (!settled) {
          fail(event.code === 4001 ? "that room is full" : "no room with that code");
          return;
        }
        if (wasOnline) {
          emit("offline", { code: event.code });
          retry();
        }
      });

      ws.addEventListener("error", function () {
        if (!settled) fail("could not reach the room server");
      });
    });
  }

  // back off a little further with every try, and give up out loud after a
  // minute or so instead of retrying forever behind a silent screen
  function retry() {
    if (!wanted || retryTimer) return;
    if (retries >= 12) {
      wanted = false;
      retries = 0;
      emit("offline", { gaveUp: true });
      return;
    }
    retries += 1;
    retryTimer = window.setTimeout(function () {
      retryTimer = 0;
      if (!wanted || !net.code) return;
      net.rejoining = true;
      connect(net.code).catch(function () {
        retry();
      });
    }, 1000 + retries * 500);
  }

  function send(type, data) {
    if (!socket || socket.readyState !== 1) return false;
    socket.send(JSON.stringify(Object.assign({ type: type }, data || {})));
    return true;
  }

  function close() {
    wanted = false;
    net.rejoining = false;
    if (retryTimer) {
      window.clearTimeout(retryTimer);
      retryTimer = 0;
    }
    clearInterval(pingTimer);
    if (socket) {
      try {
        socket.close();
      } catch {}
    }
    socket = null;
    net.online = false;
    net.peerHere = false;
  }

  function ping() {
    return fetch(HTTP + "/health", { cache: "no-store" })
      .then(function (response) {
        return response.ok;
      })
      .catch(function () {
        return false;
      });
  }

  net.ping = ping;
  net.createRoom = createRoom;
  net.connect = connect;
  net.send = send;
  net.close = close;
  net.on = on;
  net.other = function () {
    return net.slot === "p1" ? "p2" : "p1";
  };
  net.mine = function () {
    return net.online ? net.slot : null;
  };
  return net;
})();
