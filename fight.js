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
      boxes: 10,
      make: makeDukes,
    },
    {
      id: "double",
      name: "double duke",
      cost: 10,
      desc: "5s · 5 tp every second",
      duration: 5,
      rate: 5,
      boxes: 20,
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
      id: "rules",
      name: "true power of the rules",
      cost: 50,
      desc: "ulti · five turns of anyone, then stone",
      duration: 9,
      make: makeRules,
    },
    {
      id: "kaard",
      name: "rouxls kaard",
      cost: 5,
      desc: "act · he only gets to act",
      duration: 3,
      act: true,
      make: makeKaard,
    },
    {
      id: "worms",
      name: "thy wormeth",
      cost: 5,
      desc: "act · only with holes to dig",
      duration: 8,
      act: true,
      needsWorms: true,
      make: makeWorms,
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
      id: "taunt",
      name: "taunt",
      cost: 5,
      desc: "act · rest of the fight",
      duration: 3,
      act: true,
      make: makeTaunt,
    },
    {
      id: "guard",
      name: "king's cape",
      cost: 4,
      desc: "act · 3 damage eaten",
      duration: 3,
      act: true,
      make: makeGuard,
    },
    {
      id: "chains",
      name: "chains",
      cost: 10,
      desc: "12s · four long chains at once · 4 hp a chain",
      duration: 12,
      kind: "chainshot",
      make: makeChainShot,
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
      id: "bike",
      name: "bike",
      cost: 1,
      desc: "14s",
      duration: 14,
      kind: "chain",
      make: function (stage, api) {
        return makeChainmail(stage, api, {
          auto: false,
          drag: false,
          bike: true,
          spikeDamage: 2,
        });
      },
    },
    {
      id: "jump",
      name: "bike jump",
      cost: 5,
      desc: "16s",
      duration: 16,
      kind: "chain",
      make: function (stage, api) {
        return makeChainmail(stage, api, {
          auto: false,
          drag: false,
          bike: true,
          shoot: true,
          spikeDamage: 2,
        });
      },
    },
    {
      id: "dig",
      name: "dig! dig! dig!",
      cost: 5,
      desc: "30s",
      duration: 30,
      kind: "dig",
      make: makeDig,
    },
  ],
  queen: [
    {
      id: "shield",
      name: "shield",
      cost: 1,
      desc: "act · 3 rounds",
      duration: 0.5,
      act: true,
      make: makeShield,
    },
    {
      id: "toast",
      name: "toast",
      cost: 15,
      desc: "act · half a point of hp",
      duration: 0.6,
      act: true,
      make: makeToast,
    },
    {
      id: "stomp",
      name: "stomp",
      cost: 5,
      desc: "12s · one second of warning",
      duration: 12,
      kind: "stomp",
      make: makeStomp,
    },
    {
      id: "doublestomp",
      name: "double stomp",
      cost: 8,
      desc: "12s · two at once, half a second of warning",
      duration: 12,
      kind: "stomp",
      make: makeDoubleStomp,
    },
    {
      id: "swirl",
      name: "swirl",
      cost: 10,
      desc: "14s · laughs, then a swirl of bullets",
      duration: 14,
      kind: "wire",
      make: makeSwirl,
    },
    {
      id: "rouge",
      name: "rouge",
      cost: 14,
      desc: "14s · many heads, bullets every way",
      duration: 14,
      kind: "wire",
      make: makeRogue,
    },
    {
      id: "recruit",
      name: "recruit",
      cost: 30,
      desc: "act · someone joins her",
      duration: 10,
      act: true,
      localOnly: true,
      make: makeRecruit,
    },
  ],
  jevil: [
    {
      id: "pirouette",
      name: "pirouette",
      cost: 10,
      desc: "act · their next dodge whirls and whirls",
      duration: 3,
      act: true,
      make: makePirouette,
    },
    {
      id: "deal",
      name: "the devil's deal",
      cost: 1,
      desc: "act · +2 tp on every gain, for both of you",
      duration: 3,
      act: true,
      make: makeDeal,
    },
    {
      id: "spit",
      name: "spit",
      cost: 10,
      desc: "14s · he pops out of a side · three shots",
      duration: 14,
      kind: "spit",
      make: makeSpit,
    },
    {
      id: "carousel",
      name: "carousel",
      cost: 15,
      desc: "16s · three rows · grows every use · 2 hp",
      duration: 16,
      kind: "carousel",
      make: makeCarousel,
    },
    {
      id: "blades",
      name: "devilsknife ring",
      cost: 20,
      desc: "14s · four blades squeeze in and out · 2 hp",
      duration: 14,
      kind: "blades",
      make: makeBlades,
    },
    {
      id: "delusion",
      name: "physical delusion",
      cost: 25,
      desc: "18s · knife rain · survive and he is tired",
      duration: 18,
      kind: "delusion",
      make: makeDelusion,
    },
  ],
  duo: [
    {
      id: "hathyheal",
      name: "hathy heal",
      cost: 10,
      desc: "act · +0.5 hp",
      duration: 0.5,
      act: true,
      make: makeDuoAct,
    },
    {
      id: "flee",
      name: "flee",
      cost: 3,
      desc: "act · 50/50 · king never lets you",
      duration: 0.5,
      act: true,
      blockedBy: "fleeBlocked",
      make: makeDuoAct,
    },
    {
      id: "sider",
      name: "rudinn sider",
      cost: 8,
      desc: "12s · four lanes from each side · 2 hp",
      duration: 12,
      kind: "duo",
      make: makeDuoSider,
    },
    {
      id: "downsider",
      name: "rudinn downsider",
      cost: 14,
      desc: "14s · four from each side and the floor · 2 hp",
      duration: 14,
      kind: "duo",
      make: makeDuoDownsider,
    },
    {
      id: "hurt",
      name: "rudinn's hurt",
      cost: 18,
      desc: "12s · one heart round the middle · 4 hp",
      duration: 12,
      kind: "duo",
      make: makeDuoHurt,
    },
    {
      id: "love",
      name: "hathy's love",
      cost: 3,
      desc: "12s · three spinning ambushes · 2 hp",
      duration: 12,
      kind: "duo",
      make: makeDuoLove,
    },
    {
      id: "combined",
      name: "combined attack",
      cost: 20,
      desc: "14s · the circle and the ambushes at once",
      duration: 14,
      kind: "duo",
      make: makeDuoCombined,
    },
  ],
  spamton: [
    // every attack opens on the same four seconds of him talking, then his
    // own four frames, then whatever the attack actually is. the little cost
    // chips pick how hard the dodge runs.
    {
      id: "enlarge",
      name: "enlarge yourself",
      cost: 14,
      desc: "4s talk · 15 objects · the box bends in",
      duration: 14,
      kind: "spamton",
      tiers: [
        { level: 1, cost: 8, label: "easy" },
        { level: 2, cost: 14, label: "normal" },
        { level: 3, cost: 22, label: "hard" },
      ],
      make: makeSpamtonEnlarge,
    },
    {
      id: "minitons",
      name: "minitons",
      cost: 18,
      desc: "4s talk · a dozen minitons · floor and ceiling",
      duration: 16,
      kind: "spamton",
      tiers: [
        { level: 1, cost: 10, label: "easy" },
        { level: 2, cost: 18, label: "normal" },
        { level: 3, cost: 26, label: "hard" },
      ],
      make: makeSpamtonMinitons,
    },
    {
      id: "words",
      name: "spamton's words",
      cost: 15,
      desc: "4s talk · shaking words cut across",
      duration: 15,
      kind: "spamton",
      tiers: [
        { level: 1, cost: 9, label: "easy" },
        { level: 2, cost: 15, label: "normal" },
        { level: 3, cost: 24, label: "hard" },
      ],
      make: makeSpamtonWords,
    },
    {
      id: "spamdeal",
      name: "DEAL",
      cost: 4,
      desc: "act · both of you hit harder",
      duration: 3,
      act: true,
      make: makeSpamAct,
    },
    {
      id: "healdeal",
      name: "HealDeal",
      cost: 3,
      desc: "act · +0.5 hp · 10% mercy",
      duration: 3,
      act: true,
      make: makeSpamAct,
    },
    {
      id: "hyperlink",
      name: "[[Hyperlink blocked]]",
      cost: 0,
      desc: "act · it does nothing. probably.",
      duration: 3,
      act: true,
      make: makeSpamAct,
    },
  ],
};

const THROW_DEF = {
  id: "throw",
  name: "throw",
  cost: 0,
  desc: "throw lancer at the goal",
  duration: 12,
  kind: "throw",
  localOnly: true,
  make: makeThrow,
};

function allySwing() {
  if (state.ko || state.mini) return;
  const ally = fight.ally;
  if (!ally || fight.turn !== ally.side) return;
  // online the swing has no way to reach the other screen yet
  if (NET.online) return;

  const kit = (FIGHT_ATTACKS[ally.id] || []).filter(function (def) {
    return !def.act;
  });
  if (!kit.length) return;

  const def = Object.assign({}, kit[0], {
    bonus: true,
    bonusSide: ally.side,
    who: ally.name + " steps in",
  });

  openChallenge(def, ally.side, otherOf(ally.side));
}

const fight = {
  turn: "p1",
  tp: { p1: 5, p2: 5 },
  hp: { p1: MAX_HP, p2: MAX_HP },
  hpMax: { p1: MAX_HP, p2: MAX_HP },
  shield: null,
  ally: null,
  throws: 0,
  recruitUses: 0,
  carouselUses: 0,
};

state.fight = fight;
state.mini = null;

/* ---------- helpers ---------- */

function attackTime(def) {
  const d = def.duration;
  return (Number.isInteger(d) ? d : d.toFixed(1)) + "s";
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

// the ultimate doubles his health, so a max belongs to each side
function maxHpOf(player) {
  if (fight && fight.hpMax && fight.hpMax[player]) return fight.hpMax[player];
  return MAX_HP;
}

// jevil is a small, nervous thing: his tension stops at twenty five
function maxTpOf(player) {
  if (typeof characterOf === "function" && characterOf(player).id === "jevil") {
    return 25;
  }
  return MAX_TP;
}

// every bit of tp in the game goes through here, so jevil's ceiling and his
// devil's deal (+2 for both sides) hold everywhere at once
function addTp(player, amount) {
  if (!player || !fight || !fight.tp) return;
  let gain = Number(amount) || 0;
  if (gain > 0 && fight.devilDeal) gain += 2;
  fight.tp[player] = Math.max(
    0,
    Math.min(maxTpOf(player), fight.tp[player] + gain)
  );
}

// five turns, then the rules collect
function stoneLine(player) {
  if (!(fight.anyone > 0 && fight.anyoneOwner === player)) return "";
  return (
    " · " + fight.anyone + (fight.anyone === 1 ? " turn" : " turns") + " until stone"
  );
}

// nobody gets stranded on zero: whoever's turn it is starts with at least 5 tp
function payTurnFloor() {
  const player = fight && fight.turn;
  if (!player) return;
  if (fight.tp[player] < 5) fight.tp[player] = 5;
}

// grazing: a thin ring just outside the soul's own hurtbox pays tp. every
// attack only reports something inside that ring and not touching the soul, so
// a direct hit never counts. a new graze pays at once, then one more every
// 0.6s it is held.
var grazePool = 0;
var grazeOn = false;
var grazeFor = null;

function grazeFeed(delta, near) {
  const challenge = state.mini;

  // a new dodge always starts from a clean slate
  if (challenge !== grazeFor) {
    grazeFor = challenge;
    grazePool = 0;
    grazeOn = false;
  }

  const live = !!(near && challenge && !challenge.mirror && !challenge.over);

  if (!live) {
    grazePool = 0;
    grazeOn = false;
    return;
  }

  const mode = (typeof state !== "undefined" && state.graze) || "on";
  const taunted = !!(fight && fight.taunt);
  if (mode === "off" && !taunted) {
    grazePool = 0;
    grazeOn = false;
    return;
  }

  // the white heart answers on the very frame something enters the band
  const soul = typeof liveSoul !== "undefined" ? liveSoul : null;
  if (soul && soul.grazeShow) soul.grazeShow();

  // the first frame of a graze pays on the spot, so it always registers
  if (!grazeOn) {
    grazeOn = true;
    grazePool = 0.6;
  }
  grazePool += delta;

  let paid = false;
  while (grazePool >= 0.6) {
    grazePool -= 0.6;
    if (mode !== "off") addTp(challenge.target, 1);
    if (mode === "on") addTp(challenge.attacker, 1);
    if (taunted) addTp(kingSide(), 1);
    paid = true;
  }
  if (paid) paintChallengeHud();
}

function attackCost(def) {
  if (def.id === "recruit") {
    const steps = [30, 60, 100];
    return steps[Math.min(fight.recruitUses || 0, steps.length - 1)];
  }
  return def.cost;
}

function lockedOut(player) {
  return !!(fight && fight.lock && fight.lock.player === player && fight.lock.turns > 0);
}

// crown's guard soaks damage before it ever reaches the hp bar
function hurtPlayer(player, amount) {
  let left = amount;
  if (fight && fight.guard > 0 && player === kingSide()) {
    const eaten = Math.min(fight.guard, left);
    fight.guard -= eaten;
    left -= eaten;
  }
  fight.hp[player] = Math.max(0, fight.hp[player] - left);
  return left;
}

function kingSide() {
  if (typeof state === "undefined" || !state.picks) return null;
  if (state.picks.p1 === "king") return "p1";
  if (state.picks.p2 === "king") return "p2";
  return null;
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
  return '<img class="soul-img" src="assets/soul.png" alt="" draggable="false">';
}

function spadeMarkup() {
  return '<img class="spade-img" src="assets/spade.png" alt="" draggable="false">';
}

/* ---------- fight screen ---------- */

/* ---------- test room ---------- */

function resetListScroll(list) {
  const box = list && list.closest(".attackbox");
  if (!box) return;
  box.scrollTop = 0;
  requestAnimationFrame(function () {
    box.scrollTop = 0;
  });
  setTimeout(function () {
    box.scrollTop = 0;
  }, 120);
}

function markSides() {
  const me = NET.online ? NET.mine() : "p1";
  [["fa", "p1"], ["fb", "p2"]].forEach(function (pair) {
    const card = document.getElementById(pair[0]);
    if (!card) return;
    const mine = pair[1] === me;
    card.classList.toggle("you", mine);
    card.classList.toggle("foe", !mine);
  });
}

function renderTestRoom() {
  paintFighter("fa", "p1");
  paintFighter("fb", "p2");
  markSides();

  document.getElementById("fa").classList.remove("acting");
  document.getElementById("fb").classList.add("acting");
  document.getElementById("fight-turn").textContent = "test room";
  document.getElementById("attack-for").textContent =
    "tap any attack — you take it";

  const list = document.getElementById("attack-list");
  list.innerHTML = "";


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
      cost.textContent = def.cost + " tp";

      const desc = document.createElement("span");
      desc.className = "adesc";
      desc.textContent = attackTime(def);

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
  fight.tp.p1 = maxTpOf("p1");
  openChallenge(def, "p1", "p2");
}

// the versus intro owns the entry to a battle: app.js' startFight plays it and
// calls this once it is done, so the fight is only ever set up behind it
function startBattleNow(theme) {
  state.testRoom = false;
  fight.turn = "p1";
  fight.tp = { p1: 5, p2: 5 };
  fight.hp = { p1: MAX_HP, p2: MAX_HP };
  fight.hpMax = { p1: MAX_HP, p2: MAX_HP };
  fight.dug = false;
  fight.taunt = false;
  fight.guard = 0;
  fight.lock = null;
  fight.tired = false;
  fight.whirl = null;
  fight.devilDeal = false;
  fight.fleeBlocked = false;
  state.actAt = 0;
  // the moment the fight with jevil starts, his enemy is handed pacify: it sits
  // in the list from the first turn, greyed out until the knives are survived
  const jevilSide =
    state.picks.p1 === "jevil"
      ? "p1"
      : state.picks.p2 === "jevil"
        ? "p2"
        : null;
  fight.pacifyFor = jevilSide ? otherOf(jevilSide) : null;
  fight.shield = null;
  fight.anyone = 0;
  fight.ally = null;
  fight.throws = 0;
  fight.recruitUses = 0;
  fight.carouselUses = 0;
  fight.anyoneOwner = null;
  if (typeof audio !== "undefined" && audio.stopUlt) audio.stopUlt();
  state.ko = false;
  state.spectate = null;
  screens.challenge.classList.remove("spectating");
  state.fightTheme = theme || (typeof resolveTheme === "function" ? resolveTheme() : "alt");
  go("fight");
}

function paintFighter(prefix, player) {
  const card = document.getElementById(prefix);
  const character = characterOf(player);

  const sprite = card.querySelector(".fsprite");
  sprite.innerHTML = "";
  const image = document.createElement("img");
  image.src = character.src;
  image.alt = character.name;
  if (character.sprite) image.className = "char-sprite";
  sprite.appendChild(image);

  card.querySelector(".fname").textContent = character.name;

  const hpMax = maxHpOf(player);
  card.querySelector(".hpnum").textContent = fight.hp[player] + "/" + hpMax;
  card.querySelector(".meter.hp i").style.width = (fight.hp[player] / hpMax) * 100 + "%";
  const tpMax = maxTpOf(player);
  card.querySelector(".tpnum").textContent = fight.tp[player] + "/" + tpMax + " tp";
  card.querySelector(".meter.tp i").style.width = (fight.tp[player] / tpMax) * 100 + "%";

  const allyCard = card.querySelector(".ally-card");
  if (allyCard) {
    const ally = fight.ally && fight.ally.side === player ? fight.ally : null;
    if (ally) {
      allyCard.hidden = false;
      allyCard.querySelector("img").src = ally.src;
      allyCard.querySelector("span").textContent = ally.name;
      // a badge on the bottom bar would hang off the screen: flip it up
      // (measured after layout, or the bar is still at zero)
      const place = function () {
        const bar = card.getBoundingClientRect();
        allyCard.classList.toggle(
          "up",
          bar.top + bar.height / 2 > window.innerHeight / 2
        );
        allyCard.classList.add("on");
      };
      if (typeof requestAnimationFrame === "function") requestAnimationFrame(place);
      else place();
    } else {
      allyCard.classList.remove("on");
      allyCard.hidden = true;
    }
  }
}

function renderFight() {
  if (state.ko) return;

  updateChatButton();

  if (state.testRoom) {
    renderTestRoom();
    return;
  }

  paintFighter("fa", "p1");
  paintFighter("fb", "p2");
  markSides();

  const attacker = fight.turn;
  const actor = characterOf(attacker);
  const target = characterOf(otherOf(attacker));

  document.getElementById("fa").classList.toggle("acting", attacker === "p1");
  document.getElementById("fb").classList.toggle("acting", attacker === "p2");

  const list = document.getElementById("attack-list");
  list.innerHTML = "";
  resetListScroll(list);

  if (NET.online && attacker !== NET.mine()) {
    document.getElementById("fight-turn").textContent =
      characterOf(attacker).name + " is choosing";
    document.getElementById("attack-for").textContent =
      "waiting for " + characterOf(attacker).name + stoneLine(attacker);

    return;
  }

  document.getElementById("fight-turn").textContent =
    actor.name + " vs " + target.name;
  document.getElementById("attack-for").textContent =
    actor.name +
    " — choose an attack (" +
    fight.tp[attacker] +
    "/" +
    maxTpOf(attacker) +
    " tp)" +
    stoneLine(attacker);

  let defs = FIGHT_ATTACKS[actor.id] || [];
  // against jevil his enemy carries a quiet little act from the first turn,
  // and it stays locked until the knives are done with
  if (fight.pacifyFor === attacker) defs = defs.concat([pacifyDef()]);
  if (fight.anyone > 0 && fight.anyoneOwner === attacker) {
    // true power of the rules: every attack in the game is on his list
    const seen = {};
    defs = [];
    Object.keys(FIGHT_ATTACKS).forEach(function (who) {
      FIGHT_ATTACKS[who].forEach(function (def) {
        if (seen[def.id]) return;
        seen[def.id] = 1;
        defs.push(def);
      });
    });
  }

  // an act with nothing to act on is not on the list at all: thy wormeth only
  // shows up once there are holes in the ground to find, and the duo does not
  // get to try fleeing from king twice
  defs = defs.filter(function (def) {
    if (def.needsWorms && !fight.dug) return false;
    if (def.blockedBy && fight[def.blockedBy]) return false;
    return true;
  });

  defs.forEach(function (def, index) {
    const price = attackCost(def);
    const locked =
      (lockedOut(attacker) && !def.act) ||
      (def.id === "pacify" && !fight.tired);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "opt attack" + (index === 0 ? " sel" : "");
    button.dataset.attack = def.id;
    if (fight.tp[attacker] < price || locked) button.classList.add("off");

    const name = document.createElement("span");
    name.className = "aname";
    name.textContent = def.name;

    const cost = document.createElement("span");
    cost.className = "acost";
    cost.textContent = price + " tp";

    const desc = document.createElement("span");
    desc.className = "adesc";
    desc.textContent = def.desc || attackTime(def);

    button.appendChild(name);
    button.appendChild(cost);
    button.appendChild(desc);
    if (def.tiers) {
      const pick = document.createElement("span");
      pick.className = "tp-tiers";
      def.tiers.forEach(function (option) {
        const chip = document.createElement("span");
        chip.className = "tp-tier";
        chip.textContent = option.cost;
        chip.title = option.label + " — " + option.cost + " tp";
        chip.addEventListener("click", function (event) {
          event.stopPropagation();
          startAttack(def, option);
        });
        pick.appendChild(chip);
      });
      button.appendChild(pick);
    }
    button.addEventListener("click", function () {
      startAttack(def);
    });
    list.appendChild(button);
  });

  // the recruited ally gives the other side something to do about it
  if (fight.ally && fight.ally.side !== attacker) {
    const thrown = document.createElement("button");
    thrown.type = "button";
    thrown.className = "opt attack";
    thrown.dataset.attack = "throw";

    const name = document.createElement("span");
    name.className = "aname";
    name.textContent = "throw";

    const cost = document.createElement("span");
    cost.className = "acost";
    cost.textContent = "0 tp";

    const desc = document.createElement("span");
    desc.className = "adesc";
    desc.textContent = THROW_DEF.desc || attackTime(THROW_DEF);

    thrown.appendChild(name);
    thrown.appendChild(cost);
    thrown.appendChild(desc);
    thrown.addEventListener("click", function () {
      startAttack(THROW_DEF);
    });
    list.appendChild(thrown);
  }
}

const NICE_LINE = "thou art doingt wonderfully.";

function actNice() {
  if (state.ko) return;
  const attacker = fight.turn;
  if (NET.online && attacker !== NET.mine()) return;

  appendChatLine(attacker, NICE_LINE);
  showChatBubble(attacker, NICE_LINE);

  // the act burns the turn, exactly like any other action
  if (fight.anyoneOwner === attacker && fight.anyone > 0) {
    fight.anyone -= 1;
    if (!fight.anyone) {
      fight.hp[attacker] = 0;
      knockOut();
      return;
    }
  }

  fight.turn = otherOf(attacker);
  payTurnFloor();
  go("fight");
  if (NET.online) NET.send("next", netSnapshot());
}

function startAttack(def, tier) {
  if (state.ko) return;
  // a cost chip on the attack row picks the difficulty and its price
  if (tier) def = Object.assign({}, def, { tier: tier.level, cost: tier.cost });
  // the versus screen is not a place to play a card
  if (state.introLock || state.introPlaying) return;
  const attacker = fight.turn;

  if (NET.online && attacker !== NET.mine()) return;

  // two fast taps on the same act must not spend the tp, or heal, twice
  if (def.act && state.actAt && Date.now() - state.actAt < 400) return;
  if (def.act) state.actAt = Date.now();
  if (def.blockedBy && fight[def.blockedBy]) return;

  if (lockedOut(attacker) && !def.act) {
    const line = document.getElementById("attack-for");
    line.textContent = "* he only gets to act.";
    setTimeout(renderFight, 1400);
    return;
  }
  if (def.needsWorms && !fight.dug) return;
  if (def.id === "pacify" && !fight.tired) {
    const sorry = document.getElementById("attack-for");
    sorry.textContent = "* he is not tired yet.";
    setTimeout(renderFight, 1400);
    return;
  }

  const price = attackCost(def);
  if (fight.tp[attacker] < price) {
    const line = document.getElementById("attack-for");
    line.textContent = "* not enough tension for " + def.name + ".";
    setTimeout(renderFight, 1400);
    return;
  }

  fight.tp[attacker] -= price;

  // an act that is only a card being played resolves on the spot: no battle
  // box, no words on it, the turn is simply spent. recruit keeps its picker,
  // and thy wormeth keeps its dig when there are holes to dig in.
  if (def.act && def.id !== "recruit" && !def.needsWorms) {
    resolveAct(def, attacker);
    return;
  }

  // the picker and the throw belong to whoever is holding the phone
  if (def.localOnly && NET.online) {
    openChallenge(def, attacker, otherOf(attacker));
    return;
  }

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
      // the tp that was just spent, or the other screen puts its stale copy back
      tp: { p1: fight.tp.p1, p2: fight.tp.p2 },
      whirl: fight.whirl || null,
    });
    openSpectate(def, attacker, target);
    return;
  }

  openChallenge(def, attacker, otherOf(attacker));
}

/* ---------- acts: the card is played, the turn is over ---------- */

// an act used to open the battle screen just to print one line and wait for it.
// its effect happens here instead, and then the turn passes exactly as if a
// dodge had ended: nothing opens, nothing is said, the fight is still there.
function resolveAct(def, attacker) {
  const foe = otherOf(attacker);

  if (def.id === "kaard") {
    // no damage, just paperwork: the other side only gets to act for two turns
    fight.lock = { player: foe, turns: 2 };
  } else if (def.id === "taunt") {
    fight.taunt = true;
  } else if (def.id === "guard") {
    fight.guard = 3;
  } else if (def.id === "shield") {
    fight.shield = { owner: attacker, rounds: 3 };
  } else if (def.id === "toast") {
    fight.hp[foe] = Math.max(0, Math.round((fight.hp[foe] - 0.5) * 10) / 10);
    const line = "a toast, to you.";
    if (typeof appendChatLine === "function") appendChatLine(attacker, line);
    if (typeof showChatBubble === "function") showChatBubble(attacker, line);
  } else if (def.id === "hathyheal") {
    // hathy mends the soul: half a point, never over the top of the bar
    const cap = maxHpOf(attacker);
    const mended = Math.min(cap, Math.round((fight.hp[attacker] + 0.5) * 10) / 10);
    const gained = Math.round((mended - fight.hp[attacker]) * 10) / 10;
    fight.hp[attacker] = mended;
    const line = "hathy mends the soul. +" + gained + " hp";
    if (typeof appendChatLine === "function") appendChatLine(attacker, line);
    if (typeof showChatBubble === "function") showChatBubble(attacker, line);
  } else if (def.id === "flee") {
    // king stops it dead: no roll, no escape animation, and flee is gone for
    // the rest of the battle
    if (state.picks[foe] === "king") {
      fight.fleeBlocked = true;
      const tryLine = "Rudinn & Hathy tried to flee!!";
      const stopLine = "...But King stopped it!";
      if (typeof appendChatLine === "function") {
        appendChatLine(attacker, tryLine);
        appendChatLine(foe, stopLine);
      }
      if (typeof showChatBubble === "function") {
        showChatBubble(attacker, tryLine);
        setTimeout(function () {
          showChatBubble(foe, stopLine);
        }, 900);
      }
    } else if (Math.random() < 0.5) {
      // away: the enemy wins, through the one ending the game has
      const line = "rudinn & hathy fled!!";
      if (typeof appendChatLine === "function") appendChatLine(attacker, line);
      if (typeof showChatBubble === "function") showChatBubble(attacker, line);
      fight.hp[attacker] = 0;
      if (typeof clearSpectate === "function") clearSpectate();
      knockOut();
      return;
    } else {
      const line = "...but there is no way out of this one!";
      if (typeof appendChatLine === "function") appendChatLine(attacker, line);
      if (typeof showChatBubble === "function") showChatBubble(attacker, line);
    }
  } else if (def.id === "spamdeal") {
    // DEAL: both players' attacks land one point harder for the rest of it
    fight.dealPower = true;
    const line = "DEAL! both of you hit harder now.";
    if (typeof appendChatLine === "function") appendChatLine(attacker, line);
    if (typeof showChatBubble === "function") showChatBubble(attacker, line);
  } else if (def.id === "healdeal") {
    // half a point of hp, and ten percent more mercy every single time
    const cap = maxHpOf(attacker);
    const mended = Math.min(cap, Math.round((fight.hp[attacker] + 0.5) * 10) / 10);
    const gained = Math.round((mended - fight.hp[attacker]) * 10) / 10;
    fight.hp[attacker] = mended;
    fight.spamtonMercy = Math.min(100, (fight.spamtonMercy || 0) + 10);
    const line = "HealDeal. +" + gained + " hp · mercy " + fight.spamtonMercy + "%";
    if (typeof appendChatLine === "function") appendChatLine(attacker, line);
    if (typeof showChatBubble === "function") showChatBubble(attacker, line);
    if (fight.spamtonMercy >= 100 && !fight.spamtonTired) {
      fight.spamtonTired = true;
      window.setTimeout(function () {
        const tired = "Spamton Got Tired!";
        if (typeof appendChatLine === "function") appendChatLine(attacker, tired);
        if (typeof showChatBubble === "function") showChatBubble(attacker, tired);
      }, 900);
    }
  } else if (def.id === "hyperlink") {
    // the secret act itself does nothing at all. the menu remembers it.
    try {
      localStorage.setItem("uwu-unlocked", "spamton");
    } catch (error) {
      /* private mode, the toast still shows */
    }
    spamtonUnlockedToast();
  } else if (def.id === "pirouette") {
    fight.whirl = foe;
  } else if (def.id === "deal") {
    fight.devilDeal = true;
  } else if (def.id === "pacify") {
    const jevilSide =
      state.picks.p1 === "jevil" ? "p1" : state.picks.p2 === "jevil" ? "p2" : null;
    if (jevilSide) fight.hp[jevilSide] = 0;
    if (typeof clearSpectate === "function") clearSpectate();
    knockOut();
    return;
  }

  // the turn bookkeeping a finished challenge would have done
  if (fight.lock && fight.lock.player === attacker) {
    fight.lock.turns -= 1;
    if (fight.lock.turns <= 0) fight.lock = null;
  }

  if (fight.anyone > 0 && fight.anyoneOwner === attacker) {
    fight.anyone -= 1;
    if (fight.anyone <= 0) {
      fight.anyone = 0;
      fight.hp[fight.anyoneOwner] = 0;
      knockOut();
      return;
    }
  }

  fight.turn = foe;
  payTurnFloor();
  go("fight");
  renderFight();
  if (NET.online) NET.send("next", netSnapshot());

  if (fight.ally && fight.ally.side === fight.turn && !state.ko) {
    setTimeout(allySwing, 500);
  }
}

function openSpectate(def, attacker, target) {
  // the watcher runs the very same minigame; its soul is driven by the other
  // screen, so every dodge there is a dodge here
  state.spectate = { def: def, attacker: attacker, target: target, timer: 0 };
  screens.challenge.classList.add("spectating");

  openChallenge(def, attacker, target, null, true);

  const stage = document.getElementById("ch-stage");
  stage.classList.add("ch-spectate");

  const label = document.createElement("p");
  label.className = "spectate-note";
  label.textContent =
    def.id === "worms"
      ? "no holes found"
      : characterOf(target).name + " dodges " + def.name;
  stage.appendChild(label);

  document.getElementById("ch-continue").hidden = true;
}

function clearSpectate() {
  // the watcher's copy is scenery and it is torn down for real: an attack that
  // ended early on the other phone would otherwise leave its loop running, and
  // that loop used to finish whatever attack came next (the queen's turn)
  const challenge = state.mini;
  if (challenge) {
    challenge.over = true;
    cancelAnimationFrame(challenge.raf);
    if (challenge.ctrl && challenge.ctrl.destroy) challenge.ctrl.destroy();
    state.mini = null;
  }
  state.spectate = null;
  document.getElementById("ch-continue").hidden = false;
  screens.challenge.classList.remove("spectating");
}

/* ---------- challenge shell ---------- */

var swirlTimer = 0;

function swirlZoom(target, done) {
  const screen = document.getElementById("screen-challenge");
  if (screen) {
    screen.classList.remove("swipe-in");
    void screen.offsetWidth;
    screen.classList.add("swipe-in");
  }
  done();
}

function openChallenge(def, attacker, target, maker, mirror) {
  // one attack on screen at a time: whatever was still running ends here
  const stale = state.mini;
  if (stale) {
    stale.over = true;
    cancelAnimationFrame(stale.raf);
    if (stale.ctrl && stale.ctrl.destroy) stale.ctrl.destroy();
    state.mini = null;
  }

  const stage = document.getElementById("ch-stage");
  stage.className = "ch-stage";
  stage.innerHTML = "";
  // a swirl promised for this dodge starts and ends with it
  screens.challenge.classList.remove("ch-whirl");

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
    mirror: !!mirror,
    sent: 0,
  };

  state.mini = challenge;

  // pirouette: the marked side's next dodge is spent inside a screen that will
  // not hold still — the whole battle screen is bent by a live swirl
  if (!def.act && fight.whirl && fight.whirl === target) {
    screens.challenge.classList.add("ch-whirl");
    fight.whirl = null;
  }

  battleNote(attacker, def.act ? "act" : "fight");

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

  if (NET.online && !mirror && !state.spectate && !suppressBroadcast && !def.localOnly) {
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
        endChallenge(result, challenge);
      },
      attacker: attacker,
      target: target,
      mirror: !!mirror,
      def: def,
      // the ultimate: every attack is his, and his own come in waves
      empowered: !!(fight.anyone > 0 && fight.anyoneOwner === attacker),
    });

    challenge.last = performance.now();
    challenge.raf = requestAnimationFrame(function (stamp) {
      tickChallenge(stamp, challenge);
    });
  });
}

// a line, not a dialogue box: "rouxls kaard used ACT!" in yellow, or
// "... used FIGHT!" in red, over the battle for a moment and gone
function battleNote(side, kind) {
  const el = document.getElementById("battle-note");
  if (!el) return;

  el.textContent =
    characterOf(side).name + " used " + (kind === "act" ? "ACT" : "FIGHT") + "!";
  el.classList.toggle("is-act", kind === "act");
  el.classList.toggle("is-fight", kind !== "act");
  el.hidden = false;
  el.classList.remove("on");
  void el.offsetWidth;
  el.classList.add("on");
  clearTimeout(el.hideTimer);
  el.hideTimer = setTimeout(function () {
    el.hidden = true;
    el.classList.remove("on");
  }, 1800);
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
  const hpMax = maxHpOf(target);
  const hpPercent = Math.round((hp / hpMax) * 100);
  document.getElementById("hud-hp-label").textContent = characterOf(target).name;
  document.getElementById("hud-hp-num").textContent = hp + "/" + hpMax + " hp";
  document.getElementById("hud-hp-fill").style.width = hpPercent + "%";

  // the bar on top belongs to whoever is being attacked: pain and grazes
  // pay them tp, so it climbs while they dodge
  const tpMax = maxTpOf(target);
  const tp = Math.min(tpMax, fight.tp[target]);
  document.getElementById("hud-tp-label").textContent = characterOf(target).name;
  document.getElementById("hud-tp-num").textContent = tp + "/" + tpMax + " tp";
  document.getElementById("hud-tp-fill").style.width =
    Math.round((tp / tpMax) * 100) + "%";
}

function tickChallenge(timestamp, mine) {
  const challenge = state.mini;
  if (!challenge || challenge.over) return;
  // this loop belongs to an attack that is no longer the one on screen
  if (mine && mine !== challenge) return;

  const delta = Math.min(0.05, (timestamp - challenge.last) / 1000);
  challenge.last = timestamp;
  challenge.elapsed += delta;
  challenge.left = Math.max(0, challenge.def.duration - challenge.elapsed);

  document.getElementById("ch-timer").textContent = challenge.left.toFixed(1);

  if (challenge.ctrl && challenge.ctrl.tick) challenge.ctrl.tick(delta);

  if (!challenge.mirror && (fight.hp.p1 <= 0 || fight.hp.p2 <= 0)) {
    knockOut();
    return;
  }

  // tp moves during a challenge (pain pays, grazes pay, timed attacks accrue),
  // so the readout is rebuilt from the live total every frame
  const rate = challenge.def.rate || 0;
  const tpMax = maxTpOf(challenge.attacker);
  const live = Math.min(
    tpMax,
    fight.tp[challenge.attacker] + Math.floor(challenge.elapsed * rate)
  );
  const text = live + "/" + tpMax + " tp";
  if (text !== challenge.shown) {
    challenge.shown = text;
    document.getElementById("ch-tp").textContent = text;
  }

  // twenty times a second the player side says where the soul is and what it
  // has left, so the other screen can draw the same dodge
  if (NET.online && !challenge.mirror) {
    challenge.sent += delta;
    if (challenge.sent >= 0.03) {
      challenge.sent = 0;
      const soul = typeof liveSoul !== "undefined" ? liveSoul : null;
      if (soul && soul.w > 0 && soul.h > 0) {
        NET.send("soul", {
          fx: soul.x / soul.w,
          fy: soul.y / soul.h,
          hp: fight.hp[challenge.target],
          tp: fight.tp[challenge.target],
        });
      }
    }
  }

  paintChallengeHud();

  if (challenge.left <= 0) {
    endChallenge({ win: false }, challenge);
    return;
  }

  challenge.raf = requestAnimationFrame(function (stamp) {
    tickChallenge(stamp, challenge);
  });
}

function endChallenge(result, mine) {
  const challenge = state.mini;
  if (!challenge || challenge.over) return;
  // a leftover timer never resolves the attack that replaced it
  if (mine && mine !== challenge) return;

  challenge.over = true;
  cancelAnimationFrame(challenge.raf);
  if (challenge.ctrl && challenge.ctrl.destroy) challenge.ctrl.destroy();

  const attacker = challenge.attacker;
  const actor = characterOf(attacker).name;
  const def = challenge.def;
  let gained = 0;
  let line = "";

  // standing through jevil's last attack is an achievement of its own
  if (
    def.id === "delusion" &&
    !challenge.mirror &&
    !result.cheat &&
    fight.hp[challenge.target] > 0 &&
    typeof unlockAch === "function"
  ) {
    unlockAch("world");
  }

  if (result.cheat) {
    gained = def.cost;
    fight.hp[challenge.target] = maxHpOf(challenge.target);
    line = "cancelled · " + def.cost + " tp refunded · hp full";
  } else if (def.rate) {
    gained = Math.min(
      def.duration * def.rate,
      Math.floor(challenge.elapsed * def.rate)
    );
    line = actor + " · +" + gained + " tp";
  } else if (def.kind === "chain") {
    const info =
      challenge.ctrl && challenge.ctrl.report
        ? challenge.ctrl.report()
        : { hits: 0, damage: 0 };
    line = "chainmail · " + info.hits + " hits · -" + info.damage + " hp";
  } else if (def.kind === "duck") {
    const info =
      challenge.ctrl && challenge.ctrl.report
        ? challenge.ctrl.report()
        : { lost: 0, tp: 0 };
    line = info.lost
      ? "duck · -" + info.lost + " hp · +" + info.tp + " tp"
      : "duck · 0 hits";
  } else if (def.kind === "stomp") {
    const info =
      challenge.ctrl && challenge.ctrl.report
        ? challenge.ctrl.report()
        : { stomps: 0, hits: 0, damage: 0 };
    line =
      "stomps " + info.stomps + " · " + info.hits + " hits · -" + info.damage + " hp";
  } else if (def.kind === "wire") {
    const info =
      challenge.ctrl && challenge.ctrl.report
        ? challenge.ctrl.report()
        : { hits: 0, damage: 0 };
    line = "bullets " + info.hits + " · -" + info.damage + " hp";
  } else if (
    def.kind === "chainshot" ||
    def.kind === "spit" ||
    def.kind === "carousel" ||
    def.kind === "blades" ||
    def.kind === "delusion" ||
    def.kind === "spamton" ||
    def.kind === "duo"
  ) {
    const info =
      challenge.ctrl && challenge.ctrl.report
        ? challenge.ctrl.report()
        : { hits: 0, damage: 0 };
    line = def.name + " · " + info.hits + " hits · -" + info.damage + " hp";
  } else if (def.kind === "box") {
    const info =
      challenge.ctrl && challenge.ctrl.report ? challenge.ctrl.report() : {};
    if (info.winner === "you") {
      addTp(challenge.target, 10);
      line = "bout · " + characterOf(challenge.target).name + " · +10 tp";
    } else if (info.winner === "her") {
      addTp(challenge.attacker, 10);
      line = "bout · " + actor + " · +10 tp";
    } else {
      line = "bout · 0-0";
    }
  } else if (def.kind === "throw") {
    const info =
      challenge.ctrl && challenge.ctrl.report
        ? challenge.ctrl.report()
        : { perfect: false, line: "" };
    line = "throw · " + (info.perfect ? "goal" : "missed");
  } else if (def.kind === "laser") {
    const info =
      challenge.ctrl && challenge.ctrl.report
        ? challenge.ctrl.report()
        : { damage: 0 };
    line = "laser · -" + info.damage + " hp";
  } else if (result.win) {
    line = "cleared";
  } else {
    gained = def.timeoutTp || 0;
    line = "seal · +" + gained + " tp";
  }

  // the watcher's copy is scenery: the dodger's screen owns the numbers
  if (!challenge.mirror) {
    addTp(attacker, gained);
  }

  if (NET.online && !state.spectate && !challenge.mirror) {
    NET.send(
      "result",
      netSnapshot({ line: line })
    );
  }

  // no result screen: the fight comes straight back
  document.getElementById("ch-result").hidden = true;
  document.getElementById("ch-note").textContent = "";
  document.getElementById("ch-tp").textContent =
    fight.tp[attacker] + "/" + maxTpOf(attacker) + " tp";
  // settle this exact challenge: if the other side already threw the next
  // attack, the new one must not be torn down by this old timer
  setTimeout(function () {
    closeChallenge(challenge);
  }, 300);
}

function netSnapshot(extra) {
  const snap = {
    hp: { p1: fight.hp.p1, p2: fight.hp.p2 },
    hpMax: { p1: maxHpOf("p1"), p2: maxHpOf("p2") },
    tp: { p1: fight.tp.p1, p2: fight.tp.p2 },
    turn: fight.turn,
    lock: fight.lock,
    shield: fight.shield,
    ally: fight.ally,
    throws: fight.throws,
    recruitUses: fight.recruitUses,
    carouselUses: fight.carouselUses || 0,
    anyone: fight.anyone,
    anyoneOwner: fight.anyoneOwner,
    taunt: !!fight.taunt,
    guard: fight.guard || 0,
    tired: !!fight.tired,
    pacifyFor: fight.pacifyFor || null,
    whirl: fight.whirl || null,
    devilDeal: !!fight.devilDeal,
    fleeBlocked: !!fight.fleeBlocked,
  };
  return Object.assign(snap, extra || {});
}

function applyNet(message) {
  if (message.hp) fight.hp = { p1: message.hp.p1, p2: message.hp.p2 };
  if (message.hpMax) {
    fight.hpMax = { p1: message.hpMax.p1, p2: message.hpMax.p2 };
  }
  if (message.tp) fight.tp = { p1: message.tp.p1, p2: message.tp.p2 };
  if (message.turn) fight.turn = message.turn;
  if (message.lock !== undefined) fight.lock = message.lock;
  if (message.anyone !== undefined) fight.anyone = message.anyone;
  if (message.anyoneOwner !== undefined) fight.anyoneOwner = message.anyoneOwner;
  if (message.taunt !== undefined) fight.taunt = !!message.taunt;
  if (message.guard !== undefined) fight.guard = message.guard;
  if (message.shield !== undefined) fight.shield = message.shield;
  if (message.ally !== undefined) fight.ally = message.ally;
  if (message.throws !== undefined) fight.throws = message.throws;
  if (message.recruitUses !== undefined) fight.recruitUses = message.recruitUses;
  if (message.carouselUses !== undefined) fight.carouselUses = message.carouselUses;
  if (message.tired !== undefined) fight.tired = !!message.tired;
  if (message.pacifyFor !== undefined) fight.pacifyFor = message.pacifyFor;
  if (message.whirl !== undefined) fight.whirl = message.whirl;
  if (message.devilDeal !== undefined) fight.devilDeal = !!message.devilDeal;
  if (message.fleeBlocked !== undefined) fight.fleeBlocked = !!message.fleeBlocked;
}

function closeChallenge(settleFor) {
  const challenge = state.mini;
  if (!challenge) return;
  screens.challenge.classList.remove("ch-whirl");
  // a late settle never closes the challenge that replaced it
  if (settleFor && challenge !== settleFor) return;
  cancelAnimationFrame(challenge.raf);
  if (challenge.ctrl && challenge.ctrl.destroy) challenge.ctrl.destroy();

  // the watcher's copy is scenery: the real result and state come over the wire
  if (challenge.mirror) {
    state.mini = null;
    go("fight");
    renderFight();
    return;
  }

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
  if (fight.lock && fight.lock.player === challenge.attacker) {
    fight.lock.turns -= 1;
    if (fight.lock.turns <= 0) fight.lock = null;
  }

  // queen's shield: one round spent for every attack aimed at its owner
  if (
    fight.shield &&
    fight.shield.owner === challenge.target &&
    !(challenge.def && challenge.def.act)
  ) {
    fight.shield.rounds -= 1;
    if (fight.shield.rounds <= 0) fight.shield = null;
  }

  const casting = challenge.def && challenge.def.id === "rules";
  if (!casting && fight.anyone > 0 && fight.anyoneOwner === challenge.attacker) {
    fight.anyone -= 1;
    if (fight.anyone <= 0) {
      // the rules collect: he turns to stone and the fight is over
      fight.anyone = 0;
      fight.hp[fight.anyoneOwner] = 0;
      knockOut();
      return;
    }
  }

  if (challenge.def && challenge.def.bonus) {
    // the ally swings for free: the turn stays with its side
    fight.turn = challenge.def.bonusSide || challenge.attacker;
  } else {
    fight.turn = otherOf(challenge.attacker);
  }
  payTurnFloor();
  go("fight");

  if (NET.online) NET.send("next", netSnapshot());

  if (
    !(challenge.def && challenge.def.bonus) &&
    fight.ally &&
    fight.ally.side === fight.turn &&
    !state.ko
  ) {
    setTimeout(allySwing, 500);
  }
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
  // the tp the attacker just spent belongs on this screen too, or its copy
  // of the bar is a moment older and the next snapshot undoes the spend
  if (message.tp && typeof message.tp.p1 === "number") {
    fight.tp = { p1: message.tp.p1, p2: message.tp.p2 };
  }
  if (message.whirl !== undefined) fight.whirl = message.whirl;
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
  // the mirror has usually closed by now: keep the fight screen honest
  if (state.screen === "fight") renderFight();
});

// the player side's live dodge, drawn on the watcher's screen
function applyRemoteSoul(message) {
  const challenge = state.mini;
  if (!challenge || !challenge.mirror) return;

  const soul = typeof liveSoul !== "undefined" ? liveSoul : null;
  if (soul) {
    soul.remote = { fx: Number(message.fx) || 0, fy: Number(message.fy) || 0 };
  }
  if (typeof message.hp === "number") fight.hp[challenge.target] = message.hp;
  if (typeof message.tp === "number") fight.tp[challenge.target] = message.tp;
  paintChallengeHud();
}

NET.on("soul", applyRemoteSoul);

// king hauls the chainmail box from his own phone
NET.on("box", function (message) {
  const challenge = state.mini;
  if (!challenge || !challenge.ctrl || !challenge.ctrl.remoteBox) return;
  challenge.ctrl.remoteBox(Number(message.fx) || 0, Number(message.fy) || 0);
});

NET.on("sync", function (message) {
  applyNet(message);
  if (!state.spectate && state.screen === "fight") renderFight();
});

NET.on("next", function (message) {
  applyNet(message);
  clearSpectate();
  go("fight");
  // an act never leaves the fight screen, so the list and the turn marker have
  // to be redrawn here instead of by the screen change
  if (state.screen === "fight") renderFight();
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
  // the other side gets the same ending: all music off, the win sound on
  audio.stopMusic();
  if (audio.stopUlt) audio.stopUlt();
  if (audio.winJingle) audio.winJingle();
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

  const loser = fight.hp.p1 <= 0 ? "p1" : "p2";
  const winner = otherOf(loser);

  // every track dies with the match, ultimate or not
  audio.stopMusic();
  if (audio.stopUlt) audio.stopUlt();
  audio.winJingle();
  renderWin(winner);
  go("win");

  if (NET.online) NET.send("ko", { winner: winner });
  audio.setSilent(false);
}

function renderWin(player) {
  const character = characterOf(player);
  const card = document.getElementById("win-card");

  if (typeof addWin === "function") addWin(player);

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

  // doubled by attack: the ultimate throws ten boxes, the double duke twenty
  const count = api.empowered ? Math.max(1, (api.def && api.def.boxes) || 1) : 1;

  const goal = document.createElement("div");
  goal.className = "duke-goal";
  stage.appendChild(goal);

  const boxes = [];
  let goalX = 0;
  let goalY = 0;
  let goalR = 40;
  let rounds = 0;

  function stageRect() {
    return stage.getBoundingClientRect();
  }

  function placeGoal() {
    goal.style.left = goalX + "px";
    goal.style.top = goalY + "px";
    goal.style.width = goalR * 2 + "px";
    goal.style.height = goalR * 1.5 + "px";
  }

  function placeBox(box) {
    box.el.style.left = box.x + "px";
    box.el.style.top = box.y + "px";
  }

  function inGoal(box) {
    const rect = box.el.getBoundingClientRect();
    const area = stageRect();
    const cx = rect.left + rect.width / 2 - area.left;
    const cy = rect.top + rect.height / 2 - area.top;
    return Math.hypot(cx - goalX, cy - goalY) < goalR * 1.15;
  }

  function addBox() {
    const el = document.createElement("img");
    el.className = "duke-box";
    el.src = "assets/crate.png";
    el.alt = "";
    el.draggable = false;
    stage.appendChild(el);

    const box = { el: el, x: 0, y: 0, drag: null, ox: 0, oy: 0, gone: false };

    el.addEventListener("pointerdown", function (event) {
      if (api.isOver() || box.gone) return;
      const rect = el.getBoundingClientRect();
      box.drag = event.pointerId;
      box.ox = event.clientX - (rect.left + rect.width / 2);
      box.oy = event.clientY - (rect.top + rect.height / 2);
      el.setPointerCapture(event.pointerId);
      event.preventDefault();
    });

    el.addEventListener("pointermove", function (event) {
      if (box.drag !== event.pointerId) return;
      const area = stageRect();
      box.x = clamp(event.clientX - area.left - box.ox, 24, area.width - 24);
      box.y = clamp(event.clientY - area.top - box.oy, 24, area.height - 24);
      placeBox(box);
    });

    function release(event) {
      if (box.drag !== event.pointerId) return;
      box.drag = null;
      if (!inGoal(box)) return;
      box.gone = true;
      el.style.display = "none";
      rounds += 1;
      goal.classList.add("hit");
      window.setTimeout(function () {
        goal.classList.remove("hit");
      }, 220);
      if (
        boxes.every(function (other) {
          return other.gone;
        })
      ) {
        api.end({ win: true });
      }
    }

    el.addEventListener("pointerup", release);
    el.addEventListener("pointercancel", release);

    boxes.push(box);
    return box;
  }

  function newRound() {
    const rect = stageRect();
    const w = rect.width;
    const h = rect.height;
    goalR = clamp(Math.min(w, h) * 0.14, 26, 56);

    goalX = goalR + Math.random() * Math.max(1, w - goalR * 2);
    goalY = goalR + Math.random() * Math.max(1, h - goalR * 2.4);
    goal.classList.remove("hit");
    placeGoal();

    boxes.forEach(function (box) {
      box.el.remove();
    });
    boxes.length = 0;

    // the single box keeps its old size; a crowd has to share the box
    const size = count > 1 ? clamp(Math.min(w, h) * 0.16, 26, 74) : 0;
    const margin = Math.max(26, size * 0.7);

    for (let i = 0; i < count; i += 1) {
      const box = addBox();
      if (size) box.el.style.width = size + "px";
      let tries = 0;
      do {
        box.x = margin + Math.random() * Math.max(1, w - margin * 2);
        box.y = margin + Math.random() * Math.max(1, h - margin * 2);
        tries += 1;
      } while (Math.hypot(box.x - goalX, box.y - goalY) < goalR * 1.5 && tries < 30);
      placeBox(box);
    }
  }

  newRound();

  return {
    tick: function () {},
    report: function () {
      return { rounds: rounds };
    },
    destroy: function () {
      boxes.forEach(function (box) {
        box.el.remove();
      });
      boxes.length = 0;
    },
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

  document.getElementById("ch-note").textContent = "";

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
  let side = 0;

  function size() {
    const rect = stage.getBoundingClientRect();
    side = Math.min(rect.width, rect.height) * 0.92;
    seal.style.width = side + "px";
    seal.style.height = side + "px";
  }

  // the numbers sit in one row across the middle of the seal, and the row
  // rerolls its order instead of scattering the spades around the circle
  function shuffle() {
    const live = spades.filter(function (spade) {
      return !spade.dataset.done;
    });
    if (!live.length) return;
    const step = side * 0.185;
    const slots = live.map(function (spade, index) {
      return side / 2 + (index - (live.length - 1) / 2) * step;
    });
    for (let i = slots.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const swap = slots[i];
      slots[i] = slots[j];
      slots[j] = swap;
    }
    live.forEach(function (spade, index) {
      spade.style.left = slots[index] + "px";
      spade.style.top = side / 2 + "px";
    });
  }

  function penalty(amount) {
    fight.hp[api.target] = Math.max(0, fight.hp[api.target] - amount);
    paintChallengeHud();
  }

  spades.forEach(function (spade) {
    spade.addEventListener("click", function () {
      if (api.isOver() || spade.dataset.done) return;
      if (Number(spade.dataset.n) === order[progress]) {
        // a correct spade is spent: it pops and is gone for good
        spade.dataset.done = "1";
        spade.classList.add("hit");
        window.setTimeout(function () {
          if (spade.parentNode) spade.parentNode.removeChild(spade);
        }, 220);
        progress += 1;
        if (progress >= 3) api.end({ win: true });
      } else {
        penalty(1);
        seal.classList.remove("bad");
        void seal.offsetWidth;
        seal.classList.add("bad");
      }
    });
  });

  size();
  shuffle();
  const shuffler = setInterval(shuffle, 2000);

  // every second the seal takes 1 tp from the target and pays king 2
  const drainer = setInterval(function () {
    if (api.isOver()) return;
    const target = api.target;
    const attacker = api.attacker;
    if (!target || !attacker) return;
    if (fight.tp[target] <= 0) return;
    fight.tp[target] -= 1;
    addTp(attacker, 2);
    const tpEl = document.getElementById("ch-tp");
    if (tpEl) tpEl.textContent = fight.tp[attacker] + "/" + MAX_TP + " tp";
    if (typeof paintChallengeHud === "function") paintChallengeHud();
  }, 1000);

  window.addEventListener("resize", size);

  return {
    destroy: function () {
      clearInterval(shuffler);
      clearInterval(drainer);
      window.removeEventListener("resize", size);
    },
  };
}

/* ---------- king: crown's guard (4 tp, one turn) ---------- */

function makeGuard(stage, api) {
  stage.classList.add("ch-taunt");
  fight.guard = 3;

  const line = document.createElement("div");
  line.className = "taunt-line";
  line.textContent = "king's cape.";
  const tail = document.createElement("div");
  tail.className = "taunt-tail";
  tail.textContent = "the next 3 damage is eaten";
  stage.appendChild(line);
  stage.appendChild(tail);

  const noteEl = document.getElementById("ch-note");
  if (noteEl) noteEl.textContent = "";

  const stop = window.setTimeout(function () {
    api.end({});
  }, 2000);

  return {
    destroy: function () {
      clearTimeout(stop);
    },
  };
}

/* ---------- jevil: pirouette (10 tp, one turn) ---------- */

function makePirouette(stage, api) {
  stage.classList.add("ch-taunt");
  // a promise: the next battle box aimed at them comes spinning
  fight.whirl = api.target;

  const line = document.createElement("div");
  line.className = "taunt-line";
  line.textContent = "pirouette.";
  stage.appendChild(line);

  const noteEl = document.getElementById("ch-note");
  if (noteEl) noteEl.textContent = "";

  const stop = window.setTimeout(function () {
    api.end({});
  }, 2000);

  return {
    destroy: function () {
      clearTimeout(stop);
    },
  };
}

/* ---------- jevil: the devil's deal (1 tp, rest of the fight) ---------- */

function makeDeal(stage, api) {
  stage.classList.add("ch-taunt");
  // both sides collect two more every time either side earns anything
  fight.devilDeal = true;

  const line = document.createElement("div");
  line.className = "taunt-line";
  line.textContent = "the devil's deal.";
  stage.appendChild(line);

  const noteEl = document.getElementById("ch-note");
  if (noteEl) noteEl.textContent = "";

  const stop = window.setTimeout(function () {
    api.end({});
  }, 2000);

  return {
    destroy: function () {
      clearTimeout(stop);
    },
  };
}

/* ---------- pacify: the act his enemy holds from the first turn ---------- */

function pacifyDef() {
  return {
    id: "pacify",
    name: "pacify",
    cost: 0,
    desc: fight.tired ? "act · he is tired" : "act · locked until he is tired",
    duration: 3,
    act: true,
    localOnly: true,
    make: makePacify,
  };
}

function makePacify(stage, api) {
  stage.classList.add("ch-taunt");

  if (!fight.tired) {
    api.end({});
    return {};
  }

  const line = document.createElement("div");
  line.className = "taunt-line";
  line.textContent = "pacify.";
  stage.appendChild(line);

  const stop = window.setTimeout(function () {
    const jevilSide =
      state.picks.p1 === "jevil"
        ? "p1"
        : state.picks.p2 === "jevil"
          ? "p2"
          : null;
    if (jevilSide) fight.hp[jevilSide] = 0;
    if (typeof clearSpectate === "function") clearSpectate();
    knockOut();
  }, 1500);

  return {
    destroy: function () {
      clearTimeout(stop);
    },
  };
}

/* ---------- full screen flashbang ---------- */

// a white sheet over the whole screen with a line on top of it, so the bang
// is the screen itself and never just the battle box
function flashbang(text) {
  const overlay = document.createElement("div");
  overlay.className = "flashbang-screen";

  const sheet = document.createElement("div");
  sheet.className = "flashbang-sheet";
  overlay.appendChild(sheet);

  if (text) {
    const line = document.createElement("div");
    line.className = "flashbang-text";
    line.textContent = text;
    overlay.appendChild(line);
  }

  document.body.appendChild(overlay);

  return {
    sheet: sheet,
    destroy: function () {
      overlay.remove();
    },
  };
}

/* ---------- rouxls: true power of the rules (50 tp ultimate) ---------- */

function makeRules(stage, api) {
  stage.classList.add("ch-rules");

  // the whole soundtrack dies the moment he casts
  audio.stopMusic();

  const owner = api.attacker;
  const INTRO = 3;
  const STEP = 1.1;

  // one bang per rule, the card's own sound under every one of them
  const RULES = [
    "ROUXLS DOUBLED BY ATTACK!",
    "ROUXLS DOUBLED BY HEALTH!",
    "ROUXLS CAN NOW DO ANYONES ATTACK",
    "ROUXLS HAS HARDER ATTACKS",
    "5 TURNS.",
  ];

  // the bang lands on the first frame of the light
  audio.flash();
  let bang = flashbang("true power of the rules.");

  let t = 0;
  let step = -1;
  let done = false;

  function finish() {
    if (done) return;
    done = true;
    if (bang) bang.destroy();
    audio.stopFlash();
    audio.ult();

    // five turns where every attack in the game is his to throw
    fight.anyone = 5;
    fight.anyoneOwner = owner;

    // doubled by health
    fight.hpMax = fight.hpMax || { p1: MAX_HP, p2: MAX_HP };
    fight.hpMax[owner] = MAX_HP * 2;
    fight.hp[owner] = Math.min(fight.hpMax[owner], fight.hp[owner] + MAX_HP);
    if (typeof renderFight === "function") renderFight();

    api.end({});
  }

  return {
    tick: function (delta) {
      if (done) return;
      t += delta;

      // the intro we already had: slow, blinding pulses
      if (t < INTRO) {
        const pulse = (Math.sin(t * 1.15 - Math.PI / 2) + 1) / 2;
        bang.sheet.style.opacity = String(Math.min(1, pulse * 1.2));
        return;
      }

      const elapsed = t - INTRO;
      const index = Math.floor(elapsed / STEP);
      if (index >= RULES.length) {
        finish();
        return;
      }

      // every new rule is its own flashbang, with the card's bang again
      if (index !== step) {
        step = index;
        if (bang) bang.destroy();
        audio.flash();
        bang = flashbang(RULES[index]);
      }

      const within = elapsed - index * STEP;
      bang.sheet.style.opacity = String(clamp(1.1 - within * 0.5, 0.65, 1));
    },
    destroy: function () {
      if (bang) bang.destroy();
    },
  };
}

/* ---------- rouxls: rouxls kaard (5 tp, one turn) ---------- */

function makeKaard(stage, api) {
  stage.classList.add("ch-taunt");
  // no damage, just paperwork: the other side only gets to act for two turns
  fight.lock = { player: otherOf(api.attacker), turns: 2 };

  const noteEl = document.getElementById("ch-note");
  if (noteEl) noteEl.textContent = "";

  // a card is played: the whole screen just goes white, no words on it
  audio.flash();
  const bang = flashbang();

  let t = 0;

  return {
    tick: function (delta) {
      if (t >= 1) return;
      t = Math.min(1, t + delta);
      bang.sheet.style.opacity = String(Math.sin(t * Math.PI));
      if (t >= 1) {
        audio.stopFlash();
        bang.destroy();
        api.end({});
      }
    },
    destroy: function () {
      bang.destroy();
    },
  };
}

/* ---------- queen: shield (1 tp, three rounds) ---------- */

function makeShield(stage, api) {
  // an act: nothing plays, the turn simply passes. The plate only shows up
  // once a battle box is aimed at him, for the next three rounds.
  fight.shield = { owner: api.attacker, rounds: 3 };

  const noteEl = document.getElementById("ch-note");
  if (noteEl) noteEl.textContent = "";

  // the act resolves the moment it is clicked: no minigame, no wait
  api.end({});
  return {};
}

/* ---------- king: taunt (5 tp, one turn) ---------- */

function makeTaunt(stage, api) {
  stage.classList.add("ch-taunt");
  fight.taunt = true;

  const line = document.createElement("div");
  line.className = "taunt-line";
  line.textContent = "come on then.";
  const tail = document.createElement("div");
  tail.className = "taunt-tail";
  tail.textContent = "every graze pays king from now on";
  stage.appendChild(line);
  stage.appendChild(tail);

  const noteEl = document.getElementById("ch-note");
  if (noteEl) noteEl.textContent = "";

  const stop = window.setTimeout(function () {
    api.end({});
  }, 2000);

  return {
    destroy: function () {
      clearTimeout(stop);
    },
  };
}

/* ---------- rouxls: thy wormeth (5 tp) ---------- */

function makeWorms(stage, api) {
  stage.classList.add("ch-worms");
  const noteEl = document.getElementById("ch-note");
  if (noteEl) noteEl.textContent = "";

  // rouxls never dug a hole in his life: the worms find nothing to work with
  const caster = characterOf(api.attacker).id;
  const noHoles = caster !== "lancer";
  if (noHoles || typeof fight === "undefined" || !fight.dug) {
    // the pop-up is for rouxls only, the other side just waits it out
    const local = !NET.online || NET.mine() === api.attacker;
    if (local) {
      const none = document.createElement("div");
      none.className = "worm-none";
      none.textContent = "no holes found";
      stage.appendChild(none);
    }
    const stop = window.setTimeout(function () {
      api.end({});
    }, 1700);
    return {
      destroy: function () {
        clearTimeout(stop);
      },
    };
  }

  const field = document.createElement("div");
  field.className = "worm-field";
  stage.appendChild(field);

  const HOLES = [
    [0.3, 0.42],
    [0.68, 0.54],
    [0.46, 0.74],
  ];

  const holes = HOLES.map(function (spot) {
    const el = document.createElement("img");
    el.className = "dirt-hole";
    el.src = "assets/hole.png";
    el.alt = "";
    el.draggable = false;
    field.appendChild(el);
    return { el: el, fx: spot[0], fy: spot[1], x: 0, y: 0, rx: 1, ry: 1 };
  });

  let w = 1;
  let h = 1;

  function layout() {
    const rect = field.getBoundingClientRect();
    w = Math.max(1, rect.width);
    h = Math.max(1, rect.height);
    const size = Math.round(clamp(w * 0.07, 20, 42));
    holes.forEach(function (hole) {
      hole.x = hole.fx * w;
      hole.y = hole.fy * h;
      hole.rx = size * 0.5;
      hole.ry = size * 0.34;
      hole.el.style.width = size + "px";
      hole.el.style.height = size * 0.68 + "px";
      hole.el.style.transform =
        "translate(" + (hole.x - hole.rx) + "px," + (hole.y - hole.ry) + "px)";
    });
  }

  const worms = [];
  let spawned = 0;
  let spawnAcc = 0;
  let kicked = false;
  let kickImg = null;
  let kickT = 0;
  let kickFrom = { x: 0, y: 0 };

  function spawnWorm() {
    const hole = holes[Math.floor(Math.random() * holes.length)];
    const edge = Math.random();
    let x;
    let y;
    if (edge < 0.4) {
      x = Math.random() * w;
      y = h + 40;
    } else if (edge < 0.75) {
      x = Math.random() * w;
      y = -40;
    } else {
      x = Math.random() < 0.5 ? -40 : w + 40;
      y = Math.random() * h;
    }

    const el = document.createElement("img");
    el.className = "worm";
    el.src = "assets/worm.png";
    el.alt = "";
    el.draggable = false;
    const size = Math.round(clamp(w * 0.16, 40, 84));
    el.style.width = size + "px";
    field.appendChild(el);

    worms.push({
      el: el,
      x: x,
      y: y,
      hole: hole,
      size: size,
      speed: clamp(w * (0.3 + Math.random() * 0.14), 110, 460),
      wob: Math.random() * Math.PI * 2,
      sink: 0,
      dead: false,
    });
  }

  function move(worm, delta) {
    if (worm.dead) return;
    const dx = worm.hole.x - worm.x;
    const dy = worm.hole.y - worm.y;
    const dist = Math.hypot(dx, dy);

    // the holes are tiny, so a worm counts as home as soon as it is over one
    if (dist < Math.max(worm.hole.rx * 0.5, 22)) {
      worm.sink += delta * 2.8;
      if (worm.sink >= 1) {
        worm.dead = true;
        if (worm.el.parentNode) worm.el.parentNode.removeChild(worm.el);
        return;
      }
      worm.el.style.opacity = String(1 - worm.sink);
      worm.el.style.transform =
        "translate(" +
        (worm.x - worm.size / 2) +
        "px," +
        (worm.y - worm.size / 2 + worm.sink * worm.size) +
        "px) scale(" +
        (1 - worm.sink * 0.4) +
        ")";
      return;
    }

    const step = worm.speed * delta;
    worm.x += (dx / dist) * step;
    worm.y += (dy / dist) * step;
    worm.wob += delta * 9;
    worm.el.style.transform =
      "translate(" +
      (worm.x - worm.size / 2) +
      "px," +
      (worm.y - worm.size / 2) +
      "px) rotate(" +
      Math.sin(worm.wob) * 14 +
      "deg)";
  }

  function kick() {
    kicked = true;
    // the holes are full: lancer is thrown back out of the dirt for good
    fight.dug = false;
    const hole = holes[Math.floor(Math.random() * holes.length)];
    kickFrom = { x: hole.x, y: hole.y - hole.ry };
    kickImg = document.createElement("img");
    kickImg.className = "worm-kick";
    kickImg.src = "assets/dig1.png";
    kickImg.alt = "";
    kickImg.draggable = false;
    kickImg.style.width = Math.round(clamp(w * 0.24, 72, 150)) + "px";
    field.appendChild(kickImg);
  }

  layout();
  window.addEventListener("resize", layout);

  return {
    tick: function (delta) {
      if (api.isOver()) return;

      if (!kicked) {
        spawnAcc += delta;
        if (spawned < 20 && spawnAcc >= 0.16) {
          spawnAcc = 0;
          spawned += 1;
          spawnWorm();
        }
        let live = 0;
        for (let i = 0; i < worms.length; i += 1) {
          move(worms[i], delta);
          if (!worms[i].dead) live += 1;
        }
        if (spawned >= 20 && live === 0) kick();
        return;
      }

      if (!kickImg) return;
      kickT += delta;
      const size = kickImg.getBoundingClientRect().width || 60;
      const x = kickFrom.x + kickT * 150;
      const y = kickFrom.y - kickT * 150 - Math.sin(Math.min(1, kickT / 0.6) * Math.PI * 0.5) * 40;
      kickImg.style.transform =
        "translate(" +
        (x - size / 2) +
        "px," +
        (y - size / 2) +
        "px) rotate(" +
        kickT * 540 +
        "deg)";
      kickImg.style.opacity = String(Math.max(0, 1 - Math.max(0, kickT - 0.5) / 0.7));
      if (kickT > 1.2) {
        if (kickImg.parentNode) kickImg.parentNode.removeChild(kickImg);
        kickImg = null;
        api.end({});
      }
    },
    destroy: function () {
      window.removeEventListener("resize", layout);
      if (kickImg && kickImg.parentNode) kickImg.parentNode.removeChild(kickImg);
    },
  };
}

/* ---------- king: chainmail (15 / 20 / 25 tp) ---------- */

const SPADE_SPOTS = (function () {
  // a clean, evenly spaced 3 x 4 board: rows and columns, not scattered
  const spots = [];
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      // even pitch, with a clear lane left for the battle box in the middle
      spots.push([0.2 + col * 0.3, row < 2 ? 0.13 + row * 0.14 : 0.45 + row * 0.14]);
    }
  }
  return spots;
})();

function makeDig(stage, api) {
  const DIG_FRAMES = ["assets/dig1.png", "assets/dig2.png"];

  DIG_FRAMES.forEach(function (src) {
    const pre = new Image();
    pre.src = src;
  });

  const hold = document.createElement("div");
  hold.className = "dig-hold";
  const img = document.createElement("img");
  img.className = "dig-lancer";
  img.alt = "";
  img.draggable = false;
  img.src = DIG_FRAMES[0];
  hold.appendChild(img);
  stage.appendChild(hold);

  audio.stopMusic();
  audio.dig();

  let frame = 0;
  let sinceSwitch = 0;

  return {
    tick: function (delta) {
      sinceSwitch += delta;
      if (sinceSwitch < 0.1) return;
      sinceSwitch = 0;
      frame = 1 - frame;
      img.src = DIG_FRAMES[frame];
      img.classList.toggle("dig-b", frame === 1);
    },
    destroy: function () {
      audio.stopDig();
      // from now on the fight is played from inside the dirt
      fight.dug = true;
      if (hold.parentNode) hold.parentNode.removeChild(hold);
    },
  };
}

function makeChainmail(stage, api, options) {
  const opts = options || {};
  const spikeDamage = opts.spikeDamage || 4;
  const bikeDamage = opts.bikeDamage || 3;
  const bulletDamage = opts.bulletDamage || 2;

  const bullets = [];
  let bulletPx = 24;
  let shootTimer = 0.5;
  let grazeAcc = 0;
  const spadeDamage = 2;
  const canDrag = opts.drag !== false;
  const mirror = !!api.mirror;
  // the box is king's to haul: online, only his phone drags it and every move is
  // sent over to the dodger's copy. offline there is just the one screen.
  const kingDrags = canDrag && mirror && NET.online;
  const localDrag = canDrag && !NET.online;

  // dig! dig! dig! leaves lancer as the dig sprite with holes round the box
  const dug = !!(fight && fight.dug);
  let holes = null;
  let holeSize = 0;
  let holePad = 0;
  let dugSafe = false;
  let holeKicker = null;
  let holeCd = 0;

  const narrow =
    window.matchMedia("(orientation: portrait)").matches ||
    window.innerWidth < 820;
  const zoom = narrow ? 0.72 : 1;

  stage.classList.add("ch-cm");
  if (kingDrags) stage.classList.add("cm-king-drag");

  document.getElementById("ch-note").textContent = "";

  const world = document.createElement("div");
  world.className = "cm-world";
  stage.appendChild(world);

  const box = document.createElement("div");
  box.className = "cm-box" + (opts.bike ? " cm-plain" : "");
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

  // lancer's bike run has no chain and no king: he just drives through
  if (opts.bike) {
    chain.style.display = "none";
    king.style.display = "none";
  }

  if (dug) holes = createDirtHoles(box);

  const heart = document.createElement("div");
  heart.className = "cm-heart" + (dug ? " is-dug" : "");
  heart.innerHTML = dug ? dugSoulMarkup() : heartMarkup();
  world.appendChild(heart);

  // the graze band, drawn the same way as in every other dodge: the soul's own
  // picture traced just outside it, lit while something is inside the band
  const grazeShell = document.createElement("div");
  grazeShell.className = "sb-graze cm-graze";
  grazeShell.innerHTML = '<i aria-hidden="true"></i>';
  world.appendChild(grazeShell);

  let bikeImg = null;
  let bikeW = 1;
  let bikeH = 1;
  let bikeX = 0;
  let bikeY = 0;
  let bikeDir = -1;
  let bikeWait = 0.7;
  let bikeSpin = 0;
  let bikeVy = 0;
  let hop = 0;

  // the jump bike rides the air just over the top wall, never off the screen
  function shootLaneY() {
    return clamp(boxY - bikeH * 0.25, bikeH * 0.55, boxY + boxH * 0.2);
  }

  if (opts.bike) {
    bikeImg = document.createElement("img");
    bikeImg.className = "cm-bike";
    bikeImg.src = "assets/lancer-bike.png";
    bikeImg.alt = "";
    bikeImg.draggable = false;
    world.appendChild(bikeImg);
  }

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
  let grazeGlow = 0;
  let bob = 0;

  let boxDrag = null;
  let heartDrag = null;
  const keys = [];
  const path = [];

  function hurt(amount) {
    if (dug && dugSafe) return;
    const dealt = hurtPlayer(api.target, amount);
    if (dealt <= 0) {
      flash = 0.25;
      return;
    }
    hits += 1;
    damage += dealt;
    // pain pays: every point taken hands tp to whoever threw the attack
    addTp(api.attacker, dealt);
  }

  function spawnRing() {
    const count = 10;
    const speed = worldW * 0.45;
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.25;
      const el = document.createElement("img");
      el.className = "cm-bullet";
      el.src = "assets/bullet.png";
      el.alt = "";
      el.draggable = false;
      el.style.width = bulletPx + "px";
      el.style.height = bulletPx + "px";
      world.appendChild(el);
      bullets.push({
        el: el,
        x: bikeX,
        y: bikeY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        deg: (angle * 180) / Math.PI + 90,
        life: 3.4,
      });
    }
  }

  // grazing: brushing a hitbox without being hit feeds tp, at the same
  // steady five tp every three seconds as everywhere else
  function grazeTick(delta, touching) {
    grazeFeed(delta, touching);
  }

  function resize() {
    const rect = stage.getBoundingClientRect();
    worldW = Math.max(1, Math.round(rect.width / zoom));
    worldH = Math.max(1, Math.round(rect.height / zoom));

    world.style.width = worldW + "px";
    world.style.height = worldH + "px";
    world.style.transform = "scale(" + zoom + ")";

    if (opts.bike) {
      // lancer's run gets the full-size clean box: no spikes, much roomier
      boxW = Math.round(worldW * 0.94);
      boxH = Math.min(boxW, Math.round(worldH * 0.66));
      boxX = Math.round((worldW - boxW) / 2);
      boxY = Math.round((worldH - boxH) / 2);
    } else {
      boxW = Math.round(worldW * 0.46);
      boxH = Math.min(boxW, Math.round(worldH * 0.55));
      boxX = Math.round((worldW - boxW) * 0.3);
      boxY = Math.round((worldH - boxH) / 2);
    }
    heartX = boxX + boxW / 2;
    heartY = boxY + boxH / 2;

    if (holes) {
      holeSize = Math.round(clamp(worldW * 0.07, 20, 42));
      holePad = Math.round(holeSize * 0.45);
      holes.layout(0, 0, boxW, boxH, holeSize);
    }

    bulletPx = Math.round(clamp(worldW * 0.055, 16, 36));

    if (bikeImg) {
      bikeH = opts.shoot
        ? clamp(boxH * 0.3, 40, 120)
        : clamp(boxH * 0.52, 52, 190);
      bikeW = bikeH * (220 / 204);
      if (opts.shoot) bikeY = shootLaneY();
    }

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

  function clampHeart(x, y) {
    const pad = dug ? holePad : 0;
    heartX = clamp(x, boxX + HEART_R - pad, boxX + boxW - HEART_R + pad);
    heartY = clamp(y, boxY + HEART_R - pad, boxY + boxH - HEART_R + pad);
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
      // 0.39 = king's glove tip, so the chain tucks under the hand
      chain.style.left = boxX + boxW + "px";
      chain.style.width =
        Math.max(0, kingLeft + kingWidth * 0.39 - (boxX + boxW)) + "px";
      chain.style.backgroundPosition = "left center";
      chain.style.backgroundImage = 'url("assets/chain-link.png")';
    } else {
      king.style.left = "0px";
      king.style.transform = "scaleX(-1)";
      chain.style.left = kingWidth * 0.61 + "px";
      chain.style.width = Math.max(0, boxX - kingWidth * 0.61) + "px";
      chain.style.backgroundPosition = "right center";
      chain.style.backgroundImage = 'url("assets/chain-link-flip.png")';
    }

    if (bikeImg) {
      bikeImg.style.width = bikeW + "px";
      bikeImg.style.height = bikeH + "px";
      bikeImg.style.transform =
        "translate(" +
        (bikeX - bikeW / 2) +
        "px," +
        (bikeY - bikeH / 2) +
        "px) rotate(" +
        bikeSpin +
        "deg)" +
        (bikeDir < 0 ? " scaleX(-1)" : "");
      bikeImg.style.opacity = bikeWait > 0 ? "0" : "1";
    }

    bullets.forEach(function (b) {
      b.el.style.transform =
        "translate(" +
        (b.x - bulletPx / 2) +
        "px," +
        (b.y - bulletPx / 2) +
        "px) rotate(" +
        b.deg +
        "deg)";
    });

    const grazeRing = (HEART_R + GRAZE_BAND) * 2;
    const grazeTall = (grazeRing * 64) / 60;
    const shade = Math.round(96 + 159 * grazeGlow);
    grazeShell.style.width = grazeRing + "px";
    grazeShell.style.height = grazeTall + "px";
    grazeShell.style.opacity = String(grazeGlow);
    grazeShell.style.color = "rgb(" + shade + "," + shade + "," + shade + ")";
    grazeShell.style.transform =
      "translate(" +
      (heartX - grazeRing / 2) +
      "px," +
      (heartY - grazeTall / 2) +
      "px)";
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

    // king's phone: the whole screen grabs the box, nowhere is a miss
    if (kingDrags) {
      boxDrag = {
        id: event.pointerId,
        dx: point.x - boxX,
        dy: point.y - boxY,
      };
      event.preventDefault();
      return;
    }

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
      localDrag &&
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
      clampHeart(point.x, point.y);
      draw();
      return;
    }

    moveBox(point.x - boxDrag.dx, point.y - boxDrag.dy);
  }

  function onUp(event) {
    if (boxDrag && boxDrag.id === event.pointerId) {
      boxDrag = null;
      // the finger lifts: send the exact spot, throttling must not lose it
      if (kingDrags) sendBox(true);
    }
    if (heartDrag === event.pointerId) heartDrag = null;
  }

  function sendBox(force) {
    if (!kingDrags || !NET.online) return;
    const maxX = Math.max(0, worldW - boxW);
    const maxY = Math.max(0, worldH - boxH);
    const stamp = performance.now();
    if (!force && sendBox.sent && stamp - sendBox.sent < 33) return;
    sendBox.sent = stamp;
    NET.send("box", {
      fx: maxX ? boxX / maxX : 0,
      fy: maxY ? boxY / maxY : 0,
    });
  }

  function moveBox(nextX, nextY) {
    const maxX = Math.max(0, worldW - boxW);
    const maxY = Math.max(0, worldH - boxH);
    nextX = clamp(nextX, 0, maxX);
    nextY = clamp(nextY, 0, maxY);

    // king's phone only: haul the box and tell the dodger's copy where it is
    if (kingDrags) {
      boxX = nextX;
      boxY = nextY;
      sendBox(false);
      draw();
      return;
    }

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

    clampHeart(heartX, heartY);

    holeCd = Math.max(0, holeCd - delta);

    if (holes && !dugSafe && holeCd <= 0) {
      const hole = holes.inside(heartX - boxX, heartY - boxY);
      if (hole) {
        // he drops into the dirt: gone from sight, and nothing can touch him
        dugSafe = true;
        heart.classList.add("in-hole");
        holeKicker = wormFromHole(box, hole, function () {
          // the worm digs him back out: visible again, and open to hits
          dugSafe = false;
          heart.classList.remove("in-hole");
          holeCd = 0.7;
          if (holeKicker) {
            holeKicker.cancel();
            holeKicker = null;
          }
          heartX = clamp(hole.x + boxX, boxX + HEART_R, boxX + boxW - HEART_R);
          heartY = clamp(
            hole.y + boxY - hole.ry * 2.4,
            boxY + HEART_R,
            boxY + boxH - HEART_R
          );
        });
      }
    }

    // walking back out of the hole puts him back on the surface himself
    if (dugSafe && holes && !holes.inside(heartX - boxX, heartY - boxY)) {
      dugSafe = false;
      heart.classList.remove("in-hole");
      if (holeKicker) {
        holeKicker.cancel();
        holeKicker = null;
      }
    }
    if (holeKicker) holeKicker.tick(delta);

    invuln = Math.max(0, invuln - delta);
    spadeInvuln = Math.max(0, spadeInvuln - delta);
    flash = Math.max(0, flash - delta);

    if (!opts.bike && !dugSafe && invuln <= 0 && spikesTouch()) {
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

    let grazing = false;

    if (bikeImg && !api.isOver()) {
      if (bikeWait > 0) {
        bikeWait -= delta;
        if (bikeWait <= 0) {
          // he comes back from the other side each pass
          bikeDir = -bikeDir;
          bikeX = bikeDir > 0 ? -bikeW * 0.55 : worldW + bikeW * 0.55;
          bikeY = opts.shoot
            ? shootLaneY()
            : boxY + bikeH * 0.18 + Math.random() * (boxH - bikeH * 0.36);
          // and he will not hold a lane: every pass he leans up or down and
          // keeps going that way, bouncing off the roof and the floor of the
          // box, so no height in the arena is safe
          bikeVy = (Math.random() < 0.5 ? -1 : 1) * clamp(worldH * 0.32, 80, 220);
        }
      } else {
        bikeX += bikeDir * worldW * (opts.shoot ? 0.5 : 1.45) * delta;
        if (opts.shoot) {
          hop += delta * 3.2;
          bikeY =
            shootLaneY() -
            Math.abs(Math.sin(hop)) * clamp(boxH * 0.14, 16, 56);
          bikeY = Math.max(bikeY, bikeH * 0.55);
        } else {
          bikeSpin += delta * 880 * bikeDir;
          bikeY += bikeVy * delta;
          const roof = boxY + bikeH * 0.14;
          const floor = boxY + boxH - bikeH * 0.14;
          if (bikeY < roof) {
            bikeY = roof;
            bikeVy = Math.abs(bikeVy);
          } else if (bikeY > floor) {
            bikeY = floor;
            bikeVy = -Math.abs(bikeVy);
          }
        }

        if (bikeDir > 0 ? bikeX - bikeW * 0.5 > worldW : bikeX + bikeW * 0.5 < 0) {
          bikeWait = 0.9;
          bikeX = bikeDir > 0 ? worldW + bikeW : -bikeW;
        }

        // the bike is a hitbox like every other: brushing it without being
        // hit feeds tp, the same as a grazing bullet or a grazing blade
        const reach = bikeW * 0.26 + HEART_R;
        const dist = Math.hypot(heartX - bikeX, heartY - bikeY);
        if (dist >= reach && dist < reach + GRAZE_BAND) grazing = true;
        if (invuln <= 0 && dist < reach) {
          hurt(bikeDamage);
          invuln = 0.9;
          flash = 0.35;
        }
      }
    }

    if (opts.spades) {
      for (let i = 0; i < spades.length; i += 1) {
        const spade = spades[i];
        const reach = spade.radius + HEART_R;
        const d = Math.hypot(heartX - spade.x, heartY - spade.y);
        if (d >= reach && d < reach + GRAZE_BAND) {
          grazing = true;
          break;
        }
      }
    }

    if (opts.shoot && bikeImg && !api.isOver()) {
      const overStage =
        bikeX > bikeW * 0.4 && bikeX < worldW - bikeW * 0.4;
      if (bikeWait <= 0 && overStage) {
        shootTimer -= delta;
        if (shootTimer <= 0) {
          shootTimer = 0.7;
          spawnRing();
        }
      }

      for (let i = bullets.length - 1; i >= 0; i -= 1) {
        const b = bullets[i];
        b.x += b.vx * delta;
        b.y += b.vy * delta;
        b.life -= delta;
        const reach = bulletPx * 0.45;
        const dist = Math.hypot(heartX - b.x, heartY - b.y);
        if (invuln <= 0 && dist < reach + HEART_R) {
          hurt(bulletDamage);
          invuln = 0.7;
          flash = 0.3;
        }
        if (dist >= reach + HEART_R && dist < reach + HEART_R + GRAZE_BAND) grazing = true;
        if (
          b.life <= 0 ||
          b.x < -bulletPx ||
          b.x > worldW + bulletPx ||
          b.y < -bulletPx ||
          b.y > worldH + bulletPx
        ) {
          if (b.el.parentNode) b.el.parentNode.removeChild(b.el);
          bullets.splice(i, 1);
        }
      }
    }

    if (opts.spades || opts.shoot || opts.bike) grazeTick(delta, grazing);

    grazeGlow = grazing ? 1 : Math.max(0, grazeGlow - delta * 2.6);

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
    // the dodger's screen takes king's box position and keeps it honest
    remoteBox: function (fx, fy) {
      if (mirror || !NET.online || api.isOver()) return;
      const maxX = Math.max(0, worldW - boxW);
      const maxY = Math.max(0, worldH - boxH);
      moveBox((Number(fx) || 0) * maxX, (Number(fy) || 0) * maxY);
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

// a red ! beside the chat button while something is waiting to be read
function setChatPing(on) {
  const ping = document.getElementById("chat-ping");
  if (!ping) return;
  ping.hidden = !on;
}

function openChat(open) {
  const panel = document.getElementById("chat-panel");
  const input = document.getElementById("chat-input");
  if (!panel) return;
  panel.hidden = !open;
  if (open) {
    setChatPing(false);
    input.focus();
  } else {
    input.blur();
  }
}

function updateChatButton() {
  const button = document.getElementById("chat-btn");
  if (!button) return;
  button.hidden = !NET.online;
  if (!NET.online) {
    setChatPing(false);
    openChat(false);
  }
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

  // the badge is the nudge: it stays until the panel is opened
  const panel = document.getElementById("chat-panel");
  if (!panel || panel.hidden) setChatPing(true);
});

/* ---------- spamton ---------- */

function spamtonUnlockedToast() {
  const toast = document.createElement("div");
  toast.className = "secret-toast";
  toast.textContent = "??? unlocked!";
  document.body.appendChild(toast);
  window.setTimeout(function () {
    toast.classList.add("on");
  }, 10);
  window.setTimeout(function () {
    toast.classList.remove("on");
    window.setTimeout(function () {
      toast.remove();
    }, 400);
  }, 2600);
}

// an act is a card, so the test room still needs a maker that just ends
function makeSpamAct(stage, api) {
  api.end({});
  return {};
}

function makeSpamtonEnlarge(stage, api) {
  return spamtonScene(stage, api, "vacuum");
}

function makeSpamtonMinitons(stage, api) {
  return spamtonScene(stage, api, "minitons");
}

function makeSpamtonWords(stage, api) {
  return spamtonScene(stage, api, "words");
}

var SPAMTON_WORDS = [
  "SELL",
  "KROMER",
  "BIG SHOT",
  "DEAL",
  "PIPIS",
  "NEO",
  "WOW",
  "[[HYPERLINK BLOCKED]]",
  "$",
  "FREE",
  "NOW'S YOUR CHANCE",
  "HEAVEN",
];

// all three of his attacks open the same way: four seconds of the box, four
// frames of him changing, then the attack owns the rest of the timer
function spamtonScene(stage, api, mode) {
  const tier = (api.def && api.def.tier) || 2;
  stage.classList.add("ch-spamton");

  const soul = createSoulBox(stage, api, {
    rect: { x: 0.05, y: 0.09, w: 0.6, h: 0.82 },
  });
  const box = soul.box;

  const actor = document.createElement("img");
  actor.className = "spam-actor";
  actor.src = "assets/spamton/sprite.png";
  actor.alt = "";
  actor.draggable = false;
  stage.appendChild(actor);

  const head = document.createElement("img");
  head.className = "spam-head";
  head.alt = "";
  head.draggable = false;
  head.hidden = true;
  stage.appendChild(head);

  // the wedge drawn from the box's right edge into his mouth: the box's own
  // right border is hidden while it is being drunk, so this is the stretched
  // edge the player sees, tapering as it is pulled in
  const throat = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  throat.setAttribute("class", "spam-throat");
  const throatPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
  throat.appendChild(throatPath);
  stage.appendChild(throat);

  const textbox = document.createElement("div");
  textbox.className = "spam-textbox";
  textbox.textContent = "[[ENLARGEN YOURSELVES]]";
  stage.appendChild(textbox);

  const frames = [
    "assets/spamton/f1.png",
    "assets/spamton/f2.png",
    "assets/spamton/f3.png",
    "assets/spamton/f4.png",
  ];

  let t = 0;
  let at = 0;
  let begun = false;
  let shown = -1;
  let mouthAt = 0;
  let mouthOpen = false;
  let hurtCd = 0;
  let hits = 0;
  let damage = 0;
  let spawnAt = 0;
  let groupAt = 0;
  let wordAt = 0;
  const objects = [];
  const minitons = [];
  const words = [];

  function sizes() {
    const r = box.getBoundingClientRect();
    return { w: r.width, h: r.height, r: r };
  }

  function drawThroat() {
    const st = stage.getBoundingClientRect();
    const r = box.getBoundingClientRect();
    const m = mouthPoint();
    const x = r.right - st.left;
    const top = r.top - st.top;
    const bottom = r.bottom - st.top;
    const mid = (top + bottom) / 2;
    const half = (bottom - top) * 0.34;
    throatPath.setAttribute(
      "d",
      "M " + x + " " + (mid - half) + " Q " + (x + 24) + " " + (mid - half * 0.5) + " " + m.x + " " + (m.y - 5) + " L " + m.x + " " + (m.y + 5) + " Q " + (x + 24) + " " + (mid + half * 0.5) + " " + x + " " + (mid + half) + " Z"
    );
  }

  function mouthPoint() {
    const st = stage.getBoundingClientRect();
    const el = head.hidden ? actor : head;
    const r = el.getBoundingClientRect();
    return {
      x: r.left - st.left + r.width * 0.24,
      y: r.top - st.top + r.height * 0.54,
    };
  }

  function soulHit(amount) {
    if (hurtCd > 0 || api.isOver()) return;
    hurtCd = 0.55;
    damage += soul.hurt(amount);
    hits += 1;
  }

  function soulStageSpot() {
    const st = stage.getBoundingClientRect();
    const r = box.getBoundingClientRect();
    return { x: r.left - st.left + soul.x, y: r.top - st.top + soul.y };
  }

  function spawnObjects() {
    const count = tier === 1 ? 12 : tier === 3 ? 20 : 15;
    const st = stage.getBoundingClientRect();
    const r = box.getBoundingClientRect();
    const mouth = mouthPoint();
    for (let i = 0; i < count; i += 1) {
      const img = document.createElement("img");
      img.className = "spam-object";
      img.src = "assets/spamton/object.png";
      img.alt = "";
      img.draggable = false;
      const x = r.left - st.left + 10 + Math.random() * Math.max(1, r.width - 20);
      const y = r.top - st.top + 10 + Math.random() * Math.max(1, r.height - 20);
      img.style.left = x + "px";
      img.style.top = y + "px";
      stage.appendChild(img);
      objects.push({
        el: img,
        x: x,
        y: y,
        mouth: mouth,
        age: 0,
        seed: Math.random() * 6.28,
        dead: false,
      });
    }
  }

  function spawnMiniton() {
    if (api.isOver()) return;
    const size = 34;
    const ceiling = Math.random() < 0.5;
    const img = document.createElement("img");
    img.className = "spam-miniton";
    img.src = "assets/spamton/miniton.png";
    img.alt = "";
    img.draggable = false;
    img.style.width = size + "px";
    img.style.height = size + "px";
    img.style.transform = ceiling ? "rotate(180deg)" : "none";
    box.appendChild(img);
    const m = {
      el: img,
      size: size,
      x: sizes().w + size,
      y: 0,
      vy: 0,
      edge: ceiling ? "ceiling" : "floor",
      state: "run",
      wait: 0,
      jumped: false,
      dead: false,
    };
    img.style.left = m.x + "px";
    img.style.top = m.y + "px";
    minitons.push(m);
  }

  function spawnMinitonGroup() {
    const count = tier === 1 ? 10 : tier === 3 ? 16 : 13;
    for (let i = 0; i < count; i += 1) {
      window.setTimeout(function () {
        if (!api.isOver()) spawnMiniton();
      }, i * 90);
    }
  }

  function spawnWord() {
    const text = SPAMTON_WORDS[Math.floor(Math.random() * SPAMTON_WORDS.length)];
    const el = document.createElement("span");
    el.className = "spam-word";
    el.textContent = text;
    box.appendChild(el);
    const spot = sizes();
    const w = {
      el: el,
      x: spot.w + 6,
      y: 18 + Math.random() * Math.max(1, spot.h - 46),
      seed: Math.random() * 6.28,
      dead: false,
    };
    el.style.left = w.x + "px";
    el.style.top = w.y + "px";
    words.push(w);
  }

  // the head is a separate picture from the downer body: sit it on the neck
  function placeHead() {
    if (head.hidden || !actor.offsetWidth) return;
    const ar = actor.getBoundingClientRect();
    const sr = stage.getBoundingClientRect();
    head.style.bottom = Math.max(0, sr.bottom - ar.top - head.offsetHeight * 0.16) + "px";
    head.style.right = Math.max(0, sr.right - ar.right - head.offsetWidth * 0.2) + "px";
  }

  function beginMain() {
    textbox.hidden = true;
    if (mode === "minitons") {
      actor.hidden = true;
      head.hidden = false;
      head.classList.add("is-giant");
      head.src = "assets/spamton/mouth1.png";
      spawnMinitonGroup();
    } else {
      actor.src = "assets/spamton/body.png";
      actor.classList.add("is-downer");
      if (mode === "vacuum") box.classList.add("is-sucked");
      head.hidden = false;
      head.classList.add("is-puppet");
      head.src = "assets/spamton/mouth1.png";
      if (mode === "vacuum") spawnObjects();
      else spawnWord();
      window.requestAnimationFrame(placeHead);
      window.setTimeout(placeHead, 120);
    }
  }

  function tickObjects(delta) {
    const spot = soulStageSpot();
    objects.forEach(function (o) {
      if (o.dead) return;
      o.age += delta;
      o.el.style.opacity = String(Math.min(1, o.age / 0.35));
      if (o.age < 0.35) return;
      const dx = o.mouth.x - o.x;
      const dy = o.mouth.y - o.y;
      const dist = Math.hypot(dx, dy) || 1;
      const speed = (170 + tier * 45) * delta;
      o.x += (dx / dist) * speed;
      o.y += (dy / dist) * speed + Math.sin(t * 7 + o.seed) * 12 * delta;
      o.el.style.left = o.x + "px";
      o.el.style.top = o.y + "px";
      if (Math.hypot(o.x - spot.x, o.y - spot.y) < 30) soulHit(2.5);
      if (dist < 22) {
        o.el.remove();
        o.dead = true;
      }
    });
  }

  function tickMinitons(delta) {
    const spot = sizes();
    const speed = 150 + tier * 30;
    minitons.forEach(function (m) {
      if (m.dead) return;
      const floorY = spot.h - m.size * 0.92;
      const roofY = m.size * 0.08;
      if (m.state === "run") {
        m.x -= speed * delta;
        m.y = m.edge === "floor" ? floorY : roofY;
        if (!m.jumped && m.x < soul.x + 20 && m.x > soul.x - 28) {
          m.state = "crouch";
          m.wait = 0.22;
        }
      } else if (m.state === "crouch") {
        m.wait -= delta;
        m.y = (m.edge === "floor" ? floorY : roofY) + (m.edge === "floor" ? 5 : -5);
        if (m.wait <= 0) {
          m.state = "jump";
          m.jumped = true;
          m.vy = m.edge === "floor" ? -300 : 300;
        }
      } else {
        m.vy += 900 * delta;
        m.y += m.vy * delta;
        m.x -= speed * 0.35 * delta;
        if (m.edge === "floor" && m.y >= floorY) {
          m.y = floorY;
          m.vy = 0;
          m.state = "run";
        }
        if (m.edge === "ceiling" && m.y <= roofY) {
          m.y = roofY;
          m.vy = 0;
          m.state = "run";
        }
      }
      m.el.style.left = m.x + "px";
      m.el.style.top = m.y + "px";
      const dx = m.x + m.size / 2 - soul.x;
      const dy = m.y + m.size / 2 - soul.y;
      if (Math.hypot(dx, dy) < (m.size + 26) * 0.6) soulHit(2.5);
      if (m.x < -m.size * 2) {
        m.el.remove();
        m.dead = true;
      }
    });
  }

  function tickWords(delta) {
    const speed = 180 + tier * 45;
    words.forEach(function (w) {
      if (w.dead) return;
      w.x -= speed * delta;
      const shake = Math.sin(t * 34 + w.seed) * 6;
      w.el.style.left = w.x + "px";
      w.el.style.top = w.y + shake + "px";
      const cx = w.x + w.el.offsetWidth / 2;
      const cy = w.y + w.el.offsetHeight / 2;
      if (Math.hypot(cx - soul.x, cy - soul.y) < 34) soulHit(2.5);
      if (w.x < -w.el.offsetWidth - 30) {
        w.el.remove();
        w.dead = true;
      }
    });
  }

  function tick(delta) {
    if (api.isOver()) return;
    t += delta;
    hurtCd = Math.max(0, hurtCd - delta);

    if (t < 4) return;
    if (!begun) {
      // four frames of the same animation at the exact spot he was standing
      const frame = Math.min(3, Math.floor((t - 4) / 0.65));
      if (frame !== shown) {
        shown = frame;
        actor.src = frames[frame];
        head.hidden = true;
      }
      if (t >= 6.6) {
        begun = true;
        at = 0;
        beginMain();
      }
      return;
    }

    at += delta;

    if (mode === "vacuum") {
      const pull = Math.min(1, at / 1.4);
      box.style.transformOrigin = "right center";
      box.style.transform =
        "perspective(1200px) rotateY(" +
        (-4 - 5 * pull) +
        "deg) skewY(" +
        Math.sin(t * 5) * 1.2 +
        "deg)";
      throat.style.opacity = String(pull * 0.9);
      drawThroat();
      tickObjects(delta);
      spawnAt += delta;
      if (spawnAt >= 2.2) {
        spawnAt = 0;
        spawnObjects();
      }
    } else if (mode === "minitons") {
      mouthAt += delta;
      if (mouthAt >= 0.09) {
        mouthAt = 0;
        mouthOpen = !mouthOpen;
        head.src = "assets/spamton/" + (mouthOpen ? "mouth2" : "mouth1") + ".png";
      }
      head.style.transform =
        "translateY(" + Math.sin(t * 9) * 5 + "px) scale(" + (1.16 + Math.sin(t * 6) * 0.03) + ")";
      tickMinitons(delta);
      groupAt += delta;
      if (groupAt >= 3.2) {
        groupAt = 0;
        spawnMinitonGroup();
      }
    } else {
      mouthAt += delta;
      if (mouthAt >= 0.1) {
        mouthAt = 0;
        mouthOpen = !mouthOpen;
        head.src = "assets/spamton/" + (mouthOpen ? "mouth2" : "mouth1") + ".png";
      }
      tickWords(delta);
      wordAt += delta;
      if (wordAt >= 0.42) {
        wordAt = 0;
        spawnWord();
      }
    }
  }

  return {
    tick: tick,
    report: function () {
      return { hits: hits, damage: damage };
    },
    destroy: function () {
      if (box) {
        box.style.transform = "";
        box.style.opacity = "";
        box.classList.remove("is-sucked");
      }
    },
  };
}
