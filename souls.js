/* ============================================================
   souls — battle box, rouxls' soul attacks
   loaded before fight.js; shared globals resolve when called
   ============================================================ */

/* ---------- sound ---------- */

const audio = (function () {
  // Every track lives in the pocket dimension, outside the site bundle (10 MiB
  // deploy cap). When a host fills up, add the next one to this list and upload
  // the same paths there; playback falls through to it if a file is missing.
  const AUDIO_HOSTS = [
    "https://rouxls-vs-king.onrender.com",
    "https://raw.githubusercontent.com/yyyblehb-hub/rouxls-vs-king/main",
  ];
  const THEMES = {
    menu: "assets/themes/menu.mp3",
    rouxls: "assets/themes/rouxls.mp3",
    king: "assets/themes/king.mp3",
    queen: "assets/themes/queen.mp3",
    lancer: "assets/themes/lancer.mp3",
    tem: "assets/themes/tem.mp3",
    win: "assets/win.mp3",
    dig: "assets/dig.mp3",
    ult: "assets/ult.mp3",
    flash: "assets/flash.mp3",
    box: "assets/box.mp3",
    laugh: "assets/laugh.mp3",
    shoot: "assets/shoot.mp3",
    jevil: "assets/themes/jevil.mp3",
    duo: "assets/themes/duo.mp3",
    spit: "assets/jevil-shot.mp3",
    gacha: "assets/gacha-click.m4a",
    spamton: "assets/themes/spamton.mp3",
    spamshop: "assets/themes/spamshop.mp3",
    // the room inbetween's own track
    room: "assets/room.mp3",
  };

  function playPath(el, path) {
    // a full url is a track hosted off the repo (the room inbetween's); the
    // mirror list only covers the paths that live in assets/
    if (/^https?:\/\//.test(path)) {
      el.src = path;
      const direct = el.play();
      if (direct && direct.catch) direct.catch(function () {});
      return;
    }
    // the hosts in order, and the copy sitting next to the page as the last
    // resort: that fallback is what lets the preview play a track that has not
    // been published to the live host yet
    let host = 0;
    let triedLocal = false;
    function load() {
      const base = host >= 0 && host < AUDIO_HOSTS.length ? AUDIO_HOSTS[host] + "/" : "";
      el.src = base + path;
      const played = el.play();
      if (played && played.catch) played.catch(function () {});
    }
    el.onerror = function () {
      if (host < AUDIO_HOSTS.length - 1) {
        host += 1;
        load();
        return;
      }
      if (triedLocal) return;
      triedLocal = true;
      host = -1;
      load();
    };
    load();
  }

  // every track is a network hop away, so a src swap used to wait for the file
  // before a single note played: fetch each one once up front and the cache
  // serves every switch after that
  const warmed = {};

  function prefetch(path) {
    if (warmed[path]) return;
    warmed[path] = true;
    try {
      const el = new Audio();
      el.preload = "auto";
      el.muted = true;
      el.volume = 0;
      el.src = /^https?:\/\//.test(path) ? path : AUDIO_HOSTS[0] + "/" + path;
      el.load();
    } catch (error) {
      /* nothing to warm, the real play will try again */
    }
  }

  // nothing is fetched before the first tap: the stall's own track used to start
  // down the wire on load, and its 800k was the biggest thing standing between a
  // phone and the menu. a theme is fetched the moment its character is picked,
  // so the fight's music is waiting by the time the first turn starts
  function warmTheme(id) {
    const path = THEMES[id];
    if (path) prefetch(path);
  }

  function startNow() {
    ensure();
    const el = element();
    if (!silent && queue.length && el.paused) startCurrent();
  }

  // nothing can make a sound before the first tap, so the tap itself is the
  // starting gun: unlock and start the music that screen already asked for
  function firstTap() {
    document.removeEventListener("pointerdown", firstTap, true);
    document.removeEventListener("touchstart", firstTap, true);
    document.removeEventListener("keydown", firstTap, true);
    startNow();
  }

  if (typeof document !== "undefined") {
    document.addEventListener("pointerdown", firstTap, true);
    document.addEventListener("touchstart", firstTap, true);
    document.addEventListener("keydown", firstTap, true);
  }

  let ctx = null;
  let track = null;
  let mode = null;
  let queue = [];
  let index = 0;
  let silent = false;
  let ultMode = false;
  let boxMode = false;
  let jingleEl = null;

  function ensure() {
    try {
      if (!ctx) {
        const Ctor = window.AudioContext || window.webkitAudioContext;
        if (!Ctor) return null;
        ctx = new Ctor();
      }
      if (ctx.state === "suspended") ctx.resume();
      return ctx;
    } catch (error) {
      return null;
    }
  }

  function element() {
    if (!track) {
      track = new Audio();
      track.volume = 0.45;
      track.preload = "auto";
      track.addEventListener("ended", function () {
        if (queue.length < 2) return;
        index = (index + 1) % queue.length;
        startCurrent();
      });
    }
    return track;
  }

  function startCurrent() {
    const el = element();
    el.loop = queue.length === 1;
    playPath(el, queue[index]);
  }

  let fadeTimer = null;

  // the music ducks right down under whatever takes it over, then lifts it back
  function fadeMusic(target, ms) {
    try {
      const el = element();
      if (fadeTimer) {
        clearInterval(fadeTimer);
        fadeTimer = null;
      }
      const from = el.volume;
      const to = Math.max(0, Math.min(1, target));
      if (!ms) {
        el.volume = to;
        return;
      }
      const started = Date.now();
      fadeTimer = setInterval(function () {
        const k = Math.min(1, (Date.now() - started) / ms);
        el.volume = from + (to - from) * k;
        if (k >= 1) {
          clearInterval(fadeTimer);
          fadeTimer = null;
        }
      }, 40);
    } catch (error) {
      /* no sound, carry on */
    }
  }

  function set(kind, tracks) {
    const el = element();
    if (mode === kind && !el.paused) return;

    // the ultimate and the bout own the soundtrack while they run
    if (ultMode || boxMode) {
      queue = tracks.slice();
      index = 0;
      mode = kind;
      el.pause();
      return;
    }

    queue = tracks.slice();
    index = 0;
    mode = kind;
    el.pause();

    if (silent) return;
    startCurrent();
  }

  function menu() {
    if (ultMode) stopUlt();
    if (boxMode) {
      boxMode = false;
      if (boxEl) boxEl.pause();
    }
    set("menu", [THEMES.menu]);
  }

  function shop() {
    set("shop", [THEMES.tem]);
  }

  // the stall that buys temmy's out has its own track, and it only plays here
  function spamShop() {
    set("spamshop", [THEMES.spamshop]);
  }

  function fight(kind) {
    // a theme is one soundtrack or several joined with +, so two votes really
    // play both players' tracks instead of a random other one
    const ids = String(kind || "alt")
      .split("+")
      .filter(function (id) {
        return !!THEMES[id];
      });
    const list = ids.map(function (id) {
      return THEMES[id];
    });
    if (!list.length) list.push(THEMES.rouxls, THEMES.king);
    set("fight:" + (ids.join("+") || "alt"), list);
  }

  function winJingle() {
    try {
      const fresh = !jingleEl;
      if (fresh) {
        jingleEl = new Audio();
        jingleEl.volume = 0.7;
      }
      jingleEl.currentTime = 0;
      if (fresh) playPath(jingleEl, THEMES.win);
      else {
        const played = jingleEl.play();
        if (played && played.catch) played.catch(function () {});
      }
    } catch (error) {
      /* no sound, carry on */
    }
  }

  function stopMusic() {
    queue = [];
    mode = null;
    if (track) {
      track.pause();
      track.loop = false;
    }
  }

  function setSilent(value) {
    silent = !!value;
    if (silent) {
      if (track) track.pause();
      return;
    }
    if (state.screen === "fight") fight(state.fightTheme || "alt");
  }

  let digEl = null;

  function dig() {
    try {
      const fresh = !digEl;
      if (fresh) {
        digEl = new Audio();
        digEl.volume = 0.7;
        digEl.loop = false;
      }
      digEl.currentTime = 0;
      if (fresh) playPath(digEl, THEMES.dig);
      else {
        const played = digEl.play();
        if (played && played.catch) played.catch(function () {});
      }
    } catch (error) {
      /* no sound, carry on */
    }
  }

  function stopDig() {
    try {
      if (digEl) {
        digEl.pause();
        digEl.currentTime = 0;
      }
    } catch (error) {
      /* no sound, carry on */
    }
  }

  let flashEl = null;

  function flash() {
    try {
      const fresh = !flashEl;
      if (fresh) {
        flashEl = new Audio();
        flashEl.volume = 0.75;
      }
      flashEl.currentTime = 0;
      if (fresh) playPath(flashEl, THEMES.flash);
      else {
        const played = flashEl.play();
        if (played && played.catch) played.catch(function () {});
      }
    } catch (error) {
      /* no sound, carry on */
    }
  }

  function stopFlash() {
    try {
      if (flashEl) {
        flashEl.pause();
        flashEl.currentTime = 0;
      }
    } catch (error) {
      /* no sound, carry on */
    }
  }

  let ultEl = null;

  function ult() {
    try {
      ultMode = true;
      if (track) track.pause();
      const fresh = !ultEl;
      if (fresh) {
        ultEl = new Audio();
        ultEl.loop = true;
        ultEl.volume = 0.7;
      }
      ultEl.currentTime = 0;
      if (fresh) playPath(ultEl, THEMES.ult);
      else {
        const played = ultEl.play();
        if (played && played.catch) played.catch(function () {});
      }
    } catch (error) {
      /* no sound, carry on */
    }
  }

  let shootEl = null;

  function shoot() {
    try {
      const fresh = !shootEl;
      if (fresh) {
        shootEl = new Audio();
        shootEl.volume = 0.75;
      }
      shootEl.currentTime = 0;
      if (fresh) playPath(shootEl, THEMES.shoot);
      else {
        const played = shootEl.play();
        if (played && played.catch) played.catch(function () {});
      }
    } catch (error) {
      /* no sound, carry on */
    }
  }

  // jevil's three shots leave his mouth with this one
  let spitEl = null;

  function spit() {
    try {
      const fresh = !spitEl;
      if (fresh) {
        spitEl = new Audio();
        spitEl.volume = 0.8;
      }
      spitEl.currentTime = 0;
      if (fresh) playPath(spitEl, THEMES.spit);
      else {
        const played = spitEl.play();
        if (played && played.catch) played.catch(function () {});
      }
    } catch (error) {
      /* no sound, carry on */
    }
  }

  // the two lads in the gacha room: the small pair answers two semitones up
  let gachaEl = null;

  function gachaSound(higher) {
    try {
      const fresh = !gachaEl;
      if (fresh) {
        gachaEl = new Audio();
        gachaEl.volume = 0.8;
      }
      // 2^(2/12): two semitones, not one
      gachaEl.playbackRate = higher ? 1.1225 : 1;
      gachaEl.currentTime = 0;
      if (fresh) playPath(gachaEl, THEMES.gacha);
      else {
        const played = gachaEl.play();
        if (played && played.catch) played.catch(function () {});
      }
    } catch (error) {
      /* no sound, carry on */
    }
  }

  // walking out of the room cuts the sax off where it stands
  function stopGacha() {
    if (!gachaEl) return;
    try {
      gachaEl.pause();
      gachaEl.currentTime = 0;
    } catch (error) {
      /* no sound, carry on */
    }
  }

  let laughEl = null;

  function laugh() {
    try {
      const fresh = !laughEl;
      if (fresh) {
        laughEl = new Audio();
        laughEl.volume = 0.7;
      }
      laughEl.currentTime = 0;
      if (fresh) playPath(laughEl, THEMES.laugh);
      else {
        const played = laughEl.play();
        if (played && played.catch) played.catch(function () {});
      }
    } catch (error) {
      /* no sound, carry on */
    }
  }

  let boxEl = null;

  // the bout has its own track; it hands the fight theme back when it ends
  function boxStart() {
    try {
      boxMode = true;
      if (track) track.pause();
      const fresh = !boxEl;
      if (fresh) {
        boxEl = new Audio();
        boxEl.loop = true;
        boxEl.volume = 0.6;
      }
      boxEl.currentTime = 0;
      if (fresh) playPath(boxEl, THEMES.box);
      else {
        const played = boxEl.play();
        if (played && played.catch) played.catch(function () {});
      }
    } catch (error) {
      /* no sound, carry on */
    }
  }

  function boxStop() {
    boxMode = false;
    try {
      if (boxEl) {
        boxEl.pause();
        boxEl.currentTime = 0;
      }
    } catch (error) {
      /* no sound, carry on */
    }
    if (typeof state !== "undefined" && (state.screen === "fight" || state.screen === "challenge")) {
      fight(state.fightTheme || "alt");
    }
  }

  function stopUlt() {
    ultMode = false;
    try {
      if (ultEl) {
        ultEl.pause();
        ultEl.currentTime = 0;
      }
    } catch (error) {
      /* no sound, carry on */
    }
  }

  // the soundcheck room plays one entry at a time: tap to hear it, tap it
  // again and it stops. It never touches the track the menu is using.
  let previewEl = null;
  let previewKey = null;

  function preview(key, loop) {
    const path = THEMES[key];
    if (!path) return null;
    if (previewKey === key) {
      stopPreview();
      return null;
    }
    ensure();
    stopPreview();
    try {
      const el = new Audio();
      el.volume = 0.7;
      el.loop = !!loop;
      previewEl = el;
      previewKey = key;
      playPath(el, path);
    } catch (error) {
      /* no sound, carry on */
    }
    return key;
  }

  function stopPreview() {
    if (previewEl) {
      try {
        previewEl.pause();
      } catch (error) {
        /* already gone */
      }
    }
    previewEl = null;
    previewKey = null;
  }

  // walking into the room: the stall's track fades down on its own clock, then
  // the room's track comes up from silence, so neither one is cut mid-note
  function fadeOutMusic(ms) {
    try {
      const el = element();
      const from = el.volume;
      const took = ms || 900;
      const started = Date.now();
      const timer = setInterval(function () {
        const k = Math.min(1, (Date.now() - started) / took);
        el.volume = from * (1 - k);
        if (k >= 1) {
          clearInterval(timer);
          el.pause();
          el.volume = 0.45;
        }
      }, 40);
    } catch (error) {
      /* no sound, carry on */
    }
  }

  let roomEl = null;
  let roomRun = 0;

  // the room inbetween has one track and it loops: whatever pocket the player
  // is standing in, the man's song is what plays
  function roomMusic() {
    try {
      roomRun += 1;
      const run = roomRun;
      if (roomEl) {
        try {
          roomEl.pause();
        } catch (error) {
          /* already gone */
        }
      }

      const el = new Audio();
      el.loop = true;
      el.volume = 0;
      el.preload = "auto";
      roomEl = el;
      playPath(el, THEMES.room);

      const started = Date.now();
      const timer = setInterval(function () {
        if (run !== roomRun || roomEl !== el) {
          clearInterval(timer);
          return;
        }
        const k = Math.min(1, (Date.now() - started) / 2400);
        el.volume = 0.45 * k;
        if (k >= 1) clearInterval(timer);
      }, 60);
    } catch (error) {
      /* no sound, carry on */
    }
  }

  function roomStop(ms) {
    try {
      roomRun += 1;
      if (!roomEl) return;
      const el = roomEl;
      const from = el.volume;
      const took = ms || 1200;
      const started = Date.now();
      const timer = setInterval(function () {
        const k = Math.min(1, (Date.now() - started) / took);
        el.volume = from * (1 - k);
        if (k >= 1) {
          clearInterval(timer);
          el.pause();
          if (roomEl === el) roomEl = null;
        }
      }, 40);
    } catch (error) {
      /* no sound, carry on */
    }
  }

  return {
    ensure: ensure,
    warmTheme: warmTheme,
    startNow: startNow,
    menu: menu,
    shop: shop,
    spamShop: spamShop,
    fight: fight,
    stopMusic: stopMusic,
    setSilent: setSilent,
    winJingle: winJingle,
    dig: dig,
    stopDig: stopDig,
    ult: ult,
    stopUlt: stopUlt,
    boxStart: boxStart,
    boxStop: boxStop,
    laugh: laugh,
    shoot: shoot,
    spit: spit,
    gacha: gachaSound,
    stopGacha: stopGacha,
    preview: preview,
    stopPreview: stopPreview,
    fadeOutMusic: fadeOutMusic,
    roomMusic: roomMusic,
    roomStop: roomStop,
    fadeMusic: fadeMusic,
    flash: flash,
    stopFlash: stopFlash,
    isUlt: function () {
      return ultMode;
    },
  };
})();

/* ============================================================
   shared soul box
   ============================================================ */

// after dig! dig! dig! the soul is lancer's dig sprite and dirt holes open
// around the box: step into one and the rest of the turn can't touch you
const DIG_HOLE_SPOTS = [
  [0.03, 0.26],
  [0.97, 0.72],
  [0.5, 1],
];

function createDirtHoles(parent) {
  const list = DIG_HOLE_SPOTS.map(function (spot) {
    const el = document.createElement("img");
    el.className = "dirt-hole";
    el.src = "assets/hole.png";
    el.alt = "";
    el.draggable = false;
    parent.appendChild(el);
    return { el: el, fx: spot[0], fy: spot[1], x: 0, y: 0, rx: 1, ry: 1 };
  });

  return {
    list: list,
    layout: function (x, y, w, h, size) {
      list.forEach(function (hole) {
        hole.x = x + hole.fx * w;
        hole.y = y + hole.fy * h;
        hole.rx = size * 0.5;
        hole.ry = size * 0.34;
        hole.el.style.width = size + "px";
        hole.el.style.height = size * 0.68 + "px";
        hole.el.style.transform =
          "translate(" + (hole.x - hole.rx) + "px," + (hole.y - hole.ry) + "px)";
      });
    },
    inside: function (px, py) {
      for (let i = 0; i < list.length; i += 1) {
        const hole = list[i];
        const dx = (px - hole.x) / (hole.rx * 0.85);
        const dy = (py - hole.y) / (hole.ry * 0.85);
        if (dx * dx + dy * dy <= 1) return hole;
      }
      return null;
    },
  };
}

// a worm crawls up out of the hole he is hiding in and boots him back out
function wormFromHole(parent, hole, onKick) {
  const img = document.createElement("img");
  img.className = "hole-worm";
  img.src = "assets/worm.png";
  img.alt = "";
  img.draggable = false;
  const size = Math.round(clamp((hole.rx || 12) * 2.6, 26, 64));
  img.style.width = size + "px";
  img.style.height = size + "px";
  img.style.left = hole.x + "px";
  img.style.top = hole.y + "px";
  parent.appendChild(img);

  let t = 0;
  let done = false;

  return {
    tick: function (delta) {
      if (done) return;
      t += delta;
      const rise = Math.min(1, t / 0.6);
      img.style.opacity = String(rise);
      img.style.transform =
        "translate(-50%," +
        (-50 - (1 - rise) * 60) +
        "%) scale(" +
        (0.3 + rise * 0.7) +
        ") rotate(" +
        Math.sin(t * 24) * 12 +
        "deg)";
      if (t >= 0.85) {
        done = true;
        img.remove();
        onKick();
      }
    },
    cancel: function () {
      if (done) return;
      done = true;
      img.remove();
    },
  };
}

function dugSoulMarkup() {
  return '<img class="dig-soul" src="assets/dig1.png" alt="">';
}

function soulCanDig() {
  return !!(typeof fight !== "undefined" && fight && fight.dug);
}

// the soul on screen right now, so the fight can tell the other device where
// it is and, on the watching side, drive it from there
var liveSoul = null;

// how far past the soul's own hurtbox a projectile still counts as a graze:
// a thin ring, exactly the band the white heart on screen is drawn at
var GRAZE_BAND = 18;

function createSoulBox(stage, api, options) {
  const opts = options || {};
  // the watcher never plays: its soul is moved by the other screen
  const mirror = !!(api && api.mirror);
  const box = document.createElement("div");
  box.className = "sb-box";
  // some attacks bring their own shape: a wide letterbox, a square, a tall one
  if (opts.rect) {
    const rect = opts.rect;
    box.style.inset = "auto";
    box.style.left = rect.x * 100 + "%";
    box.style.top = rect.y * 100 + "%";
    box.style.width = rect.w * 100 + "%";
    if (rect.aspect) {
      // a real square, whatever shape the phone's stage is
      box.style.height = "auto";
      box.style.aspectRatio = String(rect.aspect);
    } else {
      box.style.height = rect.h * 100 + "%";
    }
  } else {
    box.style.inset = (opts.pad || 0.06) * 100 + "%";
  }

  const dug = soulCanDig();
  const heart = document.createElement("div");
  heart.className = "sb-heart" + (dug ? " is-dug" : "");
  heart.innerHTML = dug ? dugSoulMarkup() : heartMarkup();

  // the graze ring: the outline of the very heart sprite the soul is drawn
  // with, traced just outside it, so the band that counts as a graze is the
  // band the player can see
  const grazeShell = document.createElement("div");
  grazeShell.className = "sb-graze";
  grazeShell.innerHTML = '<i aria-hidden="true"></i>';
  box.appendChild(grazeShell);

  box.appendChild(heart);
  stage.appendChild(box);

  let holes = null;
  let holePad = 0;
  let safe = false;
  let holeCd = 0;
  let kicker = null;
  if (dug) {
    holes = createDirtHoles(box);
    box.appendChild(heart); // keep lancer above the dirt
  }

  // queen's shield rides around the heart while its rounds last
  const shielded = !!(
    typeof fight !== "undefined" &&
    fight &&
    fight.shield &&
    fight.shield.owner === api.target &&
    fight.shield.rounds > 0
  );

  let shieldWrap = null;
  if (shielded) {
    shieldWrap = document.createElement("div");
    shieldWrap.className = "sb-shield";
    shieldWrap.innerHTML =
      '<div class="sb-shield-spin"><img src="assets/shield.png" alt=""></div>';
    box.appendChild(shieldWrap);
  }

  // king's cape hangs behind the heart while his guard is still eating damage
  let capeWrap = null;
  if (
    typeof fight !== "undefined" &&
    fight &&
    fight.guard > 0 &&
    typeof kingSide === "function" &&
    kingSide() === api.target
  ) {
    capeWrap = document.createElement("div");
    capeWrap.className = "sb-cape";
    // two mirrored halves so the cape sits on the heart's shoulders instead of
    // hanging off one side of it
    capeWrap.innerHTML =
      '<div class="sb-cape-flap"><img src="assets/king-cape.png" alt="">' +
      '<img class="flip" src="assets/king-cape.png" alt=""></div>';
    box.insertBefore(capeWrap, heart);
  }

  const soul = {
    box: box,
    heart: heart,
    R: 13,
    w: 1,
    h: 1,
    x: 0,
    y: 0,
    flash: 0,
    graze: 0,
    drag: null,
    keys: [],
    mirror: mirror,
    remote: null,
  };

  liveSoul = soul;

  // the shell is the band itself: the soul's radius plus the graze band. the
  // heart sprite is 60 by 64, so the shell keeps that shape instead of being
  // squashed into a square
  const grazeRing = (soul.R + GRAZE_BAND) * 2;
  const grazeTall = (grazeRing * 64) / 60;
  grazeShell.style.width = grazeRing + "px";
  grazeShell.style.height = grazeTall + "px";

  // one frame of grazing lights it: it then fades on its own
  soul.grazeShow = function () {
    soul.graze = 1;
    soul.draw();
  };

  soul.measure = function () {
    const rect = box.getBoundingClientRect();
    soul.w = Math.max(1, rect.width);
    soul.h = Math.max(1, rect.height);
    if (!soul.x) {
      soul.x = soul.w / 2;
      soul.y = soul.h / 2;
    }
    if (holes) {
      holePad = clamp(Math.min(soul.w, soul.h) * 0.08, 10, 22);
      holes.layout(0, 0, soul.w, soul.h, holePad * 2);
    }
    soul.x = clamp(soul.x, soul.R - holePad, soul.w - soul.R + holePad);
    soul.y = clamp(soul.y, soul.R - holePad, soul.h - soul.R + holePad);
    soul.draw();
  };

  soul.draw = function () {
    heart.style.transform =
      "translate(" + (soul.x - soul.R) + "px," + (soul.y - soul.R) + "px)";
    heart.classList.toggle("hurt", soul.flash > 0);

    // the ring is white while something is inside it, then darkens as it fades
    const g = soul.graze || 0;
    const shade = Math.round(96 + 159 * g);
    grazeShell.style.opacity = String(g);
    grazeShell.style.color = "rgb(" + shade + "," + shade + "," + shade + ")";
    grazeShell.style.transform =
      "translate(" +
      (soul.x - grazeRing / 2) +
      "px," +
      (soul.y - grazeTall / 2) +
      "px)";
    if (capeWrap) {
      // it vanishes the moment the last point of guard is spent
      capeWrap.style.opacity = fight && fight.guard > 0 ? "1" : "0";
      capeWrap.style.transform = "translate(" + soul.x + "px," + soul.y + "px)";
    }
    if (shieldWrap) {
      shieldWrap.style.transform =
        "translate(" + soul.x + "px," + soul.y + "px)";
    }
  };

  soul.hurt = function (amount) {
    if (safe) return 0;
    // spamton's DEAL: every hit either side lands hits harder
    if (typeof fight !== "undefined" && fight && fight.dealPower) amount += 1;
    // the shield knocks the hit off before it ever reaches the heart
    if (shieldWrap) {
      soul.flash = 0.35;
      return 0;
    }
    let taken = amount;
    if (typeof hurtPlayer === "function") taken = hurtPlayer(api.target, amount);
    else fight.hp[api.target] = Math.max(0, fight.hp[api.target] - amount);
    soul.flash = 0.35;
    return taken;
  };

  function leaveHole() {
    safe = false;
    soul.safe = false;
    heart.classList.remove("in-hole");
    if (kicker) {
      kicker.cancel();
      kicker = null;
    }
  }

  function inside(event) {
    const rect = box.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  let grabX = 0;
  let grabY = 0;

  function onDown(event) {
    if (api.isOver()) return;
    const point = inside(event);
    if (
      point.x < -30 - holePad ||
      point.y < -30 - holePad ||
      point.x > soul.w + 30 + holePad ||
      point.y > soul.h + 30 + holePad
    ) {
      return;
    }

    // drag only: you have to actually put your finger on the soul
    const reach = soul.R * 2.4;
    if (Math.hypot(point.x - soul.x, point.y - soul.y) > reach) return;

    soul.drag = event.pointerId;
    grabX = point.x - soul.x;
    grabY = point.y - soul.y;
    event.preventDefault();
  }

  function onMove(event) {
    if (soul.drag !== event.pointerId) return;
    const point = inside(event);
    soul.x = clamp(point.x - grabX, soul.R - holePad, soul.w - soul.R + holePad);
    soul.y = clamp(point.y - grabY, soul.R - holePad, soul.h - soul.R + holePad);
    soul.draw();
  }

  function onUp(event) {
    if (soul.drag === event.pointerId) soul.drag = null;
  }

  function onKeyDown(event) {
    const key = String(event.key).toLowerCase();
    if (
      ["arrowleft", "arrowright", "arrowup", "arrowdown", "a", "d", "w", "s"].indexOf(key) >= 0
    ) {
      if (soul.keys.indexOf(key) < 0) soul.keys.push(key);
      event.preventDefault();
    }
  }

  function onKeyUp(event) {
    const key = String(event.key).toLowerCase();
    const at = soul.keys.indexOf(key);
    if (at >= 0) soul.keys.splice(at, 1);
  }

  function onResize() {
    soul.measure();
  }

  soul.tick = function (delta) {
    // no graze this frame: the shell lets go on its own
    soul.graze = Math.max(0, soul.graze - delta * 2.6);
    if (mirror) {
      const remote = soul.remote;
      if (remote) {
        const tx = clamp(remote.fx * soul.w, soul.R, Math.max(soul.R, soul.w - soul.R));
        const ty = clamp(remote.fy * soul.h, soul.R, Math.max(soul.R, soul.h - soul.R));
        // chase the other screen instead of snapping: every frame closes most
        // of the gap, so the dodge reads as one continuous movement
        const k = 1 - Math.exp(-delta * 34);
        soul.x += (tx - soul.x) * k;
        soul.y += (ty - soul.y) * k;
      }
      soul.flash = Math.max(0, soul.flash - delta);
      soul.draw();
      return;
    }

    let mx = 0;
    let my = 0;
    if (soul.keys.indexOf("arrowleft") >= 0 || soul.keys.indexOf("a") >= 0) mx -= 1;
    if (soul.keys.indexOf("arrowright") >= 0 || soul.keys.indexOf("d") >= 0) mx += 1;
    if (soul.keys.indexOf("arrowup") >= 0 || soul.keys.indexOf("w") >= 0) my -= 1;
    if (soul.keys.indexOf("arrowdown") >= 0 || soul.keys.indexOf("s") >= 0) my += 1;

    if (mx || my) {
      const length = Math.hypot(mx, my) || 1;
      const speed = Math.max(220, Math.min(soul.w, soul.h) * 0.62);
      soul.x += (mx / length) * speed * delta;
      soul.y += (my / length) * speed * delta;
    }

    soul.x = clamp(soul.x, soul.R - holePad, soul.w - soul.R + holePad);
    soul.y = clamp(soul.y, soul.R - holePad, soul.h - soul.R + holePad);

    holeCd = Math.max(0, holeCd - delta);

    if (holes && !safe && holeCd <= 0) {
      const hole = holes.inside(soul.x, soul.y);
      if (hole) {
        // he drops into the dirt: gone from sight, and nothing can touch him
        safe = true;
        soul.safe = true;
        heart.classList.add("in-hole");
        kicker = wormFromHole(box, hole, function () {
          // the worm digs him back out: visible again, and open to hits
          leaveHole();
          holeCd = 0.7;
          soul.x = clamp(hole.x, soul.R, Math.max(soul.R, soul.w - soul.R));
          soul.y = clamp(hole.y - hole.ry * 2.4, soul.R, soul.h - soul.R);
          soul.draw();
        });
      }
    }

    // walking back out of the hole puts him back on the surface himself
    if (safe && holes && !holes.inside(soul.x, soul.y)) leaveHole();
    if (kicker) kicker.tick(delta);

    soul.flash = Math.max(0, soul.flash - delta);
    soul.draw();
  };

  soul.destroy = function () {
    leaveHole();
    if (liveSoul === soul) liveSoul = null;
    stage.removeEventListener("pointerdown", onDown);
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onUp);
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("keyup", onKeyUp);
    window.removeEventListener("resize", onResize);
  };

  if (!mirror) {
    stage.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
  }
  window.addEventListener("resize", onResize);

  requestAnimationFrame(function () {
    soul.measure();
  });

  return soul;
}

/* ============================================================
   rouxls: the duck (15 tp)
   ============================================================ */

/* the box every one of his dodges uses, measured off the real fight: a square
   floating in the upper middle, with the rest of the arena left open around it */
const JEVIL_BOX = { x: 0.18, y: 0.18, w: 0.64, aspect: 1 };

function jevilSoul(stage, api) {
  return createSoulBox(stage, api, { rect: JEVIL_BOX });
}

function makeDuck(stage, api) {
  stage.classList.add("ch-soul");
  const soul = createSoulBox(stage, api);

  const duck = document.createElement("img");
  duck.className = "sb-duck";
  duck.src = "assets/duck.png";
  duck.alt = "";
  duck.draggable = false;
  soul.box.appendChild(duck);

  const TRAVEL = 7;
  let t = 0;
  let hit = false;
  let lost = 0;

  function place() {
    const width = clamp(soul.w * 0.16, 44, 96);
    duck.style.width = width + "px";

    const start = soul.w;
    const target = soul.w / 2 - width / 2;
    const p = Math.min(1, t / TRAVEL);
    const eased = p * p * (3 - 2 * p);
    const x = start + (target - start) * eased;
    const y = soul.h / 2 - width * 0.5;

    duck.style.transform = "translate(" + x + "px," + y + "px)";
    duck.dataset.x = x;
    duck.dataset.y = y;
    duck.dataset.w = width;
    duck.dataset.h = width * 0.95;
  }

  function gapToDuck() {
    const w = Number(duck.dataset.w) || 0;
    const h = Number(duck.dataset.h) || 0;
    const x = Number(duck.dataset.x) || 0;
    const y = Number(duck.dataset.y) || 0;
    const nx = clamp(soul.x, x, x + w);
    const ny = clamp(soul.y, y, y + h);
    return Math.hypot(soul.x - nx, soul.y - ny);
  }

  function touching() {
    return gapToDuck() < soul.R * 0.95;
  }

  function tick(delta) {
    t += delta;
    place();
    soul.tick(delta);

    // hovering around the duck without touching it grazes
    const duckGap = gapToDuck();
    if (!hit && duckGap > soul.R) grazeFeed(delta, duckGap < soul.R + GRAZE_BAND);

    if (!hit && touching()) {
      hit = true;
      const before = fight.hp[api.target];
      lost = soul.hurt(Math.max(1, Math.ceil(before / 2)));
      soul.flash = 0.7;
      soul.draw();
      if (lost) {
        addTp(api.attacker, lost * 2);
      }
      duck.style.display = "none";
    }
  }

  return {
    tick: tick,
    report: function () {
      return { lost: lost, tp: lost * 2 };
    },
  };
}

/* ============================================================
   rouxls: laser pointer (20 tp)
   ============================================================ */

const LASER_PROPS = [
  { src: "assets/crate.png", ratio: 0.86 },
  { src: "assets/duck.png", ratio: 0.8 },
  { src: "assets/barrel.png", ratio: 0.72 },
];

function makeLaser(stage, api) {
  stage.classList.add("ch-soul");
  const soul = createSoulBox(stage, api);

  const dot = document.createElement("i");
  dot.className = "sb-dot";
  soul.box.appendChild(dot);

  const pointer = document.createElement("img");
  pointer.className = "sb-pointer";
  pointer.src = "assets/laser-pointer.png";
  pointer.alt = "";
  pointer.draggable = false;
  soul.box.appendChild(pointer);

  const picks = LASER_PROPS.slice()
    .sort(function () {
      return Math.random() - 0.5;
    })
    .slice(0, 3);

  const props = picks.map(function (pick, index) {
    const image = document.createElement("img");
    image.className = "sb-follow";
    image.src = pick.src;
    image.alt = "";
    image.draggable = false;
    image.style.opacity = 0.55 + index * 0.12;
    soul.box.appendChild(image);
    return {
      image: image,
      ratio: pick.ratio,
      x: 0,
      y: 0,
      size: 60,
      follow: 1.1 + index * 0.55,
      wobble: index * 2.1 + Math.random(),
      placed: false,
    };
  });

  let t = 0;
  let dx = 0;
  let dy = 0;
  let tx = 0;
  let ty = 0;
  let retarget = 0;
  let contact = 0;
  let drain = 0;
  let damage = 0;
  let dragId = null;

  function aim() {
    tx = soul.w * (0.12 + Math.random() * 0.76);
    ty = soul.h * (0.12 + Math.random() * 0.76);
    retarget = 0.7 + Math.random() * 0.9;
  }

  let pointerW = 90;

  function fit() {
    soul.measure();
    const size = clamp(soul.w * 0.2, 48, 118);
    props.forEach(function (prop) {
      prop.size = size * prop.ratio;
      prop.image.style.width = prop.size + "px";
    });
    pointerW = clamp(soul.w * 0.3, 56, 150);
    pointer.style.width = pointerW + "px";
    if (!dx) {
      dx = soul.w / 2;
      dy = soul.h / 2;
    }
    aim();
  }

  function touches() {
    if (Math.hypot(soul.x - dx, soul.y - dy) < soul.R + 7) return true;
    return props.some(function (prop) {
      const w = prop.size;
      const h = prop.size * 0.8;
      const nx = clamp(soul.x, prop.x - w / 2, prop.x + w / 2);
      const ny = clamp(soul.y, prop.y - h / 2, prop.y + h / 2);
      return Math.hypot(soul.x - nx, soul.y - ny) < soul.R * 0.9;
    });
  }

  function tick(delta) {
    t += delta;
    if (dragId === null) {
      retarget -= delta;
      if (retarget <= 0) aim();

      const speed = Math.min(soul.w, soul.h) * 0.6;
      const angle = Math.atan2(ty - dy, tx - dx);
      dx = clamp(dx + Math.cos(angle) * speed * delta, 0, soul.w);
      dy = clamp(dy + Math.sin(angle) * speed * delta, 0, soul.h);
    }
    dot.style.transform = "translate(" + (dx - 4) + "px," + (dy - 4) + "px)";

    // the flashlight stays put — only its beam turns to follow the red dot
    const pointerH = pointerW * 0.42;
    const baseX = soul.w - pointerW * 0.92;
    const baseY = Math.max(0, (soul.h - pointerH) / 2);
    const pivotX = baseX + pointerW / 2;
    const pivotY = baseY + pointerH / 2;
    const tilt = (Math.atan2(dy - pivotY, dx - pivotX) * 180) / Math.PI - 180;
    pointer.style.transform =
      "translate(" + baseX + "px," + baseY + "px) rotate(" + tilt + "deg)";

    props.forEach(function (prop) {
      const k = 1 - Math.exp(-delta * prop.follow);
      const gx = dx + Math.cos(t * 0.9 + prop.wobble) * soul.w * 0.07;
      const gy = dy + Math.sin(t * 0.7 + prop.wobble) * soul.h * 0.06;
      if (!prop.placed) {
        prop.x = gx;
        prop.y = gy;
        prop.placed = true;
      }
      prop.x += (gx - prop.x) * k;
      prop.y += (gy - prop.y) * k;
      prop.image.style.transform =
        "translate(" +
        (prop.x - prop.size * 0.55) +
        "px," +
        (prop.y - prop.size * 0.4) +
        "px)";
    });

    soul.tick(delta);

    // the dot and the junk it drags graze as they pass
    if (!touches()) {
      let near = Math.hypot(soul.x - dx, soul.y - dy) < soul.R + 7 + GRAZE_BAND;
      if (!near) {
        near = props.some(function (prop) {
          const w = prop.size;
          const h = prop.size * 0.8;
          const nx = clamp(soul.x, prop.x - w / 2, prop.x + w / 2);
          const ny = clamp(soul.y, prop.y - h / 2, prop.y + h / 2);
          return Math.hypot(soul.x - nx, soul.y - ny) < soul.R + GRAZE_BAND;
        });
      }
      grazeFeed(delta, near);
    }

    if (t > 0.9 && touches()) {
      contact += delta;
      drain += delta;
      if (drain >= 0.5) {
        drain -= 0.5;
        const amount = 1 + Math.floor(contact * 0.7);
        damage += soul.hurt(amount);
        soul.flash = 0.3;
        soul.draw();
      }
    } else {
      contact = Math.max(0, contact - delta * 0.8);
      drain = 0;
    }
  }

  // the dot itself can be grabbed and pulled around: hold it and the pointer
  // stops wandering, let go and it carries on aiming on its own
  function dotPoint(event) {
    const rect = soul.box.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  function onDotDown(event) {
    if (api.isOver()) return;
    const point = dotPoint(event);
    const reach = Math.max(30, soul.R * 2.4);
    if (Math.hypot(point.x - dx, point.y - dy) > reach) return;
    dragId = event.pointerId;
    event.stopPropagation();
    event.preventDefault();
  }

  function onDotMove(event) {
    if (dragId !== event.pointerId) return;
    const point = dotPoint(event);
    dx = clamp(point.x, 0, soul.w);
    dy = clamp(point.y, 0, soul.h);
    dot.style.transform = "translate(" + (dx - 4) + "px," + (dy - 4) + "px)";
    event.preventDefault();
  }

  function onDotUp(event) {
    if (dragId !== event.pointerId) return;
    dragId = null;
    aim();
  }

  stage.addEventListener("pointerdown", onDotDown, true);
  window.addEventListener("pointermove", onDotMove, true);
  window.addEventListener("pointerup", onDotUp, true);
  window.addEventListener("pointercancel", onDotUp, true);

  const onResize = function () {
    fit();
  };
  window.addEventListener("resize", onResize);
  requestAnimationFrame(fit);

  return {
    tick: tick,
    report: function () {
      return { damage: damage };
    },
    destroy: function () {
      window.removeEventListener("resize", onResize);
      stage.removeEventListener("pointerdown", onDotDown, true);
      window.removeEventListener("pointermove", onDotMove, true);
      window.removeEventListener("pointerup", onDotUp, true);
      window.removeEventListener("pointercancel", onDotUp, true);
      soul.destroy();
    },
  };
}

/* ============================================================
   queen: the stomp (5 tp) — one boot at a time, barely warned at all
   ============================================================ */

function makeStomps(stage, api, opts) {
  stage.classList.add("ch-soul");
  const soul = createSoulBox(stage, api);

  // the whole warning is the time between the boot showing up and it landing
  const FALL = 0.12;
  const WARN = Math.max(0.05, opts.warn - FALL);
  const LIFT = 0.2;
  const MAX = opts.max;
  const DMG = opts.damage;

  const live = [];
  let spawnCd = 0.3;
  let stomps = 0;
  let hits = 0;

  function spawn() {
    const w = Math.max(soul.w * 0.36, 70);
    const x = Math.random() * Math.max(1, soul.w - w);

    const boot = document.createElement("img");
    boot.className = "stomp-boot";
    boot.src = "assets/stomp.png";
    boot.alt = "";
    boot.draggable = false;
    boot.style.left = x + w / 2 + "px";
    boot.style.width = w + "px";
    boot.style.transform = "translate(-50%,-112%)";
    soul.box.appendChild(boot);

    live.push({ x: x, w: w, t: 0, phase: "warn", boot: boot });
    stomps += 1;
  }

  function tick(delta) {
    soul.tick(delta);
    spawnCd -= delta;

    if (live.length < MAX && spawnCd <= 0) {
      spawn();
      spawnCd = MAX > 1 ? 0.6 : 0.25;
    }

    for (let i = live.length - 1; i >= 0; i -= 1) {
      const foot = live[i];
      foot.t += delta;

      if (foot.phase === "warn") {
        foot.boot.style.transform =
          "translate(-50%,-112%) translateX(" + Math.sin(foot.t * 34) * 2 + "px)";
        if (foot.t >= WARN) {
          foot.phase = "fall";
          foot.t = 0;
        }
        continue;
      }

      if (foot.phase === "fall") {
        const p = Math.min(1, foot.t / FALL);
        foot.boot.style.transform = "translate(-50%," + (-112 + p * 112) + "%)";
        // the air just beside a falling boot grazes; under it is a hit
        const underBoot =
          soul.x > foot.x - soul.R && soul.x < foot.x + foot.w + soul.R;
        grazeFeed(
          delta,
          !underBoot &&
            soul.x > foot.x - soul.R - GRAZE_BAND &&
            soul.x < foot.x + foot.w + soul.R + GRAZE_BAND
        );
        if (p >= 1) {
          if (soul.x > foot.x - soul.R && soul.x < foot.x + foot.w + soul.R) {
            hits += 1;
            soul.hurt(DMG);
            soul.draw();
          }
          foot.phase = "lift";
          foot.t = 0;
        }
        continue;
      }

      const p = Math.min(1, foot.t / LIFT);
      foot.boot.style.transform = "translate(-50%," + -p * 112 + "%)";
      if (p >= 1) {
        foot.boot.remove();
        live.splice(i, 1);
      }
    }
  }

  return {
    tick: tick,
    report: function () {
      return { stomps: stomps, hits: hits, damage: hits * DMG };
    },
  };
}

function makeStomp(stage, api) {
  return makeStomps(stage, api, { warn: 1, max: 1, damage: 5 });
}

function makeDoubleStomp(stage, api) {
  // two boots at once, but each one only chips a single hp
  return makeStomps(stage, api, { warn: 0.5, max: 2, damage: 1 });
}

/* ============================================================
   queen: wireframe (10 tp) — three bullets at a time, outward
   ============================================================ */

const LAUGH_TIME = 1.92;

function makeWires(stage, api, opts) {
  stage.classList.add("ch-soul");
  const soul = createSoulBox(stage, api);

  const heads = [];
  const shots = [];
  const SPIRAL = 0.42;

  let spawnCd = 0.4;
  let swirl = Math.random() * Math.PI * 2;
  let hits = 0;
  let grace = 1;
  let bodyDrain = 0;
  let shotCd = 0;

  function bodyRadius(head) {
    return head.size * 0.33;
  }

  // every volley a head fires gets its own shooting sound, lightly spaced out
  function shotSoundNow() {
    if (shotCd > 0) return;
    shotCd = 0.28;
    if (typeof audio !== "undefined" && audio.shoot) audio.shoot();
  }

  function spawnHead() {
    const size = Math.max(56, soul.w * opts.headScale);
    const x = size / 2 + Math.random() * Math.max(1, soul.w - size);
    const y = size / 2 + Math.random() * Math.max(1, soul.h - size);

    const el = document.createElement("img");
    el.className = "wire-foe";
    el.src = "assets/wire.png";
    el.alt = "";
    el.draggable = false;
    el.style.width = size + "px";
    el.style.left = x + "px";
    el.style.top = y + "px";
    el.style.opacity = "0";
    soul.box.appendChild(el);

    heads.push({ el: el, x: x, y: y, size: size, t: 0, phase: "fade", life: 0, age: 0 });

    // fade in, wherever it landed
    window.setTimeout(function () {
      el.style.opacity = "1";
    }, 20);
  }

  function shoot(head, angle) {
    const r = bodyRadius(head);
    const sx = head.x + Math.cos(angle) * r;
    const sy = head.y + Math.sin(angle) * r;
    const speed = Math.max(160, Math.min(soul.w, soul.h) * 0.55);

    const img = document.createElement("img");
    img.className = "wire-shot";
    img.src = "assets/wire-bullet.png";
    img.alt = "";
    img.draggable = false;
    img.style.left = sx + "px";
    img.style.top = sy + "px";
    img.style.transform = "translate(-50%,-50%) rotate(" + angle + "rad)";
    soul.box.appendChild(img);

    shots.push({
      el: img,
      x: sx,
      y: sy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      dead: false,
    });
  }

  function tick(delta) {
    soul.tick(delta);
    spawnCd -= delta;
    shotCd = Math.max(0, shotCd - delta);
    grace = Math.max(0, grace - delta);

    if (heads.length < opts.maxHeads && spawnCd <= 0) {
      spawnHead();
      spawnCd = opts.gap;
    }

    for (let i = heads.length - 1; i >= 0; i -= 1) {
      const head = heads[i];
      head.t += delta;
      head.age += delta;

      if (head.phase === "fade") {
        if (head.t >= 0.6) {
          head.phase = "laugh";
          head.t = 0;
          if (typeof audio !== "undefined" && audio.laugh) audio.laugh();
        }
        continue;
      }

      if (head.phase === "laugh") {
        if (head.t >= LAUGH_TIME) {
          head.phase = "fire";
          head.t = 0;
          shotSoundNow();
        }
        continue;
      }

      head.life += delta;
      head.t2 = (head.t2 || 0) + delta;

      if (opts.mode === "swirl") {
        // one long arm of bullets, turning as it goes
        let fired = false;
        while (head.t2 >= 0.07) {
          head.t2 -= 0.07;
          swirl += SPIRAL;
          shoot(head, swirl);
          fired = true;
        }
        if (fired) shotSoundNow();
        if (head.life >= 3.2) {
          head.el.style.opacity = "0";
          window.setTimeout(function () {
            head.el.remove();
          }, 500);
          heads.splice(i, 1);
        }
      } else {
        // go rogue: every bullet picks its own way out
        let fired = false;
        while (head.t2 >= 0.2) {
          head.t2 -= 0.2;
          shoot(head, Math.random() * Math.PI * 2);
          shoot(head, Math.random() * Math.PI * 2);
          fired = true;
        }
        if (fired) shotSoundNow();
        // no head stays on the field longer than six seconds
        if (head.age >= 6) {
          head.el.remove();
          heads.splice(i, 1);
        }
      }
    }

    let grazeNear = false;

    if (grace <= 0) {
      for (let i = 0; i < heads.length; i += 1) {
        const head = heads[i];
        const reach = bodyRadius(head) + soul.R * 0.5;
        const gap = Math.hypot(soul.x - head.x, soul.y - head.y);
        if (gap < reach + 20) grazeNear = true;
        if (gap < reach) {
          bodyDrain += delta;
          if (bodyDrain >= 0.45) {
            bodyDrain = 0;
            hits += 1;
            soul.hurt(1);
            soul.draw();
          }
          break;
        }
      }
    }

    for (let i = shots.length - 1; i >= 0; i -= 1) {
      const shot = shots[i];
      shot.x += shot.vx * delta;
      shot.y += shot.vy * delta;
      shot.el.style.left = shot.x + "px";
      shot.el.style.top = shot.y + "px";

      const shotGap = Math.hypot(soul.x - shot.x, soul.y - shot.y);
      if (!shot.dead && shotGap < soul.R + 7 + 16) grazeNear = true;
      if (!shot.dead && shotGap < soul.R + 7) {
        shot.dead = true;
        hits += 1;
        soul.hurt(2);
        soul.draw();
      }

      const gone =
        shot.x < -60 || shot.y < -60 || shot.x > soul.w + 60 || shot.y > soul.h + 60;
      if (gone || shot.dead) {
        shot.el.remove();
        shots.splice(i, 1);
      }
    }

    // brushing a bullet or a head without being hit feeds tp
    grazeFeed(delta, grazeNear);
  }

  return {
    tick: tick,
    report: function () {
      return { hits: hits, damage: hits * 2 };
    },
  };
}

function makeSwirl(stage, api) {
  return makeWires(stage, api, { mode: "swirl", maxHeads: 1, gap: 0.5, headScale: 0.52 });
}

function makeRogue(stage, api) {
  return makeWires(stage, api, { mode: "rogue", maxHeads: 3, gap: 1.1, headScale: 0.42 });
}

/* ============================================================
   queen: toast (15 tp) — a few kind words, half a point of hp
   ============================================================ */

function makeToast(stage, api) {
  const target = api.target;
  fight.hp[target] = Math.max(0, Math.round((fight.hp[target] - 0.5) * 10) / 10);

  const line = "a toast, to you.";
  if (typeof appendChatLine === "function") appendChatLine(api.attacker, line);
  if (typeof showChatBubble === "function") showChatBubble(api.attacker, line);

  api.end({});
  return {};
}

/* ============================================================
   queen: recruit (30 / 60 / 100 tp) — someone joins her side
   ============================================================ */

function makeRecruit(stage, api) {
  const side = api.attacker;
  const foe = api.target;
  const foePick = state.picks ? state.picks[foe] : null;

  stage.classList.add("ch-pick");

  const row = document.createElement("div");
  row.className = "pick-row";

  CHARACTERS.forEach(function (who) {
    if (who.id === "queen" || who.id === foePick) return;

    const card = document.createElement("button");
    card.type = "button";
    card.className = "pick-card";

    const img = document.createElement("img");
    img.src = who.src;
    img.alt = "";
    img.draggable = false;

    const name = document.createElement("span");
    name.textContent = who.name;

    card.appendChild(img);
    card.appendChild(name);
    card.addEventListener("click", function () {
      if (api.isOver()) return;
      fight.ally = { id: who.id, name: who.name, src: who.src, side: side };
      fight.throws = 0;
      const line = who.name + ", you are on my side now.";
      if (typeof appendChatLine === "function") appendChatLine(side, line);
      if (typeof showChatBubble === "function") showChatBubble(side, line);
      api.end({});
    });

    row.appendChild(card);
  });

  stage.appendChild(row);
  return {};
}

/* ============================================================
   throw (granted to whoever fights the recruited ally)
   lancer goes to the goal — two good throws free them
   ============================================================ */

function makeThrow(stage, api) {
  stage.classList.add("ch-throw");

  const wrap = document.createElement("div");
  wrap.className = "throw-stage";

  const goal = document.createElement("div");
  goal.className = "throw-goal";
  goal.textContent = "goal";

  const lancer = document.createElement("img");
  lancer.className = "throw-lancer";
  lancer.src = "assets/lancer.jpg";
  lancer.alt = "lancer";
  lancer.draggable = false;

  function makeBar(which) {
    const el = document.createElement("div");
    el.className = "throw-bar " + which;
    const zone = document.createElement("div");
    zone.className = "throw-zone";
    const needle = document.createElement("i");
    needle.className = "throw-needle";
    el.appendChild(zone);
    el.appendChild(needle);
    return el;
  }

  const powerBar = makeBar("power");
  const heightBar = makeBar("height");
  const powerZone = powerBar.querySelector(".throw-zone");
  const heightZone = heightBar.querySelector(".throw-zone");
  const powerNeedle = powerBar.querySelector(".throw-needle");
  const heightNeedle = heightBar.querySelector(".throw-needle");

  const hint = document.createElement("p");
  hint.className = "throw-hint";
  hint.textContent = "click to set the distance";

  wrap.appendChild(goal);
  wrap.appendChild(lancer);
  wrap.appendChild(powerBar);
  wrap.appendChild(heightBar);
  wrap.appendChild(hint);
  stage.appendChild(wrap);

  const ZONE = 0.11;
  const powerTarget = 0.22 + Math.random() * 0.56;
  const heightTarget = 0.22 + Math.random() * 0.56;

  powerZone.style.left = (powerTarget - ZONE / 2) * 100 + "%";
  powerZone.style.width = ZONE * 100 + "%";
  heightZone.style.left = (heightTarget - ZONE / 2) * 100 + "%";
  heightZone.style.width = ZONE * 100 + "%";

  let phase = "power";
  let sweep = 0;
  let power = 0;
  let height = 0;
  let perfect = false;
  let flyT = 0;
  let line = "";

  function sweepValue(t) {
    const p = (t % 1.4) / 1.4;
    return p < 0.5 ? p * 2 : 2 - p * 2;
  }

  function stop() {
    if (phase === "power") {
      power = sweepValue(sweep);
      powerNeedle.style.left = power * 100 + "%";
      phase = "height";
      hint.textContent = "click to set the height";
      return;
    }
    if (phase === "height") {
      height = sweepValue(sweep);
      heightNeedle.style.left = height * 100 + "%";
      phase = "fly";
      flyT = 0;
      perfect =
        Math.abs(power - powerTarget) <= ZONE * 0.75 &&
        Math.abs(height - heightTarget) <= ZONE * 0.75;
      hint.textContent = perfect ? "lancer flies true" : "lancer wobbles";
    }
  }

  function onDown(event) {
    event.preventDefault();
    if (phase === "power" || phase === "height") stop();
  }

  stage.addEventListener("pointerdown", onDown);

  function tick(delta) {
    if (phase === "power" || phase === "height") {
      sweep += delta;
      const v = sweepValue(sweep) * 100 + "%";
      if (phase === "power") powerNeedle.style.left = v;
      else heightNeedle.style.left = v;
      return;
    }

    if (phase !== "fly") return;

    flyT += delta;
    const p = Math.min(1, flyT / 0.6);
    lancer.style.left = 6 + 66 * p + "%";
    lancer.style.bottom = 30 + 40 * p + "%";
    lancer.style.transform = "rotate(" + (-24 + 40 * p) + "deg)";
    if (perfect) lancer.style.opacity = String(1 - p * 0.85);

    if (p < 1) return;

    phase = "done";
    if (perfect) {
      fight.throws = (fight.throws || 0) + 1;
      line = "lancer is in the goal.";
      if (fight.throws >= 2 && fight.ally) {
        const freed = fight.ally.name;
        fight.throws = 0;
        fight.ally = null;
        fight.recruitUses = Math.min(2, (fight.recruitUses || 0) + 1);
        line = freed + " is free.";
      }
      if (typeof appendChatLine === "function") appendChatLine(api.attacker, line);
    } else {
      line = "lancer bounces off the goal.";
    }

    setTimeout(function () {
      if (!api.isOver()) api.end({});
    }, 520);
  }

  return {
    tick: tick,
    destroy: function () {
      stage.removeEventListener("pointerdown", onDown);
    },
    report: function () {
      return { perfect: perfect, line: line };
    },
  };
}

/* ============================================================
   queen: the bout (20 tp) — ten hits each, own health bars
   ============================================================ */

function makeBox(stage, api) {
  stage.classList.add("ch-box");
  if (typeof audio !== "undefined" && audio.boxStart) audio.boxStart();

  const ring = document.createElement("div");
  ring.className = "box-ring";

  const hud = document.createElement("div");
  hud.className = "box-hud";
  hud.innerHTML =
    '<div class="box-side"><span class="box-name">you</span>' +
    '<div class="box-bar you"><i></i></div></div>' +
    '<div class="box-side right"><span class="box-name">her</span>' +
    '<div class="box-bar her"><i></i></div></div>';
  ring.appendChild(hud);

  const youImg = document.createElement("img");
  youImg.className = "boxer you";
  youImg.src = "assets/boxer-you.png";
  youImg.alt = "";
  youImg.draggable = false;
  ring.appendChild(youImg);

  const herImg = document.createElement("img");
  herImg.className = "boxer her";
  herImg.src = "assets/boxer-queen.png";
  herImg.alt = "";
  herImg.draggable = false;
  ring.appendChild(herImg);

  const star = document.createElement("img");
  star.className = "box-star";
  star.src = "assets/boxer-hit.png";
  star.alt = "";
  star.draggable = false;
  ring.appendChild(star);

  stage.appendChild(ring);

  const youBar = hud.querySelector(".box-bar.you i");
  const herBar = hud.querySelector(".box-bar.her i");

  const SRC = {
    idle: "assets/boxer-you.png",
    up: "assets/boxer-you-up.png",
    duck: "assets/boxer-you-duck.png",
    hurt: "assets/boxer-you-hurt.png",
    her: "assets/boxer-queen.png",
    herPunch: "assets/boxer-queen-punch.png",
    herHurt: "assets/boxer-queen-hurt.png",
  };

  let youHp = 10;
  let herHp = 10;
  let youLeft = 0;
  let herLeft = 0;
  let dodge = 0;
  let phase = "open";
  let pt = 0;
  let struck = false;
  let over = false;
  let winner = null;

  function bars() {
    youBar.style.width = (youHp / 10) * 100 + "%";
    herBar.style.width = (herHp / 10) * 100 + "%";
  }
  bars();

  let youMode = "";
  function setYou(mode) {
    if (youMode === mode) return;
    youMode = mode;
    youImg.src = SRC[mode] || SRC.idle;
    youImg.classList.toggle("up", mode === "up");
    youImg.classList.toggle("lunge", mode === "punch");
    youImg.classList.toggle("duck", mode === "duck");
    youImg.classList.toggle("hurt", mode === "hurt");
  }
  setYou("idle");

  let herMode = "";
  function setHer(mode) {
    if (herMode === mode) return;
    herMode = mode;
    herImg.src =
      mode === "hit" ? SRC.herPunch : mode === "hurt" ? SRC.herHurt : SRC.her;
    herImg.classList.toggle("lunge", mode === "hit");
    herImg.classList.toggle("hurt", mode === "hurt");
    herImg.classList.toggle("wind", mode === "wind");
  }
  setHer("idle");

  function endBout(who) {
    if (over) return;
    over = true;
    winner = who;
    setYou(who === "you" ? "up" : "hurt");
    setHer(who === "you" ? "hurt" : "idle");
    setTimeout(function () {
      api.end({ box: who });
    }, 900);
  }

  function hitHer() {
    herHp = Math.max(0, herHp - 1);
    bars();
    herLeft = 0.25;
    setHer("hurt");
    star.classList.remove("on");
    void star.offsetWidth;
    star.classList.add("on");
    if (herHp <= 0) endBout("you");
  }

  function hitYou() {
    youHp = Math.max(0, youHp - 1);
    bars();
    youLeft = 0.35;
    setYou("hurt");
    if (youHp <= 0) endBout("her");
  }

  function punch(up) {
    if (over) return;
    setYou(up ? "up" : "punch");
    youLeft = 0.18;
    const open = phase === "open" || phase === "rest";
    if (open || (up && phase === "wind")) hitHer();
  }

  function slip() {
    if (over) return;
    dodge = 0.45;
    setYou("duck");
    youLeft = 0.2;
  }

  let downX = 0;
  let downY = 0;
  let downId = null;

  function onDown(event) {
    if (over) return;
    downX = event.clientX;
    downY = event.clientY;
    downId = event.pointerId;
    event.preventDefault();
  }

  function onUp(event) {
    if (downId !== event.pointerId) return;
    downId = null;
    const dx = event.clientX - downX;
    const dy = event.clientY - downY;

    if (Math.hypot(dx, dy) < 26) {
      punch(false);
      return;
    }
    if (Math.abs(dy) > Math.abs(dx) && dy < 0) {
      punch(true);
      return;
    }
    slip();
  }

  function onCancel(event) {
    if (downId === event.pointerId) downId = null;
  }

  stage.addEventListener("pointerdown", onDown);
  stage.addEventListener("pointerup", onUp);
  stage.addEventListener("pointercancel", onCancel);

  function tick(delta) {
    if (over) return;
    pt += delta;
    youLeft = Math.max(0, youLeft - delta);
    herLeft = Math.max(0, herLeft - delta);
    dodge = Math.max(0, dodge - delta);

    if (youLeft <= 0) setYou("idle");
    if (herLeft <= 0) setHer("idle");

    if (phase === "open") {
      if (pt >= 0.9) {
        phase = "wind";
        pt = 0;
        setHer("wind");
      }
    } else if (phase === "wind") {
      if (pt >= 0.5) {
        phase = "hit";
        pt = 0;
        struck = false;
        setHer("hit");
      }
    } else if (phase === "hit") {
      if (!struck && pt >= 0.12) {
        struck = true;
        if (dodge <= 0) hitYou();
      }
      if (pt >= 0.32) {
        phase = "rest";
        pt = 0;
        setHer("idle");
      }
    } else if (pt >= 0.75) {
      phase = "open";
      pt = 0;
    }
  }

  return {
    tick: tick,
    report: function () {
      return {
        winner: winner,
        you: youHp,
        her: herHp,
        who: winner === "you" ? api.target : winner === "her" ? api.attacker : null,
      };
    },
    destroy: function () {
      stage.removeEventListener("pointerdown", onDown);
      stage.removeEventListener("pointerup", onUp);
      stage.removeEventListener("pointercancel", onCancel);
      if (typeof audio !== "undefined" && audio.boxStop) audio.boxStop();
    },
  };
}

/* ============================================================
   king: chains (10 tp) — four long chains shot across the map
   ============================================================ */

function makeChainShot(stage, api) {
  stage.classList.add("ch-soul");
  const soul = createSoulBox(stage, api);

  const DAMAGE = 4;
  const chains = [];
  let hits = 0;
  let damage = 0;
  let invuln = 0;
  let waveCd = 0.45;

  function spawn(lane, dir) {
    const height = Math.round(clamp(soul.h * 0.13, 14, 34));
    const width = Math.round(soul.w * 1.25);

    const el = document.createElement("div");
    el.className = "cs-chain";
    el.style.width = width + "px";
    el.style.height = height + "px";
    el.style.backgroundImage = 'url("assets/chain-link.png")';
    soul.box.appendChild(el);

    chains.push({
      el: el,
      x: dir > 0 ? -width : soul.w,
      y: soul.h * lane - height / 2,
      w: width,
      h: height,
      dir: dir,
      speed: soul.w * (2.1 + Math.random() * 0.5),
    });
  }

  // four at a time: two lanes each way, a clear gap left between them
  function spawnWave() {
    [0.16, 0.42, 0.66, 0.9].forEach(function (lane, i) {
      spawn(lane, i % 2 === 0 ? 1 : -1);
    });
  }

  function gapOf(chain) {
    const nx = clamp(soul.x, chain.x, chain.x + chain.w);
    const ny = clamp(soul.y, chain.y, chain.y + chain.h);
    return Math.hypot(soul.x - nx, soul.y - ny);
  }

  function tick(delta) {
    soul.tick(delta);
    invuln = Math.max(0, invuln - delta);
    waveCd = Math.max(0, waveCd - delta);

    let near = false;

    for (let i = chains.length - 1; i >= 0; i -= 1) {
      const chain = chains[i];
      chain.x += chain.dir * chain.speed * delta;
      chain.el.style.transform =
        "translate(" + chain.x + "px," + chain.y + "px)";

      const gap = gapOf(chain);
      if (gap >= soul.R && gap < soul.R + GRAZE_BAND) near = true;
      if (gap < soul.R && invuln <= 0) {
        const dealt = soul.hurt(DAMAGE);
        invuln = 0.75;
        soul.flash = 0.35;
        if (dealt > 0) {
          hits += 1;
          damage += dealt;
          addTp(api.attacker, dealt);
        }
      }

      const gone = chain.dir > 0 ? chain.x > soul.w : chain.x + chain.w < 0;
      if (gone) {
        chain.el.remove();
        chains.splice(i, 1);
      }
    }

    if (!chains.length && waveCd <= 0) {
      spawnWave();
      waveCd = 0.85;
    }

    grazeFeed(delta, near);
    soul.draw();
  }

  return {
    tick: tick,
    report: function () {
      return { hits: hits, damage: damage };
    },
  };
}

/* ============================================================
   jevil: spit (10 tp) — he pops out of a side and fires three
   ============================================================ */

/* the arena only changes size when the layout settles, but every minigame used
   to measure it on every frame: two getBoundingClientRect calls per tick force
   a layout while bullets are flying. Measure once, drop the measurement when
   the window changes size or comes back from the background. */
const arenaCaches = [];

function dropArenaCaches() {
  for (let i = 0; i < arenaCaches.length; i += 1) arenaCaches[i].value = null;
}

if (typeof window !== "undefined") {
  window.addEventListener("resize", dropArenaCaches, { passive: true });
  window.addEventListener("orientationchange", dropArenaCaches, { passive: true });
  document.addEventListener("visibilitychange", dropArenaCaches);
}

function arenaMeter(stage, boxEl, shape) {
  const cell = { value: null };
  arenaCaches.push(cell);
  return function read() {
    if (!cell.value) {
      const rect = boxEl.getBoundingClientRect();
      const outer = stage.getBoundingClientRect();
      cell.value = shape(rect, outer);
    }
    return cell.value;
  };
}

function makeSpit(stage, api) {
  stage.classList.add("ch-soul");
  const soul = jevilSoul(stage, api);
  const boxEl = soul.box;

  const DAMAGE = 2;
  // he barely shows himself before the volley, and he is gone again the moment
  // it is out: the whole attack is a fast snap, not a wind-up
  // one volley a second, all fight long: he is already gone again by the time
  // the last shot reaches the box
  const WINDUP = 0.26;
  const LEAVE = 0.12;
  const VOLLEY_CD = 0.62;
  // any wall can hold him: left, right, top or bottom, never the same twice
  const SIDES = ["left", "right", "top", "bottom"];
  const shots = [];
  let sprite = null;
  let invuln = 0;
  let hits = 0;
  let damage = 0;
  let cd = 0.2;
  let lastSide = "";

  // the box, measured inside the stage, so shots can start outside a wall
  const area = arenaMeter(stage, boxEl, function (rect, outer) {
    return {
      left: rect.left - outer.left,
      top: rect.top - outer.top,
      w: rect.width,
      h: rect.height,
    };
  });

  function spawn() {
    const box = area();
    const size = clamp(box.h * 0.5, 96, 250);
    // he picks a wall, but never the one he just used: the spits keep coming
    // from a different side every second
    let side = SIDES[Math.floor(Math.random() * SIDES.length)];
    if (side === lastSide) side = SIDES[(SIDES.indexOf(side) + 1) % SIDES.length];
    lastSide = side;

    const along = side === "left" || side === "right";
    // the sprites are trimmed to their own art, so each pose has its own shape
    const ratio = side === "left" ? 0.93 : 0.903;
    const h = size * ratio;
    // top and bottom are the same pose turned onto the wall, so the mouth still
    // points into the box
    const rot = side === "top" ? 90 : side === "bottom" ? -90 : 0;
    const spanX = along ? size : h;
    const spanY = along ? h : size;

    const el = document.createElement("img");
    el.className = "jv-spit";
    // his art is named for the way he is turned, not the wall he stands at: a
    // jevil facing right is the one that belongs against the box's left wall.
    el.src =
      side === "right" ? "assets/jevil-spit-left.png" : "assets/jevil-spit-right.png";
    el.alt = "";
    el.draggable = false;
    el.style.width = size + "px";
    el.style.height = h + "px";

    // the middle of the picture sits just inside its wall, so he leans in over
    // the box, and it is clamped so the whole sprite stays on the stage: no
    // screen edge shears him off any more
    let cx;
    let cy;
    if (side === "left") {
      cx = box.left + size * 0.08;
      cy = box.top + h * 0.4 + Math.random() * Math.max(1, box.h - h * 0.8);
    } else if (side === "right") {
      cx = box.left + box.w - size * 0.08;
      cy = box.top + h * 0.4 + Math.random() * Math.max(1, box.h - h * 0.8);
    } else if (side === "top") {
      cy = box.top + size * 0.08;
      cx = box.left + h * 0.4 + Math.random() * Math.max(1, box.w - h * 0.8);
    } else {
      cy = box.top + box.h - size * 0.08;
      cx = box.left + h * 0.4 + Math.random() * Math.max(1, box.w - h * 0.8);
    }
    cx = clamp(cx, spanX / 2, Math.max(spanX / 2, stage.clientWidth - spanX / 2));
    cy = clamp(cy, spanY / 2, Math.max(spanY / 2, stage.clientHeight - spanY / 2));

    el.style.transform =
      "translate(" +
      (cx - size / 2) +
      "px," +
      (cy - h / 2) +
      "px)" +
      (rot ? " rotate(" + rot + "deg)" : "");
    stage.appendChild(el);

    // where the mouth ends up once the pose is turned: the trimmed art puts it
    // on the side of the picture that faces the box
    const fx = side === "right" ? 0.34 : 0.66;
    const dx = (fx - 0.5) * size;
    const dy = (0.44 - 0.5) * h;
    const a = (rot * Math.PI) / 180;
    const mouthX = cx + dx * Math.cos(a) - dy * Math.sin(a);
    const mouthY = cy + dx * Math.sin(a) + dy * Math.cos(a);

    sprite = {
      el: el,
      w: size,
      h: h,
      mouthX: mouthX,
      mouthY: mouthY,
      t: 0,
      fired: false,
      life: 0,
    };
  }

  function fire() {
    const s = sprite;
    if (!s) return;

    const mouthX = s.mouthX;
    const mouthY = s.mouthY;

    const box = area();
    const heartX = box.left + soul.x;
    const heartY = box.top + soul.y;
    const base = Math.atan2(heartY - mouthY, heartX - mouthX);
    // fast enough that stepping out of the way is the only answer left
    const speed = Math.max(620, soul.w * 2.6);
    const wide = clamp(box.w * 0.1, 18, 46);

    // three shots aimed at the heart: the middle one straight at it, one on a
    // diagonal above and one on a diagonal below, so the gap to slip through
    // sits on either side of the middle shot
    const FAN = 0.34;

    [-FAN, 0, FAN].forEach(function (offset) {
      const angle = base + offset;
      const el = document.createElement("img");
      el.className = "jv-bullet";
      el.src = "assets/jevil-shot.png";
      el.alt = "";
      el.draggable = false;
      el.style.width = wide + "px";
      el.style.height = wide * 1.046 + "px";
      stage.appendChild(el);
      shots.push({
        el: el,
        x: mouthX,
        y: mouthY,
        w: wide,
        h: wide * 1.046,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        spin: (Math.random() < 0.5 ? -1 : 1) * 720,
        deg: 0,
      });
    });

    if (typeof audio !== "undefined" && audio.spit) audio.spit();
  }

  function tick(delta) {
    soul.tick(delta);
    invuln = Math.max(0, invuln - delta);

    if (!sprite) {
      cd -= delta;
      if (cd <= 0) spawn();
    } else {
      sprite.t += delta;
      // the volley is out almost the instant he appears
      if (!sprite.fired && sprite.t >= WINDUP) {
        sprite.fired = true;
        fire();
      }
      if (sprite.fired) {
        sprite.life += delta;
        if (sprite.life > LEAVE) {
          sprite.el.remove();
          sprite = null;
          cd = VOLLEY_CD;
        }
      }
    }

    const box = area();
    const heartX = box.left + soul.x;
    const heartY = box.top + soul.y;
    let near = false;

    for (let i = shots.length - 1; i >= 0; i -= 1) {
      const shot = shots[i];
      shot.x += shot.vx * delta;
      shot.y += shot.vy * delta;
      shot.deg += shot.spin * delta;
      shot.el.style.transform =
        "translate(" +
        (shot.x - shot.w / 2) +
        "px," +
        (shot.y - shot.h / 2) +
        "px) rotate(" +
        shot.deg +
        "deg)";

      const gap = Math.hypot(heartX - shot.x, heartY - shot.y);
      const reach = shot.w * 0.45 + soul.R;
      if (gap >= reach && gap < reach + GRAZE_BAND) near = true;
      if (gap < shot.w * 0.45 + soul.R && invuln <= 0) {
        const dealt = soul.hurt(DAMAGE);
        invuln = 0.7;
        soul.flash = 0.3;
        if (dealt > 0) {
          hits += 1;
          damage += dealt;
          addTp(api.attacker, dealt);
        }
      }

      if (
        shot.x < -120 ||
        shot.y < -120 ||
        shot.x > stage.clientWidth + 120 ||
        shot.y > stage.clientHeight + 120
      ) {
        shot.el.remove();
        shots.splice(i, 1);
      }
    }

    grazeFeed(delta, near);
    soul.draw();
  }

  return {
    tick: tick,
    report: function () {
      return { hits: hits, damage: damage };
    },
    destroy: function () {
      if (sprite) sprite.el.remove();
      shots.forEach(function (shot) {
        shot.el.remove();
      });
    },
  };
}

/* ============================================================
   jevil: carousel (15 tp) — horses, then ducks, on a turning ring
   ============================================================ */

function makeCarousel(stage, api) {
  stage.classList.add("ch-soul");
  const soul = jevilSoul(stage, api);
  const boxEl = soul.box;

  // the ring lives over the whole arena, not clipped inside the box: horses and
  // ducks sweep past the outside of it exactly like they do in the real fight
  const area = arenaMeter(stage, boxEl, function (rect, outer) {
    return { x: rect.left - outer.left, y: rect.top - outer.top };
  });

  const DAMAGE = 2;
  const HORSES = ["assets/jevil-horse.png", "assets/jevil-horse2.png"];
  const HORSE_RATIO = [0.815, 0.932];
  const DUCK = "assets/jevil-duck.png";
  const items = [];
  let t = 0;
  let hits = 0;
  let damage = 0;
  let invuln = 0;

  // the ride remembers him: every carousel in a match is one step further on,
  // one more sprite in each row and a faster turn. it never goes back down,
  // and the third time he plays it is the full pattern
  const runs = ((typeof fight !== "undefined" && fight.carouselUses) || 0) + 1;
  if (typeof fight !== "undefined") fight.carouselUses = runs;
  const step = Math.min(runs - 1, 2);
  const pace = 1 + step * 0.14;

  // three rows, all turning the same way: one over the middle, one under it,
  // and one in between that rides the gap the other two open as they sway.
  // a sprite runs right across the box on its near pass, left on its far one,
  // and up and down the whole way, so every row breathes open and shut
  const ROWS = [
    {
      y: 0.16,
      sway: 0.075,
      rx: 0.6,
      speed: 1.2,
      phase: 0,
      count: 3 + step,
      base: 0.19,
      min: 34,
      max: 96,
    },
    {
      y: 0.5,
      sway: 0.09,
      rx: 0.56,
      speed: 1.5,
      phase: Math.PI / 2,
      count: 2 + step,
      duck: true,
      base: 0.16,
      min: 30,
      max: 78,
    },
    {
      y: 0.84,
      sway: 0.075,
      rx: 0.6,
      speed: 1.05,
      phase: Math.PI,
      count: 3 + step,
      base: 0.19,
      min: 34,
      max: 96,
    },
  ];

  function add(row, index) {
    const el = document.createElement("img");
    el.className = "car-item";
    el.src = row.duck ? DUCK : HORSES[index % 2];
    el.alt = "";
    el.draggable = false;
    stage.appendChild(el);
    items.push({
      el: el,
      row: row,
      a0: (Math.PI * 2 * index) / row.count,
      ratio: row.duck ? 0.805 : HORSE_RATIO[index % 2],
      x: 0,
      y: 0,
      w: 0,
      h: 0,
    });
  }

  // the ratio is each picture's own height over its width, so nothing is
  // squashed: the ducks ride the middle row, the horses the other two
  ROWS.forEach(function (row) {
    for (let i = 0; i < row.count; i += 1) add(row, i);
  });

  function place(item) {
    const at = area();
    const row = item.row;

    // every row turns the same way: a sprite at the top of its sway is the far
    // side of the ride, at the bottom of it the near side
    const a = item.a0 + t * row.speed * pace + row.phase;
    const depth = Math.cos(a);
    const near = (depth + 1) / 2;
    const scale = 0.72 + 0.5 * near;
    const span = Math.min(soul.w, soul.h);
    const size = clamp(span * row.base, row.min, row.max) * scale;
    const h = size * item.ratio;

    const cx = soul.w * 0.5 + Math.sin(a) * soul.w * row.rx;
    const cy = soul.h * row.y + depth * soul.h * row.sway;

    // what the turning sprite actually covers from the front is its own width
    // times the cosine: the hitbox is that same slice, never the full card
    const slice = Math.max(0.3, Math.abs(Math.cos(a)));

    item.x = cx - (size * slice) / 2;
    item.y = cy - h / 2;
    item.w = size * slice;
    item.h = h;

    item.el.style.width = size + "px";
    item.el.style.height = h + "px";
    item.el.style.zIndex = String(Math.round(near * 100));
    item.el.style.opacity = String(0.6 + 0.4 * near);
    item.el.style.transform =
      "translate(" +
      (cx + at.x - size / 2) +
      "px," +
      (cy + at.y - h / 2) +
      "px) perspective(620px) rotateY(" +
      ((a * 180) / Math.PI) +
      "deg)";
  }

  function tick(delta) {
    soul.tick(delta);
    t += delta;
    invuln = Math.max(0, invuln - delta);

    let near = false;

    items.forEach(function (item) {
      place(item);

      const nx = clamp(soul.x, item.x, item.x + item.w);
      const ny = clamp(soul.y, item.y, item.y + item.h);
      const gap = Math.hypot(soul.x - nx, soul.y - ny);
      if (gap >= soul.R && gap < soul.R + GRAZE_BAND) near = true;
      if (gap < soul.R && invuln <= 0) {
        invuln = 0.7;
        const dealt = soul.hurt(DAMAGE);
        soul.flash = 0.3;
        if (dealt > 0) {
          hits += 1;
          damage += dealt;
          addTp(api.attacker, dealt);
        }
      }
    });

    grazeFeed(delta, near);
    soul.draw();
  }

  return {
    tick: tick,
    report: function () {
      return { hits: hits, damage: damage };
    },
  };
}

/* ============================================================
   jevil: devilsknife ring (20 tp) — four blades, in and out
   ============================================================ */

function makeBlades(stage, api) {
  stage.classList.add("ch-soul");
  const soul = jevilSoul(stage, api);
  const boxEl = soul.box;

  // the blades orbit the box, but they are drawn over the whole arena so they
  // can swing right out past its walls, like the real ring does
  const area = arenaMeter(stage, boxEl, function (rect, outer) {
    return { x: rect.left - outer.left, y: rect.top - outer.top };
  });

  const DAMAGE = 2;
  const blades = [];
  let t = 0;
  let hits = 0;
  let damage = 0;
  let invuln = 0;

  for (let i = 0; i < 4; i += 1) {
    const el = document.createElement("img");
    el.className = "ring-blade";
    el.src = "assets/jevil-knife.png";
    el.alt = "";
    el.draggable = false;
    stage.appendChild(el);
    blades.push({ el: el, phase: (Math.PI * 2 * i) / 4, x: 0, y: 0, size: 0 });
  }

  function tick(delta) {
    soul.tick(delta);
    t += delta;
    invuln = Math.max(0, invuln - delta);

    const cx = soul.w / 2;
    const cy = soul.h / 2;
    const span = Math.min(soul.w, soul.h);
    const at = area();
    const size = clamp(span * 0.36, 42, 150);
    // the ring squeezes onto the soul, then swings out past the walls of the
    // box, stopping at the edge of the screen so a blade is never off it
    const maxR = Math.min(stage.clientWidth, stage.clientHeight) / 2 - size * 0.35;
    const radius = Math.min(span * (0.55 + Math.sin(t * 1.6) * 0.45), maxR);

    let near = false;

    blades.forEach(function (blade) {
      const a = t * 2.6 + blade.phase;
      blade.x = cx + Math.cos(a) * radius;
      blade.y = cy + Math.sin(a) * radius;
      blade.size = size;
      blade.el.style.width = size + "px";
      blade.el.style.transform =
        "translate(" +
        (blade.x + at.x - size / 2) +
        "px," +
        (blade.y + at.y - size / 2) +
        "px) rotate(" +
        ((a * 180) / Math.PI + 90 + t * 260) +
        "deg)";

      const gap = Math.hypot(soul.x - blade.x, soul.y - blade.y);
      const reach = size * 0.3 + soul.R;
      if (gap >= reach && gap < reach + GRAZE_BAND) near = true;
      if (gap < size * 0.3 + soul.R && invuln <= 0) {
        const dealt = soul.hurt(DAMAGE);
        invuln = 0.7;
        soul.flash = 0.3;
        if (dealt > 0) {
          hits += 1;
          damage += dealt;
          addTp(api.attacker, dealt);
        }
      }
    });

    grazeFeed(delta, near);
    soul.draw();
  }

  return {
    tick: tick,
    report: function () {
      return { hits: hits, damage: damage };
    },
  };
}

/* ============================================================
   jevil: physical delusion (25 tp) — the screen lies, then knives
   ============================================================ */

function makeDelusion(stage, api) {
  stage.classList.add("ch-soul", "ch-delusion");
  // no box at all: the last dodge is played on the whole screen
  const soul = createSoulBox(stage, api, { rect: { x: 0, y: 0, w: 1, h: 1 } });
  const screen = document.getElementById("screen-challenge");
  // no hud, no timer, no words: the soul and the battle screen only
  if (screen) screen.classList.add("ch-naked");

  const DAMAGE = 2;
  // no gathering, no swelling arena: one long fade to black, and then the
  // knives are already falling while the screen is still coming back
  const FADE = 0.6;
  const RANDOM_END = 11;
  const GIANT_AT = 14.8;
  const TIRED_AT = 16.8;
  // the set pattern after the rain: the walls in first, then the middle, then
  // the walls again, then one knife dead centre — the same order as the real
  // thing, so the safe column moves the way it does there
  const WAVES = [
    [0, 0.04],
    [0, 0.96],
    [0.55, 0.18],
    [0.55, 0.82],
    [1.1, 0.5],
    [1.8, 0.3],
    [1.8, 0.7],
    [2.5, 0.12],
    [2.5, 0.88],
    [3.15, 0.5],
  ];

  const knives = [];
  const pillars = [];
  let t = 0;
  let hits = 0;
  let damage = 0;
  let invuln = 0;
  let spawnCd = 0;
  let waveAt = 0;
  let giant = null;
  let giantDown = false;
  let giantT = 0;
  let giantDone = false;
  let tired = false;
  let flashLife = 0;
  let shakeLife = 0;

  // the whole screen falls away before anything happens
  const fade = document.createElement("div");
  fade.className = "dk-fade";
  stage.appendChild(fade);

  const flash = document.createElement("div");
  flash.className = "dk-flash";
  stage.appendChild(flash);

  function takeDamage() {
    invuln = 0.6;
    const dealt = soul.hurt(DAMAGE);
    soul.flash = 0.3;
    if (dealt > 0) {
      hits += 1;
      damage += dealt;
      addTp(api.attacker, dealt);
    }
  }

  // a knife that hits the floor keeps going: the impact throws a column of
  // white light straight up, and that column is still standing when you come
  // back for the next safe spot
  function pillar(x, width) {
    // the rain gets heavy: never let so many columns stand that the floor has
    // nowhere left to be
    if (pillars.length >= 4) return;
    const w = width || clamp(soul.w * 0.13, 16, 92);
    const el = document.createElement("div");
    el.className = "dk-pillar";
    el.style.width = w + "px";
    el.style.left = x - w / 2 + "px";
    soul.box.appendChild(el);
    pillars.push({ el: el, x: x, w: w, life: 0.55, max: 0.55 });
  }

  function spawnKnife(cx, speed, big) {
    // the last one is drawn wider than the box itself, so the blade fills the
    // whole screen instead of just being stretched across it
    const w = big ? soul.w * 1.55 : clamp(soul.w * 0.24, 40, 175);
    const h = w * 1.3;
    const el = document.createElement("img");
    el.className = "dk-knife" + (big ? " giant" : "");
    el.src = "assets/jevil-knife.png";
    el.alt = "";
    el.draggable = false;
    el.style.width = w + "px";
    el.style.height = h + "px";
    soul.box.appendChild(el);

    const knife = {
      el: el,
      x: cx * soul.w - w / 2,
      // a knife is drawn turned over, so it hangs above its y: the big one
      // starts with its very tip at the top edge, then the blade slides down
      y: big ? 0 : -h,
      w: w,
      h: h,
      vy: speed,
      big: !!big,
      // the huge one stops with the floor still clear underneath it
      stop: big ? soul.h * 0.78 : soul.h - h * 0.12,
    };
    knives.push(knife);
    return knife;
  }

  function tick(delta) {
    soul.tick(delta);
    t += delta;
    invuln = Math.max(0, invuln - delta);

    // the intro is one long fade out: nothing is dragged in, nothing announces
    // itself, the screen simply goes and the knives are already on the way down
    if (t < FADE) {
      fade.style.opacity = String(Math.pow(Math.min(1, t / (FADE * 0.8)), 1.25));
    } else if (fade.style.opacity !== "1") {
      fade.style.opacity = "1";
    }

    // 3.7-11s: the barrage, faster and faster, and more than one at a time
    if (t >= FADE && t < RANDOM_END) {
      spawnCd -= delta;
      if (spawnCd <= 0) {
        const p = (t - FADE) / (RANDOM_END - FADE);
        spawnKnife(0.04 + Math.random() * 0.92, soul.h * (0.9 + p * 1.9), false);
        spawnCd = 0.46 - p * 0.26;
        if (p > 0.45 && Math.random() < 0.45) {
          spawnKnife(0.1 + Math.random() * 0.8, soul.h * (1.2 + p * 2.4), false);
        }
      }
    } else if (t < GIANT_AT) {
      // 11-14.8s: the walls, inwards, dead centre, the walls, dead centre
      while (waveAt < WAVES.length && t - RANDOM_END >= WAVES[waveAt][0]) {
        spawnKnife(WAVES[waveAt][1], soul.h * 2.9, false);
        waveAt += 1;
      }
    } else if (!giant && !giantDone) {
      // 14.8s: one colossal devilsknife. it fills the screen side to side but
      // never reaches the floor, so the last lesson is to stay at the bottom
      giant = spawnKnife(0.5, soul.h * 0.62, true);
    }

    let near = false;

    for (let i = knives.length - 1; i >= 0; i -= 1) {
      const knife = knives[i];
      if (knife.y < knife.stop) {
        knife.y = Math.min(knife.stop, knife.y + knife.vy * delta);
      }
      knife.el.style.transform =
        "translate(" + knife.x + "px," + knife.y + "px) rotate(180deg)";

      // the sprite sits above its y, so the blade itself is what hurts
      const nx = clamp(soul.x, knife.x, knife.x + knife.w);
      const ny = clamp(soul.y, knife.y - knife.h, knife.y);
      const gap = Math.hypot(soul.x - nx, soul.y - ny);
      if (gap >= soul.R && gap < soul.R + GRAZE_BAND) near = true;
      if (gap < soul.R && invuln <= 0) takeDamage();

      if (knife.big) {
        if (!giantDown && knife.y >= knife.stop - 1) {
          giantDown = true;
          flashLife = 0.45;
          shakeLife = 0.6;
        }
        if (giantDown) {
          giantT += delta;
          // then the blade is drawn back up and out, and the screen is his
          if (giantT > 0.3) {
            knife.y -= soul.h * 1.35 * delta;
            knife.el.style.opacity = String(
              clamp(1 - (giantT - 0.3) / 0.8, 0, 1)
            );
          }
          if (giantT > 1.25) {
            knife.el.remove();
            knives.splice(i, 1);
            giant = null;
            giantDone = true;
            continue;
          }
        }
      } else if (knife.y >= knife.stop - 0.6) {
        pillar(knife.x + knife.w / 2);
        knife.el.remove();
        knives.splice(i, 1);
      }
    }

    for (let i = pillars.length - 1; i >= 0; i -= 1) {
      const light = pillars[i];
      light.life -= delta;
      const k = Math.max(0, light.life / light.max);
      // it flares white where it lands, then the column fades out standing up
      light.el.style.opacity = String(k > 0.4 ? 0.95 : (k / 0.4) * 0.95);
      light.el.style.transform = "scaleX(" + (0.6 + (1 - k) * 0.7) + ")";
      // the column is a bullet of its own: walk into it and it still bites
      if (
        k > 0.28 &&
        invuln <= 0 &&
        Math.abs(soul.x - light.x) < light.w * 0.38 + soul.R * 0.85
      ) {
        takeDamage();
      }
      if (light.life <= 0) {
        light.el.remove();
        pillars.splice(i, 1);
      }
    }

    if (flashLife > 0) {
      flashLife = Math.max(0, flashLife - delta);
      flash.style.opacity = String((flashLife / 0.45) * 0.6);
    }
    if (shakeLife > 0) {
      shakeLife = Math.max(0, shakeLife - delta);
      const k = shakeLife / 0.6;
      soul.box.style.transform =
        "translate(" +
        ((Math.random() - 0.5) * 16 * k).toFixed(1) +
        "px," +
        ((Math.random() - 0.5) * 16 * k).toFixed(1) +
        "px)";
    } else if (soul.box.style.transform) {
      soul.box.style.transform = "";
    }

    if (!tired && t >= TIRED_AT) {
      tired = true;
      // the knives are spent, and everything about him goes slack
      fight.tired = true;
      fight.pacifyFor = otherOf(api.attacker);

      const line = document.createElement("p");
      line.className = "dk-tired";
      line.textContent = "jevil is tired";
      stage.appendChild(line);
    }

    grazeFeed(delta, near);
    soul.draw();
  }

  return {
    tick: tick,
    report: function () {
      return { hits: hits, damage: damage };
    },
    destroy: function () {
      if (screen) screen.classList.remove("ch-naked");
      knives.forEach(function (knife) {
        knife.el.remove();
      });
      pillars.forEach(function (light) {
        light.el.remove();
      });
      fade.remove();
      flash.remove();
      soul.box.style.transform = "";
    },
  };
}

/* ============================================================
   the king's duo: rudinn & hathy
   sider, downsider, rudinn's hurt, hathy's love, and both at once
   ============================================================ */

// the soul's centre, in stage coordinates
function duoHeart(area, soul) {
  const box = area();
  return { box: box, x: box.left + soul.x, y: box.top + soul.y };
}

// none of these sprites are rectangles: an inset ellipse keeps their
// transparent corners out of the hurtbox and out of the graze ring
function duoInside(px, py, cx, cy, rx, ry) {
  const dx = (px - cx) / Math.max(0.001, rx);
  const dy = (py - cy) / Math.max(0.001, ry);
  return dx * dx + dy * dy <= 1;
}

function duoEl(className, src, w, h) {
  const el = document.createElement("img");
  el.className = className;
  el.src = src;
  el.alt = "";
  el.draggable = false;
  if (w) el.style.width = w + "px";
  if (h) el.style.height = h + "px";
  return el;
}

function duoPlace(el, x, y, w, h, extra) {
  el.style.transform =
    "translate(" +
    (x - w / 2) +
    "px," +
    (y - h / 2) +
    "px)" +
    (extra || "");
}

// rudinn sider (8 tp) and rudinn downsider (14 tp): four shots a wave, in from
// just outside the box, a beat of stillness, then straight across until they
// are out the far side
function duoShots(stage, api, opts) {
  stage.classList.add("ch-soul");
  const soul = createSoulBox(stage, api);
  const area = arenaMeter(stage, soul.box, function (rect, outer) {
    return {
      left: rect.left - outer.left,
      top: rect.top - outer.top,
      w: rect.width,
      h: rect.height,
    };
  });

  const DAMAGE = opts.damage;
  const FADE = 0.12;
  const HOLD = 0.3;
  const shots = [];
  let cd = 0.4;
  let invuln = 0;
  let hits = 0;
  let damage = 0;

  function spawnWave() {
    const box = area();
    const wide = clamp(box.w * 0.18, 30, 66);
    const narrow = wide * 0.573;
    const speed = clamp(box.w * 1.5, 520, 1100);

    // four shots from every side of the box, and each side shuffles its own
    // lanes so the rows never settle into one pattern
    const LANES = [0.16, 0.38, 0.62, 0.84];
    const walls = opts.floor ? ["left", "right", "bottom"] : ["left", "right"];

    walls.forEach(function (wall) {
      const lanes = LANES.slice();
      for (let i = lanes.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        const swap = lanes[i];
        lanes[i] = lanes[j];
        lanes[j] = swap;
      }

      lanes.forEach(function (lane) {
        const up = wall === "bottom";
        const w = up ? narrow : wide;
        const h = up ? wide : narrow;

        let x = 0;
        let y = 0;
        let vx = 0;
        let vy = 0;
        if (wall === "left") {
          x = box.left - w * 0.9;
          y = box.top + box.h * lane;
          vx = speed;
        } else if (wall === "right") {
          x = box.left + box.w + w * 0.9;
          y = box.top + box.h * lane;
          vx = -speed;
        } else {
          x = box.left + box.w * lane;
          y = box.top + box.h + h * 0.9;
          vy = -speed;
        }

        const el = duoEl(
          "duo-shot",
          up ? "assets/duo/downsider.png" : "assets/duo/sider.png",
          w,
          h
        );
        el.style.opacity = "0";
        stage.appendChild(el);
        shots.push({
          el: el,
          w: w,
          h: h,
          x: x,
          y: y,
          vx: vx,
          vy: vy,
          t: 0,
          flying: false,
        });
      });
    });
  }

  function tick(delta) {
    soul.tick(delta);
    invuln = Math.max(0, invuln - delta);

    cd -= delta;
    if (cd <= 0) {
      spawnWave();
      cd = opts.every;
    }

    const heart = duoHeart(area, soul);
    let near = false;

    for (let i = shots.length - 1; i >= 0; i -= 1) {
      const shot = shots[i];
      shot.t += delta;

      if (shot.t < FADE) {
        shot.el.style.opacity = String(shot.t / FADE);
      } else {
        shot.el.style.opacity = "1";
        if (!shot.flying && shot.t >= FADE + HOLD) shot.flying = true;
      }

      if (shot.flying) {
        shot.x += shot.vx * delta;
        shot.y += shot.vy * delta;
      }

      // downsider warps along the way it travels, and the hurtbox stays a
      // little inside the stretched art so it never feels unfair
      let sx = 1;
      let sy = 1;
      if (opts.stretch && shot.flying) {
        const run = Math.min(1, (shot.t - FADE - HOLD) / 0.55);
        const warp = 1 + 0.5 * run * run * (3 - 2 * run);
        if (shot.vx) sx = warp;
        else sy = warp;
      }

      duoPlace(
        shot.el,
        shot.x,
        shot.y,
        shot.w,
        shot.h,
        sx !== 1 || sy !== 1 ? " scale(" + sx + "," + sy + ")" : ""
      );

      const rx = shot.w * sx * 0.4 + soul.R;
      const ry = shot.h * sy * 0.38 + soul.R;
      const inHit = duoInside(heart.x, heart.y, shot.x, shot.y, rx, ry);
      const inNear = duoInside(
        heart.x,
        heart.y,
        shot.x,
        shot.y,
        rx + GRAZE_BAND,
        ry + GRAZE_BAND
      );
      if (inNear && !inHit) near = true;

      if (inHit && invuln <= 0) {
        const dealt = soul.hurt(DAMAGE);
        invuln = 0.6;
        if (dealt > 0) {
          hits += 1;
          damage += dealt;
          addTp(api.attacker, dealt);
        }
      }

      if (
        shot.x < -240 ||
        shot.y < -240 ||
        shot.x > stage.clientWidth + 240 ||
        shot.y > stage.clientHeight + 240
      ) {
        shot.el.remove();
        shots.splice(i, 1);
      }
    }

    grazeFeed(delta, near);
    soul.draw();
  }

  return {
    tick: tick,
    report: function () {
      return { hits: hits, damage: damage };
    },
    destroy: function () {
      shots.forEach(function (shot) {
        shot.el.remove();
      });
    },
  };
}

function makeDuoSider(stage, api) {
  return duoShots(stage, api, {
    damage: 2,
    every: 1.25,
    floor: false,
    stretch: false,
  });
}

function makeDuoDownsider(stage, api) {
  return duoShots(stage, api, {
    damage: 2,
    every: 1.15,
    floor: true,
    stretch: true,
  });
}

// rudinn's hurt (18 tp): one heavy heart on a circle around the middle of the
// box, going nowhere but round and round
function duoOrbitHazard(stage, soul, area) {
  const first = area();
  const size = clamp(Math.min(first.w, first.h) * 0.26, 36, 78);
  const el = duoEl("duo-hurt", "assets/duo/hurt.png", size, size);
  stage.appendChild(el);

  let angle = -Math.PI / 2;
  const turn = (Math.PI * 2) / 3.4;

  return {
    damage: 4,
    every: 0.9,
    cd: 0,
    tick: function (delta) {
      const box = area();
      angle += turn * delta;
      const reach = Math.max(10, Math.min(box.w, box.h) * 0.5 - size * 0.58);
      const x = box.left + box.w / 2 + Math.cos(angle) * reach;
      const y = box.top + box.h / 2 + Math.sin(angle) * reach;
      duoPlace(el, x, y, size, size);
      return { x: x, y: y, rx: size * 0.36, ry: size * 0.32 };
    },
    destroy: function () {
      el.remove();
    },
  };
}

// hathy's love (3 tp): spin in place, turn to a direction that is picked at
// random, hold that facing for half a second, then throw itself that way.
// three ambushes, and it stays where the last one landed
function duoLoveHazard(stage, soul, area) {
  const first = area();
  const size = clamp(Math.min(first.w, first.h) * 0.24, 34, 66);
  const el = duoEl("duo-love", "assets/duo/love.png", size, size);
  stage.appendChild(el);

  const start = area();
  const spot = {
    x: start.left + start.w / 2,
    y: start.top + start.h / 2,
    deg: 0,
  };

  const DIRS = [
    [1, 0],
    [0.7, 0.7],
    [0, 1],
    [-0.7, 0.7],
    [-1, 0],
    [-0.7, -0.7],
    [0, -1],
    [0.7, -0.7],
  ];

  let mode = "spin";
  let t = 0;
  let ambushes = 0;
  let lastDir = -1;
  let target = { x: spot.x, y: spot.y };
  let aimDeg = 0;

  const SPIN = 0.9;
  const AIM = 0.5;
  const DASH = 1500;

  function pick() {
    let index = Math.floor(Math.random() * DIRS.length);
    // never the same way twice in a row: each ambush has to read as its own
    if (index === lastDir) index = (index + 1) % DIRS.length;
    lastDir = index;

    const dir = DIRS[index];
    aimDeg = (Math.atan2(dir[1], dir[0]) * 180) / Math.PI;

    const box = area();
    const margin = size * 0.5 + 2;
    const run = Math.min(box.w, box.h) * 0.42;
    target = {
      x: clamp(spot.x + dir[0] * run, box.left + margin, box.left + box.w - margin),
      y: clamp(spot.y + dir[1] * run, box.top + margin, box.top + box.h - margin),
    };
  }

  return {
    damage: 2,
    every: 0.75,
    cd: 0,
    tick: function (delta) {
      t += delta;

      if (mode === "spin") {
        spot.deg += 620 * delta;
        if (ambushes < 3 && t >= SPIN) {
          pick();
          mode = "aim";
          t = 0;
        }
      } else if (mode === "aim") {
        spot.deg = aimDeg;
        if (t >= AIM) {
          mode = "dash";
          t = 0;
        }
      } else if (mode === "dash") {
        const dx = target.x - spot.x;
        const dy = target.y - spot.y;
        const gap = Math.hypot(dx, dy);
        const step = DASH * delta;
        if (gap <= step || gap < 0.5) {
          spot.x = target.x;
          spot.y = target.y;
          ambushes += 1;
          mode = "rest";
          t = 0;
        } else {
          spot.x += (dx / gap) * step;
          spot.y += (dy / gap) * step;
        }
      } else if (t >= 0.28 && ambushes < 3) {
        mode = "spin";
        t = 0;
      }

      duoPlace(el, spot.x, spot.y, size, size, " rotate(" + spot.deg + "deg)");
      return { x: spot.x, y: spot.y, rx: size * 0.32, ry: size * 0.32 };
    },
    destroy: function () {
      el.remove();
    },
  };
}

// the shared shell for the attacks that are pure hazards: each hazard moves on
// its own clock and counts its own damage
function duoHazardScene(stage, api, build) {
  stage.classList.add("ch-soul");
  const soul = createSoulBox(stage, api);
  const area = arenaMeter(stage, soul.box, function (rect, outer) {
    return {
      left: rect.left - outer.left,
      top: rect.top - outer.top,
      w: rect.width,
      h: rect.height,
    };
  });

  const hazards = build(area, soul);
  let hits = 0;
  let damage = 0;

  function tick(delta) {
    soul.tick(delta);
    const heart = duoHeart(area, soul);
    let near = false;

    hazards.forEach(function (hazard) {
      hazard.cd = Math.max(0, hazard.cd - delta);
      const at = hazard.tick(delta);
      const rx = at.rx + soul.R;
      const ry = at.ry + soul.R;
      const inHit = duoInside(heart.x, heart.y, at.x, at.y, rx, ry);
      if (!inHit) {
        const inNear = duoInside(
          heart.x,
          heart.y,
          at.x,
          at.y,
          rx + GRAZE_BAND,
          ry + GRAZE_BAND
        );
        if (inNear) near = true;
      } else if (hazard.cd <= 0) {
        // one hit per pass: a heart sitting in the circle cannot be farmed
        const dealt = soul.hurt(hazard.damage);
        hazard.cd = hazard.every;
        if (dealt > 0) {
          hits += 1;
          damage += dealt;
          addTp(api.attacker, dealt);
        }
      }
    });

    grazeFeed(delta, near);
    soul.draw();
  }

  return {
    tick: tick,
    report: function () {
      return { hits: hits, damage: damage };
    },
    destroy: function () {
      hazards.forEach(function (hazard) {
        if (hazard.destroy) hazard.destroy();
      });
    },
  };
}

function makeDuoHurt(stage, api) {
  return duoHazardScene(stage, api, function (area, soul) {
    return [duoOrbitHazard(stage, soul, area)];
  });
}

function makeDuoLove(stage, api) {
  return duoHazardScene(stage, api, function (area, soul) {
    return [duoLoveHazard(stage, soul, area)];
  });
}

// combined (20 tp): the circle and the ambushes run at the same time, each with
// its own movement and its own collisions
function makeDuoCombined(stage, api) {
  return duoHazardScene(stage, api, function (area, soul) {
    return [duoOrbitHazard(stage, soul, area), duoLoveHazard(stage, soul, area)];
  });
}

// an act is a card being played, not a minigame: this only exists so the test
// room has something to open
function makeDuoAct(stage, api) {
  api.end({});
  return {};
}
