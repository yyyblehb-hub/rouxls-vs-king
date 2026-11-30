/* ============================================================
   souls — battle box, rouxls' soul attacks, k round
   loaded before fight.js; shared globals resolve when called
   ============================================================ */

/* ---------- sound ---------- */

const audio = (function () {
  // Themes live outside the site bundle (10 MiB deploy cap) and stream on demand.
  const AUDIO_BASE = "https://rouxls-vs-king.onrender.com";
  const THEMES = {
    menu: AUDIO_BASE + "/assets/themes/menu.mp3",
    rouxls: AUDIO_BASE + "/assets/themes/rouxls.mp3",
    king: AUDIO_BASE + "/assets/themes/king.mp3",
    kround: AUDIO_BASE + "/assets/themes/kround.mp3",
    lancer: "assets/themes/lancer.mp3",
    tem: "assets/themes/tem.mp3",
  };

  let ctx = null;
  let track = null;
  let mode = null;
  let queue = [];
  let index = 0;
  let silent = false;
  let winTimer = 0;
  let vanishEl = null;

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
    el.src = queue[index];
    el.loop = queue.length === 1;
    const played = el.play();
    if (played && played.catch) played.catch(function () {});
  }

  function set(kind, tracks) {
    const el = element();
    if (mode === kind && !el.paused) return;

    // a pending victory clip must not pause the new track when its 5s run out
    if (winTimer) {
      clearTimeout(winTimer);
      winTimer = 0;
    }

    queue = tracks.slice();
    index = 0;
    mode = kind;
    el.pause();

    if (silent) return;
    startCurrent();
  }

  function menu() {
    set("menu", [THEMES.menu]);
  }

  function shop() {
    set("shop", [THEMES.tem]);
  }

  function fight(kind) {
    if (kind === "king") set("fight:king", [THEMES.king]);
    else if (kind === "rouxls") set("fight:rouxls", [THEMES.rouxls]);
    else
      set("fight:alt", [
        THEMES.rouxls,
        THEMES.king,
        THEMES.kround,
        THEMES.lancer,
      ]);
  }

  function winSound() {
    const ac = ensure();
    if (!ac) return;

    [523.25, 659.25, 783.99, 1046.5].forEach(function (freq, step) {
      const at = ac.currentTime + step * 0.14;
      const osc = ac.createOscillator();
      osc.type = "square";
      osc.frequency.value = freq;
      const gain = ac.createGain();
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.linearRampToValueAtTime(0.16, at + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.5);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(at);
      osc.stop(at + 0.55);
    });
  }

  function win(theme) {
    const el = element();
    if (winTimer) {
      clearTimeout(winTimer);
      winTimer = 0;
    }
    queue = [];
    mode = null;
    el.pause();
    el.loop = true;
    el.src = THEMES[theme] || THEMES.rouxls;
    const played = el.play();
    if (played && played.catch) played.catch(function () {});

    winTimer = setTimeout(function () {
      winTimer = 0;
      el.pause();
      el.loop = false;
      el.currentTime = 0;
    }, 5000);
  }

  function stopMusic() {
    if (winTimer) {
      clearTimeout(winTimer);
      winTimer = 0;
    }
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

  function vanish() {
    try {
      if (!vanishEl) {
        vanishEl = new Audio("assets/vanish.mp3");
        vanishEl.volume = 0.6;
      }
      vanishEl.currentTime = 0;
      const played = vanishEl.play();
      if (played && played.catch) played.catch(function () {});
    } catch (error) {
      /* no sound, carry on */
    }
  }

  return {
    ensure: ensure,
    menu: menu,
    shop: shop,
    fight: fight,
    stopMusic: stopMusic,
    setSilent: setSilent,
    winSound: winSound,
    win: win,
    vanish: vanish,
  };
})();

/* ============================================================
   shared soul box
   ============================================================ */

function createSoulBox(stage, api, options) {
  const opts = options || {};
  const box = document.createElement("div");
  box.className = "sb-box";
  box.style.inset = (opts.pad || 0.06) * 100 + "%";

  const heart = document.createElement("div");
  heart.className = "sb-heart";
  heart.innerHTML = heartMarkup();
  box.appendChild(heart);
  stage.appendChild(box);

  const soul = {
    box: box,
    heart: heart,
    R: 13,
    w: 1,
    h: 1,
    x: 0,
    y: 0,
    flash: 0,
    drag: null,
    keys: [],
  };

  soul.measure = function () {
    const rect = box.getBoundingClientRect();
    soul.w = Math.max(1, rect.width);
    soul.h = Math.max(1, rect.height);
    if (!soul.x) {
      soul.x = soul.w / 2;
      soul.y = soul.h / 2;
    }
    soul.x = clamp(soul.x, soul.R, soul.w - soul.R);
    soul.y = clamp(soul.y, soul.R, soul.h - soul.R);
    soul.draw();
  };

  soul.draw = function () {
    heart.style.transform =
      "translate(" + (soul.x - soul.R) + "px," + (soul.y - soul.R) + "px)";
    heart.classList.toggle("hurt", soul.flash > 0);
  };

  soul.hurt = function (amount) {
    fight.hp[api.target] = Math.max(0, fight.hp[api.target] - amount);
    soul.flash = 0.35;
  };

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
      point.x < -30 ||
      point.y < -30 ||
      point.x > soul.w + 30 ||
      point.y > soul.h + 30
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
    soul.x = clamp(point.x - grabX, soul.R, soul.w - soul.R);
    soul.y = clamp(point.y - grabY, soul.R, soul.h - soul.R);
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

    soul.x = clamp(soul.x, soul.R, soul.w - soul.R);
    soul.y = clamp(soul.y, soul.R, soul.h - soul.R);
    soul.flash = Math.max(0, soul.flash - delta);
    soul.draw();
  };

  soul.destroy = function () {
    stage.removeEventListener("pointerdown", onDown);
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onUp);
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("keyup", onKeyUp);
    window.removeEventListener("resize", onResize);
  };

  stage.addEventListener("pointerdown", onDown);
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointercancel", onUp);
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("resize", onResize);

  requestAnimationFrame(function () {
    soul.measure();
  });

  return soul;
}

/* ============================================================
   rouxls: the duck (15 tp)
   ============================================================ */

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
  const fromLeft = Math.random() < 0.5;
  let t = 0;
  let hit = false;
  let lost = 0;

  function place() {
    const width = clamp(soul.w * 0.16, 44, 96);
    duck.style.width = width + "px";

    const start = fromLeft ? -width : soul.w;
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

  function touching() {
    const w = Number(duck.dataset.w) || 0;
    const h = Number(duck.dataset.h) || 0;
    const x = Number(duck.dataset.x) || 0;
    const y = Number(duck.dataset.y) || 0;
    const nx = clamp(soul.x, x, x + w);
    const ny = clamp(soul.y, y, y + h);
    return Math.hypot(soul.x - nx, soul.y - ny) < soul.R * 0.95;
  }

  function tick(delta) {
    t += delta;
    place();
    soul.tick(delta);

    if (!hit && touching()) {
      hit = true;
      const before = fight.hp[api.target];
      lost = Math.max(1, Math.ceil(before / 2));
      soul.hurt(lost);
      soul.flash = 0.7;
      soul.draw();
      fight.tp[api.attacker] = Math.min(MAX_TP, fight.tp[api.attacker] + lost * 2);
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
    retarget -= delta;
    if (retarget <= 0) aim();

    const speed = Math.min(soul.w, soul.h) * 0.6;
    const angle = Math.atan2(ty - dy, tx - dx);
    dx = clamp(dx + Math.cos(angle) * speed * delta, 0, soul.w);
    dy = clamp(dy + Math.sin(angle) * speed * delta, 0, soul.h);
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

    if (t > 0.9 && touches()) {
      contact += delta;
      drain += delta;
      if (drain >= 0.5) {
        drain -= 0.5;
        const amount = 1 + Math.floor(contact * 0.7);
        damage += amount;
        soul.hurt(amount);
        soul.flash = 0.3;
        soul.draw();
      }
    } else {
      contact = Math.max(0, contact - delta * 0.8);
      drain = 0;
    }
  }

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
      soul.destroy();
    },
  };
}

/* ============================================================
   rouxls: k round (25 tp)
   ============================================================ */

function kroundImage(src, className) {
  const image = document.createElement("img");
  image.className = className;
  image.src = src;
  image.alt = "";
  image.draggable = false;
  return image;
}

function kroundPair(stage, withBow) {
  const stack = document.createElement("div");
  stack.className = "kr-stack";

  const idle = kroundImage("assets/kround-idle.png", "kr-sprite");
  stack.appendChild(idle);

  let bow = null;
  if (withBow) {
    bow = kroundImage("assets/kround-bow.png", "kr-sprite kr-bow");
    bow.style.opacity = "0";
    stack.appendChild(bow);
  }

  stage.appendChild(stack);
  return { stack: stack, idle: idle, bow: bow };
}

function makeKroundSummon(stage, api) {
  stage.classList.add("ch-kr");
  audio.setSilent(true);


  const pair = kroundPair(stage, false);
  pair.stack.classList.add("enter");

  const text = document.createElement("p");
  text.className = "kr-text";
  text.textContent = "* something is here.";
  stage.appendChild(text);

  return { tick: function () {} };
}

function makeKroundBow(stage, api) {
  stage.classList.add("ch-kr");
  audio.setSilent(true);

  const kr = fight.kround;
  const pair = kroundPair(stage, true);

  const text = document.createElement("p");
  text.className = "kr-text";
  text.textContent = "* k round bows back. mercy " + (kr ? kr.mercy : 0) + "%.";
  stage.appendChild(text);

  const gain = document.createElement("span");
  gain.className = "kr-gain";
  gain.textContent = "+20%";
  stage.appendChild(gain);

  let t = 0;

  return {
    tick: function (delta) {
      t += delta;
      pair.bow.style.opacity = Math.floor(t * 2.6) % 2 === 1 ? "1" : "0";
    },
  };
}

function makeKroundVanish(stage, api) {
  stage.classList.add("ch-kr");
  audio.setSilent(true);

  const pair = kroundPair(stage, true);

  const text = document.createElement("p");
  text.className = "kr-text";
  text.textContent = "* ...";
  stage.appendChild(text);

  let t = 0;
  let rang = false;

  return {
    tick: function (delta) {
      t += delta;
      const bowing = t > 0.9 && t < 2.1 && Math.floor(t * 3) % 2 === 1;
      pair.bow.style.opacity = bowing ? "1" : "0";

      if (t >= 2.1 && !rang) {
        rang = true;
        audio.vanish();
        pair.stack.classList.add("gone");
        text.textContent = "* he is satisfied.";
      }
      if (t >= 2.9) text.textContent = "* ...gone.";
    },
  };
}

function makeKroundAttack(stage, api, mode) {
  stage.classList.add("ch-kr-stage");
  audio.setSilent(true);

  const soul = createSoulBox(stage, api, { pad: 0.04 });

  const fighter = kroundImage("assets/kround-idle.png", "kr-fighter");
  soul.box.appendChild(fighter);

  const hud = document.createElement("span");
  hud.className = "kr-hud";
  soul.box.appendChild(hud);

  const shots = [];
  const stars = [];
  let size = 120;
  let fighterX = 0;
  let t = 0;
  let fireT = 0.7;
  let cycle = 0;
  let stomped = false;
  let damage = 0;
  let hits = 0;

  function layout() {
    soul.measure();
    size = Math.max(60, Math.min(soul.h * 0.54, soul.w * 0.46));
    fighter.style.height = size + "px";
    const width = fighter.offsetWidth || size * 0.54;
    if (!fighterX) fighterX = (soul.w - width) / 2;
    fighterX = clamp(fighterX, 0, soul.w - width);
    fighter.style.left = fighterX + "px";
  }

  function spawnSparkle(x, y) {
    const image = kroundImage("assets/sparkle.png", "kr-shot");
    const shotSize = clamp(soul.w * 0.07, 16, 40);
    image.style.width = shotSize + "px";
    soul.box.appendChild(image);

    const angle = Math.atan2(soul.y - y, soul.x - x) + (Math.random() - 0.5) * 0.3;
    const speed = Math.min(soul.w, soul.h) * (mode === "sparkles" ? 0.62 : 0.5);

    shots.push({
      image: image,
      x: x,
      y: y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: shotSize,
      rot: Math.random() * 360,
      spin: (Math.random() - 0.5) * 260,
      life: 2.8,
    });
  }

  function burst(x, y) {
    for (let i = 0; i < 10; i += 1) {
      const image = kroundImage("assets/sparkle.png", "kr-star");
      const starSize = clamp(soul.w * 0.05, 12, 28);
      image.style.width = starSize + "px";
      soul.box.appendChild(image);
      const angle = (i / 10) * Math.PI * 2 + Math.random() * 0.4;
      const speed = Math.min(soul.w, soul.h) * (0.9 + Math.random() * 0.5);
      stars.push({
        image: image,
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 120,
        size: starSize,
        rot: Math.random() * 360,
        spin: (Math.random() - 0.5) * 400,
        life: 0.9,
      });
    }
  }

  function stompImpact() {
    const impactX = fighterX + size * 0.27;
    const impactY = soul.h - size * 0.1;
    burst(impactX, impactY);

    if (Math.hypot(soul.x - impactX, soul.y - impactY) < size * 0.6) {
      hits += 1;
      damage += 4;
      soul.hurt(4);
      soul.flash = 0.4;
    }
  }

  function tick(delta) {
    t += delta;
    soul.tick(delta);

    const width = fighter.offsetWidth || size * 0.54;

    if (mode === "sparkles") {
      fireT -= delta;
      if (fireT <= 0) {
        fireT = 0.68;
        spawnSparkle(fighterX + width / 2, soul.h - size * 0.72);
      }
      fighter.style.transform = "translateY(" + Math.sin(t * 2.2) * 3 + "px)";
    } else {
      cycle += delta;
      const CYCLE = 3.2;
      if (cycle >= CYCLE) {
        cycle -= CYCLE;
        stomped = false;
        fighter.src = "assets/kround-idle.png";
      }

      if (cycle < 1.0) {
        fighterX += (soul.x - width / 2 - fighterX) * Math.min(1, delta * 1.6);
        fighter.src = "assets/kround-idle.png";
        fighter.style.transform = "translateY(0px)";
      } else if (cycle < 1.6) {
        const p = (cycle - 1.0) / 0.6;
        fighter.style.transform =
          "translateY(" + -Math.sin(p * Math.PI * 0.5) * size * 0.95 + "px)";
        fighter.src = "assets/kround-jump.png";
        fighterX += (soul.x - width / 2 - fighterX) * Math.min(1, delta * 5);
      } else if (cycle < 2.5) {
        fighter.style.transform = "translateY(0px)";
        fighter.src = "assets/kround-stomp.png";
        if (!stomped) {
          stomped = true;
          stompImpact();
        }
      }

      fighterX = clamp(fighterX, 0, soul.w - width);
      fighter.style.left = fighterX + "px";
    }

    for (let i = shots.length - 1; i >= 0; i -= 1) {
      const shot = shots[i];
      shot.x += shot.vx * delta;
      shot.y += shot.vy * delta;
      shot.life -= delta;
      shot.rot += shot.spin * delta;

      if (
        Math.hypot(soul.x - shot.x, soul.y - shot.y) <
        shot.size * 0.42 + soul.R * 0.85
      ) {
        hits += 1;
        damage += 2;
        soul.hurt(2);
        soul.flash = 0.25;
        shot.life = 0;
      }

      if (
        shot.life <= 0 ||
        shot.x < -60 ||
        shot.y < -60 ||
        shot.x > soul.w + 60 ||
        shot.y > soul.h + 60
      ) {
        shot.image.remove();
        shots.splice(i, 1);
        continue;
      }

      shot.image.style.transform =
        "translate(" +
        (shot.x - shot.size / 2) +
        "px," +
        (shot.y - shot.size / 2) +
        "px) rotate(" +
        shot.rot +
        "deg)";
    }

    for (let i = stars.length - 1; i >= 0; i -= 1) {
      const star = stars[i];
      star.vy += 520 * delta;
      star.x += star.vx * delta;
      star.y += star.vy * delta;
      star.rot += star.spin * delta;
      star.life -= delta;

      if (star.life <= 0) {
        star.image.remove();
        stars.splice(i, 1);
        continue;
      }

      star.image.style.opacity = Math.max(0, star.life / 0.9);
      star.image.style.transform =
        "translate(" +
        (star.x - star.size / 2) +
        "px," +
        (star.y - star.size / 2) +
        "px) rotate(" +
        star.rot +
        "deg)";
    }

    hud.textContent =
      "hits " + hits + " · " + fight.hp[api.target] + "/" + MAX_HP + " hp";
  }

  const onResize = function () {
    layout();
  };
  window.addEventListener("resize", onResize);
  requestAnimationFrame(layout);

  return {
    tick: tick,
    report: function () {
      return { hits: hits, damage: damage };
    },
    destroy: function () {
      window.removeEventListener("resize", onResize);
      shots.forEach(function (shot) {
        shot.image.remove();
      });
      stars.forEach(function (star) {
        star.image.remove();
      });
      soul.destroy();
    },
  };
}

/* ---------- k round fight flow ---------- */

function bowToKround() {
  const kr = fight.kround;
  if (!kr || !kr.active) return;
  kr.mercy = Math.min(100, kr.mercy + 20);
  audio.ensure();
  openChallenge(
    {
      id: "bow",
      name: "bow",
      duration: 2,
      kind: "bow",
      who: characterOf(kr.target).name + " bows to k round",
      after: afterBow,
    },
    kr.target,
    kr.owner,
    makeKroundBow
  );
}

function afterBow() {
  const kr = fight.kround;
  if (!kr || !kr.active) {
    go("fight");
    return;
  }
  if (kr.mercy >= 100) kroundVanish();
  else kroundAttack();
}

function kroundAttack() {
  const kr = fight.kround;
  if (!kr || !kr.active) return;

  const mode = kr.mode === "sparkles" ? "stomp" : "sparkles";
  kr.mode = mode;

  openChallenge(
    mode === "sparkles"
      ? {
          id: "kr-sparkles",
          name: "sparkle shot",
          duration: 10,
          kind: "kr",
          who: "k round — sparkle shot",
          after: kroundBack,
        }
      : {
          id: "kr-stomp",
          name: "jump & stomp",
          duration: 11,
          kind: "kr",
          who: "k round — jump & stomp",
          after: kroundBack,
        },
    kr.owner,
    kr.target,
    function (stage, api) {
      return makeKroundAttack(stage, api, mode);
    }
  );
}

function kroundBack() {
  const kr = fight.kround;
  if (kr) fight.turn = kr.target;
  go("fight");
}

function kroundVanish() {
  const kr = fight.kround;
  if (!kr) return;
  openChallenge(
    {
      id: "vanish",
      name: "appeased",
      duration: 4,
      kind: "vanish",
      who: "k round is appeased",
      after: afterVanish,
    },
    kr.target,
    kr.owner,
    makeKroundVanish
  );
}

function afterVanish() {
  const kr = fight.kround;
  fight.kround = null;
  if (kr) {
    fight.tp[kr.owner] = 0;
    fight.turn = kr.owner;
  }
  audio.setSilent(false);
  go("fight");
}
