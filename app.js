const CHARACTERS = [
  { id: "rouxls", name: "rouxls kaard", src: "assets/rouxls.jpg" },
  { id: "king", name: "king", src: "assets/king.jpg" },
  {
    id: "lancer",
    name: "lancer",
    src: "assets/lancer.jpg",
    theme: "lancer",
  },
  { id: "queen", name: "queen", src: "assets/queen.jpg" },
  { id: "jevil", name: "jevil", src: "assets/jevil.jpg", theme: "jevil" },
];

const screens = {
  boot: document.getElementById("screen-boot"),
  menu: document.getElementById("screen-menu"),
  create: document.getElementById("screen-create"),
  chars: document.getElementById("screen-chars"),
  request: document.getElementById("screen-request"),
  mail: document.getElementById("screen-mail"),
  letter: document.getElementById("screen-letter"),
  fan: document.getElementById("screen-fan"),
  grooms: document.getElementById("screen-grooms"),
  sound: document.getElementById("screen-sound"),
  ach: document.getElementById("screen-ach"),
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
  graze: "on",
  fightTheme: null,
  ko: false,
  room: null,
  spectate: null,
  advancing: false,
};

/* ---------- screens ---------- */

function go(name) {
  const current = document.querySelector(".screen.is-on");
  const next = screens[name];
  if (!next || next === current) return;

  if (current) current.classList.remove("is-on");
  state.screen = name;
  next.classList.add("is-on");
  enter(name);
  if (name === "menu") requestAnimationFrame(paintMenuMore);
}

/* ---------- win tally ---------- */

function readWins() {
  try {
    const raw = window.localStorage.getItem("uwu-wins");
    const saved = raw ? JSON.parse(raw) : null;
    if (saved && typeof saved.p1 === "number" && typeof saved.p2 === "number") {
      return saved;
    }
  } catch (error) {
    /* no storage here, start from nothing */
  }
  return { p1: 0, p2: 0 };
}

function saveWins(wins) {
  try {
    window.localStorage.setItem("uwu-wins", JSON.stringify(wins));
  } catch (error) {
    /* the tally just will not stick */
  }
}

// the tally is yours alone: whoever is holding this phone (p1 offline)
function mySide() {
  if (typeof NET !== "undefined" && NET.online && NET.mine()) return NET.mine();
  return "p1";
}

function winsOf(wins) {
  return wins[mySide()] || 0;
}

function paintWinCount() {
  const el = document.getElementById("win-count");
  if (!el) return;
  el.textContent = "wins: " + winsOf(readWins());
}

function addWin(player) {
  if (player !== mySide()) return;
  const wins = readWins();
  wins[mySide()] += 1;
  saveWins(wins);
  paintWinCount();
  unlockAch("victory");
}

paintWinCount();

/* ---------- achievements ---------- */

const ACHIEVEMENTS = [
  {
    id: "victory",
    name: "Victory of a child",
    icon: "assets/ach-victory.jpg",
    bio: "Win your first game",
  },
  {
    id: "world",
    name: "The world revolving",
    icon: "assets/jevil.jpg",
    bio: "survive jevil's 25 tp attack",
  },
];

const ACH_KEY = "uwu-ach";

function readAch() {
  try {
    const raw = window.localStorage.getItem(ACH_KEY);
    const saved = raw ? JSON.parse(raw) : null;
    if (Array.isArray(saved)) return saved;
  } catch (error) {
    /* no storage here, nothing sticks */
  }
  return [];
}

function saveAch(list) {
  try {
    window.localStorage.setItem(ACH_KEY, JSON.stringify(list));
  } catch (error) {
    /* the list just will not stick */
  }
}

function hasAch(id) {
  return readAch().indexOf(id) >= 0;
}

let achToastTimer = 0;

// a stripe swipes up from the bottom with the icon and the name
function showAchToast(ach) {
  const toast = document.getElementById("ach-toast");
  if (!toast) return;
  document.getElementById("ach-toast-img").src = ach.icon;
  document.getElementById("ach-toast-name").textContent = ach.name;
  window.clearTimeout(achToastTimer);
  toast.hidden = false;
  requestAnimationFrame(function () {
    toast.classList.add("is-on");
  });
  achToastTimer = window.setTimeout(function () {
    toast.classList.remove("is-on");
    window.setTimeout(function () {
      toast.hidden = true;
    }, 500);
  }, 3600);
}

function unlockAch(id) {
  const ach = ACHIEVEMENTS.filter(function (a) {
    return a.id === id;
  })[0];
  if (!ach || hasAch(id)) return;
  const list = readAch();
  list.push(id);
  saveAch(list);
  showAchToast(ach);
  if (state.screen === "ach") renderAchList();
}

function renderAchList() {
  const list = document.getElementById("ach-list");
  if (!list) return;
  list.textContent = "";
  ACHIEVEMENTS.forEach(function (ach) {
    const row = document.createElement("li");
    const button = document.createElement("button");
    button.className = "ach-row";
    button.type = "button";
    button.dataset.ach = ach.id;

    const icon = document.createElement("span");
    icon.className = "ach-icon";
    const img = document.createElement("img");
    img.src = ach.icon;
    img.alt = "";
    img.draggable = false;
    icon.appendChild(img);

    const name = document.createElement("span");
    name.className = "ach-name";
    name.textContent = ach.name;

    button.appendChild(icon);
    button.appendChild(name);
    button.addEventListener("click", function () {
      openAchPanel(ach.id);
    });
    row.appendChild(button);
    list.appendChild(row);
  });
}

function openAchPanel(id) {
  const ach = ACHIEVEMENTS.filter(function (a) {
    return a.id === id;
  })[0];
  const panel = document.getElementById("ach-panel");
  if (!ach || !panel) return;
  document.getElementById("ach-panel-img").src = ach.icon;
  document.getElementById("ach-panel-name").textContent = ach.name;
  document.getElementById("ach-panel-bio").textContent = ach.bio;
  panel.classList.add("is-on");
  panel.setAttribute("aria-hidden", "false");
}

function closeAchPanel() {
  const panel = document.getElementById("ach-panel");
  if (!panel) return;
  panel.classList.remove("is-on");
  panel.setAttribute("aria-hidden", "true");
}

(function wireAchPanel() {
  const close = document.getElementById("ach-panel-close");
  if (close) close.addEventListener("click", closeAchPanel);
})();

/* ---------- gacha rooms: the list and the soundcheck ---------- */

// two wins open the soundcheck: every track and every sound in the game, one tap
// each, played through its own element so the stall's music is never touched
const SOUND_LIBRARY = [
  { key: "menu", name: "the sunset stall", music: true },
  { key: "tem", name: "col tem geym", music: true },
  { key: "rouxls", name: "rouxls kaard", music: true },
  { key: "king", name: "king", music: true },
  { key: "queen", name: "queen", music: true },
  { key: "lancer", name: "lancer", music: true },
  { key: "jevil", name: "jevil", music: true },
  { key: "box", name: "the bout", music: true },
  { key: "ult", name: "the ultimate", music: true },
  { key: "win", name: "victory", music: false },
  { key: "dig", name: "the dig", music: false },
  { key: "flash", name: "flashbang", music: false },
  { key: "laugh", name: "laugh", music: false },
  { key: "shoot", name: "shot", music: false },
  { key: "spit", name: "spit", music: false },
  { key: "vanish", name: "vanish", music: false },
  { key: "gacha", name: "gacha click", music: false },
];

const SOUND_WINS = 2;

function soundUnlocked() {
  return winsOf(readWins()) >= SOUND_WINS;
}

function paintGrooms() {
  const wins = winsOf(readWins());
  const open = wins >= SOUND_WINS;
  const row = document.querySelector('#groom-list .groom[data-room="sound"]');
  if (row) {
    row.classList.toggle("is-locked", !open);
    const note = row.querySelector(".groom-note");
    if (note) {
      note.textContent = open
        ? "every track and every sound"
        : wins + " / " + SOUND_WINS + " wins";
    }
  }
  const line = document.getElementById("groom-now");
  if (line) {
    line.textContent = open
      ? "the soundcheck is open"
      : "wins: " + wins + " — soundcheck at " + SOUND_WINS;
  }
}

function renderSound() {
  const list = document.getElementById("sound-list");
  if (!list) return;
  list.textContent = "";
  SOUND_LIBRARY.forEach(function (track) {
    const row = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "sound-row";
    button.dataset.sound = track.key;

    const name = document.createElement("span");
    name.className = "sound-name";
    name.textContent = track.name;

    const tag = document.createElement("span");
    tag.className = "sound-tag";
    tag.textContent = track.music ? "music" : "sound";

    button.appendChild(name);
    button.appendChild(tag);
    button.addEventListener("click", function () {
      const playing = audio.preview(track.key, track.music);
      document.querySelectorAll("#sound-list .sound-row").forEach(function (other) {
        other.classList.toggle("is-on", other === button && !!playing);
      });
    });
    row.appendChild(button);
    list.appendChild(row);
  });
}

/* thick down arrow: only shows while the menu has options below the fold */
const menuMore = document.getElementById("menu-more");
const menuScreen = document.getElementById("screen-menu");

function paintMenuMore() {
  if (!menuMore || !menuScreen) return;
  const below = menuScreen.scrollHeight - menuScreen.scrollTop - menuScreen.clientHeight;
  const more = below > 6;
  menuMore.classList.toggle("is-on", more);
  menuScreen.classList.toggle("has-more", more);
}

if (menuMore && menuScreen) {
  menuScreen.addEventListener("scroll", paintMenuMore, { passive: true });
  window.addEventListener("resize", paintMenuMore);
  menuMore.addEventListener("click", function () {
    menuScreen.scrollBy({ top: Math.round(menuScreen.clientHeight * 0.55), behavior: "smooth" });
  });
}

/* ---------- the two shopkeepers ---------- */

// one talks quiet and wistful, the other is a temmie: every line they say
// keeps the same voice as the welcome they greet you with
const SHOP = {
  sunset: {
    welcome: "* The sunset... It's breathtaking, isn't it?",
    codeAsk: "* A code...? You have one of those?",
    codeShort: "* That's not whole yet... a code needs four.",
    knocking: function (code) {
      return "* Knocking on " + code + "... let's see who answers.";
    },
    noRoom: "* Nobody answered... there's no room like that.",
    gacha: "* That room stays shut... come back once you've won two.",
    sound: "* Soundcheck...? Two wins, and the speakers are yours.",
  },
  tem: {
    welcome: function () {
      // she made bank off your first win
      return winsOf(readWins()) >= 1 ? "* i rich now." : "* Hoi... Welcom to.... Col tem Geym!!!!";
    },
    codeAsk: "* Giv Cod=God... Jfhshg",
    codeShort: "* COD 2 SMOL!!! tem need 4... 4!!!!",
    knocking: function (code) {
      return "* nok nok on " + code + "!!! tem bein door now...";
    },
    noRoom: "* NUUU!!! no room... tem sad now...",
    gacha: "* LOKD!!!! u need 2 WIN first... then tem open... promise!!!",
    sound: "* SOUNDCHEC!!! 2 WIN!!! u not 2!!! com bak latr!!!",
  },
};

function temShop() {
  const stage = document.querySelector("#screen-menu .stage");
  return !!(stage && stage.classList.contains("shop-2"));
}

function shopSays(key, arg) {
  const voice = SHOP[temShop() ? "tem" : "sunset"];
  const line = voice[key] || voice.welcome;
  return typeof line === "function" ? line(arg) : line;
}

// whichever stall is standing behind the menu right now
function showShop(which) {
  const stage = document.querySelector("#screen-menu .stage");
  const video = document.getElementById("shop-video");
  const image = document.getElementById("shop-image");
  if (!stage || !video || !image) return;
  const tem = which === "tem";
  // before your first win she has her old stall; after it, the money one
  const rich = tem && winsOf(readWins()) >= 1;
  const art = rich ? "assets/shop-rich.webp" : "assets/shop2.webp";
  stage.classList.toggle("shop-2", tem);
  stage.classList.toggle("shop-rich", rich);
  if (image.getAttribute("src") !== art) image.src = art;
  video.classList.toggle("is-hidden", tem);
  image.classList.toggle("is-hidden", !tem);
  if (tem) {
    video.pause();
  } else {
    video.muted = true;
    const p = video.play();
    if (p && p.catch) p.catch(function () {});
  }
}

// every screen is stacked at full size whether it is showing or not, so the
// browser used to fetch the gacha room's art and the theme vote's portraits
// before the menu had even drawn. art waits in data-src until its screen opens
function loadArt(screen) {
  if (!screen) return;
  screen.querySelectorAll("img[data-src]").forEach(function (img) {
    if (!img.getAttribute("src")) img.src = img.dataset.src;
    img.removeAttribute("data-src");
  });
}

function enter(name) {
  loadArt(screens[name]);
  if (name === "menu") {
    paintWinCount();
    paintAdmin();
    selectOption("menu", 0);
    // once you have a win, temmie's stall is the one you walk back into
    showShop(winsOf(readWins()) >= 1 ? "tem" : "sunset");
    typeLine(document.getElementById("menu-line"), shopSays("welcome"));
  }
  if (name === "create") {
    selectOption("create", 0);
    renderLobby();
  }
  if (name === "chars") renderChars();
  if (name === "request") resetRequest();
  if (name === "mail") renderMail();
  if (name === "letter") paintLetter();
  if (name === "fan") renderFan();
  if (name === "chars") paintAdmin();
  if (name === "ach") {
    closeAchPanel();
    renderAchList();
  }
  if (name === "select") {
    state.picks = { p1: null, p2: null };
    state.choosing = NET.online ? NET.mine() : "p1";
    state.themeVote = { p1: null, p2: null };
    state.advancing = false;
    renderSelect();
    updateSelectText();
  }
  if (name === "ready") {
    renderReady();
    renderThemeVote();
  }
  if (name === "fight") renderFight();
  if (name === "grooms") paintGrooms();
  if (name === "sound") renderSound();

  if (name === "win") return;
  if (name === "fight" || name === "challenge") {
    audio.fight(state.fightTheme || "alt");
    return;
  }
  if (name === "menu") {
    if (temShop()) audio.shop();
    else audio.menu();
    return;
  }
  // every other button leaves the stall behind: walk off the menu and the
  // music stops where it is instead of running on under the next screen
  if (audio.stopPreview) audio.stopPreview();
  audio.stopMusic();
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
  const code = document.getElementById("room-code");

  slot.classList.toggle("joined", state.p2InLobby);
  slot.classList.toggle("empty", !state.p2InLobby);
  label.textContent = state.p2InLobby ? "p2 — joined" : "p2 — not in lobby";

  if (code) {
    if (state.room) code.textContent = state.room;
    else code.textContent = NET.online ? "connecting…" : "…";
  }
}

async function createRoom() {
  go("create");
  renderGraze();
  state.room = null;
  renderLobby();
  try {
    const code = await NET.createRoom();
    state.room = code;
    renderLobby();
    await NET.connect(code);
    renderLobby();
    if (NET.peerHere) startSelect();
  } catch (error) {
    state.room = null;
    renderLobby();
    const label = document.getElementById("p2-text");
    if (label) label.textContent = "* " + (error.message || "could not make a room");
  }
}

function codeLine() {
  return document.getElementById("menu-line");
}

async function joinRoom(raw) {
  const code = String(raw || "").trim().toUpperCase();
  const line = codeLine();
  if (code.length < 4) {
    typeLine(line, shopSays("codeShort"));
    return;
  }
  if (code === TEST_ROOM) {
    openTestRoom();
    return;
  }
  typeLine(line, shopSays("knocking", code));
  try {
    await NET.connect(code);
    state.room = code;
    startSelect();
  } catch (error) {
    typeLine(line, shopSays("noRoom"));
  }
}

const TEST_ROOM = "AAA4";

function openTestRoom() {
  NET.ping();

  state.testRoom = true;
  state.ko = false;
  state.picks = { p1: "rouxls", p2: "king" };
  state.themeVote = { p1: null, p2: null };
  state.fightTheme = "alt";
  fight.hp = { p1: MAX_HP, p2: MAX_HP };
  fight.tp = { p1: MAX_TP, p2: MAX_TP };
  go("fight");
}

function startSelect() {
  if (state.screen === "select" || state.screen === "ready") return;
  state.p2InLobby = true;
  go("select");
}

function updateSelectText() {
  const line = document.getElementById("turn-text");
  if (!line) return;
  if (!NET.online) {
    line.textContent = state.choosing + " pick";
    return;
  }
  const mine = state.picks[NET.mine()];
  const theirs = state.picks[NET.other()];
  if (mine && theirs) line.textContent = "both picked";
  else if (mine) line.textContent = "waiting for " + NET.other();
  else line.textContent = "pick your character";
}

function bothPicked() {
  return !!(state.picks.p1 && state.picks.p2);
}

function advanceToReady() {
  if (!bothPicked() || state.advancing) return;
  state.advancing = true;
  updateSelectText();
  setTimeout(function () {
    state.advancing = false;
    if (state.screen === "select") go("ready");
  }, 600);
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
  if (character.sprite) img.classList.add("char-sprite");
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

function renderChars() {
  const roster = document.getElementById("char-roster");
  if (!roster) return;
  roster.innerHTML = "";

  CHARACTERS.forEach(function (character) {
    const unlocked = !character.locked;
    const card = document.createElement("div");
    card.className = "rchar plain" + (unlocked ? "" : " is-locked");
    card.appendChild(portrait(character));

    const name = document.createElement("span");
    name.className = "cname";
    name.textContent = character.name;
    card.appendChild(name);

    const status = document.createElement("span");
    status.className = "cstate";
    status.textContent = unlocked ? "unlocked" : "locked";
    card.appendChild(status);

    if (character.id === "rouxls") {
      card.dataset.char = character.id;
      card.addEventListener("click", tapRouxls);
    }

    roster.appendChild(card);
  });
}

/* ---------- request a character ---------- */

// a request is yours alone: it never leaves the phone, it is written down in
// this browser so the shopkeeper can read it back later
const REQUEST_KEY = "uwu-requests";
const REQUEST_STEPS = {
  1: "1 · pick a category",
  2: "2 · how much detail?",
  3: "3 · tell the shopkeeper",
};
const request = { category: null, type: null, step: 1 };

function readRequests() {
  try {
    const raw = window.localStorage.getItem(REQUEST_KEY);
    const saved = raw ? JSON.parse(raw) : null;
    if (Array.isArray(saved)) return saved;
  } catch (error) {
    /* no storage here, nothing is kept */
  }
  return [];
}

function saveRequest(entry) {
  const list = readRequests();
  list.push(entry);
  try {
    window.localStorage.setItem(REQUEST_KEY, JSON.stringify(list));
  } catch (error) {
    /* the request just will not stick */
  }
}

function resetRequest() {
  request.category = null;
  request.type = null;
  request.step = 1;
  ["req-name", "req-about", "req-attack-1", "req-attack-2"].forEach(function (id) {
    const field = document.getElementById(id);
    if (field) field.value = "";
  });
  const said = document.getElementById("req-said");
  if (said) said.textContent = "";
  paintRequest();
}

// one screen, three steps: the list that is showing is the step you are on
function paintRequest() {
  const step = request.step;
  const detailed = request.type === "detailed";

  const line = document.getElementById("req-step");
  if (line) line.textContent = REQUEST_STEPS[step] || REQUEST_STEPS[1];

  const cats = document.getElementById("req-cats");
  const types = document.getElementById("req-types");
  const form = document.getElementById("req-form");
  const attacks = document.getElementById("req-attack-fields");
  if (cats) cats.hidden = step !== 1;
  if (types) types.hidden = step !== 2;
  if (form) form.hidden = step !== 3;
  if (attacks) attacks.hidden = !detailed;

  const about = document.getElementById("req-about");
  if (about) about.placeholder = detailed ? "description" : "basic info";

  document.querySelectorAll("#req-cats .req-card").forEach(function (card) {
    card.classList.toggle("is-picked", card.dataset.cat === request.category);
  });
  document.querySelectorAll("#req-types .req-card").forEach(function (card) {
    card.classList.toggle("is-picked", card.dataset.type === request.type);
  });
}

function stepBack() {
  if (request.step > 1) {
    request.step -= 1;
    paintRequest();
    return;
  }
  go("chars");
}

function sendRequest(event) {
  event.preventDefault();
  const name = document.getElementById("req-name").value.trim();
  const about = document.getElementById("req-about").value.trim();
  const first = document.getElementById("req-attack-1").value.trim();
  const second = document.getElementById("req-attack-2").value.trim();
  const said = document.getElementById("req-said");
  const detailed = request.type === "detailed";

  if (!name) {
    said.textContent = "* a request needs a name.";
    return;
  }
  if (!about) {
    said.textContent = detailed
      ? "* what are they like? give them a description."
      : "* tell the shopkeeper who they are first.";
    return;
  }
  if (detailed && (!first || !second)) {
    said.textContent = "* detailed needs two attacks, not one.";
    return;
  }

  saveRequest({
    id: newId("r"),
    category: request.category,
    type: request.type,
    name: name,
    about: about,
    attacks: detailed ? [first, second] : [],
    at: Date.now(),
  });

  said.textContent = "* " + name + " is written down. the shopkeeper will read it.";
  ["req-name", "req-about", "req-attack-1", "req-attack-2"].forEach(function (id) {
    document.getElementById(id).value = "";
  });
}

document.querySelectorAll("#req-cats .req-card").forEach(function (card) {
  card.addEventListener("click", function () {
    request.category = card.dataset.cat;
    request.step = 2;
    paintRequest();
  });
});

document.querySelectorAll("#req-types .req-card").forEach(function (card) {
  card.addEventListener("click", function () {
    request.type = card.dataset.type;
    request.step = 3;
    paintRequest();
  });
});

(function wireRequest() {
  const form = document.getElementById("req-form");
  if (form) form.addEventListener("submit", sendRequest);
  const back = document.getElementById("req-back");
  if (back) back.addEventListener("click", stepBack);
})();

/* ---------- admin mode ---------- */

// three taps on rouxls in the characters screen is the back door: it turns the
// fan requests button on for this phone, and three more turn it off again
const ADMIN_KEY = "uwu-admin";

function isAdmin() {
  try {
    return window.localStorage.getItem(ADMIN_KEY) === "on";
  } catch (error) {
    return false;
  }
}

function setAdmin(on) {
  try {
    if (on) window.localStorage.setItem(ADMIN_KEY, "on");
    else window.localStorage.removeItem(ADMIN_KEY);
  } catch (error) {
    /* no storage here, admin mode lasts the visit only */
  }
  paintAdmin();
}

function paintAdmin() {
  const button = document.querySelector('[data-action="fan"]');
  if (button) button.hidden = !isAdmin();
  const write = document.querySelector(".mail-write");
  if (write) write.hidden = !isAdmin();
}

let rouxlsTaps = 0;
let rouxlsTimer = 0;

function tapRouxls() {
  rouxlsTaps += 1;
  window.clearTimeout(rouxlsTimer);
  rouxlsTimer = window.setTimeout(function () {
    rouxlsTaps = 0;
  }, 1200);
  if (rouxlsTaps >= 3) {
    rouxlsTaps = 0;
    window.clearTimeout(rouxlsTimer);
    setAdmin(!isAdmin());
  }
}

/* ---------- mail ---------- */

const MAIL_KEY = "uwu-mail";
const UPLOAD_HOST = "https://rouxls-vs-king-rooms.onrender.com";

const letter = { to: "all", requestId: null, requestName: null, file: null, preview: null };

function newId(prefix) {
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function readMail() {
  try {
    const raw = window.localStorage.getItem(MAIL_KEY);
    const saved = raw ? JSON.parse(raw) : null;
    if (Array.isArray(saved)) return saved;
  } catch (error) {
    /* no storage here, nothing is kept */
  }
  return [];
}

function saveMail(list) {
  try {
    window.localStorage.setItem(MAIL_KEY, JSON.stringify(list));
  } catch (error) {
    /* the mail just will not stick */
  }
}

function requestById(id) {
  return (
    readRequests().filter(function (req) {
      return req.id === id;
    })[0] || null
  );
}

function markAnswered(id) {
  const list = readRequests();
  const found = list.filter(function (req) {
    return req.id === id;
  })[0];
  if (!found) return;
  found.answered = true;
  try {
    window.localStorage.setItem(REQUEST_KEY, JSON.stringify(list));
  } catch (error) {
    /* the flag just will not stick */
  }
}

// everyone, then one row per request: picking one replaces the other, because
// a mail leaves for one place only
function mailRecipients() {
  const list = [{ id: "all", name: "everyone", note: "every requester on this phone" }];
  readRequests().forEach(function (req) {
    if (!req.id) return;
    list.push({
      id: req.id,
      name: req.name || "unnamed request",
      note: req.type === "detailed" ? "a detailed request" : "a simple request",
    });
  });
  return list;
}

function renderMail() {
  paintAdmin();
  const list = document.getElementById("mail-list");
  const empty = document.getElementById("mail-empty");
  if (!list) return;
  const mail = readMail().slice().reverse();
  list.textContent = "";
  if (empty) empty.hidden = mail.length > 0;

  mail.forEach(function (item) {
    const row = document.createElement("li");
    row.className = "mail-row";

    const head = document.createElement("div");
    head.className = "mail-head";
    const to = document.createElement("span");
    to.className = "mail-to";
    const target = item.to === "all" ? "everyone" : item.requestName || "a requester";
    to.textContent = "to " + target;
    head.appendChild(to);

    const when = document.createElement("span");
    when.className = "mail-when";
    when.textContent = new Date(item.at || Date.now()).toLocaleDateString();
    head.appendChild(when);
    row.appendChild(head);

    if (item.body) {
      const body = document.createElement("p");
      body.className = "mail-body";
      body.textContent = item.body;
      row.appendChild(body);
    }

    if (item.att && item.att.url) {
      // the link itself is never written out: the picture is the attachment
      const frame = document.createElement("div");
      frame.className = "mail-att";
      const img = document.createElement("img");
      img.src = item.att.url;
      img.alt = item.att.name || "attachment";
      img.loading = "lazy";
      img.decoding = "async";
      img.draggable = false;
      frame.appendChild(img);
      const tag = document.createElement("span");
      tag.className = "mail-att-name";
      tag.textContent = item.att.name || "picture";
      frame.appendChild(tag);
      row.appendChild(frame);
    }

    list.appendChild(row);
  });
}

function paintLetter() {
  const list = document.getElementById("mail-to");
  if (!list) return;
  list.textContent = "";
  mailRecipients().forEach(function (who) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "opt req-card mail-pick" + (who.id === letter.to ? " is-picked" : "");

    const name = document.createElement("span");
    name.className = "req-name";
    name.textContent = who.name;

    const note = document.createElement("span");
    note.className = "req-note";
    note.textContent = who.note;
    button.appendChild(name);
    button.appendChild(note);

    button.addEventListener("click", function () {
      letter.to = who.id;
      letter.requestId = who.id === "all" ? null : who.id;
      letter.requestName = who.id === "all" ? null : who.name;
      paintLetter();
    });
    list.appendChild(button);
  });

  const preview = document.getElementById("letter-preview");
  const attName = document.getElementById("letter-att-name");
  if (preview && attName) {
    if (letter.preview) {
      preview.hidden = false;
      preview.src = letter.preview;
      attName.textContent = letter.file ? letter.file.name || "picture" : "";
    } else {
      preview.hidden = true;
      preview.removeAttribute("src");
      attName.textContent = "";
    }
  }
}

function openLetter(options) {
  const opts = options || {};
  letter.to = opts.requestId || "all";
  letter.requestId = opts.requestId || null;
  letter.requestName = opts.requestName || null;
  letter.file = null;
  if (letter.preview) {
    URL.revokeObjectURL(letter.preview);
    letter.preview = null;
  }
  const body = document.getElementById("letter-body");
  if (body) body.value = "";
  const said = document.getElementById("letter-said");
  if (said) said.textContent = "";
  const input = document.getElementById("letter-input");
  if (input) input.value = "";
  paintLetter();
  go("letter");
}

// the picture goes to catbox and only its link comes back: the phone keeps the
// preview, not the file, so a mailbox never eats the storage on this device
async function uploadToCatbox(file) {
  try {
    const res = await fetch(
      UPLOAD_HOST + "/upload?name=" + encodeURIComponent(file.name || "picture"),
      {
        method: "POST",
        headers: { "content-type": file.type || "application/octet-stream" },
        body: file,
      }
    );
    const data = await res.json();
    if (data && data.ok && data.url) return data.url;
    return null;
  } catch (error) {
    return null;
  }
}

async function sendLetter(event) {
  event.preventDefault();
  const said = document.getElementById("letter-said");
  if (!said) return;
  if (!isAdmin()) {
    said.textContent = "* only the shopkeeper sends mail.";
    return;
  }

  const body = document.getElementById("letter-body").value.trim();
  if (!body && !letter.file) {
    said.textContent = "* write something, or attach a picture.";
    return;
  }

  let att = null;
  if (letter.file) {
    said.textContent = "* handing the picture to the cat...";
    const url = await uploadToCatbox(letter.file);
    if (!url) {
      said.textContent = "* the cat did not take it. try again in a moment.";
      return;
    }
    att = { url: url, name: letter.file.name || "picture", type: letter.file.type || "" };
  }

  const mail = readMail();
  mail.push({
    id: newId("m"),
    to: letter.requestId || "all",
    requestName: letter.requestName || null,
    body: body,
    att: att,
    at: Date.now(),
  });
  saveMail(mail);
  if (letter.requestId) markAnswered(letter.requestId);

  letter.file = null;
  if (letter.preview) {
    URL.revokeObjectURL(letter.preview);
    letter.preview = null;
  }
  const input = document.getElementById("letter-input");
  if (input) input.value = "";
  document.getElementById("letter-body").value = "";
  said.textContent = "* sent.";
  paintLetter();
  window.setTimeout(function () {
    if (state.screen === "letter") {
      renderMail();
      go("mail");
    }
  }, 700);
}

function removeRequest(id) {
  const list = readRequests().filter(function (req) {
    return req.id !== id;
  });
  try {
    window.localStorage.setItem(REQUEST_KEY, JSON.stringify(list));
  } catch (error) {
    /* the list just will not stick */
  }
  renderFan();
}

function renderFan() {
  paintAdmin();
  if (!isAdmin()) return;
  const list = document.getElementById("fan-list");
  const said = document.getElementById("fan-said");
  if (!list) return;
  const requests = readRequests().slice().reverse();
  list.textContent = "";
  if (said) said.textContent = requests.length ? "" : "* no requests yet.";

  requests.forEach(function (req) {
    const row = document.createElement("li");
    row.className = "fan-row";

    const head = document.createElement("div");
    head.className = "fan-head";
    const name = document.createElement("span");
    name.className = "fan-name";
    name.textContent = req.name || "unnamed";
    const meta = document.createElement("span");
    meta.className = "fan-meta";
    meta.textContent = [req.category, req.type, req.answered ? "answered" : "new"]
      .filter(Boolean)
      .join(" · ");
    head.appendChild(name);
    head.appendChild(meta);
    row.appendChild(head);

    if (req.about) {
      const about = document.createElement("p");
      about.className = "fan-about";
      about.textContent = req.about;
      row.appendChild(about);
    }

    if (req.attacks && req.attacks.length) {
      const attacks = document.createElement("ul");
      attacks.className = "fan-attacks";
      req.attacks.forEach(function (attack) {
        const item = document.createElement("li");
        item.textContent = attack;
        attacks.appendChild(item);
      });
      row.appendChild(attacks);
    }

    const actions = document.createElement("div");
    actions.className = "fan-actions";

    const reply = document.createElement("button");
    reply.type = "button";
    reply.className = "opt fan-reply";
    reply.textContent = "reply";
    reply.addEventListener("click", function () {
      openLetter({ requestId: req.id, requestName: req.name });
    });
    actions.appendChild(reply);

    const drop = document.createElement("button");
    drop.type = "button";
    drop.className = "opt fan-drop";
    drop.textContent = "delete";
    drop.addEventListener("click", function () {
      removeRequest(req.id);
    });
    actions.appendChild(drop);

    row.appendChild(actions);
    list.appendChild(row);
  });
}

paintAdmin();

(function wireMail() {
  const form = document.getElementById("letter-form");
  if (form) form.addEventListener("submit", sendLetter);
  const back = document.getElementById("letter-back");
  if (back) back.addEventListener("click", function () {
    renderMail();
    go("mail");
  });
  const pick = document.getElementById("letter-file");
  const input = document.getElementById("letter-input");
  if (pick && input) pick.addEventListener("click", function () { input.click(); });
  if (input) {
    input.addEventListener("change", function () {
      const file = input.files && input.files[0];
      letter.file = file || null;
      if (letter.preview) URL.revokeObjectURL(letter.preview);
      letter.preview = file ? URL.createObjectURL(file) : null;
      paintLetter();
    });
  }
})();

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
  // the character's theme starts down the wire as soon as it is chosen, instead
  // of every theme in the game being fetched when the page opens
  if (audio && audio.warmTheme) audio.warmTheme(id);

  if (NET.online) {
    const me = NET.mine();
    if (state.picks[NET.other()] === id) return;
    if (state.picks[me] === id) return;
    state.picks[me] = id;
    NET.send("pick", { character: id });
    state.choosing = me;
    renderSelect();
    updateSelectText();
    advanceToReady();
    return;
  }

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

  if (NET.online) {
    const button = screens.ready.querySelector('[data-action="fight"]');
    const mine = NET.mine();
    if (button) button.classList.toggle("off", mine !== "p1");
    const line = document.getElementById("vote-now");
    if (line && mine !== "p1") line.textContent = "theme: p1 starts the fight";
  }
}

/* ---------- theme vote ---------- */

function themeName(id) {
  const found = CHARACTERS.filter(function (character) {
    return character.id === id;
  })[0];
  return found ? found.name : id;
}

// the fight uses the players' own soundtracks: one vote, both votes side by
// side, or "both" meaning each fighter's own theme — never a random third one
const THEME_IDS = ["rouxls", "king", "lancer", "queen", "jevil"];

function ownTheme(player) {
  const id = state.picks[player];
  return THEME_IDS.indexOf(id) >= 0 ? id : "rouxls";
}

function resolveTheme() {
  const picks = [];
  const add = function (id) {
    if (id && id !== "both" && THEME_IDS.indexOf(id) >= 0 && picks.indexOf(id) < 0) {
      picks.push(id);
    }
  };

  if (state.themeVote.p1 === "both" || state.themeVote.p2 === "both") {
    add(ownTheme("p1"));
    add(ownTheme("p2"));
  } else {
    add(state.themeVote.p1);
    add(state.themeVote.p2);
  }

  if (!picks.length) {
    add(ownTheme("p1"));
    add(ownTheme("p2"));
  }

  return picks.join("+");
}

function describeVote() {
  const a = state.themeVote.p1;
  const b = state.themeVote.p2;
  if (a === "both" || b === "both") return "both — each player's own theme";
  if (a && b) return a === b ? themeName(a) : themeName(a) + " + " + themeName(b);
  if (a || b) return themeName(a || b);
  return "no votes — your own themes";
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
    if (NET.online && row.dataset.player !== NET.mine()) return;
    state.themeVote[row.dataset.player] = button.dataset.theme;
    if (NET.online) NET.send("vote", { theme: button.dataset.theme });
    renderThemeVote();
  });
});

/* ---------- grazing (lobby rule) ---------- */

const GRAZE_TEXT = {
  on: "graze: on — both sides earn tp",
  b: "graze: b — only the grazer earns tp",
  off: "graze: off — nobody earns tp",
};

function renderGraze() {
  document.querySelectorAll("#graze-pick .gopt").forEach(function (button) {
    button.classList.toggle("gsel", state.graze === button.dataset.graze);
  });
  const line = document.getElementById("graze-now");
  if (line) line.textContent = GRAZE_TEXT[state.graze] || GRAZE_TEXT.on;
}

document.querySelectorAll("#graze-pick .gopt").forEach(function (button) {
  button.addEventListener("click", function () {
    state.graze = button.dataset.graze || "on";
    if (NET.online) NET.send("graze", { mode: state.graze });
    renderGraze();
  });
});

renderGraze();

/* ---------- online wiring ---------- */

NET.on("peer", function (message) {
  state.p2InLobby = !!message.joined;
  if (state.screen === "create") renderLobby();
  if (message.joined && (state.screen === "create" || state.screen === "menu")) startSelect();

  if (!message.joined && (state.screen === "select" || state.screen === "ready" || state.screen === "fight")) {
    const line = document.getElementById("turn-text");
    if (line) line.textContent = "the other player left";
  }
});

NET.on("pick", function (message) {
  if (!message.character) return;
  state.picks[NET.other()] = message.character;
  if (state.screen === "select") {
    renderSelect();
    updateSelectText();
    advanceToReady();
  }
  if (state.screen === "ready") {
    renderReady();
    renderThemeVote();
  }
});

NET.on("graze", function (message) {
  const mode = message.mode;
  if (mode !== "on" && mode !== "b" && mode !== "off") return;
  state.graze = mode;
  renderGraze();
});

NET.on("vote", function (message) {
  if (!message.theme) return;
  state.themeVote[NET.other()] = message.theme;
  if (state.screen === "ready") renderThemeVote();
});

NET.on("fight", function (message) {
  if (!message.theme) return;
  if (message.picks) state.picks = message.picks;
  startFight(message.theme);
});

NET.on("rematch", startRematch);

function netBanner(text) {
  const el = document.getElementById("net-banner");
  if (!el) return;
  el.textContent = text || "";
  el.hidden = !text;
}

// a dropped socket used to say nothing at all while a match was running: the
// banner says it, on every screen, while the room is walked back into
NET.on("offline", function (message) {
  netBanner(message && message.gaveUp ? "connection lost" : "connection lost — reconnecting…");
});

NET.on("reconnected", function () {
  netBanner("");
  if (state.screen === "fight") renderFight();
  if (state.screen === "challenge" && typeof paintChallengeHud === "function") paintChallengeHud();
  if (state.screen === "create") renderLobby();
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

/* leave: the whole screen fades to black, the next shopkeeper fades in */
let shopFading = false;

function nextShopkeeper() {
  const stage = document.querySelector("#screen-menu .stage");
  const fade = document.getElementById("screen-fade");
  if (!stage || !fade || shopFading) return;

  shopFading = true;
  fade.classList.add("is-on");

  setTimeout(function () {
    const second = !temShop();
    showShop(second ? "tem" : "sunset");

    typeLine(document.getElementById("menu-line"), shopSays("welcome"));

    if (second) audio.shop();
    else audio.menu();

    setTimeout(function () {
      fade.classList.remove("is-on");
    }, 320);

    setTimeout(function () {
      shopFading = false;
    }, 1900);
  }, 1500);
}

// a rematch keeps the room: one tap on either phone and both players are back
// in character select, no code to make or type again
function startRematch() {
  if (state.screen !== "win") return;
  state.ko = false;
  state.picks = { p1: null, p2: null };
  state.themeVote = { p1: null, p2: null };
  state.fightTheme = null;
  state.spectate = null;
  go("select");
}

function act(action) {
  if (action === "create") {
    createRoom();
    return;
  }
  if (action === "leave") {
    nextShopkeeper();
    return;
  }
  if (action === "back") {
    if (NET.online) {
      NET.close();
      state.room = null;
    }
    go("menu");
  }
  if (action === "characters") go("chars");
  if (action === "request") go("request");
  if (action === "mail") go("mail");
  if (action === "write") {
    if (!isAdmin()) return;
    openLetter();
    return;
  }
  if (action === "fan") {
    if (!isAdmin()) return;
    renderFan();
    go("fan");
    return;
  }
  if (action === "achievements") go("ach");
  if (action === "gacha") {
    if (!soundUnlocked()) {
      typeLine(codeLine(), shopSays("gacha"));
      return;
    }
    paintGrooms();
    go("grooms");
    return;
  }
  if (action === "gacha-rooms") {
    paintGrooms();
    go("grooms");
    return;
  }
  if (action === "room-sound") {
    if (!soundUnlocked()) {
      const line = document.getElementById("groom-now");
      if (line) line.textContent = shopSays("sound");
      return;
    }
    renderSound();
    go("sound");
    return;
  }
  if (action === "rematch") {
    if (NET.online) NET.send("rematch");
    startRematch();
    return;
  }
  if (action === "start") go("select");
  if (action === "fight") {
    if (NET.online) {
      if (NET.mine() !== "p1") {
        const line = document.getElementById("vote-now");
        if (line) line.textContent = "theme: waiting for p1 to start";
        return;
      }
      const theme = resolveTheme();
      NET.send("fight", { theme: theme, picks: state.picks });
      startFight(theme);
      return;
    }
    startFight();
  }
  if (action === "menu") {
    if (NET.online) NET.close();
    state.p2InLobby = false;
    state.picks = { p1: null, p2: null };
    state.themeVote = { p1: null, p2: null };
    state.fightTheme = null;
    state.ko = false;
    state.room = null;
    state.spectate = null;
    go("menu");
  }
}

/* ---------- room code typing ---------- */

/* ---------- no downloading ---------- */

(function lockAssets() {
  document.addEventListener("contextmenu", function (event) {
    event.preventDefault();
  });

  document.addEventListener("dragstart", function (event) {
    event.preventDefault();
  });

  document.addEventListener("selectstart", function (event) {
    if (event.target && event.target.tagName === "INPUT") return;
    event.preventDefault();
  });
})();

(function wireRoomInput() {
  const input = document.getElementById("room-code-input");
  if (!input) return;
  input.addEventListener("input", function () {
    input.value = input.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4);
    if (input.value.length === 4) joinRoom(input.value);
  });
  input.addEventListener("keydown", function (event) {
    if (event.key !== "Enter") return;
    event.preventDefault();
    event.stopPropagation();
    joinRoom(input.value);
  });

  input.addEventListener("focus", function () {
    typeLine(codeLine(), shopSays("codeAsk"));
  });

  input.addEventListener("blur", function () {
    typeLine(codeLine(), shopSays("welcome"));
  });
})();

window.addEventListener("keydown", function (event) {
  if (state.screen === "boot") return;
  if (state.mini) return;
  // typing a request is not arrow-key navigation: leave the fields alone
  if (event.target && (event.target.tagName === "INPUT" || event.target.tagName === "TEXTAREA")) return;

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
    const panel = document.getElementById("ach-panel");
    if (state.screen === "ach" && panel && panel.classList.contains("is-on")) {
      closeAchPanel();
      return;
    }
    if (state.screen !== "menu") go("menu");
  }
});
