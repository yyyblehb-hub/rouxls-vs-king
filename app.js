const CHARACTERS = [
  { id: "rouxls", name: "rouxls kaard", src: "assets/rouxls.jpg" },
  { id: "king", name: "king", src: "assets/king.jpg" },
];

const screens = {
  boot: document.getElementById("screen-boot"),
  menu: document.getElementById("screen-menu"),
  create: document.getElementById("screen-create"),
  join: document.getElementById("screen-join"),
  select: document.getElementById("screen-select"),
  ready: document.getElementById("screen-ready"),
  fight: document.getElementById("screen-fight"),
  challenge: document.getElementById("screen-challenge"),
  win: document.getElementById("screen-win"),
};

const state = {
  screen: "boot",
  p2InLobby: false,
  picks: { p1: null, p2: null },
  choosing: "p1",
  typing: 0,
  themeVote: { p1: null, p2: null },
  fightTheme: null,
  ko: false,
};

/* diamond corners on every box */
document.querySelectorAll(".box").forEach(function (box) {
  ["tl", "tr", "bl", "br"].forEach(function (pos) {
    const corner = document.createElement("i");
    corner.className = "corner " + pos;
    box.appendChild(corner);
  });
});

/* ---------- screens ---------- */

function go(name) {
  const current = document.querySelector(".screen.is-on");
  const next = screens[name];
  if (!next || next === current) return;

  if (current) current.classList.remove("is-on");
  state.screen = name;
  next.classList.add("is-on");
  enter(name);
}

function enter(name) {
  if (name === "menu") {
    selectOption("menu", 0);
    typeLine(document.getElementById("menu-line"), "* awhuaha~... New here?");
  }
  if (name === "create") {
    selectOption("create", 0);
    renderLobby();
  }
  if (name === "join") {
    selectOption("join", 0);
    typeLine(document.getElementById("join-line"), "* awhuaha~... no lobbies out there.");
  }
  if (name === "select") {
    state.picks = { p1: null, p2: null };
    state.choosing = "p1";
    state.themeVote = { p1: null, p2: null };
    renderSelect();
  }
  if (name === "ready") {
    renderReady();
    renderThemeVote();
  }
  if (name === "fight") renderFight();

  if (name === "win") return;
  if (name === "fight" || name === "challenge") audio.fight(state.fightTheme || "alt");
  else audio.menu();
}

/* ---------- typewriter ---------- */

function typeLine(element, text) {
  clearInterval(state.typing);
  element.dataset.full = text;
  element.textContent = "";
  let index = 0;
  state.typing = setInterval(function () {
    index += 1;
    element.textContent = text.slice(0, index);
    if (index >= text.length) clearInterval(state.typing);
  }, 45);
}

function finishTyping(element) {
  if (!element || !element.dataset.full) return;
  clearInterval(state.typing);
  element.textContent = element.dataset.full;
}

/* ---------- option selection ---------- */

function optionsOf(name) {
  return Array.prototype.slice.call(screens[name].querySelectorAll(".opt"));
}

function selectOption(name, index) {
  optionsOf(name).forEach(function (option, i) {
    option.classList.toggle("sel", i === index);
  });
}

function moveSelection(direction) {
  const options = optionsOf(state.screen);
  if (!options.length) return;
  const current = Math.max(
    0,
    options.findIndex(function (option) {
      return option.classList.contains("sel");
    })
  );
  selectOption(state.screen, (current + direction + options.length) % options.length);
}

/* ---------- lobby ---------- */

function renderLobby() {
  const slot = document.getElementById("p2-slot");
  const label = document.getElementById("p2-text");
  slot.classList.toggle("joined", state.p2InLobby);
  slot.classList.toggle("empty", !state.p2InLobby);
  label.textContent = state.p2InLobby ? "p2 — joined" : "p2 — not in lobby";
}

function toggleP2() {
  state.p2InLobby = !state.p2InLobby;
  renderLobby();
}

/* ---------- character select ---------- */

function portrait(character) {
  const img = document.createElement("img");
  img.src = character.src;
  img.alt = character.name;
  return img;
}

function takenBy(id) {
  if (state.picks.p1 === id) return "p1";
  if (state.picks.p2 === id) return "p2";
  return null;
}

function renderSelect() {
  const roster = document.getElementById("roster");
  roster.innerHTML = "";

  CHARACTERS.filter(function (character) {
    return !takenBy(character.id);
  }).forEach(function (character) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "rchar";
    card.appendChild(portrait(character));

    const name = document.createElement("span");
    name.className = "cname";
    name.textContent = character.name;
    card.appendChild(name);

    card.addEventListener("click", function () {
      pick(character.id);
    });
    roster.appendChild(card);
  });

  updateCards("p1-card", "p2-card");
}

function updateCards(firstId, secondId) {
  [
    ["p1", firstId],
    ["p2", secondId],
  ].forEach(function (pair) {
    const player = pair[0];
    const card = document.getElementById(pair[1]);
    const pick = state.picks[player];
    card.classList.toggle("active", state.choosing === player && !pick);

    const holder = card.querySelector(".picon");
    holder.innerHTML = "";
    const nameElement = card.querySelector(".pname");

    if (pick) {
      const character = CHARACTERS.filter(function (c) {
        return c.id === pick;
      })[0];
      holder.appendChild(portrait(character));
      nameElement.textContent = character.name;
    } else {
      nameElement.textContent = state.choosing === player ? "choosing..." : "waiting";
    }
  });
}

function pick(id) {
  const other = state.choosing === "p1" ? "p2" : "p1";
  if (state.picks[other] === id) return;

  state.picks[state.choosing] = id;

  if (!state.picks.p1) state.choosing = "p1";
  else if (!state.picks.p2) state.choosing = "p2";
  else {
    renderSelect();
    document.getElementById("turn-text").textContent = "both picked";
    setTimeout(function () {
      go("ready");
    }, 500);
    return;
  }

  renderSelect();
  document.getElementById("turn-text").textContent = state.choosing + " pick";
}

function renderReady() {
  updateCards("r1-card", "r2-card");
}

/* ---------- theme vote ---------- */

function themeName(id) {
  const found = CHARACTERS.filter(function (character) {
    return character.id === id;
  })[0];
  return found ? found.name : id;
}

function voteOutcome() {
  const a = state.themeVote.p1;
  const b = state.themeVote.p2;
  if (a === "both" || b === "both") return "alt";
  if (a && b) return a === b ? a : "draw";
  if (a || b) return a || b;
  return "none";
}

function resolveTheme() {
  const outcome = voteOutcome();
  if (outcome === "draw") return Math.random() < 0.5 ? "rouxls" : "king";
  if (outcome === "none") return "alt";
  return outcome;
}

function describeVote() {
  const outcome = voteOutcome();
  if (outcome === "draw") return "draw — randomiser picks";
  if (outcome === "none") return "no votes — both themes";
  if (outcome === "alt") return "both — one after the other";
  return themeName(outcome);
}

function renderThemeVote() {
  document.querySelectorAll("#theme-vote .vopt").forEach(function (button) {
    const row = button.closest(".vote-row");
    const player = row ? row.dataset.player : "";
    button.classList.toggle("vsel", state.themeVote[player] === button.dataset.theme);
  });

  const line = document.getElementById("vote-now");
  if (line) line.textContent = "theme: " + describeVote();
}

document.querySelectorAll("#theme-vote .vopt").forEach(function (button) {
  button.addEventListener("click", function () {
    const row = button.closest(".vote-row");
    if (!row) return;
    state.themeVote[row.dataset.player] = button.dataset.theme;
    renderThemeVote();
  });
});

/* ---------- fullscreen boot ---------- */

async function enterFullscreen() {
  try {
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
      await document.documentElement.requestFullscreen({ navigationUI: "hide" });
    }
  } catch (error) {
    /* the browser refused, carry on windowed */
  }
}

screens.boot.addEventListener("click", async function () {
  await enterFullscreen();
  go("menu");
});

/* ---------- input ---------- */

document.addEventListener("click", function (event) {
  if (event.target.closest(".dialogue")) {
    finishTyping(event.target.closest(".dialogue").querySelector(".line"));
  }
  if (event.target.closest("#p2-slot")) {
    toggleP2();
    return;
  }
  const option = event.target.closest(".opt");
  if (option) act(option.dataset.action);
});

function act(action) {
  if (action === "create") go("create");
  if (action === "join") go("join");
  if (action === "back") go("menu");
  if (action === "start") go("select");
  if (action === "fight") startFight();
  if (action === "menu") {
    state.p2InLobby = false;
    state.picks = { p1: null, p2: null };
    state.themeVote = { p1: null, p2: null };
    state.fightTheme = null;
    state.ko = false;
    go("menu");
  }
}

window.addEventListener("keydown", function (event) {
  if (state.screen === "boot") return;
  if (state.mini) return;

  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    moveSelection(event.key === "ArrowDown" ? 1 : -1);
  } else if (event.key === "Enter") {
    event.preventDefault();
    const options = optionsOf(state.screen);
    const selected =
      options.filter(function (option) {
        return option.classList.contains("sel");
      })[0] || options[0];
    if (selected) selected.click();
  } else if (event.key === "Escape") {
    event.preventDefault();
    if (state.screen !== "menu") go("menu");
  }
});
