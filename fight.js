/* ============================================================
   fight — hp, tension points, attacks, minigames
   ============================================================ */

const MAX_TP = 100;
const MAX_HP = 20;

const FIGHT_ATTACKS = {
  rouxls: [
    {
      id: "dukes",
      name: "dukes of puzzle",
      cost: 1,
      desc: "10s · drag the box once",
      duration: 10,
      rate: 1,
      make: makeDukes,
    },
    {
      id: "double",
      name: "double duke",
      cost: 10,
      desc: "5s · 5 tp every second",
      duration: 5,
      rate: 5,
      make: makeDukes,
    },
    {
      id: "duck",
      name: "duke's duck",
      cost: 15,
      desc: "15s · touch the duck and lose half your hp",
      duration: 15,
      kind: "duck",
      make: makeDuck,
    },
    {
      id: "laser",
      name: "laser pointer",
      cost: 20,
      desc: "20s · the dot drags junk behind it",
      duration: 20,
      kind: "laser",
      make: makeLaser,
    },
    {
      id: "kround",
      name: "k round",
      cost: 25,
      desc: "the music stops · k round takes the field",
      duration: 3.2,
      kind: "kround",
      make: makeKroundSummon,
    },
  ],
  king: [
    {
      id: "mechanic",
      name: "mechanic",
      cost: 1,
      desc: "15s · royal seal",
      duration: 15,
      timeoutTp: 10,
      make: makeMechanic,
    },
    {
      id: "chain15",
      name: "chainmail",
      cost: 15,
      desc: "20s · the box bobs on its own · 5 hp a spike",
      duration: 20,
      kind: "chain",
      make: function (stage, api) {
        return makeChainmail(stage, api, {
          auto: true,
          drag: false,
          spades: false,
          spikeDamage: 5,
        });
      },
    },
    {
      id: "chain20",
      name: "chainmail ii",
      cost: 20,
      desc: "20s · king hauls the box anywhere · 4 hp a spike",
      duration: 20,
      kind: "chain",
      make: function (stage, api) {
        return makeChainmail(stage, api, {
          auto: false,
          drag: true,
          spades: false,
          spikeDamage: 4,
        });
      },
    },
    {
      id: "chain25",
      name: "chainmail: royal execution",
      cost: 25,
      desc: "20s · spades all over the map · 4 hp + 2 hp",
      duration: 20,
      kind: "chain",
      make: function (stage, api) {
        return makeChainmail(stage, api, {
          auto: false,
          drag: true,
          spades: true,
          spikeDamage: 4,
        });
      },
    },
  ],
  lancer: [
    {
      id: "badguy",
      name: "i'm the bad guy",
      cost: 1,
      desc: "6s · a taunt that earns 2 tp a second",
      duration: 6,
      rate: 2,
      make: makeDukes,
    },
    {
      id: "spades",
      name: "spade toss",
      cost: 5,
      desc: "12s · spades rain down · 2 hp each",
      duration: 12,
      kind: "chain",
      make: function (stage, api) {
        return makeChainmail(stage, api, {
          auto: false,
          drag: false,
          spades: true,
          spikeDamage: 2,
        });
      },
    },
    {
      id: "bike",
      name: "bike rush",
      cost: 10,
      desc: "15s · the bike steers the box into you · 3 hp",
      duration: 15,
      kind: "chain",
      make: function (stage, api) {
        return makeChainmail(stage, api, {
          auto: true,
          drag: false,
          spikeDamage: 3,
        });
      },
    },
    {
      id: "spotlight",
      name: "bad guy spotlight",
      cost: 15,
      desc: "10s · everything he points at chases you",
      duration: 10,
      kind: "laser",
      make: makeLaser,
    },
    {
      id: "blueshell",
      name: "blue shell",
      cost: 20,
      desc: "18s · shells bounce off every wall · 4 hp",
      duration: 18,
      kind: "chain",
      make: function (stage, api) {
        return makeChainmail(stage, api, {
          auto: false,
          drag: true,
          spades: true,
          spikeDamage: 4,
        });
      },
    },
    {
      id: "darkride",
      name: "dark world ride",
      cost: 25,
      desc: "20s · the bike and the shells at once · 5 hp",
      duration: 20,
      kind: "chain",
      make: function (stage, api) {
        return makeChainmail(stage, api, {
          auto: true,
          drag: true,
          spades: true,
          spikeDamage: 5,
        });
      },
    },
  ],
  kround: [
    {
      id: "kr-stomp",
      name: "jump & stomp",
      cost: 5,
      desc: "11s · k round leaps and crushes the floor",
      duration: 11,
      kind: "kr",
      tpGain: 10,
      make: function (stage, api) {
        return makeKroundAttack(stage, api, "stomp");
      },
    },
    {
      id: "kr-sparkles",
      name: "sparkle shot",
      cost: 20,
      desc: "10s · crowns full of sparkles",
      duration: 10,
      kind: "kr",
      tpGain: 14,
      make: function (stage, api) {
        return makeKroundAttack(stage, api, "sparkles");
      },
    },
  ],
};

const fight = {
  turn: "p1",
  tp: { p1: 5, p2: 5 },
  hp: { p1: MAX_HP, p2: MAX_HP },
};

state.fight = fight;
state.mini = null;

/* ---------- helpers ---------- */

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function otherOf(player) {
  return player === "p1" ? "p2" : "p1";
}

function characterOf(player) {
  const found = CHARACTERS.filter(function (c) {
    return c.id === state.picks[player];
  })[0];
  return found || CHARACTERS[0];
}

function pieceMarkup(rows, fill, width, height) {
  let rects = "";
  rows.forEach(function (row, y) {
    row.split("").forEach(function (cell, x) {
      if (cell === "#") {
        rects += '<rect x="' + x + '" y="' + y + '" width="1" height="1"/>';
      }
    });
  });
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
    width +
    " " +
    height +
    '" shape-rendering="crispEdges" fill="' +
    fill +
    '">' +
    rects +
    "</svg>"
  );
}

function heartMarkup() {
  return pieceMarkup(
    [
      ".##...##.",
      "#########",
      "#########",
      "#########",
      ".#######.",
      "..#####..",
      "...###...",
      "....#....",
    ],
    "#ff2b3a",
    9,
    8
  );
}

function spadeMarkup() {
  return '<img class="spade-img" src="assets/spade.png" alt="" draggable="false">';
}

/* ---------- fight screen ---------- */

/* ---------- test room ---------- */

function renderTestRoom() {
  paintFighter("fa", "p1");
  paintFighter("fb", "p2");

  document.getElementById("fa").classList.remove("acting");
  document.getElementById("fb").classList.add("acting");
  document.getElementById("fight-turn").textContent = "test room";
  document.getElementById("attack-for").textContent =
    "tap any attack — you take it";

  const list = document.getElementById("attack-list");
  list.innerHTML = "";

  const note = document.createElement("p");
  note.className = "waiting-note";
  note.textContent =
    "* every attack, no turn order. " + characterOf("p2").name + ": " + fight.hp.p2 + " hp";
  list.appendChild(note);

  if (fight.kround && fight.kround.active) {
    const bow = document.createElement("button");
    bow.type = "button";
    bow.className = "opt attack sel";
    bow.dataset.attack = "bow";

    const bowName = document.createElement("span");
    bowName.className = "aname";
    bowName.textContent = "act · bow";

    const bowCost = document.createElement("span");
    bowCost.className = "acost";
    bowCost.textContent = "+20% mercy";

    const bowDesc = document.createElement("span");
    bowDesc.className = "adesc";
    bowDesc.textContent = "next link in the k round chain";

    bow.appendChild(bowName);
    bow.appendChild(bowCost);
    bow.appendChild(bowDesc);
    bow.addEventListener("click", bowToKround);
    list.appendChild(bow);
  }

  CHARACTERS.forEach(function (character) {
    const defs = FIGHT_ATTACKS[character.id] || [];
    if (!defs.length) return;

    const group = document.createElement("p");
    group.className = "test-group";
    group.textContent = character.name;
    list.appendChild(group);

    defs.forEach(function (def) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "opt attack";
      button.dataset.attack = def.id;

      const name = document.createElement("span");
      name.className = "aname";
      name.textContent = def.name;

      const cost = document.createElement("span");
      cost.className = "acost";
      cost.textContent = def.kind === "kround" ? "more" : def.cost + " tp";

      const desc = document.createElement("span");
      desc.className = "adesc";
      desc.textContent = def.desc || "";

      button.appendChild(name);
      button.appendChild(cost);
      button.appendChild(desc);
      button.addEventListener("click", function () {
        startTestAttack(character.id, def);
      });
      list.appendChild(button);
    });
  });
}

function startTestAttack(characterId, def) {
  state.picks.p1 = characterId;
  state.picks.p2 = "king";
  fight.hp.p2 = MAX_HP;
  fight.tp.p1 = MAX_TP;
  openChallenge(def, "p1", "p2");
}

function startFight(theme) {
  state.testRoom = false;
  fight.turn = "p1";
  fight.tp = { p1: 5, p2: 5 };
  fight.hp = { p1: MAX_HP, p2: MAX_HP };
  fight.kround = null;
  state.ko = false;
  state.spectate = null;
  screens.challenge.classList.remove("spectating");
  state.fightTheme = theme || (typeof resolveTheme === "function" ? resolveTheme() : "alt");
  go("fight");
}

function paintFighter(prefix, player) {
  const card = document.getElementById(prefix);
  const character = characterOf(player);
  const kr = fight.kround;
  const isKround = kr && kr.active && player === kr.owner;

  const sprite = card.querySelector(".fsprite");
  sprite.innerHTML = "";
  const image = document.createElement("img");
  image.src = isKround ? "assets/kround-idle.png" : character.src;
  image.alt = isKround ? "k round" : character.name;
  if (isKround) image.className = "kimg";
  else if (character.sprite) image.className = "char-sprite";
  sprite.appendChild(image);

  card.querySelector(".fname").textContent = isKround ? "k round" : character.name;

  if (isKround) {
    card.querySelector(".hpnum").textContent = "mercy " + kr.mercy + "%";
    card.querySelector(".meter.hp i").style.width = kr.mercy + "%";
    card.querySelector(".tpnum").textContent = "rouxls: " + fight.tp[player] + "/" + MAX_TP + " tp";
    card.querySelector(".meter.tp i").style.width = (fight.tp[player] / MAX_TP) * 100 + "%";
    return;
  }

  card.querySelector(".hpnum").textContent = fight.hp[player] + "/" + MAX_HP + " hp";
  card.querySelector(".meter.hp i").style.width = (fight.hp[player] / MAX_HP) * 100 + "%";
  card.querySelector(".tpnum").textContent = fight.tp[player] + "/" + MAX_TP + " tp";
  card.querySelector(".meter.tp i").style.width = (fight.tp[player] / MAX_TP) * 100 + "%";
}

function renderFight() {
  if (state.ko) return;

  updateChatButton();

  if (state.testRoom) {
    renderTestRoom();
    return;
  }

  const kr = fight.kround;

  if (kr && kr.active && fight.turn === kr.owner) fight.turn = kr.target;

  paintFighter("fa", "p1");
  paintFighter("fb", "p2");

  const attacker = fight.turn;
  const actor = characterOf(attacker);
  const target = characterOf(otherOf(attacker));

  document.getElementById("fa").classList.toggle("acting", attacker === "p1");
  document.getElementById("fb").classList.toggle("acting", attacker === "p2");

  const list = document.getElementById("attack-list");
  list.innerHTML = "";

  if (NET.online && attacker !== NET.mine()) {
    const krTurn = kr && kr.active;
    document.getElementById("fight-turn").textContent = krTurn
      ? "k round vs " + characterOf(kr.target).name
      : characterOf(attacker).name + " is choosing";
    document.getElementById("attack-for").textContent = krTurn
      ? "k round has the field"
      : "waiting for " + characterOf(attacker).name;

    const note = document.createElement("p");
    note.className = "waiting-note";
    note.textContent = krTurn
      ? "* k round is acting — " + characterOf(kr.target).name + " is playing it on their screen…"
      : "* " + characterOf(attacker).name + " is picking an attack on their screen…";
    list.appendChild(note);
    return;
  }

  if (kr && kr.active) {
    document.getElementById("fight-turn").textContent =
      "k round vs " + characterOf(kr.target).name;
    document.getElementById("attack-for").textContent =
      "k round — bow to earn his mercy (" + kr.mercy + "%)";

    const bow = document.createElement("button");
    bow.type = "button";
    bow.className = "opt attack sel";
    bow.dataset.attack = "bow";

    const bowName = document.createElement("span");
    bowName.className = "aname";
    bowName.textContent = "act · bow";

    const bowCost = document.createElement("span");
    bowCost.className = "acost";
    bowCost.textContent = "+20% mercy";

    const bowDesc = document.createElement("span");
    bowDesc.className = "adesc";
    bowDesc.textContent = "k round accepts your respect";

    bow.appendChild(bowName);
    bow.appendChild(bowCost);
    bow.appendChild(bowDesc);
    bow.addEventListener("click", bowToKround);
    list.appendChild(bow);
    return;
  }

  document.getElementById("fight-turn").textContent =
    actor.name + " vs " + target.name;
  document.getElementById("attack-for").textContent =
    actor.name + " — choose an attack (" + fight.tp[attacker] + "/" + MAX_TP + " tp)";

  (FIGHT_ATTACKS[actor.id] || []).forEach(function (def, index) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "opt attack" + (index === 0 ? " sel" : "");
    button.dataset.attack = def.id;
    if (fight.tp[attacker] < def.cost) button.classList.add("off");

    const name = document.createElement("span");
    name.className = "aname";
    name.textContent = def.name;

    const cost = document.createElement("span");
    cost.className = "acost";
    cost.textContent = def.cost + " tp";

    const desc = document.createElement("span");
    desc.className = "adesc";
    desc.textContent = def.desc;

    button.appendChild(name);
    button.appendChild(cost);
    button.appendChild(desc);
    button.addEventListener("click", function () {
      startAttack(def);
    });
    list.appendChild(button);
  });
}

function startAttack(def) {
  if (state.ko) return;
  const attacker = fight.turn;

  if (NET.online && attacker !== NET.mine()) return;

  if (fight.tp[attacker] < def.cost) {
    const line = document.getElementById("attack-for");
    line.textContent = "* not enough tension for " + def.name + ".";
    setTimeout(renderFight, 1400);
    return;
  }

  fight.tp[attacker] -= def.cost;

  if (NET.online) {
    const target = otherOf(attacker);
    NET.send("challenge", {
      id: def.id,
      name: def.name,
      duration: def.duration,
      kind: def.kind || "",
      who: def.who || "",
      attacker: attacker,
      target: target,
    });
    openSpectate(def, attacker, target);
    return;
  }

  openChallenge(def, attacker, otherOf(attacker));
}

function openSpectate(def, attacker, target) {
  const stage = document.getElementById("ch-stage");
  stage.className = "ch-stage ch-spectate";
  stage.innerHTML = "";

  document.getElementById("ch-who").textContent = "you: " + def.name;
  document.getElementById("ch-timer").textContent = def.duration.toFixed(1);
  document.getElementById("ch-tp").textContent = fight.tp[attacker] + "/" + MAX_TP + " tp";
  document.getElementById("ch-note").textContent =
    "* " + characterOf(target).name + " has to play it.";
  document.getElementById("ch-result").hidden = true;
  document.getElementById("ch-result-line").textContent = "";
  document.getElementById("ch-continue").hidden = true;

  const label = document.createElement("p");
  label.className = "spectate-note";
  label.textContent = characterOf(target).name + " dodges " + def.name;
  stage.appendChild(label);

  screens.challenge.classList.add("spectating");

  const started = performance.now();
  const timer = setInterval(function () {
    if (!state.spectate) {
      clearInterval(timer);
      return;
    }
    const left = Math.max(0, def.duration - (performance.now() - started) / 1000);
    document.getElementById("ch-timer").textContent = left.toFixed(1);
    if (left <= 0) clearInterval(timer);
  }, 100);

  state.spectate = { def: def, attacker: attacker, target: target, timer: timer };
  go("challenge");
}

function clearSpectate() {
  if (state.spectate) clearInterval(state.spectate.timer);
  state.spectate = null;
  document.getElementById("ch-continue").hidden = false;
  screens.challenge.classList.remove("spectating");
}

/* ---------- challenge shell ---------- */

var swirlTimer = 0;

function swirlZoom(target, done) {
  const wrap = document.getElementById("swirl");
  if (!wrap) {
    done();
    return;
  }

  const card = document.getElementById(target === "p1" ? "fa" : "fb");
  const rect = card ? card.getBoundingClientRect() : null;
  const width = rect && rect.width ? rect.width : 160;
  const height = rect && rect.height ? rect.height : 160;
  const cx = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
  const cy = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
  const reach = Math.hypot(window.innerWidth, window.innerHeight);

  wrap.style.setProperty("--sx", cx + "px");
  wrap.style.setProperty("--sy", cy + "px");
  wrap.style.setProperty("--sw", width + "px");
  wrap.style.setProperty("--sh", height + "px");
  wrap.style.setProperty("--k", Math.max(3, (reach * 1.25) / Math.min(width, height)).toFixed(2));

  wrap.classList.remove("on");
  void wrap.offsetWidth;
  wrap.classList.add("on");

  clearTimeout(swirlTimer);
  swirlTimer = setTimeout(function () {
    wrap.classList.remove("on");
    done();
  }, 600);
}

function openChallenge(def, attacker, target, maker) {
  const stage = document.getElementById("ch-stage");
  stage.className = "ch-stage";
  stage.innerHTML = "";

  const challenge = {
    def: def,
    attacker: attacker,
    target: target,
    elapsed: 0,
    left: def.duration,
    over: false,
    raf: 0,
    last: 0,
    shown: "",
    ctrl: null,
  };

  state.mini = challenge;

  document.getElementById("ch-who").textContent =
    def.who ||
    characterOf(attacker).name + " watches " + characterOf(target).name + " play";
  document.getElementById("ch-timer").textContent = def.duration.toFixed(1);
  document.getElementById("ch-tp").textContent =
    fight.tp[attacker] + "/" + MAX_TP + " tp";
  document.getElementById("ch-note").textContent = "";
  paintChallengeHud();
  document.getElementById("ch-result").hidden = true;
  document.getElementById("ch-result-line").textContent = "";
  document.getElementById("ch-continue").hidden = false;

  if (NET.online && !state.spectate && !suppressBroadcast) {
    NET.send("challenge", {
      id: def.id,
      name: def.name,
      duration: def.duration,
      kind: def.kind || "",
      who: def.who || "",
      attacker: attacker,
      target: target,
    });
  }

  swirlZoom(target, function () {
    go("challenge");

    challenge.ctrl = (maker || def.make)(stage, {
      isOver: function () {
        return challenge.over;
      },
      end: function (result) {
        endChallenge(result);
      },
      attacker: attacker,
      target: target,
    });

    challenge.last = performance.now();
    challenge.raf = requestAnimationFrame(tickChallenge);
  });
}

function paintChallengeHud() {
  const hud = document.getElementById("ch-hud");
  if (!hud) return;

  const challenge = state.mini;
  if (!challenge || challenge.over) {
    hud.hidden = true;
    return;
  }

  hud.hidden = false;

  const target = challenge.target;
  const attacker = challenge.attacker;
  const hp = Math.max(0, fight.hp[target]);
  const hpPercent = Math.round((hp / MAX_HP) * 100);
  document.getElementById("hud-hp-label").textContent = characterOf(target).name;
  document.getElementById("hud-hp-num").textContent = hp + "/" + MAX_HP + " hp";
  document.getElementById("hud-hp-fill").style.width = hpPercent + "%";

  const rate = challenge.def.rate || 0;
  const tp = Math.min(
    MAX_TP,
    fight.tp[attacker] + Math.floor(challenge.elapsed * rate)
  );
  document.getElementById("hud-tp-label").textContent = characterOf(attacker).name;
  document.getElementById("hud-tp-num").textContent = tp + "/" + MAX_TP + " tp";
  document.getElementById("hud-tp-fill").style.width =
    Math.round((tp / MAX_TP) * 100) + "%";
}

function tickChallenge(timestamp) {
  const challenge = state.mini;
  if (!challenge || challenge.over) return;

  const delta = Math.min(0.05, (timestamp - challenge.last) / 1000);
  challenge.last = timestamp;
  challenge.elapsed += delta;
  challenge.left = Math.max(0, challenge.def.duration - challenge.elapsed);

  document.getElementById("ch-timer").textContent = challenge.left.toFixed(1);

  if (challenge.ctrl && challenge.ctrl.tick) challenge.ctrl.tick(delta);

  if (fight.hp.p1 <= 0 || fight.hp.p2 <= 0) {
    knockOut();
    return;
  }

  if (challenge.def.rate) {
    const live =
      fight.tp[challenge.attacker] +
      Math.floor(challenge.elapsed * challenge.def.rate);
    const text = Math.min(MAX_TP, live) + "/" + MAX_TP + " tp";
    if (text !== challenge.shown) {
      challenge.shown = text;
      document.getElementById("ch-tp").textContent = text;
    }
  }

  paintChallengeHud();

  if (challenge.left <= 0) {
    endChallenge({ win: false });
    return;
  }

  challenge.raf = requestAnimationFrame(tickChallenge);
}

function endChallenge(result) {
  const challenge = state.mini;
  if (!challenge || challenge.over) return;

  challenge.over = true;
  cancelAnimationFrame(challenge.raf);
  if (challenge.ctrl && challenge.ctrl.destroy) challenge.ctrl.destroy();

  const attacker = challenge.attacker;
  const actor = characterOf(attacker).name;
  const def = challenge.def;
  let gained = 0;
  let line = "";

  if (result.cheat) {
    gained = def.cost;
    fight.hp[challenge.target] = MAX_HP;
    line =
      "* pathfinder: " +
      actor +
      " moved the box like a seizure. attack cancelled, " +
      def.cost +
      " tp refunded, all hp back.";
  } else if (def.rate) {
    gained = Math.min(
      def.duration * def.rate,
      Math.floor(challenge.elapsed * def.rate)
    );
    line = actor + " gains " + gained + " tp.";
  } else if (def.kind === "chain") {
    const info =
      challenge.ctrl && challenge.ctrl.report
        ? challenge.ctrl.report()
        : { hits: 0, damage: 0 };
    line =
      "* chainmail over. " + info.hits + " hit" +
      (info.hits === 1 ? "" : "s") + " — " + info.damage + " hp taken.";
  } else if (def.kind === "duck") {
    const info =
      challenge.ctrl && challenge.ctrl.report
        ? challenge.ctrl.report()
        : { lost: 0, tp: 0 };
    line = info.lost
      ? "* the duck touched you. " +
        info.lost +
        " hp gone — " +
        actor +
        " takes " +
        info.tp +
        " tp."
      : "* the duck waddled by. nothing happened.";
  } else if (def.kind === "laser") {
    const info =
      challenge.ctrl && challenge.ctrl.report
        ? challenge.ctrl.report()
        : { damage: 0 };
    line = info.damage
      ? "* the light goes out. " + info.damage + " hp drained."
      : "* the light goes out. untouched.";
  } else if (def.kind === "kround") {
    fight.kround = {
      active: true,
      mercy: 0,
      owner: attacker,
      target: challenge.target,
      mode: "stomp",
    };
    line =
      "* the music dies. k round takes the field — and all of rouxls' turns with it.";
  } else if (def.kind === "bow") {
    line =
      "* you bow. k round bows back. mercy " +
      (fight.kround ? fight.kround.mercy : 0) +
      "%.";
  } else if (def.kind === "vanish") {
    line =
      "* k round is appeased. he fades away. rouxls kaard loses all of his tp.";
  } else if (def.kind === "kr") {
    const info =
      challenge.ctrl && challenge.ctrl.report
        ? challenge.ctrl.report()
        : { hits: 0, damage: 0 };
    gained = def.tpGain || 0;
    line =
      "* k round is done. " +
      info.hits +
      " hit" +
      (info.hits === 1 ? "" : "s") +
      " — " +
      info.damage +
      " hp taken" +
      (gained ? " — " + actor + " gains " + gained + " tp." : ".");
  } else if (result.win) {
    line = "* challenge cleared. " + actor + " gains nothing.";
  } else {
    gained = def.timeoutTp || 0;
    line = "* the seal held. " + actor + " gains " + gained + " tp.";
  }

  fight.tp[attacker] = Math.min(MAX_TP, fight.tp[attacker] + gained);

  document.getElementById("ch-result-line").textContent = line;
  document.getElementById("ch-result").hidden = false;
  document.getElementById("ch-note").textContent = "";
  document.getElementById("ch-tp").textContent =
    fight.tp[attacker] + "/" + MAX_TP + " tp";

  if (NET.online && !state.spectate) {
    NET.send(
      "result",
      netSnapshot({ line: line })
    );
  }
}

function netSnapshot(extra) {
  const snap = {
    hp: { p1: fight.hp.p1, p2: fight.hp.p2 },
    tp: { p1: fight.tp.p1, p2: fight.tp.p2 },
    turn: fight.turn,
    kround: fight.kround
      ? {
          active: fight.kround.active,
          mercy: fight.kround.mercy,
          owner: fight.kround.owner,
          target: fight.kround.target,
          mode: fight.kround.mode,
        }
      : null,
  };
  return Object.assign(snap, extra || {});
}

function applyNet(message) {
  if (message.hp) fight.hp = { p1: message.hp.p1, p2: message.hp.p2 };
  if (message.tp) fight.tp = { p1: message.tp.p1, p2: message.tp.p2 };
  if ("kround" in message) fight.kround = message.kround || null;
  if (message.turn) fight.turn = message.turn;
}

function closeChallenge() {
  const challenge = state.mini;
  if (!challenge) return;
  cancelAnimationFrame(challenge.raf);
  if (challenge.ctrl && challenge.ctrl.destroy) challenge.ctrl.destroy();
  const after = challenge.def && challenge.def.after;
  state.mini = null;
  if (after) {
    after();
    if (NET.online) {
      if (state.mini) NET.send("sync", netSnapshot());
      else NET.send("next", netSnapshot());
    }
    return;
  }
  fight.turn = otherOf(challenge.attacker);
  go("fight");

  if (NET.online) NET.send("next", netSnapshot());
}

document.getElementById("ch-continue").addEventListener("click", closeChallenge);

/* ---------- online challenges ---------- */

var suppressBroadcast = false;

function findAttack(ownerSlot, id) {
  const character = characterOf(ownerSlot);
  const list = FIGHT_ATTACKS[character.id] || [];
  return list.filter(function (def) {
    return def.id === id;
  })[0];
}

NET.on("challenge", function (message) {
  if (!message.target || !message.attacker) return;
  if (message.target === NET.mine()) {
    const def = findAttack(message.attacker, message.id);
    if (!def) return;
    clearSpectate();
    suppressBroadcast = true;
    openChallenge(def, message.attacker, message.target);
    suppressBroadcast = false;
    return;
  }

  openSpectate(
    {
      id: message.id,
      name: message.name || message.id,
      duration: Number(message.duration) || 5,
      kind: message.kind || "",
      who: message.who || "",
    },
    message.attacker,
    message.target
  );
});

NET.on("result", function (message) {
  if (!state.spectate) return;
  applyNet(message);

  document.getElementById("ch-result-line").textContent = message.line || "";
  document.getElementById("ch-result").hidden = false;
  document.getElementById("ch-note").textContent =
    "* waiting for " + characterOf(state.spectate.target).name + "…";
});

NET.on("sync", function (message) {
  applyNet(message);
  if (!state.spectate && state.screen === "fight") renderFight();
});

NET.on("next", function (message) {
  applyNet(message);
  clearSpectate();
  go("fight");
});

NET.on("ko", function (message) {
  clearSpectate();
  if (state.mini) {
    state.mini.over = true;
    cancelAnimationFrame(state.mini.raf);
    if (state.mini.ctrl && state.mini.ctrl.destroy) state.mini.ctrl.destroy();
    state.mini = null;
  }
  state.ko = true;
  renderWin(message.winner || "p1");
  go("win");
});

/* ---------- knockout ---------- */

function knockOut() {
  if (state.ko) return;
  state.ko = true;

  const challenge = state.mini;
  if (challenge) {
    challenge.over = true;
    cancelAnimationFrame(challenge.raf);
    if (challenge.ctrl && challenge.ctrl.destroy) challenge.ctrl.destroy();
    state.mini = null;
  }
  fight.kround = null;

  const loser = fight.hp.p1 <= 0 ? "p1" : "p2";
  const winner = otherOf(loser);

  audio.stopMusic();
  audio.winSound();
  renderWin(winner);
  go("win");

  if (NET.online) NET.send("ko", { winner: winner });
  audio.setSilent(false);
  audio.win(characterOf(winner).id);
}

function renderWin(player) {
  const character = characterOf(player);
  const card = document.getElementById("win-card");

  document.getElementById("win-icon").src = character.src;
  document.getElementById("win-icon").alt = character.name;
  document.getElementById("win-name").textContent = character.name;

  card.className = "winner";
  void card.offsetWidth;
  card.classList.add(player === "p1" ? "from-left" : "from-right");
  card.classList.add("slide");

  const options = document.getElementById("win-options");
  options.hidden = true;
  setTimeout(function () {
    options.hidden = false;
  }, 5000);
}

/* ---------- rouxls: dukes of puzzle / double duke ---------- */

function makeDukes(stage, api) {
  stage.classList.add("ch-dukes");

  const goal = document.createElement("div");
  goal.className = "duke-goal";
  stage.appendChild(goal);

  const crate = document.createElement("img");
  crate.className = "duke-box";
  crate.src = "assets/crate.png";
  crate.alt = "";
  crate.draggable = false;
  stage.appendChild(crate);

  let x = 0;
  let y = 0;
  let goalX = 0;
  let goalY = 0;
  let goalR = 40;
  let dragId = null;
  let offsetX = 0;
  let offsetY = 0;
  let rounds = 0;

  function stageRect() {
    return stage.getBoundingClientRect();
  }

  function placeCrate() {
    crate.style.left = x + "px";
    crate.style.top = y + "px";
  }

  function placeGoal() {
    goal.style.left = goalX + "px";
    goal.style.top = goalY + "px";
    goal.style.width = goalR * 2 + "px";
    goal.style.height = goalR * 1.5 + "px";
  }

  function newRound() {
    const rect = stageRect();
    const w = rect.width;
    const h = rect.height;
    goalR = clamp(Math.min(w, h) * 0.14, 26, 56);

    goalX = goalR + Math.random() * Math.max(1, w - goalR * 2);
    goalY = goalR + Math.random() * Math.max(1, h - goalR * 2.4);

    let nx = w / 2;
    let ny = h / 2;
    let tries = 0;
    do {
      nx = clamp(90 + Math.random() * Math.max(1, w - 180), 44, Math.max(44, w - 44));
      ny = clamp(44 + Math.random() * Math.max(1, h - 88), 40, Math.max(40, h - 40));
      tries++;
    } while (Math.hypot(nx - goalX, ny - goalY) < goalR * 3 && tries < 40);

    x = nx;
    y = ny;
    goal.classList.remove("hit");
    placeCrate();
    placeGoal();
  }

  function onGoal() {
    const rect = crate.getBoundingClientRect();
    const cx = rect.left + rect.width / 2 - stageRect().left;
    const cy = rect.top + rect.height / 2 - stageRect().top;
    return Math.hypot(cx - goalX, cy - goalY) < goalR * 1.1;
  }

  function onDown(event) {
    if (api.isOver()) return;
    const size = crate.getBoundingClientRect();
    dragId = event.pointerId;
    offsetX = event.clientX - (size.left + size.width / 2);
    offsetY = event.clientY - (size.top + size.height / 2);
    crate.setPointerCapture(event.pointerId);
    event.preventDefault();
  }

  function onMove(event) {
    if (dragId !== event.pointerId) return;
    const area = stageRect();
    x = clamp(event.clientX - area.left - offsetX, 34, area.width - 34);
    y = clamp(event.clientY - area.top - offsetY, 34, area.height - 34);
    placeCrate();
  }

  function onUp(event) {
    if (dragId !== event.pointerId) return;
    dragId = null;
    if (!onGoal()) return;
    rounds++;
    goal.classList.add("hit");
    setTimeout(newRound, 220);
  }

  crate.addEventListener("pointerdown", onDown);
  crate.addEventListener("pointermove", onMove);
  crate.addEventListener("pointerup", onUp);
  crate.addEventListener("pointercancel", onUp);

  newRound();

  return {
    tick: function () {},
    report: function () {
      return { rounds: rounds };
    },
    destroy: function () {},
  };
}

/* ---------- king: mechanic (royal seal) ---------- */

function makeMechanic(stage, api) {
  stage.classList.add("ch-mechanic");

  const seal = document.createElement("div");
  seal.className = "seal";
  stage.appendChild(seal);

  const numbers = [1, 2, 3, 4, 5];
  const order = numbers
    .slice()
    .sort(function () {
      return Math.random() - 0.5;
    })
    .slice(0, 3);

  document.getElementById("ch-note").textContent =
    "* tap the spades in order: " + order.join(" → ") + " — they shuffle.";

  const spades = numbers.map(function (number) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "spade";
    button.dataset.n = number;
    button.innerHTML = spadeMarkup() + '<span class="snum">' + number + "</span>";
    seal.appendChild(button);
    return button;
  });

  let progress = 0;

  function size() {
    const rect = stage.getBoundingClientRect();
    const side = Math.min(rect.width, rect.height) * 0.92;
    seal.style.width = side + "px";
    seal.style.height = side + "px";
  }

  function shuffle() {
    spades.forEach(function (spade) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 0.16 + Math.random() * 0.26;
      spade.style.left = 50 + Math.cos(angle) * radius * 100 + "%";
      spade.style.top = 50 + Math.sin(angle) * radius * 100 + "%";
    });
  }

  spades.forEach(function (spade) {
    spade.addEventListener("click", function () {
      if (api.isOver() || progress >= 3) return;
      if (Number(spade.dataset.n) === order[progress]) {
        spade.classList.add("hit");
        progress += 1;
        if (progress >= 3) api.end({ win: true });
      } else {
        progress = 0;
        spades.forEach(function (other) {
          other.classList.remove("hit");
        });
        seal.classList.remove("bad");
        void seal.offsetWidth;
        seal.classList.add("bad");
      }
    });
  });

  size();
  shuffle();
  const shuffler = setInterval(shuffle, 2000);

  window.addEventListener("resize", size);

  return {
    destroy: function () {
      clearInterval(shuffler);
      window.removeEventListener("resize", size);
    },
  };
}

/* ---------- king: chainmail (15 / 20 / 25 tp) ---------- */

const SPADE_SPOTS = [
  [0.07, 0.1],
  [0.26, 0.06],
  [0.5, 0.09],
  [0.74, 0.06],
  [0.93, 0.14],
  [0.1, 0.42],
  [0.9, 0.4],
  [0.06, 0.78],
  [0.3, 0.94],
  [0.56, 0.86],
  [0.8, 0.93],
];

function makeChainmail(stage, api, options) {
  const opts = options || {};
  const spikeDamage = opts.spikeDamage || 4;
  const spadeDamage = 2;
  const canDrag = opts.drag !== false;

  const narrow =
    window.matchMedia("(orientation: portrait)").matches ||
    window.innerWidth < 820;
  const zoom = narrow ? 0.72 : 1;

  stage.classList.add("ch-cm");

  const targetName = characterOf(api.target).name;
  document.getElementById("ch-note").textContent = opts.auto
    ? targetName + ": drag the heart (or wasd) — the box moves itself"
    : targetName +
      ": drag the heart (or wasd)" +
      (canDrag
        ? " · " + characterOf(api.attacker).name + ": drag the box"
        : "");

  const world = document.createElement("div");
  world.className = "cm-world";
  stage.appendChild(world);

  const box = document.createElement("div");
  box.className = "cm-box";
  ["top", "bottom", "left", "right"].forEach(function (side) {
    const wall = document.createElement("i");
    wall.className = "cm-wall " + side;
    box.appendChild(wall);
  });
  world.appendChild(box);

  const spades = [];
  if (opts.spades) {
    SPADE_SPOTS.forEach(function (spot) {
      const element = document.createElement("div");
      element.className = "cm-spade";
      element.innerHTML = spadeMarkup();
      world.appendChild(element);
      spades.push({
        element: element,
        fx: spot[0],
        fy: spot[1],
        x: 0,
        y: 0,
        size: 0,
        radius: 0,
      });
    });
  }

  const chain = document.createElement("div");
  chain.className = "cm-chain";
  world.appendChild(chain);

  const king = document.createElement("img");
  king.className = "cm-king";
  king.src = "assets/chain-king.png";
  king.alt = "";
  king.draggable = false;
  world.appendChild(king);

  const heart = document.createElement("div");
  heart.className = "cm-heart";
  heart.innerHTML = heartMarkup();
  world.appendChild(heart);

  const hud = document.createElement("span");
  hud.className = "cm-hud";
  stage.appendChild(hud);

  const SPIKE = 16;
  const HEART_R = 15;
  const SPEED = 260;
  const JUMP_LIMIT = 320;
  const SPEED_LIMIT = 2600;

  let worldW = 1;
  let worldH = 1;
  let boxW = 1;
  let boxH = 1;
  let boxX = 0;
  let boxY = 0;
  let heartX = 0;
  let heartY = 0;
  let hits = 0;
  let damage = 0;
  let invuln = 0;
  let spadeInvuln = 0;
  let flash = 0;
  let bob = 0;

  let boxDrag = null;
  let heartDrag = null;
  const keys = [];
  const path = [];

  function hurt(amount) {
    hits += 1;
    damage += amount;
    fight.hp[api.target] = Math.max(0, fight.hp[api.target] - amount);
  }

  function resize() {
    const rect = stage.getBoundingClientRect();
    worldW = Math.max(1, Math.round(rect.width / zoom));
    worldH = Math.max(1, Math.round(rect.height / zoom));

    world.style.width = worldW + "px";
    world.style.height = worldH + "px";
    world.style.transform = "scale(" + zoom + ")";

    boxW = Math.round(worldW * 0.44);
    boxH = Math.round(Math.min(worldH * 0.5, boxW * 1.35));
    boxX = Math.round((worldW - boxW) * 0.3);
    boxY = Math.round((worldH - boxH) / 2);
    heartX = boxX + boxW / 2;
    heartY = boxY + boxH / 2;

    if (opts.spades) {
      const size = clamp(worldW * 0.09, 48, 100);
      spades.forEach(function (spade) {
        spade.size = size;
        spade.x = spade.fx * worldW;
        spade.y = spade.fy * worldH;
        spade.radius = size * 0.4;
        spade.element.style.width = size + "px";
        spade.element.style.height = size + "px";
      });
    }

    draw();
  }

  function draw() {
    box.style.width = boxW + "px";
    box.style.height = boxH + "px";
    box.style.transform = "translate(" + boxX + "px," + boxY + "px)";
    heart.style.transform =
      "translate(" + (heartX - HEART_R) + "px," + (heartY - HEART_R) + "px)";
    heart.classList.toggle("hurt", flash > 0);

    spades.forEach(function (spade) {
      const angle =
        (Math.atan2(heartY - spade.y, heartX - spade.x) * 180) / Math.PI + 90;
      spade.element.style.transform =
        "translate(" +
        (spade.x - spade.size / 2) +
        "px," +
        (spade.y - spade.size / 2) +
        "px) rotate(" +
        angle +
        "deg)";
    });

    const chainHeight = clamp(boxH * 0.13, 22, 48);
    const kingHeight = clamp(worldW * 0.21, 90, 300);
    const kingWidth = Math.round(kingHeight * 1.05);
    king.style.width = kingWidth + "px";
    king.style.height = kingHeight + "px";
    king.style.top = boxY + boxH / 2 - kingHeight / 2 + "px";
    chain.style.top = boxY + boxH / 2 - chainHeight / 2 + "px";
    chain.style.height = chainHeight + "px";

    if (boxX + boxW / 2 <= worldW / 2) {
      const kingLeft = worldW - kingWidth;
      king.style.left = kingLeft + "px";
      king.style.transform = "scaleX(1)";
      chain.style.left = boxX + boxW + "px";
      chain.style.width =
        Math.max(0, kingLeft + kingWidth * 0.18 - (boxX + boxW)) + "px";
      chain.style.backgroundPosition = "left center";
    } else {
      king.style.left = "0px";
      king.style.transform = "scaleX(-1)";
      chain.style.left = kingWidth * 0.82 + "px";
      chain.style.width = Math.max(0, boxX - kingWidth * 0.82) + "px";
      chain.style.backgroundPosition = "right center";
    }

    hud.textContent =
      "hits " + hits + " · " + fight.hp[api.target] + "/" + MAX_HP + " hp";
  }

  function pointOf(event) {
    const rect = stage.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) / zoom,
      y: (event.clientY - rect.top) / zoom,
    };
  }

  function onDown(event) {
    if (api.isOver()) return;
    const point = pointOf(event);

    if (
      point.x > heartX - HEART_R - 12 &&
      point.x < heartX + HEART_R + 12 &&
      point.y > heartY - HEART_R - 12 &&
      point.y < heartY + HEART_R + 12
    ) {
      heartDrag = event.pointerId;
      event.preventDefault();
      return;
    }

    if (
      canDrag &&
      point.x > boxX &&
      point.x < boxX + boxW &&
      point.y > boxY &&
      point.y < boxY + boxH
    ) {
      boxDrag = {
        id: event.pointerId,
        dx: point.x - boxX,
        dy: point.y - boxY,
      };
      event.preventDefault();
    }
  }

  function onMove(event) {
    if (api.isOver()) return;
    if (heartDrag !== event.pointerId && !boxDrag) return;
    if (boxDrag && boxDrag.id !== event.pointerId) return;

    const point = pointOf(event);

    if (heartDrag === event.pointerId) {
      heartX = clamp(point.x, boxX + HEART_R, boxX + boxW - HEART_R);
      heartY = clamp(point.y, boxY + HEART_R, boxY + boxH - HEART_R);
      draw();
      return;
    }

    moveBox(point.x - boxDrag.dx, point.y - boxDrag.dy);
  }

  function onUp(event) {
    if (boxDrag && boxDrag.id === event.pointerId) boxDrag = null;
    if (heartDrag === event.pointerId) heartDrag = null;
  }

  function moveBox(nextX, nextY) {
    nextX = clamp(nextX, 0, worldW - boxW);
    nextY = clamp(nextY, 0, worldH - boxH);

    const jump = Math.hypot(nextX - boxX, nextY - boxY);
    boxX = nextX;
    boxY = nextY;

    const now = performance.now();
    path.push({ t: now, d: jump });
    while (path.length && now - path[0].t > 400) path.shift();
    const elapsed = now - path[0].t;
    const distance = path.reduce(function (sum, step) {
      return sum + step.d;
    }, 0);
    const speed = elapsed >= 120 ? distance / (elapsed / 1000) : 0;

    if (jump > JUMP_LIMIT || speed > SPEED_LIMIT) {
      api.end({ cheat: true });
      return;
    }

    draw();
  }

  function spikesTouch() {
    return (
      heartX - HEART_R < boxX + SPIKE ||
      heartX + HEART_R > boxX + boxW - SPIKE ||
      heartY - HEART_R < boxY + SPIKE ||
      heartY + HEART_R > boxY + boxH - SPIKE
    );
  }

  function spadeTouches() {
    for (let i = 0; i < spades.length; i += 1) {
      const spade = spades[i];
      const dx = heartX - spade.x;
      const dy = heartY - spade.y;
      if (Math.hypot(dx, dy) < spade.radius + HEART_R) return true;
    }
    return false;
  }

  function onKeyDown(event) {
    const key = String(event.key).toLowerCase();
    if (
      ["arrowleft", "arrowright", "arrowup", "arrowdown", "a", "d", "w", "s"].indexOf(
        key
      ) >= 0
    ) {
      if (keys.indexOf(key) < 0) keys.push(key);
      event.preventDefault();
    }
  }

  function onKeyUp(event) {
    const key = String(event.key).toLowerCase();
    const at = keys.indexOf(key);
    if (at >= 0) keys.splice(at, 1);
  }

  function tick(delta) {
    if (opts.auto) {
      bob += delta;
      const amplitude = worldH * 0.2;
      const base = (worldH - boxH) / 2;
      boxY = clamp(
        base + Math.sin(bob * 1.05) * amplitude,
        0,
        worldH - boxH
      );
    }

    let moveX = 0;
    let moveY = 0;
    if (keys.indexOf("arrowleft") >= 0 || keys.indexOf("a") >= 0) moveX -= 1;
    if (keys.indexOf("arrowright") >= 0 || keys.indexOf("d") >= 0) moveX += 1;
    if (keys.indexOf("arrowup") >= 0 || keys.indexOf("w") >= 0) moveY -= 1;
    if (keys.indexOf("arrowdown") >= 0 || keys.indexOf("s") >= 0) moveY += 1;

    if (moveX || moveY) {
      const length = Math.hypot(moveX, moveY) || 1;
      heartX += (moveX / length) * SPEED * delta;
      heartY += (moveY / length) * SPEED * delta;
    }

    heartX = clamp(heartX, boxX + HEART_R, boxX + boxW - HEART_R);
    heartY = clamp(heartY, boxY + HEART_R, boxY + boxH - HEART_R);

    invuln = Math.max(0, invuln - delta);
    spadeInvuln = Math.max(0, spadeInvuln - delta);
    flash = Math.max(0, flash - delta);

    if (invuln <= 0 && spikesTouch()) {
      hurt(spikeDamage);
      invuln = 0.7;
      flash = 0.4;
      heartX += (boxX + boxW / 2 - heartX) * 0.3;
      heartY += (boxY + boxH / 2 - heartY) * 0.3;
    }

    if (opts.spades && spadeInvuln <= 0 && spadeTouches()) {
      hurt(spadeDamage);
      spadeInvuln = 0.8;
      flash = 0.3;
    }

    draw();
  }

  resize();

  window.addEventListener("resize", resize);
  stage.addEventListener("pointerdown", onDown);
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointercancel", onUp);
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);

  return {
    tick: tick,
    report: function () {
      return { hits: hits, damage: damage };
    },
    destroy: function () {
      window.removeEventListener("resize", resize);
      stage.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    },
  };
}

/* ---------- mid-fight chat ---------- */

function chatSlot() {
  return NET.online ? NET.mine() : "p1";
}

function chatCard(slot) {
  return document.getElementById(slot === "p2" ? "fb" : "fa");
}

function appendChatLine(slot, text) {
  const log = document.getElementById("chat-log");
  if (!log) return;

  const line = document.createElement("p");
  line.className = "chat-line chat-" + (slot === "p2" ? "p2" : "p1");

  const who = document.createElement("b");
  who.className = "chat-who";
  who.textContent = characterOf(slot).name;

  line.appendChild(who);
  line.appendChild(document.createTextNode(" " + text));
  log.appendChild(line);
  log.scrollTop = log.scrollHeight;
}

function showChatBubble(slot, text) {
  const card = chatCard(slot);
  if (!card) return;
  const bubble = card.querySelector(".fbubble");
  if (!bubble) return;

  bubble.textContent = text.length > 90 ? text.slice(0, 88) + "…" : text;
  bubble.classList.add("on");
  clearTimeout(bubble.hideTimer);
  bubble.hideTimer = setTimeout(function () {
    bubble.classList.remove("on");
  }, 4200);
}

function openChat(open) {
  const panel = document.getElementById("chat-panel");
  const input = document.getElementById("chat-input");
  if (!panel) return;
  panel.hidden = !open;
  if (open) input.focus();
  else input.blur();
}

function updateChatButton() {
  const button = document.getElementById("chat-btn");
  if (!button) return;
  button.hidden = !NET.online;
  if (!NET.online) openChat(false);
}

function sendChat() {
  const input = document.getElementById("chat-input");
  const text = input.value.trim().slice(0, 120);
  if (!text) return;

  input.value = "";
  const slot = chatSlot();
  NET.send("chat", { text: text });
  appendChatLine(slot, text);
  showChatBubble(slot, text);
}

document.getElementById("chat-btn").addEventListener("click", function () {
  openChat(document.getElementById("chat-panel").hidden);
});

document.getElementById("chat-close").addEventListener("click", function () {
  openChat(false);
});

document.getElementById("chat-form").addEventListener("submit", function (event) {
  event.preventDefault();
  sendChat();
});

document.addEventListener("keydown", function (event) {
  if (event.key !== "Escape") return;
  const panel = document.getElementById("chat-panel");
  if (panel && !panel.hidden) openChat(false);
});

NET.on("chat", function (message) {
  if (!message.text) return;
  const text = String(message.text).slice(0, 120);
  const slot = NET.other();
  appendChatLine(slot, text);
  showChatBubble(slot, text);
});
