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
  {
    id: "spamton",
    name: "spamton",
    src: "assets/spamton/icon.png",
    theme: "spamton",
  },
  // rudinn and hathy fight as one: one card, one soundtrack, both of them on it
  {
    id: "duo",
    name: "the king's duo",
    src: "assets/duo/icon-square.png",
    theme: "duo",
    sprite: true,
  },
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
  ach: document.getElementById("screen-ach"),
  room: document.getElementById("screen-room"),
  select: document.getElementById("screen-select"),
  ready: document.getElementById("screen-ready"),
  intro: document.getElementById("screen-intro"),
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
  roomTrip: false,
  introPlaying: false,
  introLock: false,
};

// the one intro that may be running; every new battle goes through it again
var introRun = null;

/* ---------- screens ---------- */

function go(name) {
  // walking anywhere but into the fight abandons the intro still playing
  if (introRun && name !== "intro" && name !== "fight") cancelBattleIntro();
  const current = document.querySelector(".screen.is-on");
  const next = screens[name];
  if (!next || next === current) return;

  if (current) current.classList.remove("is-on");
  state.screen = name;
  next.classList.add("is-on");
  enter(name);
  if (name === "menu") {
    paintAnnBadge();
    requestAnimationFrame(paintMenuMore);
  }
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
  {
    id: "man",
    name: "Well, There Is a Man Here.",
    icon: "assets/room-tree.png",
    bio: "find the room inbetween",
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
// keeps the same voice as the welcome they greet you with. the third one only
// moves in after the hyperlink, and he never stops selling
const SPAM_LINES = [
  "HEY HEY!! WELCOME TO THE [[NUMBER ONE]] SHOP!!",
  "YOU LOOK LIKE A [[BIG SHOT]] IN THE MAKING!!",
  "DON'T MISS THIS [[LIMITED TIME]] OFFER!!",
  "ONLY TODAY!! ONLY FOR [[YOU]]!!",
  "MY FRIEND, YOU'RE ABOUT TO MAKE A [[GREAT DEAL]]!!",
  "CLICK THAT BUTTON!! IT'S [[100% FREE]]!!",
  "I CAN SEE THE [[PROFIT]] ALREADY!!",
  "WHAT ARE YOU WAITING FOR?! THE [[DEAL]] WON'T WAIT!!",
  "WELCOME TO THE WORLD OF [[FREEDOM]]!!",
  "YOU AND ME? WE'RE GOING TO BE [[VERY RICH]]!!",
];

// the menu remembers the secret act, and then remembers the deal itself
const SPAM_KEY = "uwu-unlocked";
const SPAM_REPLACED_KEY = "uwu-spam-replaced";
const SPAM_DEAL_KEY = "uwu-spam-deal";

const SHOP = {
  sunset: {
    welcome: "* The sunset... It's breathtaking, isn't it?",
    codeAsk: "* A code...? You have one of those?",
    codeShort: "* That's not whole yet... a code needs four.",
    knocking: function (code) {
      return "* Knocking on " + code + "... let's see who answers.";
    },
    noRoom: "* Nobody answered... there's no room like that.",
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
  },
  // spamton: all caps, all sales, all the time
  spam: {
    welcome: function () {
      return SPAM_LINES[Math.floor(Math.random() * SPAM_LINES.length)];
    },
    codeAsk: "ENTER THE [[Code]]!! FOUR [[Digits]]!! DON'T BE SHY!!",
    codeShort: "THAT'S NOT A [[Valid Code]]!! FOUR!! FOUR [[Digits]]!!",
    knocking: function (code) {
      return "KNOCK KNOCK!! [[Calling]] " + code + "!! PICK UP, [[Friend]]!!";
    },
    noRoom: "NOBODY HOME?! [[404]]!! WRONG [[Door]]!!",
  },
};

function temShop() {
  const stage = document.querySelector("#screen-menu .stage");
  return !!(stage && stage.classList.contains("shop-2"));
}

function spamShopOn() {
  const stage = document.querySelector("#screen-menu .stage");
  return !!(stage && stage.classList.contains("shop-spam"));
}

// the tem stall, or the tycoon who bought it out from under her
function stallIsTem() {
  const stage = document.querySelector("#screen-menu .stage");
  return !!(
    stage && (stage.classList.contains("shop-2") || stage.classList.contains("shop-spam"))
  );
}

function spamShopUnlocked() {
  try {
    return window.localStorage.getItem(SPAM_KEY) === "spamton";
  } catch (error) {
    return false;
  }
}

function spamFlag(key) {
  try {
    return window.localStorage.getItem(key) === "1";
  } catch (error) {
    return false;
  }
}

function setSpamFlag(key) {
  try {
    window.localStorage.setItem(key, "1");
  } catch (error) {
    /* private mode: the shop just will not remember it */
  }
}

// temmy's stall is spamton's once the hyperlink has been used; pink's is pink's
function shopFor(which) {
  return which === "tem" && spamShopUnlocked() ? "spam" : which;
}

function shopSays(key, arg) {
  const voice = spamShopOn()
    ? SHOP.spam
    : SHOP[temShop() ? "tem" : "sunset"];
  const line = voice[key] || voice.welcome;
  return typeof line === "function" ? line(arg) : line;
}

// whichever stall is standing behind the menu right now
function showShop(which, arriving) {
  const stage = document.querySelector("#screen-menu .stage");
  const video = document.getElementById("shop-video");
  const image = document.getElementById("shop-image");
  const spamVideo = document.getElementById("spam-video");
  if (!stage || !video || !image) return;
  const tem = which === "tem";
  const spam = which === "spam";
  // before your first win she has her old stall; after it, the money one
  const rich = tem && winsOf(readWins()) >= 1;
  const art = rich ? "assets/shop-rich.webp" : "assets/shop2.webp";
  stage.classList.toggle("shop-2", tem);
  stage.classList.toggle("shop-rich", rich);
  stage.classList.toggle("shop-spam", spam);
  if (image.getAttribute("src") !== art) image.src = art;
  video.classList.toggle("is-hidden", tem || spam);
  image.classList.toggle("is-hidden", !tem);
  if (spamVideo) spamVideo.classList.toggle("is-hidden", !spam);
  if (tem || spam) {
    video.pause();
  } else {
    video.muted = true;
    const p = video.play();
    if (p && p.catch) p.catch(function () {});
  }
  if (spam && spamVideo) {
    // his stall is a cover loop: it only stops looping while the replacement
    // video is playing, so it can hand over to the shop floor when it ends
    if (spamVideo.getAttribute("src") !== "assets/spamton/shop.mp4") {
      spamVideo.src = "assets/spamton/shop.mp4";
    }
    spamVideo.loop = !arriving;
    spamVideo.muted = true;
    if (!arriving) spamVideo.currentTime = 0;
    const played = spamVideo.play();
    if (played && played.catch) played.catch(function () {});
  } else if (spamVideo) {
    spamVideo.pause();
  }
  paintShopLanguage(spam);
}

// the shop floor's own words. the buttons keep their work, just not their names
function paintShopLanguage(spam) {
  const menu = document.getElementById("screen-menu");
  const create = document.querySelector('#screen-menu .menu-choice[data-action="create"]');
  const chars = document.querySelector('#screen-menu .menu-choice[data-action="characters"]');
  const leave = document.querySelector("#screen-menu .menu-leave");
  const code = document.getElementById("room-code-input");
  const deal = document.getElementById("menu-deal");

  if (menu) menu.classList.toggle("shop-spam", !!spam);
  if (create) create.textContent = spam ? "[[Local Singles In Your Lobby]]" : "create lobby";
  if (chars) chars.textContent = spam ? "[[Playable Puppets]]" : "characters";
  if (leave) leave.textContent = spam ? "ESCAPE" : "leave";
  if (code) code.placeholder = spam ? "[[100% Free Source Code]]" : "CODE";
  // the deal is a one-time offer: once it has been taken, the button is gone
  if (deal) deal.hidden = !spam || spamFlag(SPAM_DEAL_KEY);
  if (spam) spamLeaveTaps = 0;
}

/* ---------- spamton's stall ---------- */

let spamLeaveTaps = 0;
let spamArriving = false;
let dealPlaying = false;
let dealWatch = 0;

// the first time his stall stands where temmy's did, the replacement video is
// the whole shop: no buttons, no music, just him moving in
function playSpamArrival() {
  const menu = document.getElementById("screen-menu");
  const video = document.getElementById("spam-video");
  const line = document.getElementById("menu-line");
  if (!video) return;

  spamArriving = true;
  if (menu) menu.classList.add("is-busy");
  showShop("spam", true);
  if (line) {
    clearInterval(state.typing);
    line.dataset.full = "";
    line.typedAfter = null;
    line.textContent = "";
  }
  audio.stopMusic();

  let done = false;
  function finish() {
    if (done) return;
    done = true;
    clearTimeout(watch);
    video.onended = null;
    spamArriving = false;
    setSpamFlag(SPAM_REPLACED_KEY);
    if (menu) menu.classList.remove("is-busy");
    showShop("spam");
    typeLine(document.getElementById("menu-line"), shopSays("welcome"));
    audio.spamShop();
  }

  // if the clip will not play at all, the stall still opens for business
  const watch = setTimeout(finish, 21000);
  video.onended = finish;
  const played = video.play();
  if (played && played.catch) played.catch(finish);
}

// ESCAPE is not an exit: the deal is still on the table
function spamLeave() {
  const line = codeLine();
  spamLeaveTaps += 1;
  if (spamLeaveTaps === 1) {
    typeLine(
      line,
      "WAIT!! DON'T CLICK [[Close Window (X)]]!! YOU'LL MISS OUT ON [[Unbelievable Deals]]!!"
    );
    return;
  }
  typeLine(
    line,
    "DON'T FORGET TO [Like and Subscribe] FOR MORE [Hyperlink Blocked]!",
    leaveSpamShop
  );
}

// the second try really does close the window: black, then pink's stall
function leaveSpamShop() {
  const fade = document.getElementById("screen-fade");
  const menu = document.getElementById("screen-menu");
  if (menu) menu.classList.add("is-busy");
  if (!fade) {
    nextShopkeeper();
    return;
  }
  fade.classList.add("is-on");
  setTimeout(function () {
    if (state.roomTrip) return;
    showShop("sunset");
    typeLine(document.getElementById("menu-line"), shopSays("welcome"));
    audio.menu();
    if (menu) menu.classList.remove("is-busy");
    setTimeout(function () {
      fade.classList.remove("is-on");
    }, 320);
  }, 1200);
}

// OUR DEAL: the keygen plays over the shop, the shop's music gets out of its way
function startOurDeal() {
  const menu = document.getElementById("screen-menu");
  const stage = document.querySelector("#screen-menu .stage");
  const video = document.getElementById("spam-video");
  const line = document.getElementById("menu-line");
  if (!video || !stage || !menu) return;
  if (!spamShopOn() || spamFlag(SPAM_DEAL_KEY)) return;

  dealPlaying = true;
  menu.classList.add("is-busy");
  audio.stopMusic();
  video.onended = null;
  video.loop = false;
  video.muted = false;
  video.volume = 0.9;
  video.src = "assets/spamton/keygen.mp4";
  video.currentTime = 0;
  video.onended = finishOurDeal;
  const played = video.play();
  if (played && played.catch) played.catch(finishOurDeal);
  typeLine(line, "KEYGEN");
  dealWatch = setTimeout(finishOurDeal, 33000);
}

function finishOurDeal() {
  if (!dealPlaying) return;
  dealPlaying = false;
  clearTimeout(dealWatch);

  const video = document.getElementById("spam-video");
  const line = document.getElementById("menu-line");
  if (video) {
    video.onended = null;
    video.muted = true;
    video.loop = true;
    video.src = "assets/spamton/shop.mp4";
    video.currentTime = 0;
    const played = video.play();
    if (played && played.catch) played.catch(function () {});
  }
  // the stall stays closed until the blackout has come and gone. the offer is
  // spent: the button does not come back, and the attack it bought is
  // remembered for later
  setSpamFlag(SPAM_DEAL_KEY);
  const deal = document.getElementById("menu-deal");
  if (deal) deal.hidden = true;

  // keygen over, the stall's own track picks up again, and only in his shop
  audio.spamShop();

  typeLine(
    line,
    "[[DEAL]] GONE [RIGHT]? for you to watch me [[GLIMMER]]",
    blackoutSpamShop
  );
}

// the screen goes black, and the shop is exactly where it was
function blackoutSpamShop() {
  const fade = document.getElementById("screen-fade");
  const menu = document.getElementById("screen-menu");
  if (!fade) {
    if (menu) menu.classList.remove("is-busy");
    return;
  }
  fade.classList.add("is-on");
  setTimeout(function () {
    typeLine(document.getElementById("menu-line"), shopSays("welcome"));
    if (menu) menu.classList.remove("is-busy");
    fade.classList.remove("is-on");
  }, 1200);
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
    // once you have a win, temmie's stall is the one you walk back into. if
    // the hyperlink has been used, the tycoon is still moving in
    const which = shopFor(winsOf(readWins()) >= 1 ? "tem" : "sunset");
    if (which === "spam" && !spamFlag(SPAM_REPLACED_KEY)) playSpamArrival();
    else {
      showShop(which);
      typeLine(document.getElementById("menu-line"), shopSays("welcome"));
    }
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
    // the versus sting is fetched and decoded before anyone can press begin
    introAudio();
  }
  if (name === "fight") renderFight();

  if (name === "win") return;
  if (name === "fight" || name === "challenge") {
    audio.fight(state.fightTheme || "alt");
    return;
  }
  if (name === "menu") {
    if (spamArriving) audio.stopMusic();
    else if (spamShopOn()) audio.spamShop();
    else if (temShop()) audio.shop();
    else audio.menu();
    return;
  }
  // the character list and the announcement board are still the stall: the
  // music carries on under them instead of being cut at the door
  if (name === "chars" || name === "mail" || name === "letter") return;
  // every other button leaves the stall behind: walk off the menu and the
  // music stops where it is instead of running on under the next screen
  if (audio.stopPreview) audio.stopPreview();
  audio.stopMusic();
}

/* ---------- typewriter ---------- */

// types a line out one character at a time; the optional done call runs when
// the last character lands (or when a tap on the box hurries it along)
function typeLine(element, text, done) {
  clearInterval(state.typing);
  element.dataset.full = text;
  element.textContent = "";
  element.typedAfter = typeof done === "function" ? done : null;
  let index = 0;
  state.typing = setInterval(function () {
    index += 1;
    element.textContent = text.slice(0, index);
    if (index < text.length) return;
    clearInterval(state.typing);
    const after = element.typedAfter;
    element.typedAfter = null;
    if (after) after();
  }, 45);
}

function finishTyping(element) {
  if (!element || !element.dataset.full) return;
  clearInterval(state.typing);
  element.textContent = element.dataset.full;
  const after = element.typedAfter;
  element.typedAfter = null;
  if (after) after();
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

  // his stall sells one puppet and one puppet only: no request tab, no roster
  const menu = document.getElementById("screen-menu");
  const spamOnly = !!(menu && menu.classList.contains("shop-spam"));

  // the request tab always sits at the top of the character list: a big plus
  // with its name beside it, no frame around either
  if (!spamOnly) {
    const ask = document.createElement("button");
    ask.type = "button";
    ask.className = "rchar req-tab";
    ask.setAttribute("aria-label", "request a character");
    const plus = document.createElement("span");
    plus.className = "req-plus";
    plus.textContent = "+";
    const askLabel = document.createElement("span");
    askLabel.className = "cname";
    askLabel.textContent = "Request a character";
    ask.appendChild(plus);
    ask.appendChild(askLabel);
    ask.addEventListener("click", function () {
      resetRequest();
      go("request");
    });
    roster.appendChild(ask);
  }

  const list = spamOnly
    ? CHARACTERS.filter(function (character) {
        return character.id === "spamton";
      })
    : CHARACTERS;

  list.forEach(function (character) {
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
  const field = document.getElementById("req-text");
  if (field) field.value = "";
  const said = document.getElementById("req-said");
  if (said) said.textContent = "";
}

// one box, one thought: the whole request is whatever is written in it
function sendRequest(event) {
  event.preventDefault();
  const field = document.getElementById("req-text");
  const said = document.getElementById("req-said");
  if (!field || !said) return;

  const text = field.value.trim();
  if (!text) {
    said.textContent = "* write down who you want to see.";
    return;
  }

  saveRequest({
    id: newId("r"),
    name: "",
    about: text,
    category: null,
    type: "simple",
    attacks: [],
    at: Date.now(),
  });

  field.value = "";
  said.textContent = "* written down. the shopkeeper will read it.";
}

(function wireRequest() {
  const form = document.getElementById("req-form");
  if (form) form.addEventListener("submit", sendRequest);
  const back = document.getElementById("req-back");
  if (back) {
    back.addEventListener("click", function () {
      go("chars");
    });
  }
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

// only the shopkeeper's phone shows the delete button; the board itself is a
// local list, so dropping a post is just writing the list back without it
function deleteMail(post) {
  const list = readMail().filter(function (entry) {
    return post.id ? entry.id !== post.id : entry.at !== post.at;
  });
  saveMail(list);
  paintAnnBadge();
  renderMail();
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

/* ---------- announcements ---------- */
// the board is the shopkeeper's; a small ! on the menu button waits until the
// board has actually been opened, and the phone can ask for a real notification
const ANN_SEEN_KEY = "uwu-ann-seen";
const ANN_NOTIFY_KEY = "uwu-ann-notify";

function latestPost() {
  const list = readMail();
  return list.length ? list[list.length - 1] : null;
}

function postKey(post) {
  if (!post) return "";
  return post.id || String(post.at || "");
}

function seenPost() {
  try {
    return window.localStorage.getItem(ANN_SEEN_KEY) || "";
  } catch (error) {
    return "";
  }
}

function paintAnnBadge() {
  const badge = document.getElementById("ann-badge");
  if (!badge) return;
  const latest = latestPost();
  badge.hidden = !latest || postKey(latest) === seenPost();
}

function markAnnSeen() {
  const latest = latestPost();
  if (!latest) return;
  try {
    window.localStorage.setItem(ANN_SEEN_KEY, postKey(latest));
  } catch (error) {
    /* the badge will just come back */
  }
  paintAnnBadge();
}

function annNotifyOn() {
  try {
    return window.localStorage.getItem(ANN_NOTIFY_KEY) === "on";
  } catch (error) {
    return false;
  }
}

function paintAnnNotify() {
  const button = document.getElementById("ann-notify");
  if (!button) return;
  if (!("Notification" in window)) {
    button.hidden = true;
    return;
  }
  const on = annNotifyOn() && Notification.permission === "granted";
  button.textContent = on ? "notifications on" : "receive notifications for updates";
  button.classList.toggle("is-on", on);
}

function askAnnNotify() {
  if (!("Notification" in window)) return;
  if (annNotifyOn() && Notification.permission === "granted") {
    try {
      window.localStorage.removeItem(ANN_NOTIFY_KEY);
    } catch (error) {
      /* nothing to remember it with */
    }
    paintAnnNotify();
    return;
  }
  const asked = Notification.requestPermission();
  if (asked && asked.then) {
    asked.then(function (result) {
      try {
        if (result === "granted") window.localStorage.setItem(ANN_NOTIFY_KEY, "on");
      } catch (error) {
        /* the phone will ask again next time */
      }
      paintAnnNotify();
    });
  }
}

function notifyAnnouncement(text) {
  if (!annNotifyOn()) return;
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  try {
    new Notification("new announcement", {
      body: (text || "").slice(0, 120),
      icon: "assets/room-tree.png",
    });
  } catch (error) {
    /* phones that only allow notifications from a service worker */
  }
}

function renderMail() {
  paintAdmin();
  paintAnnNotify();
  markAnnSeen();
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

    if (isAdmin()) {
      const actions = document.createElement("div");
      actions.className = "fan-actions";
      const drop = document.createElement("button");
      drop.type = "button";
      drop.className = "opt fan-drop";
      drop.textContent = "delete";
      drop.addEventListener("click", function () {
        deleteMail(item);
      });
      actions.appendChild(drop);
      row.appendChild(actions);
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

  // an announcement goes to everyone, so it has no send-to step; a reply keeps
  // the one name it is answering and says whose it is
  const head = document.querySelector("#screen-letter .title");
  if (head) {
    head.textContent = opts.requestName
      ? "reply to " + opts.requestName
      : "write an announcement";
  }
  const toLabel = document.querySelector("#screen-letter .req-step");
  if (toLabel) toLabel.hidden = !opts.requestId;
  const toList = document.getElementById("mail-to");
  if (toList) toList.hidden = !opts.requestId;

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

  const replyTo = letter.requestId;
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
  notifyAnnouncement(body);
  paintAnnBadge();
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
  // a reply goes back to the board; a fresh announcement goes back to the menu
  // with its ! still waiting, because the board has not been opened yet
  window.setTimeout(function () {
    if (state.screen !== "letter") return;
    if (replyTo) {
      renderMail();
      go("mail");
      return;
    }
    paintAnnBadge();
    go("menu");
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
    name.textContent = req.name || "a character request";
    const meta = document.createElement("span");
    meta.className = "fan-meta";
    meta.textContent = [
      req.category,
      req.type === "detailed" ? "detailed" : null,
      req.answered ? "answered" : "new",
    ]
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
paintAnnBadge();
paintAnnNotify();

(function wireMail() {
  const form = document.getElementById("letter-form");
  if (form) form.addEventListener("submit", sendLetter);
  const notify = document.getElementById("ann-notify");
  if (notify) notify.addEventListener("click", askAnnNotify);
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
const THEME_IDS = ["rouxls", "king", "lancer", "queen", "jevil", "duo"];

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
    // the room took over the fade while this was waiting: leave it alone
    if (state.roomTrip) return;
    // pink and the tem stall trade places, but the tem stall may be spamton's
    // now, and his first appearance is a whole video of its own
    const next = shopFor(stallIsTem() ? "sunset" : "tem");
    if (next === "spam" && !spamFlag(SPAM_REPLACED_KEY)) {
      playSpamArrival();
    } else {
      showShop(next);
      typeLine(document.getElementById("menu-line"), shopSays("welcome"));
      if (next === "spam") audio.spamShop();
      else if (next === "tem") audio.shop();
      else audio.menu();
    }

    setTimeout(function () {
      fade.classList.remove("is-on");
    }, 320);

    setTimeout(function () {
      shopFading = false;
    }, 1900);
  }, 1500);
}

/* ---------- the room inbetween ---------- */
// ten taps on leave, faster than the stall can turn over, and the room blinks:
// the screen goes black and something else is behind it. The room is a pocket
// dimension and holds five tracks; when one is full the next track opens the
// next dimension, so every track always lives in one. Each phone walks into
// each dimension once (admin mode walks back in whenever it likes)
const ROOM_KEY = "uwu-room";
// a pocket dimension holds at most five tracks; the sixth opens the next one,
// so every track in the game sits in a dimension. The room's own music is the
// room's, whichever pocket is being visited
const POCKET_SIZE = 5;
// every track, in the order the dimensions fill up: five, then a new dimension
const POCKET_TRACKS = [
  "room", "king", "queen", "jevil", "menu",
  "ult", "rouxls", "tem", "lancer", "dig",
  "gacha", "win", "spit",
];
// one line of dialogue per dimension (the first dimension keeps its own pair)
const POCKET_TEXT = [
  {
    name: "the room inbetween",
    lines: ["* (Well, there is a man here.)", "* (He offered you something.)"],
    last: "* (Then he needn't be here.)",
  },
  {
    name: "the second pocket",
    lines: ["* (The tree is still here. It has been listening.)"],
    last: "* (Then it needn't be here.)",
  },
  {
    name: "the last pocket",
    lines: ["* (The music runs out here.)"],
    last: "* (Then it needn't be here.)",
  },
];

const POCKETS = (function () {
  const out = [];
  for (let i = 0; i < POCKET_TRACKS.length; i += POCKET_SIZE) {
    const at = out.length;
    const text = POCKET_TEXT[at] || {
      name: "pocket " + (at + 1),
      lines: ["* (Another room.)"],
      last: "* (Then it needn't be here.)",
    };
    out.push({
      id: "p" + (at + 1),
      name: text.name,
      lines: text.lines,
      last: text.last,
      tracks: POCKET_TRACKS.slice(i, i + POCKET_SIZE),
    });
  }
  return out;
})();

// the room holds still for five seconds once the black lifts, so nothing can
// be mashed, and then takes one tap at a time
const ROOM_LOCK_MS = 5000;
const ROOM_TAP_GAP = 260;

let leaveTaps = [];
let roomStep = 0;
let roomLineAt = 0;
let roomBusy = false;
let roomPocket = null;
let roomLockedUntil = 0;
let roomLastTap = 0;

// the dimensions this phone has already walked into, by id
function roomsDone() {
  try {
    const raw = window.localStorage.getItem(ROOM_KEY);
    if (!raw) return [];
    // "on" is what the first room saved before there were more than one
    if (raw === "on") return ["p1"];
    return raw.split(",").filter(Boolean);
  } catch (error) {
    return [];
  }
}

function saveRoomVisit(id) {
  try {
    const done = roomsDone();
    if (done.indexOf(id) === -1) done.push(id);
    window.localStorage.setItem(ROOM_KEY, done.join(","));
  } catch (error) {
    /* this phone will not remember the room */
  }
}

// the next dimension nobody has walked into yet, or null when all are done
function nextPocket() {
  const done = roomsDone();
  for (let i = 0; i < POCKETS.length; i += 1) {
    if (done.indexOf(POCKETS[i].id) === -1) return POCKETS[i];
  }
  return null;
}


function noteLeaveTap() {
  const now = Date.now();
  leaveTaps = leaveTaps.filter(function (stamp) {
    return now - stamp < 2600;
  });
  leaveTaps.push(now);
  if (leaveTaps.length < 10) return false;
  leaveTaps = [];
  return true;
}

function enterRoom(where) {
  const fade = document.getElementById("screen-fade");
  if (!fade || roomBusy) return;
  roomPocket = where || nextPocket() || POCKETS[0];
  roomBusy = true;
  roomStep = 0;
  roomLineAt = 0;
  // the shop fade that was already running must not lift the black early
  state.roomTrip = true;
  shopFading = false;

  const box = document.getElementById("room-dialogue");
  const line = document.getElementById("room-line");
  if (box) box.hidden = true;
  if (line) {
    clearInterval(state.typing);
    line.textContent = "";
    line.dataset.full = "";
  }

  fade.classList.add("is-on");
  // the stall's track walks out under the black instead of being cut mid-note,
  // and the room's own track is warmed while the black is still up
  audio.fadeOutMusic(1400);
  // the room's track is warmed while the black is still up
  if (audio.warmTheme) audio.warmTheme("room");

  setTimeout(function () {
    go("room");
    saveRoomVisit(roomPocket.id);
    audio.roomMusic();
    roomLockedUntil = Date.now() + ROOM_LOCK_MS;
    roomLastTap = 0;
    setTimeout(function () {
      fade.classList.remove("is-on");
    }, 300);
  }, 1500);
}

// the tree opens the room and closes it; the box is what walks the dialogue
// forward. Nothing advances on its own and nothing advances on a stray tap.
function roomTap(from) {
  if (state.screen !== "room" || !roomPocket) return;
  const box = document.getElementById("room-dialogue");
  const line = document.getElementById("room-line");
  if (!box || !line) return;

  const now = Date.now();
  // five seconds of nothing after the room appears, then one tap per press
  if (now < roomLockedUntil) return;
  if (now - roomLastTap < ROOM_TAP_GAP) return;
  roomLastTap = now;

  // a line still typing is never skipped or hurried: the tap is simply eaten
  if (!box.hidden && line.dataset.full && line.textContent !== line.dataset.full) return;

  const lines = roomPocket.lines;

  // step 1: the tree shows the first line
  if (from === "tree" && roomStep === 0) {
    roomStep = 1;
    roomLineAt = 1;
    box.hidden = false;
    typeLine(line, lines[0]);
    return;
  }

  // every later line, and the achievement, is the box's job
  if (from === "box" && roomStep === 1) {
    if (roomLineAt < lines.length) {
      typeLine(line, lines[roomLineAt]);
      roomLineAt += 1;
      return;
    }
    roomStep = 2;
    box.hidden = true;
    clearInterval(state.typing);
    line.textContent = "";
    line.dataset.full = "";
    unlockAch("man");
    return;
  }

  // the tree again: one last line, and the black comes down as it lands
  if (from === "tree" && roomStep === 2) {
    roomStep = 3;
    box.hidden = false;
    typeLine(line, roomPocket.last, leaveRoom);
  }
}

function leaveRoom() {
  const fade = document.getElementById("screen-fade");
  if (!fade) return;
  clearInterval(state.typing);
  fade.classList.add("is-on");
  audio.roomStop(1400);

  setTimeout(function () {
    go("menu");
    setTimeout(function () {
      fade.classList.remove("is-on");
      roomStep = 0;
      roomLineAt = 0;
      roomPocket = null;
      roomBusy = false;
      roomLockedUntil = 0;
      roomLastTap = 0;
      state.roomTrip = false;
    }, 400);
  }, 1500);
}

(function wireRoom() {
  const tree = document.getElementById("room-tree");
  const box = document.getElementById("room-dialogue");
  if (tree) {
    tree.addEventListener("click", function () {
      roomTap("tree");
    });
  }
  if (box) {
    box.addEventListener("click", function (event) {
      event.stopPropagation();
      roomTap("box");
    });
  }
})();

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

/* ---------- battle intro ---------- */

// every battle opens on the versus screen. the sting is short, so both halves
// are moved from the audio element's own clock: they leave the edges the frame
// the track starts and land the frame it ends, whatever its encoded length is.
const INTRO_VOLUME = 0.8;
const INTRO_FADE_OUT = 0.15;
const INTRO_HOLD_MS = 2000;
const INTRO_CROSSFADE_MS = 450;

// the versus sting is files.catbox.moe/hp8l19.mp3, bundled as assets/intro.mp3
// so the preview and the deploy play the same bytes. it is warmed while the
// match-ready screen is up, so the slide never waits on a network read: the
// panels leave the edges with the first sample
var introAudioEl = null;

function introAudio() {
  if (!introAudioEl) {
    introAudioEl = new Audio();
    introAudioEl.preload = "auto";
    introAudioEl.src = "assets/intro.mp3";
  }
  return introAudioEl;
}

function startFight(theme) {
  // one intro per battle: a repeated start request while it runs is the same one
  if (introRun) return;
  playBattleIntro(theme);
}

function introCharacter(side) {
  return (
    CHARACTERS.filter(function (c) {
      return c.id === state.picks[side];
    })[0] || null
  );
}

function paintIntroSide(side, character) {
  const card = document.getElementById("intro-card-" + side);
  const icon = document.getElementById("intro-icon-" + side);
  const name = document.getElementById("intro-name-" + side);
  if (card) card.classList.toggle("is-duo", !!character.sprite);
  if (icon) {
    icon.src = character.src;
    icon.alt = character.name;
    icon.classList.toggle("is-sprite", !!character.sprite);
  }
  if (name) name.textContent = character.name;
}

function playBattleIntro(theme) {
  const p1 = introCharacter("p1");
  const p2 = introCharacter("p2");
  // a stray start with no picks has nothing to introduce: go straight in
  if (!p1 || !p2 || !screens.intro) {
    startBattleNow(theme);
    return;
  }

  const screen = screens.intro;
  const top = document.getElementById("intro-top");
  const bottom = document.getElementById("intro-bottom");

  paintIntroSide("p1", p1);
  paintIntroSide("p2", p2);

  // off the right edge and off the left edge until the sting actually starts
  top.style.transform = "translate3d(100%,0,0)";
  bottom.style.transform = "translate3d(-100%,0,0)";

  state.introPlaying = true;
  state.introLock = true;

  // the stall track dies with the screen change; the sting is the only sound
  screen.classList.add("instant");
  go("intro");
  requestAnimationFrame(function () {
    screen.classList.remove("instant");
  });

  const el = introAudio();
  try {
    el.pause();
  } catch (error) {
    /* nothing was playing */
  }
  el.currentTime = 0;
  el.volume = INTRO_VOLUME;

  const run = {
    el: el,
    theme: theme,
    top: top,
    bottom: bottom,
    raf: 0,
    timer: 0,
    cancelled: false,
    done: false,
  };
  introRun = run;

  let audioOk = true;
  let duration = 0;
  const startedAt = performance.now();

  function line() {
    const d = duration || (isFinite(el.duration) && el.duration) || 1;
    const t = audioOk ? el.currentTime : (performance.now() - startedAt) / 1000;
    return { d: d, t: Math.max(0, t) };
  }

  function frame() {
    if (run.cancelled) return;
    const at = line();
    const p = Math.min(1, at.t / at.d);
    const eased = 1 - Math.pow(1 - p, 3);
    top.style.transform = "translate3d(" + 100 * (1 - eased) + "%,0,0)";
    bottom.style.transform = "translate3d(" + -100 * (1 - eased) + "%,0,0)";

    if (audioOk) {
      // a quick fade on the tail so the sting never ends on a cut
      el.volume =
        Math.max(0, Math.min(1, (at.d - at.t) / INTRO_FADE_OUT)) * INTRO_VOLUME;
    }

    if (p >= 1) {
      finishBattleIntro(run);
      return;
    }
    run.raf = requestAnimationFrame(frame);
  }

  // properties, not listeners: the element is reused by every battle and old
  // callbacks must not pile up on it
  el.onloadedmetadata = function () {
    if (isFinite(el.duration) && el.duration > 0) duration = el.duration;
  };
  el.onended = function () {
    finishBattleIntro(run);
  };
  el.onerror = function () {
    audioOk = false;
  };

  const played = el.play();
  if (played && played.catch) {
    // no sound is allowed here: the same timeline still plays out silently
    played.catch(function () {
      audioOk = false;
    });
  }

  run.raf = requestAnimationFrame(frame);
}

function finishBattleIntro(run) {
  if (!run || run.done || run.cancelled) return;
  run.done = true;
  cancelAnimationFrame(run.raf);
  try {
    run.el.pause();
  } catch (error) {
    /* nothing left to stop */
  }
  run.el.volume = 0;
  // the halves are at rest and nothing moves for the hold
  run.top.style.transform = "translate3d(0,0,0)";
  run.bottom.style.transform = "translate3d(0,0,0)";
  run.timer = setTimeout(function () {
    leaveBattleIntro(run);
  }, INTRO_HOLD_MS);
}

function leaveBattleIntro(run) {
  if (introRun !== run || run.cancelled) return;
  introRun = null;
  state.introPlaying = false;
  // the battle track comes up from silence as the intro fades away, so the two
  // never share a note
  if (audio.fadeMusic) audio.fadeMusic(0, 0);
  startBattleNow(run.theme);
  if (audio.fadeMusic) audio.fadeMusic(0.45, 900);
  setTimeout(function () {
    state.introLock = false;
  }, INTRO_CROSSFADE_MS + 30);
}

function cancelBattleIntro() {
  if (!introRun) return;
  const run = introRun;
  introRun = null;
  run.cancelled = true;
  cancelAnimationFrame(run.raf);
  clearTimeout(run.timer);
  try {
    run.el.pause();
  } catch (error) {
    /* already gone */
  }
  state.introPlaying = false;
  state.introLock = false;
}

/* ---------- device note ---------- */

// the game is made for a phone held upright. desktop and landscape are left
// alone and still play; one line under everything just says they are scrapped,
// so nobody thinks this was built for them. it never takes a tap.
const noteEl = document.getElementById("device-note");

function phoneShape() {
  const touch = navigator.maxTouchPoints > 0 || "ontouchstart" in window;
  const agent = /Android|iPhone|iPad|iPod|Mobile|Opera Mini|IEMobile/i.test(
    navigator.userAgent || ""
  );
  const coarse = !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
  return (coarse || agent) && (touch || agent);
}

function updateDeviceNote() {
  if (!noteEl) return;
  const portrait = window.innerHeight >= window.innerWidth;
  const phone = phoneShape();
  const unsupported = !portrait || !phone;
  noteEl.hidden = !unsupported;
  if (!unsupported) return;
  if (!portrait && !phone) {
    noteEl.textContent =
      "desktop and landscape are scrapped — this is a phone game in portrait.";
  } else if (!portrait) {
    noteEl.textContent = "landscape is scrapped — turn your phone upright.";
  } else {
    noteEl.textContent = "desktop is scrapped — this is a phone game in portrait.";
  }
}

window.addEventListener("resize", updateDeviceNote);
window.addEventListener("orientationchange", updateDeviceNote);
updateDeviceNote();

function act(action) {
  // the replacement video and the keygen own the stall while they run
  if (spamArriving || dealPlaying) return;
  if (action === "create") {
    createRoom();
    return;
  }
  if (action === "leave") {
    // the deal is still on the table: he is not letting you walk out yet
    if (spamShopOn() && !spamFlag(SPAM_DEAL_KEY)) {
      spamLeave();
      return;
    }
    // ten taps in a row and the stall is left standing: each dimension is a
    // one-time thing, unless admin mode is on and knows better
    if (!roomBusy && noteLeaveTap()) {
      const next = nextPocket();
      if (next || isAdmin()) {
        enterRoom(next);
        return;
      }
    }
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
  if (action === "deal") {
    startOurDeal();
    return;
  }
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
