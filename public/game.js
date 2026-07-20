const SAVE_KEY = "trade-deadline-football-v2";
const CAP = 85;

const clubs = [
  { id: "user", name: "Mercury FC", short: "MFC", gm: "You", color: "#173f35", accent: "#b8f04b", style: "Balanced", need: "Midfield", trait: "balanced" },
  { id: "north", name: "Northstar FC", short: "NTH", gm: "Mara Costa", color: "#294fbb", accent: "#dce6ff", style: "Win now", need: "Goals", trait: "contender" },
  { id: "union", name: "Union Park", short: "UPK", gm: "Jon Bell", color: "#e85b34", accent: "#fff0e8", style: "Patient", need: "Defence", trait: "patient" },
  { id: "atlas", name: "Atlas Sporting", short: "ATL", gm: "Sofia Reyes", color: "#7556c8", accent: "#eee9ff", style: "Rebuilding", need: "Youth", trait: "rebuild" },
  { id: "alpine", name: "Alpine 04", short: "A04", gm: "Leo Baum", color: "#157965", accent: "#dcf7ef", style: "Opportunist", need: "Value", trait: "opportunist" },
  { id: "riviera", name: "Riviera AC", short: "RAC", gm: "Elena Moreau", color: "#c34967", accent: "#ffe5eb", style: "Aggressive", need: "Star power", trait: "aggressive" }
];

const first = ["Luca", "Noah", "Elias", "Mateo", "Milo", "Amir", "Theo", "Nico", "Jonas", "Rayan", "Leon", "Owen", "Kai", "Marco", "Hugo", "Sam", "Alex", "Dani", "Iker", "Jude", "Rami", "Mika", "Enzo", "Tomas"];
const last = ["Silva", "Mercer", "Costa", "Okoro", "Voss", "Bennett", "Reyes", "Nordin", "Hale", "Ito", "Moreau", "Santos", "Lane", "Keller", "Diaz", "Adebayo", "Rossi", "Meyer", "Foster", "Ilic", "Park", "Stone", "Costa", "Sato"];
const roleNames = {
  GK: ["Keeper", "Sweeper keeper"],
  DEF: ["Ball winner", "Full-back", "Stopper"],
  MID: ["Creator", "Engine", "Playmaker"],
  FWD: ["Finisher", "Winger", "Pressing forward"]
};

let game = loadGame();
let setupStyle = "balanced";
let ui = {
  view: game ? game.view || "office" : "office",
  partner: "north",
  give: [],
  receive: [],
  bluff: 0,
  bluffKey: "",
  modal: null
};

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function pick(list) {
  return list[rand(0, list.length - 1)];
}

function id(prefix) {
  return prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
}

function esc(value) {
  return String(value == null ? "" : value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function icon(name, size) {
  const paths = {
    home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10M9 20v-6h6v6"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    trade: '<path d="M17 3l4 4-4 4"/><path d="M3 7h18M7 21l-4-4 4-4"/><path d="M21 17H3"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    ball: '<circle cx="12" cy="12" r="9"/><path d="m8.5 8 3.5-2 3.5 2 1.2 3.8-2.9 2.6h-3.6l-2.9-2.6L8.5 8ZM12 6V3M7.3 11.8 4.4 10M10.2 14.4 9 18M13.8 14.4 15 18M16.7 11.8l2.9-1.8"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    refresh: '<path d="M20 11a8.1 8.1 0 1 0-2.4 5.8"/><path d="M20 4v7h-7"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    spark: '<path d="m12 3 1.4 4.4L18 9l-4.6 1.6L12 15l-1.4-4.4L6 9l4.6-1.6L12 3Z"/><path d="m19 15 .7 2.3L22 18l-2.3.7L19 21l-.7-2.3L16 18l2.3-.7L19 15Z"/>',
    check: '<path d="m5 12 4 4L19 6"/>'
  };
  return '<svg class="icon" width="' + (size || 18) + '" height="' + (size || 18) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (paths[name] || paths.arrow) + "</svg>";
}

function money(n) {
  return "€" + Number(n).toFixed(1) + "M";
}

function initials(name) {
  return name.split(" ").map(function (part) { return part[0]; }).slice(0, 2).join("");
}

function loadGame() {
  try {
    const value = JSON.parse(localStorage.getItem(SAVE_KEY));
    return value && value.version === 2 ? value : null;
  } catch (error) {
    return null;
  }
}

function save() {
  if (!game) return;
  game.view = ui.view;
  localStorage.setItem(SAVE_KEY, JSON.stringify(game));
}

function generatePlayer(teamIndex, index, philosophy) {
  const positions = ["GK", "DEF", "DEF", "MID", "MID", "FWD", "FWD", "MID"];
  const position = positions[index];
  let overall = rand(67, 82) + (index < 2 ? rand(1, 5) : 0);
  let age = rand(19, 33);
  let potential = clamp(overall + rand(1, 12) - Math.max(0, age - 27), overall, 94);
  if (teamIndex === 0 && philosophy === "attack" && position === "FWD") overall += 4;
  if (teamIndex === 0 && philosophy === "defence" && (position === "GK" || position === "DEF")) overall += 4;
  if (teamIndex === 0 && philosophy === "youth") {
    age = clamp(age - 5, 18, 28);
    potential = clamp(potential + 6, overall, 95);
  }
  overall = clamp(overall, 64, 89);
  const salary = clamp(Math.round((overall - 58) * 0.42 + rand(-2, 2)), 3, 15);
  return {
    id: id("p"),
    type: "player",
    name: first[(teamIndex * 4 + index * 3 + rand(0, 3)) % first.length] + " " + last[(teamIndex * 5 + index * 2 + rand(0, 4)) % last.length],
    position: position,
    role: pick(roleNames[position]),
    overall: overall,
    potential: potential,
    age: age,
    salary: salary,
    form: rand(-2, 2)
  };
}

function makePick(team, year, round) {
  return {
    id: id("pick"),
    type: "pick",
    year: year,
    round: round,
    from: team.name,
    value: round === 1 ? rand(42, 50) : rand(23, 29)
  };
}

function newGame(name, clubName, philosophy) {
  const teams = clubs.map(function (blueprint, teamIndex) {
    const team = Object.assign({}, blueprint);
    if (teamIndex === 0) team.name = clubName;
    team.gm = teamIndex === 0 ? name : blueprint.gm;
    team.roster = Array.from({ length: 8 }, function (_, index) { return generatePlayer(teamIndex, index, philosophy); });
    team.picks = [makePick(team, 2027, 1), makePick(team, 2027, 2)];
    team.wins = 0;
    team.draws = 0;
    team.losses = 0;
    team.gf = 0;
    team.ga = 0;
    return team;
  });
  return {
    version: 2,
    gmName: name,
    philosophy: philosophy,
    matchday: 1,
    maxMatchdays: 6,
    phase: "season",
    playoffRound: 0,
    champion: false,
    userTeam: teams[0],
    rivals: teams.slice(1),
    chemistry: philosophy === "youth" ? 69 : 74,
    trust: 72,
    bluffUses: 2,
    trades: 0,
    view: "office",
    events: [
      { title: "The window is open", body: "Five clubs are taking calls. Prices rise as the deadline nears.", tag: "Market" },
      { title: "Board objective", body: "Finish in the top four and stay beneath the salary cap.", tag: "Club" }
    ]
  };
}

function teams() {
  return [game.userTeam].concat(game.rivals);
}

function payroll(team) {
  return team.roster.reduce(function (sum, player) { return sum + player.salary; }, 0);
}

function teamRating(team) {
  const best = {};
  ["GK", "DEF", "MID", "FWD"].forEach(function (position) {
    const players = team.roster.filter(function (p) { return p.position === position; }).sort(function (a, b) { return b.overall - a.overall; });
    best[position] = players[0] ? players[0].overall : 58;
  });
  const depth = team.roster.slice().sort(function (a, b) { return b.overall - a.overall; }).slice(0, 7);
  const average = depth.reduce(function (sum, player) { return sum + player.overall + player.form * 0.4; }, 0) / Math.max(1, depth.length);
  return Math.round(average * 0.62 + best.GK * 0.08 + best.DEF * 0.1 + best.MID * 0.1 + best.FWD * 0.1);
}

function attackRating(team) {
  const forwards = team.roster.filter(function (p) { return p.position === "FWD" || p.position === "MID"; });
  return Math.round(forwards.reduce(function (s, p) { return s + p.overall; }, 0) / Math.max(1, forwards.length));
}

function defenceRating(team) {
  const defenders = team.roster.filter(function (p) { return p.position === "DEF" || p.position === "GK"; });
  return Math.round(defenders.reduce(function (s, p) { return s + p.overall; }, 0) / Math.max(1, defenders.length));
}

function points(team) {
  return team.wins * 3 + team.draws;
}

function standings() {
  return teams().slice().sort(function (a, b) {
    return points(b) - points(a) || (b.gf - b.ga) - (a.gf - a.ga) || teamRating(b) - teamRating(a);
  });
}

function record(team) {
  return team.wins + "W " + team.draws + "D " + team.losses + "L";
}

function positionName(position) {
  return { GK: "Goalkeeper", DEF: "Defender", MID: "Midfielder", FWD: "Forward" }[position];
}

function assetValue(asset) {
  if (asset.type === "pick") return asset.value;
  const youth = asset.age <= 23 ? 8 : asset.age >= 31 ? -5 : 0;
  const deal = asset.salary <= 7 && asset.overall >= 76 ? 6 : asset.salary >= 13 ? -4 : 0;
  return Math.round(asset.overall * 0.72 + asset.potential * 0.2 + youth + deal - 10);
}

function aiValue(asset, club, giving) {
  let value = assetValue(asset);
  if (asset.type === "pick") {
    if (club.trait === "rebuild") value *= 1.3;
    if (club.trait === "contender") value *= 0.76;
    return value;
  }
  if (club.need === "Goals" && asset.position === "FWD") value += 11;
  if (club.need === "Defence" && (asset.position === "DEF" || asset.position === "GK")) value += 10;
  if (club.need === "Youth" && asset.age <= 23) value += 11;
  if (club.need === "Star power" && asset.overall >= 82) value += 12;
  if (club.need === "Value" && asset.salary <= 7) value += 7;
  if (giving && asset.overall >= 82) value *= 1.12;
  if (game.matchday >= 4 && asset.overall >= 80) value += (game.matchday - 3) * 4;
  return value;
}

function findAsset(team, assetId) {
  return team.roster.concat(team.picks).find(function (asset) { return asset.id === assetId; });
}

function selected(team, ids) {
  return ids.map(function (assetId) { return findAsset(team, assetId); }).filter(Boolean);
}

function evaluate(partner, giveIds, receiveIds, bluffBonus) {
  const giving = selected(game.userTeam, giveIds || ui.give);
  const receiving = selected(partner, receiveIds || ui.receive);
  const gets = giving.reduce(function (sum, a) { return sum + aiValue(a, partner, false); }, 0);
  const sends = receiving.reduce(function (sum, a) { return sum + aiValue(a, partner, true); }, 0);
  const threshold = { contender: 1.08, patient: 1.12, rebuild: 1.0, opportunist: 1.05, aggressive: 1.03 }[partner.trait] || 1.05;
  const ratio = sends ? gets / (sends * threshold) : 0;
  const interest = clamp(Math.round(18 + ratio * 58 + (bluffBonus == null ? ui.bluff : bluffBonus)), 8, 96);
  const givenPlayers = giving.filter(function (a) { return a.type === "player"; });
  const receivedPlayers = receiving.filter(function (a) { return a.type === "player"; });
  const userAfter = game.userTeam.roster.length - givenPlayers.length + receivedPlayers.length;
  const partnerAfter = partner.roster.length + givenPlayers.length - receivedPlayers.length;
  const userPay = payroll(game.userTeam) - givenPlayers.reduce(function (s, p) { return s + p.salary; }, 0) + receivedPlayers.reduce(function (s, p) { return s + p.salary; }, 0);
  const partnerPay = payroll(partner) + givenPlayers.reduce(function (s, p) { return s + p.salary; }, 0) - receivedPlayers.reduce(function (s, p) { return s + p.salary; }, 0);
  return {
    giving: giving,
    receiving: receiving,
    interest: interest,
    valid: giving.length > 0 && receiving.length > 0 && userAfter >= 7 && partnerAfter >= 7 && userPay <= CAP && partnerPay <= CAP,
    capOk: userPay <= CAP && partnerPay <= CAP,
    rosterOk: userAfter >= 7 && partnerAfter >= 7,
    userPay: userPay
  };
}

function toast(message) {
  const region = document.getElementById("toasts");
  if (!region) return;
  const node = document.createElement("div");
  node.className = "toast";
  node.textContent = message;
  region.appendChild(node);
  setTimeout(function () { node.remove(); }, 3200);
}

function addEvent(title, body, tag) {
  game.events.unshift({ title: title, body: body, tag: tag });
  game.events = game.events.slice(0, 7);
}

function shell(content) {
  const windowOpen = game.phase === "season" && game.matchday <= 5;
  const stage = game.phase === "season" ? "Matchday " + game.matchday + " / " + game.maxMatchdays : game.phase === "playoffs" ? "Playoffs" : "Season over";
  return '<div class="shell">' +
    '<header class="topbar"><div class="topbar-inner">' +
      '<button class="brand" data-action="view" data-view="office"><span class="brand-ball">' + icon("ball", 18) + '</span><span>TRADE DEADLINE</span></button>' +
      '<nav class="nav" aria-label="Main">' +
        navItem("office", "home", "Club") +
        navItem("squad", "users", "Squad") +
        navItem("market", "trade", "Market") +
      '</nav>' +
      '<div class="top-meta"><span class="stage-pill">' + stage + '</span><button class="reset" data-action="reset" aria-label="Start new game">' + icon("refresh", 17) + '</button></div>' +
    '</div></header>' +
    '<main class="main">' + content + '</main>' +
    '<nav class="mobile-nav">' +
      navItem("office", "home", "Club") +
      navItem("squad", "users", "Squad") +
      navItem("market", windowOpen ? "trade" : "lock", "Market") +
    '</nav>' +
    (ui.modal ? modal() : "") +
  '</div>';
}

function navItem(view, iconName, label) {
  return '<button class="nav-item ' + (ui.view === view ? "active" : "") + '" data-action="view" data-view="' + view + '">' + icon(iconName, 17) + '<span>' + label + '</span></button>';
}

function setup() {
  const hasSave = Boolean(loadGame());
  return '<div class="setup">' +
    '<section class="setup-hero">' +
      '<div class="setup-brand"><span class="brand-ball">' + icon("ball", 18) + '</span> TRADE DEADLINE</div>' +
      '<div class="pitch-art"><span class="pitch-line one"></span><span class="pitch-line two"></span><span class="pitch-dot"></span></div>' +
      '<div class="setup-copy"><p class="kicker light">Football. Value. Nerve.</p><h1>Build the side<br>before the<br><em>window shuts.</em></h1><p>Six matchdays. Five rival GMs. One hard salary cap. No football knowledge required.</p></div>' +
      '<div class="setup-note">A fast strategy game about timing and leverage.</div>' +
    '</section>' +
    '<section class="setup-panel"><form id="setup-form" class="setup-form">' +
      '<div><p class="kicker">New season</p><h2>Take the job.</h2><p class="muted">Choose a starting identity. You can be trading in under a minute.</p></div>' +
      '<label class="field"><span>Your name</span><input name="gmName" maxlength="24" placeholder="Alex Morgan" required /></label>' +
      '<label class="field"><span>Club name</span><input name="clubName" maxlength="26" value="Mercury FC" required /></label>' +
      '<div class="field"><span>Squad identity</span><div class="style-grid">' +
        styleOption("balanced", "Balanced", "No weak area") +
        styleOption("attack", "Attacking", "Better forwards") +
        styleOption("defence", "Defensive", "Stronger back line") +
        styleOption("youth", "Young", "More potential") +
      '</div></div>' +
      '<button class="primary wide" type="submit">Begin season ' + icon("arrow", 17) + '</button>' +
      (hasSave ? '<button class="continue" type="button" data-action="continue">Continue saved season</button>' : "") +
      '<p class="autosave">Your progress saves automatically.</p>' +
    '</form></section>' +
  '</div>';
}

function styleOption(value, title, detail) {
  return '<button type="button" class="style-option ' + (setupStyle === value ? "selected" : "") + '" data-action="style" data-style="' + value + '"><span class="radio"></span><strong>' + title + '</strong><small>' + detail + '</small></button>';
}

function office() {
  if (game.phase === "complete") return shell(completeView());
  const user = game.userTeam;
  const rating = teamRating(user);
  const table = standings();
  const rank = table.findIndex(function (team) { return team.id === "user"; }) + 1;
  const next = game.phase === "season" ? game.rivals[(game.matchday - 1) % game.rivals.length] : playoffOpponent();
  const weeks = game.phase === "season" ? Math.max(0, 6 - game.matchday) : 0;
  const buttonLabel = game.phase === "playoffs" ? (game.playoffRound === 1 ? "Play semi-final" : "Play final") : "Play next match";
  return shell(
    '<header class="page-head"><div><p class="kicker">' + esc(user.name) + " · " + record(user) + '</p><h1>' + greeting() + ", " + esc(game.gmName.split(" ")[0]) + '.</h1><p class="muted">' + officeMessage(rank) + '</p></div><button class="primary" data-action="advance">' + buttonLabel + " " + icon("arrow", 17) + '</button></header>' +
    '<section class="match-hero">' +
      '<div class="match-copy"><div><span class="hero-label">' + (game.phase === "season" ? "NEXT FIXTURE" : game.playoffRound === 1 ? "SEMI-FINAL" : "FINAL") + '</span><h2>' + esc(user.name) + '<br><span>vs. ' + esc(next.name) + '</span></h2><p>' + matchInsight(user, next) + '</p></div><div class="hero-actions">' +
        (game.phase === "season" && game.matchday <= 5 ? '<button class="light-button" data-action="view" data-view="market">Explore the market</button>' : "") +
        '<button class="dark-link" data-action="view" data-view="squad">View squad ' + icon("arrow", 15) + '</button>' +
      '</div></div>' +
      '<div class="deadline-visual"><div class="rings"><div class="clock"><strong>' + (game.phase === "season" ? weeks : game.playoffRound) + '</strong><span>' + (game.phase === "season" ? (weeks === 1 ? "match to deadline" : "matches to deadline") : "round") + '</span></div></div></div>' +
    '</section>' +
    '<section class="metrics">' +
      metric("Squad", rating, "rating", rating, "green") +
      metric("Table", ordinal(rank), points(user) + " points", (7 - rank) * 15, "blue") +
      metric("Cap room", money(CAP - payroll(user)), money(payroll(user)) + " used", ((CAP - payroll(user)) / CAP) * 100, "violet") +
      metric("Chemistry", game.chemistry, "out of 100", game.chemistry, "amber") +
    '</section>' +
    '<section class="lower-grid"><div class="panel"><div class="section-head"><div><p class="kicker">Live</p><h3>League wire</h3></div><span class="soft-chip">Auto-updates</span></div><div class="wire">' +
      game.events.slice(0, 4).map(function (event) { return '<div class="wire-row"><span class="wire-tag">' + esc(event.tag) + '</span><div><strong>' + esc(event.title) + '</strong><p>' + esc(event.body) + '</p></div></div>'; }).join("") +
    '</div></div>' +
    '<div class="panel"><div class="section-head"><div><p class="kicker">League</p><h3>Standings</h3></div><span class="soft-chip">Top 4 advance</span></div>' + tableRows(table) + '</div></section>'
  );
}

function metric(label, value, detail, progress, tone) {
  return '<div class="metric"><div class="metric-top"><span>' + label + '</span><i class="' + tone + '"></i></div><strong>' + value + '</strong><small>' + detail + '</small><div class="mini-bar"><span class="' + tone + '" style="width:' + clamp(progress, 3, 100) + '%"></span></div></div>';
}

function tableRows(table) {
  return '<div class="table">' + table.map(function (team, index) {
    return '<div class="table-row ' + (team.id === "user" ? "you" : "") + '"><span class="rank">' + (index + 1) + '</span><span class="club-mark" style="--club:' + team.color + '">' + team.short + '</span><span class="club-name">' + esc(team.name) + (team.id === "user" ? " · You" : "") + '</span><span class="record">' + team.gf + ":" + team.ga + '</span><strong>' + points(team) + '</strong></div>';
  }).join("") + '</div>';
}

function squad() {
  const user = game.userTeam;
  const sorted = user.roster.slice().sort(function (a, b) {
    const order = { FWD: 1, MID: 2, DEF: 3, GK: 4 };
    return order[a.position] - order[b.position] || b.overall - a.overall;
  });
  return shell(
    '<header class="page-head compact"><div><p class="kicker">First team</p><h1>Your squad.</h1><p class="muted">Every number matters. Ratings show quality; value also rewards age, potential, and a good contract.</p></div>' +
      (game.phase === "season" && game.matchday <= 5 ? '<button class="primary" data-action="view" data-view="market">Open market ' + icon("arrow", 17) + '</button>' : "") +
    '</header>' +
    '<section class="squad-layout"><div class="panel roster"><div class="roster-head"><span>Player</span><span>Rating</span><span>Form</span><span>Value</span><span>Salary</span></div>' +
      sorted.map(playerRow).join("") +
    '</div><aside class="side-stack">' +
      '<div class="panel cap-card"><div class="section-head"><div><p class="kicker">Salary cap</p><h3>' + money(CAP - payroll(user)) + ' free</h3></div><span class="soft-chip">' + money(CAP) + '</span></div><div class="cap-track"><span style="width:' + (payroll(user) / CAP * 100) + '%"></span></div><div class="cap-label"><span>' + money(payroll(user)) + ' committed</span><span>' + Math.round(payroll(user) / CAP * 100) + '%</span></div></div>' +
      '<div class="panel"><div class="section-head"><div><p class="kicker">Team shape</p><h3>At a glance</h3></div></div><div class="profile-row"><span>Attack</span><strong>' + attackRating(user) + '</strong></div><div class="profile-row"><span>Defence</span><strong>' + defenceRating(user) + '</strong></div><div class="profile-row"><span>Chemistry</span><strong>' + game.chemistry + '</strong></div></div>' +
      '<div class="panel"><div class="section-head"><div><p class="kicker">Future assets</p><h3>Youth draft</h3></div><span class="soft-chip">' + user.picks.length + " picks</span></div>" +
        (user.picks.length ? user.picks.map(pickRow).join("") : '<div class="empty-small">No future picks.</div>') +
      '</div>' +
    '</aside></section>'
  );
}

function playerRow(player) {
  const formClass = player.form > 0 ? "up" : player.form < 0 ? "down" : "flat";
  const formText = player.form > 0 ? "↑ " + player.form : player.form < 0 ? "↓ " + Math.abs(player.form) : "—";
  return '<div class="player-row"><div class="player-main"><span class="avatar">' + initials(player.name) + '</span><span><strong>' + esc(player.name) + '</strong><small>' + positionName(player.position) + " · " + esc(player.role) + " · " + player.age + '</small></span></div><span class="rating">' + player.overall + '</span><span class="form ' + formClass + '">' + formText + '</span><span class="value">' + assetValue(player) + '</span><span class="salary">' + money(player.salary) + '</span></div>';
}

function pickRow(asset) {
  return '<div class="pick-row"><span class="pick-badge">R' + asset.round + '</span><span><strong>' + asset.year + " Round " + asset.round + '</strong><small>via ' + esc(asset.from) + '</small></span><em>Value ' + asset.value + '</em></div>';
}

function market() {
  const partner = game.rivals.find(function (team) { return team.id === ui.partner; }) || game.rivals[0];
  ui.partner = partner.id;
  const open = game.phase === "season" && game.matchday <= 5;
  const evaluation = evaluate(partner);
  const marketNote = game.matchday >= 4 ? "Scarcity is rising. Top players now carry a deadline premium." : "Each GM values needs, age, and timing differently.";
  return shell(
    '<header class="page-head compact"><div><p class="kicker">Negotiation room</p><h1>Transfer market.</h1><p class="muted">Build a swap, read their interest, and decide when to push. Public value is only the starting point.</p></div><span class="bluff-count">' + icon("spark", 15) + " " + game.bluffUses + " pressure play" + (game.bluffUses === 1 ? "" : "s") + '</span></header>' +
    '<div class="market-note ' + (!open ? "closed" : "") + '">' + (open ? '<span><strong>Market note.</strong> ' + marketNote + '</span><span>Window closes after Matchday 5</span>' : '<span>' + icon("lock", 16) + ' <strong>The window is closed.</strong> Your playoff squad is locked.</span>') + '</div>' +
    '<section class="market-layout"><aside class="panel partner-list">' +
      game.rivals.map(function (team) {
        return '<button class="partner ' + (team.id === partner.id ? "active" : "") + '" data-action="partner" data-id="' + team.id + '"><span class="club-mark big" style="--club:' + team.color + '">' + team.short + '</span><span><strong>' + esc(team.name) + '</strong><small>' + team.style + ' · ' + points(team) + ' pts</small></span><em>›</em></button>';
      }).join("") +
    '</aside><div class="panel deal-room">' +
      '<div class="gm-bar"><span class="gm-avatar" style="--club:' + partner.color + '">' + initials(partner.gm) + '</span><div><strong>' + esc(partner.gm) + '</strong><small>' + esc(partner.name) + " · Seeking " + partner.need + '</small></div><p>“' + gmQuote(partner, evaluation.interest) + '”</p></div>' +
      '<div class="asset-columns"><div class="asset-column"><div class="column-head"><strong>You send</strong><span>' + ui.give.length + ' selected</span></div><div class="assets">' + game.userTeam.roster.concat(game.userTeam.picks).map(function (asset) { return assetButton(asset, "give", ui.give.includes(asset.id), open); }).join("") + '</div></div><div class="swap">' + icon("trade", 18) + '</div><div class="asset-column"><div class="column-head"><strong>You receive</strong><span>' + ui.receive.length + ' selected</span></div><div class="assets">' + partner.roster.concat(partner.picks).map(function (asset) { return assetButton(asset, "receive", ui.receive.includes(asset.id), open); }).join("") + '</div></div></div>' +
      '<div class="deal-footer"><div class="interest"><div><span>GM interest</span><strong>' + interestWord(evaluation.interest) + '</strong></div><div class="interest-track"><span style="width:' + evaluation.interest + '%"></span></div></div><div class="deal-bottom"><p>' + dealStatus(evaluation) + '</p><div><button class="secondary" data-action="bluff" ' + (!open || !evaluation.giving.length || !evaluation.receiving.length || game.bluffUses < 1 || ui.bluffKey === game.matchday + "-" + partner.id ? "disabled" : "") + '>' + icon("spark", 15) + ' Mention rival bid</button><button class="primary" data-action="submit-trade" ' + (!open || !evaluation.valid ? "disabled" : "") + '>Propose deal ' + icon("arrow", 16) + '</button></div></div></div>' +
    '</div></section>'
  );
}

function assetButton(asset, side, isSelected, open) {
  const isPick = asset.type === "pick";
  const title = isPick ? asset.year + " Round " + asset.round : asset.name;
  const meta = isPick ? "Youth draft · " + asset.from : asset.position + " · " + asset.overall + " rating · " + money(asset.salary);
  return '<button class="asset ' + (isSelected ? "selected" : "") + '" data-action="asset" data-side="' + side + '" data-id="' + asset.id + '" ' + (!open ? "disabled" : "") + '><span class="asset-badge ' + (isPick ? "pick" : "") + '">' + (isPick ? "R" + asset.round : initials(asset.name)) + '</span><span><strong>' + esc(title) + '</strong><small>' + esc(meta) + '</small></span><em>' + (isSelected ? icon("check", 16) : "V " + assetValue(asset)) + '</em></button>';
}

function dealStatus(evaluation) {
  if (!evaluation.giving.length || !evaluation.receiving.length) return "Select at least one asset on each side.";
  if (!evaluation.capOk) return "This deal breaks the salary cap.";
  if (!evaluation.rosterOk) return "Each club must keep at least seven players.";
  return "Your salary after this deal: " + money(evaluation.userPay) + " of " + money(CAP) + ".";
}

function gmQuote(partner, interest) {
  if (interest >= 78) return "That solves a problem for us. We can move quickly.";
  if (interest >= 63) return "There is a deal here, but the balance is not quite right.";
  if (interest >= 42) return "You will need to give us a reason to listen.";
  if (partner.trait === "rebuild") return "We are thinking beyond this season.";
  if (partner.trait === "contender") return "Only an immediate upgrade interests us.";
  return "We are comfortable waiting.";
}

function interestWord(value) {
  if (value >= 78) return "Strong";
  if (value >= 63) return "Open";
  if (value >= 42) return "Cool";
  return "Low";
}

function executeTrade(partner, giving, receiving) {
  giving.forEach(function (asset) {
    const list = asset.type === "player" ? game.userTeam.roster : game.userTeam.picks;
    list.splice(list.findIndex(function (a) { return a.id === asset.id; }), 1);
    (asset.type === "player" ? partner.roster : partner.picks).push(asset);
  });
  receiving.forEach(function (asset) {
    const list = asset.type === "player" ? partner.roster : partner.picks;
    list.splice(list.findIndex(function (a) { return a.id === asset.id; }), 1);
    (asset.type === "player" ? game.userTeam.roster : game.userTeam.picks).push(asset);
  });
  game.trades += 1;
  game.chemistry = clamp(game.chemistry - 4 + (receiving.some(function (a) { return a.type === "player" && a.age <= 24; }) ? 2 : 0), 55, 92);
  game.trust = clamp(game.trust + 2, 40, 95);
  addEvent("Deal agreed with " + partner.name, giving.map(assetLabel).join(", ") + " for " + receiving.map(assetLabel).join(", ") + ".", "Deal");
  ui.give = [];
  ui.receive = [];
  ui.bluff = 0;
  ui.modal = { type: "trade", club: partner.name, incoming: receiving.map(assetLabel), outgoing: giving.map(assetLabel) };
  save();
  render();
}

function assetLabel(asset) {
  return asset.type === "pick" ? asset.year + " R" + asset.round : asset.name;
}

function propose() {
  const partner = game.rivals.find(function (team) { return team.id === ui.partner; });
  const result = evaluate(partner);
  if (!result.valid) return;
  if (result.interest >= 74) {
    executeTrade(partner, result.giving, result.receiving);
    return;
  }
  if (result.interest >= 58) {
    const extra = game.userTeam.picks.find(function (asset) { return !ui.give.includes(asset.id); });
    if (extra) {
      ui.modal = { type: "counter", partnerId: partner.id, extraId: extra.id, give: ui.give.slice(), receive: ui.receive.slice(), extra: assetLabel(extra) };
      render();
      return;
    }
  }
  game.trust = clamp(game.trust - 1, 40, 95);
  ui.modal = { type: "rejected", club: partner.name, quote: gmQuote(partner, result.interest) };
  save();
  render();
}

function acceptCounter() {
  const data = ui.modal;
  const partner = game.rivals.find(function (team) { return team.id === data.partnerId; });
  const giving = selected(game.userTeam, data.give.concat(data.extraId));
  const receiving = selected(partner, data.receive);
  const test = evaluate(partner, data.give.concat(data.extraId), data.receive, ui.bluff);
  if (!test.valid || giving.length !== data.give.length + 1) {
    ui.modal = null;
    toast("That counteroffer is no longer valid.");
    render();
    return;
  }
  executeTrade(partner, giving, receiving);
}

function bluff() {
  const partner = game.rivals.find(function (team) { return team.id === ui.partner; });
  if (!partner || game.bluffUses < 1) return;
  game.bluffUses -= 1;
  ui.bluffKey = game.matchday + "-" + partner.id;
  const chance = 48 + (game.trust - 70);
  if (rand(1, 100) <= chance) {
    ui.bluff = 13;
    game.trust = clamp(game.trust + 2, 40, 95);
    toast(partner.gm + " believes another club is circling.");
  } else {
    ui.bluff = -8;
    game.trust = clamp(game.trust - 7, 40, 95);
    toast(partner.gm + " called the bluff. Your trust fell.");
  }
  save();
  render();
}

function simulateScore(home, away, userMatch) {
  let homePower = teamRating(home) + (home.id === "user" ? (game.chemistry - 70) * 0.13 : 0);
  let awayPower = teamRating(away) + (away.id === "user" ? (game.chemistry - 70) * 0.13 : 0);
  const gap = homePower - awayPower + 2;
  let homeGoals = clamp(rand(0, 2) + (gap > 5 ? 1 : 0) + (gap > 11 ? 1 : 0), 0, 5);
  let awayGoals = clamp(rand(0, 2) + (gap < -5 ? 1 : 0) + (gap < -11 ? 1 : 0), 0, 5);
  if (userMatch && homeGoals === awayGoals && Math.abs(gap) > 8 && rand(0, 1)) {
    if (gap > 0) homeGoals += 1;
    else awayGoals += 1;
  }
  return [homeGoals, awayGoals];
}

function applyResult(home, away, score) {
  home.gf += score[0];
  home.ga += score[1];
  away.gf += score[1];
  away.ga += score[0];
  if (score[0] > score[1]) {
    home.wins += 1;
    away.losses += 1;
  } else if (score[1] > score[0]) {
    away.wins += 1;
    home.losses += 1;
  } else {
    home.draws += 1;
    away.draws += 1;
  }
}

function advance() {
  if (game.phase === "playoffs") {
    playPlayoff();
    return;
  }
  const opponent = game.rivals[(game.matchday - 1) % game.rivals.length];
  const home = game.matchday % 2 ? game.userTeam : opponent;
  const away = game.matchday % 2 ? opponent : game.userTeam;
  const score = simulateScore(home, away, true);
  applyResult(home, away, score);
  const result = game.userTeam.id === home.id ? [score[0], score[1]] : [score[1], score[0]];
  const used = new Set([opponent.id]);
  const remaining = game.rivals.filter(function (team) { return !used.has(team.id); });
  for (let i = 0; i < remaining.length - 1; i += 2) {
    const aiScore = simulateScore(remaining[i], remaining[i + 1], false);
    applyResult(remaining[i], remaining[i + 1], aiScore);
  }
  game.userTeam.roster.forEach(function (player) { player.form = clamp(player.form + rand(-1, 1), -3, 3); });
  game.chemistry = clamp(game.chemistry + (result[0] > result[1] ? 2 : result[0] === result[1] ? 0 : -1), 55, 95);
  const outcome = result[0] > result[1] ? "Win" : result[0] === result[1] ? "Draw" : "Loss";
  addEvent(game.userTeam.name + " " + result[0] + "–" + result[1] + " " + opponent.name, outcome + " on Matchday " + game.matchday + ".", "Result");
  ui.modal = { type: "result", opponent: opponent.name, userGoals: result[0], otherGoals: result[1], outcome: outcome };
  game.matchday += 1;
  if (game.matchday === 6) addEvent("Window closed", "The squad is locked. One league match remains before the playoffs.", "Deadline");
  if (game.matchday > game.maxMatchdays) {
    const rank = standings().findIndex(function (team) { return team.id === "user"; }) + 1;
    if (rank <= 4) {
      game.phase = "playoffs";
      game.playoffRound = 1;
      addEvent("Playoffs secured", "You finished " + ordinal(rank) + ". The semi-final is next.", "Club");
    } else {
      game.phase = "complete";
      game.finishReason = "missed";
    }
  }
  save();
  render();
}

function playoffOpponent() {
  const table = standings();
  const rank = table.findIndex(function (team) { return team.id === "user"; });
  if (game.playoffRound === 1) return table[3 - rank] || table.find(function (team) { return team.id !== "user"; });
  return table.find(function (team) { return team.id !== "user" && team.id !== (game.lastOpponent || ""); }) || game.rivals[0];
}

function playPlayoff() {
  const opponent = playoffOpponent();
  const score = simulateScore(game.userTeam, opponent, true);
  let userGoals = score[0];
  let otherGoals = score[1];
  if (userGoals === otherGoals) {
    if (teamRating(game.userTeam) + rand(-8, 8) >= teamRating(opponent)) userGoals += 1;
    else otherGoals += 1;
  }
  const win = userGoals > otherGoals;
  ui.modal = { type: "result", opponent: opponent.name, userGoals: userGoals, otherGoals: otherGoals, outcome: win ? "Win" : "Loss", playoff: true };
  if (!win) {
    game.phase = "complete";
    game.finishReason = game.playoffRound === 1 ? "semi" : "final";
  } else if (game.playoffRound === 1) {
    game.lastOpponent = opponent.id;
    game.playoffRound = 2;
    addEvent("Into the final", "One match now stands between you and the title.", "Playoffs");
  } else {
    game.phase = "complete";
    game.champion = true;
  }
  save();
  render();
}

function modal() {
  const data = ui.modal;
  let body = "";
  if (data.type === "result") {
    body = '<button class="modal-close" data-action="close-modal">' + icon("close", 18) + '</button><span class="modal-kicker">' + (data.playoff ? "PLAYOFF RESULT" : "FULL TIME") + '</span><h2>' + (data.outcome === "Win" ? "Three points." : data.outcome === "Draw" ? "Honours even." : "A setback.") + '</h2><div class="scoreboard"><div><span class="club-mark big" style="--club:' + game.userTeam.color + '">' + game.userTeam.short + '</span><strong>' + esc(game.userTeam.name) + '</strong></div><em>' + data.userGoals + '<small>–</small>' + data.otherGoals + '</em><div><span class="club-mark big neutral">' + initials(data.opponent) + '</span><strong>' + esc(data.opponent) + '</strong></div></div><p class="modal-copy">' + (game.phase === "complete" ? "The season is complete. See how your project was judged." : "Form and chemistry have updated. Your next decision awaits.") + '</p><button class="primary wide" data-action="close-modal">' + (game.phase === "complete" ? "View season review" : "Continue") + '</button>';
  } else if (data.type === "trade") {
    body = '<button class="modal-close" data-action="close-modal">' + icon("close", 18) + '</button><span class="modal-success">' + icon("check", 20) + '</span><span class="modal-kicker">DEAL AGREED</span><h2>Handshake with ' + esc(data.club) + '.</h2><div class="deal-recap"><div><span>You send</span><strong>' + esc(data.outgoing.join(", ")) + '</strong></div><div>' + icon("trade", 18) + '</div><div><span>You receive</span><strong>' + esc(data.incoming.join(", ")) + '</strong></div></div><p class="modal-copy">The squad and salary cap have been updated.</p><button class="primary wide" data-action="close-modal">Back to the market</button>';
  } else if (data.type === "counter") {
    body = '<button class="modal-close" data-action="close-modal">' + icon("close", 18) + '</button><span class="modal-kicker">COUNTEROFFER</span><h2>Close, but not quite.</h2><p class="modal-copy">They will agree if you add <strong>' + esc(data.extra) + '</strong>. The offer expires if your assets change.</p><div class="counter-box"><span>Additional asset</span><strong>' + esc(data.extra) + '</strong></div><div class="modal-actions"><button class="secondary" data-action="close-modal">Walk away</button><button class="primary" data-action="accept-counter">Accept counter</button></div>';
  } else {
    body = '<button class="modal-close" data-action="close-modal">' + icon("close", 18) + '</button><span class="modal-kicker">OFFER DECLINED</span><h2>They are not there yet.</h2><p class="modal-copy">“' + esc(data.quote) + '”</p><button class="primary wide" data-action="close-modal">Revise the deal</button>';
  }
  return '<div class="modal-backdrop"><div class="modal" role="dialog" aria-modal="true">' + body + '</div></div>';
}

function completeView() {
  const table = standings();
  const rank = table.findIndex(function (team) { return team.id === "user"; }) + 1;
  const score = clamp((game.champion ? 42 : game.finishReason === "final" ? 30 : game.finishReason === "semi" ? 22 : 8) + teamRating(game.userTeam) * 0.45 + game.trust * 0.18 + Math.max(0, CAP - payroll(game.userTeam)) * 0.25, 0, 100);
  const grade = score >= 86 ? "A" : score >= 75 ? "B+" : score >= 64 ? "B" : score >= 52 ? "C" : "D";
  const title = game.champion ? "Champions." : game.finishReason === "final" ? "So close." : game.finishReason === "semi" ? "A playoff run." : "Work to do.";
  return '<section class="complete"><span class="complete-mark">' + (game.champion ? icon("spark", 34) : icon("ball", 34)) + '</span><p class="kicker">Season review</p><h1>' + title + '</h1><p>' + (game.champion ? "You timed the market, shaped the squad, and won when it mattered." : "The board has scored the project across results, squad quality, trust, and cap discipline.") + '</p><div class="grade">' + grade + '</div><div class="review-grid"><div><span>League finish</span><strong>' + ordinal(rank) + '</strong></div><div><span>Squad rating</span><strong>' + teamRating(game.userTeam) + '</strong></div><div><span>Deals made</span><strong>' + game.trades + '</strong></div><div><span>Cap room</span><strong>' + money(CAP - payroll(game.userTeam)) + '</strong></div></div><button class="primary" data-action="reset-direct">Start a new season ' + icon("arrow", 17) + '</button></section>';
}

function greeting() {
  const hour = new Date().getHours();
  return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
}

function ordinal(n) {
  return n + (n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th");
}

function officeMessage(rank) {
  if (game.phase === "playoffs") return "The window is shut. Now the squad has to deliver.";
  if (game.matchday === 6) return "The window is closed. One final league match remains before the playoffs.";
  if (rank <= 4) return "You are in the playoff places. Protect the edge without losing flexibility.";
  return "You are outside the playoff places. The right move can change the season.";
}

function matchInsight(user, opponent) {
  const difference = teamRating(user) - teamRating(opponent);
  if (difference >= 5) return "You have the stronger squad on paper. Avoid disrupting what works.";
  if (difference <= -5) return "They hold the quality edge. The market may offer an answer.";
  return "Little separates these sides. Form and chemistry could decide it.";
}

function render() {
  const app = document.getElementById("app");
  if (!game) app.innerHTML = setup();
  else if (ui.view === "squad") app.innerHTML = squad();
  else if (ui.view === "market") app.innerHTML = market();
  else app.innerHTML = office();
}

document.addEventListener("click", function (event) {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const action = button.dataset.action;
  if (action === "style") {
    setupStyle = button.dataset.style;
    render();
  } else if (action === "continue") {
    game = loadGame();
    ui.view = game.view || "office";
    render();
  } else if (action === "view") {
    ui.view = button.dataset.view;
    ui.modal = null;
    save();
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else if (action === "partner") {
    ui.partner = button.dataset.id;
    ui.give = [];
    ui.receive = [];
    ui.bluff = 0;
    render();
  } else if (action === "asset") {
    const list = button.dataset.side === "give" ? ui.give : ui.receive;
    const index = list.indexOf(button.dataset.id);
    if (index >= 0) list.splice(index, 1);
    else if (list.length < 3) list.push(button.dataset.id);
    else toast("Keep each side to three assets or fewer.");
    ui.bluff = 0;
    render();
  } else if (action === "submit-trade") {
    propose();
  } else if (action === "bluff") {
    bluff();
  } else if (action === "accept-counter") {
    acceptCounter();
  } else if (action === "close-modal") {
    ui.modal = null;
    render();
  } else if (action === "advance") {
    advance();
  } else if (action === "reset-direct") {
    localStorage.removeItem(SAVE_KEY);
    game = null;
    ui.modal = null;
    render();
  } else if (action === "reset") {
    if (window.confirm("Start a new season? Your current save will be replaced.")) {
      localStorage.removeItem(SAVE_KEY);
      game = null;
      ui.modal = null;
      render();
    }
  }
});

document.addEventListener("submit", function (event) {
  if (event.target.id !== "setup-form") return;
  event.preventDefault();
  const data = new FormData(event.target);
  const gmName = String(data.get("gmName") || "Alex Morgan").trim();
  const clubName = String(data.get("clubName") || "Mercury FC").trim();
  game = newGame(gmName, clubName, setupStyle);
  ui = { view: "office", partner: "north", give: [], receive: [], bluff: 0, bluffKey: "", modal: null };
  save();
  render();
});

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && ui.modal) {
    ui.modal = null;
    render();
  }
});

render();
