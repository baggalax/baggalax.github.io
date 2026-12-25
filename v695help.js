/* v695help.js - BAGGA LAX 1.6.2 / 1.7 (Friday): HELP PAGE + MR. BAGGA UP TO DATE (Charlie, Dec 12 2026).
 * Bug: HELP (?) listed only controls + 11 modes (no Locker League, ranked, BBS, special games, cards, items, shop, passes).
 *  Mr. Bagga's answers were pre-B15 / pre-1.6 (gesture bull / check / fake, "legend card" air dive, 21-level pass, 7 crew
 *  spots, no Locker League) and he knew nothing about Ultimate cards, coach cards, mascots, Yule Snatcher, stick stats,
 *  ghost teams, Rush Hour ... His ALL CONTROLS button opened the old game.js controls page (old gestures) and its MORE >
 *  page (help17: CHINOS-era FAQ, 3 trophies, flat sell prices).
 * Cause: help text lived in old files (v604lobby MODES, v4014coach QA, game.js drawHelp, items17 help17) never refreshed.
 * Fix (add-on only):
 *  - HELP (?) panel (lob604help): GAME MODES list rebuilt + short boxes CARDS / ITEMS + STICKS / YARD SALE / PROGRESS /
 *    ONLINE / RULES. FULL HOW TO PLAY button reads ASK MR. BAGGA. Text only for what this bundle has (FOA = 1.7 only).
 *  - Mr. Bagga: outdated QA answers rewritten in place (chips show them too); typed questions are answered from a bigger
 *    knowledge list (old + new entries) with synonyms, plurals and typo tolerance; a miss points to the HELP PAGE.
 *  - ALL CONTROLS (old controls page + help17 behind it) now reads HELP PAGE and opens the HELP (?) panel.
 * Kill switch: window.__rl_no695help (read live). No ids, storage keys, rules or net messages change.
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.H695) return;
 const H = Wn.H695 = { err: [], asks: [] };
 const off = () => !!(Wn.__rl_no695help || Wn.__rl_v124gb);
 const fail = (w, e) => { try { if (H.err.length < 20) H.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); } catch (x) {} };
 const is17 = () => !!Wn.FOA636;
 const ad = () => { try { return !!(Wn.V514AF && V514AF.on && V514AF.on()); } catch (e) { return false; } };
 const FREE = () => ad() ? 'FREE DAILY PACK + FREE STICK PACK ONCE A DAY (WATCH AN AD)' : 'FREE DAILY PACK + FREE STICK PACK ONCE A DAY';
 const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

 /* ================= HELP (?) PAGE ================= */
 function modes() {
  const m = [
   ['QUICK GAME', 'ONE GAME, ANY TWO TEAMS. VS CPU OR A FRIEND.'],
   ['PRO SEASON', 'DRAFT A HEAD COACH (+ YOUR ROSTER IF YOU WANT), SCHEDULE + PLAYOFFS.'],
   ['BOX LAX (BBS)', 'INDOOR 6V6 ON THE RINK. BAGGA BOX SERIES SEASON.'],
   ['WORLD GAMES', 'PICK A COUNTRY. WIN = GOLD GLOBE.'],
   ['COLLEGE', 'RUN A PROGRAM. NATIONAL TITLE = NATTY TROPHY.'],
   ['ULTIMATE', 'UNLOCK: PLL, MLL, BAGGA LAX, MEGA, NATTY + WORLD GAMES TROPHIES. WIN = ULTIMATE CARDS.'],
   ['FRANCHISE', "YOU'RE THE COACH."],
   ['CAREER CARD', "YOU'RE THE PLAYER. ONE CAREER TICKET (YARD SALE) = ONE CAREER."],
   ['ONLINE', 'FRIEND HEAD-TO-HEAD, ONLINE SEASON, LOCKER LEAGUE (RANKED).'],
   ['SPECIAL GAMES', 'LIMITED EVENTS + TOURNAMENTS WHILE THEY RUN.']];
  if (is17()) m.push(['FOA TOURNAMENT', 'FACEOFF ACADEMY: A REGION + YOUR FOGO (FIELD OR BOX). ROUND ROBIN, THEN PLAYOFFS.']);
  m.push(['DRAFTS', 'SEASONS: ALL TEAMS DRAFT FROM ONE POOL (CARD PLAYERS OPTIONAL). ONLINE SEASON: HOST STARTS IT.'],
   ['PRACTICE', 'DRILLS WITH GRAY DUMMIES. NO CLOCK, NO SCORE.'], ['PLAYMAKER', 'DRAW PLAYS, RUN THEM FROM THE PLAYBOOK.']);
  return m;
 }
 function boxes() {
  return [
   ['CARDS', '#ffd23a', [
    ['FIELD', 'PLAYER CARDS FROM PACKS + TITLES. TAP ONE = EQUIP ITEMS.'],
    ['BOX', 'ROUND CORNERS. BOX LAX ONLY (UNLESS PORTALED). BOX PLAYER PACKS.'],
    ['COACH', 'PACKS, OR WIN A TITLE = THAT TEAM\'S COACH. BOX COACHES: ROUND BOX FRAME.'],
    ['CREW', 'ONE AT A TIME (LOBBY CREW SLOT). PACKS + PASSES.'],
    ['MASCOTS', 'MASCOT PACK / KRAGOR. LOCKER > CARDS > MASCOT: ASSIGN TO A TEAM = ITS LOGO.'],
    ['ULTIMATE', 'WIN ULTIMATE: CARDS THAT PLAYED + YOUR COACH FLIP ULTIMATE. OUT OF 120. NOT CREW / MASCOTS.'],
    ['CARD TEAMS', 'PRO TEAM PICKER > ADD CARD TEAM. NEEDS A COACH CARD (BOX: A BOX COACH). MAX 8.'],
    ['CUSTOM', 'MADE-UP PLAYERS: BONUS PACK PULLS + CUSTOM CARD PACK.'],
    ['CAREER', 'FINISH A CAREER. NEVER IN PACKS.'],
    ['PORTAL', 'TRANSFER PORTAL (40): A CARD GOES FIELD <-> BOX.']]],
   ['ITEMS + STICKS', '#ff5fd2', [
    ['GEAR', 'TAP A SLOT BY YOUR BIG PLAYER (OR A CARD > EQUIP). AUTO BEST FILLS ALL.'],
    ['PINK', 'ITEM BOOSTS (ITEM EFFECTS ON). FULL TO 90, HALF TO 95, 1/4 PAST. MAX 99 (ULTIMATE 120).'],
    ['STICK STATS', 'TAP A STICK: SHOT SPEED, ACCURACY, DURABILITY, HOLD (1-100). 50 = +4.'],
    ['FACEOFF STICKS', 'RAKE, CLAMP, PLUNGE. FOGOS USE FACEOFF STICKS ONLY.'],
    ['D POLES', '+ CHECK STRENGTH = DEFENSE.'],
    ['TAPE', '+2 STICK. 3 GAMES.'],
    ['SELL', 'HOLD AN ITEM. FILLS THE SALES BAR: FULL = +10 DIMES.']]],
   ['YARD SALE', '#2cc4dc', [
    ['DAILY FREE', FREE() + '.'],
    ['PACKS', 'BASIC 5, RARE 15, LEGENDARY 50 + PLAYER, CUSTOM, MASCOT + ITEM PACKS.'],
    ['SEE INSIDE', 'WHAT A PACK HOLDS + THE ODDS.'],
    ['PREVIEW', 'WATCH A CELLY / UNIFORM BEFORE YOU BUY.'],
    ['BUY AGAIN', 'OWNED BUNDLE: AGAIN FOR ITS GEAR + CELLY. TEAM, UNIS, CARDS ONCE.'],
    ['YULE SNATCHER', 'LEGENDARY CREW (100): COPIES THE OTHER TEAM\'S CREW BOOSTS. NONE OF HIS OWN.']]],
   ['LOOKS + PRO', '#c69bff', [
    ['CUSTOMIZE', 'TAP YOUR LOBBY PLAYER, OR A CARD > CUSTOMIZE. HAIR, BEARD, COLOR, SKIN.'],
    ['STYLES', 'HAIR + BEARDS COME IN PACKS. LETTUCE IS THE RAREST.'],
    ['PRO', '$1.99 A MONTH: WEAR STYLES, EDIT NAMES, USERNAME BANNER + COLOR, 17 CHROME HELMETS, 100 DIMES A MONTH.'],
    ['CANCEL', 'LOOKS + NAMES ARE SAVED. BUY AGAIN = ALL BACK.']]],
   ['PROGRESS', '#7dff7a', [
    ['DIMES', 'WIN +4, LOSS +2. WEEKLIES +10 / +20. SALES BAR. RUSH HOUR.'],
    ['LETTY', 'PASS XP: WIN +9, LOSS +3. 5 = 1 LEVEL. COUNTS BEFORE YOU BUY.'],
    ['PASSES', 'GAME PASS 50 (100 LEVELS). WINTER PASS 120 (100 LEVELS).'],
    ['WEEKLY', '4 CHALLENGES. NEW EVERY SUNDAY 11:59 PM.'],
    ['TITLES', 'FLIP 6 ROSTER CARDS + THAT TEAM\'S COACH CARD + A TROPHY.'],
    ['TROPHIES', 'ON YOUR LOBBY SHELF + LOCKER ROOM.'],
    ['CHIRPS', 'CHIRP TAB: A LINE FOR EACH MOMENT. CHIRP BUTTON IN GAMES.'],
    ['CLIPS', 'CLIP (TOP BAR) IN A GAME = SAVE THE LAST PLAY. CLIPS TAB.'],
    ['CELLYS', 'CELLY SLOT ON A PLAYER. HE DOES IT WHEN HE SCORES.'],
    ['UNIFORMS', 'PICK ONE PER TEAM (UNIFORM). ALTERNATES = A TEAM\'S EXTRA KITS.'],
    ['MASCOT LOGO', 'AN ASSIGNED MASCOT IS THAT TEAM\'S LOGO, ONLINE TOO.']]],
   ['ONLINE', '#9dffd0', [
    ['ACCOUNT', 'SIGN IN: SAVE BACKUP, FRIENDS, ONLINE.'],
    ['LOCKER LEAGUE', 'RANKED WITH YOUR CARD TEAM. SQUID TO BAGGATWAAN, THEN JADE KING.'],
    ['GHOST TEAMS', 'NOBODY FOUND = A REAL PLAYER\'S CARD TEAM RUN BY THE AI. ONLY YOUR RANK MOVES.'],
    ['RUSH HOUR', '4:00-5:30 PM ET DAILY: WIN = 2X RANK POINTS + 20 DIMES, LOSS = +5.'],
    ['QUEUE POP-UP', 'SOMEONE SEARCHING ALONE: JOIN / IGNORE / DON\'T SHOW AGAIN.'],
    ['ONLINE ALERTS', 'SETTINGS: TURNS THOSE POP-UPS ON / OFF.']]],
   ['RULES', '#ff9a3d', [
    ['OT', 'GOLDEN GOAL, THEN BRAVEHEART 1V1. QUICK GAMES: PICK THE OT RULE.'],
    ['BOX', 'BOARDS IN PLAY, SHOT CLOCK, 2-MIN PENALTIES. FAKE FIRST.'],
    ['SETTINGS', 'PICK A MODE, BOTTOM ROW: LEVEL, CLOCK, MUSIC, CHIRPS, CONTROLS.']]]];
 }
 const li = r => '<li><b>' + esc(r[0]) + '</b> - ' + esc(r[1]) + '</li>';
 function patchHelp(h) {
  try {
   if (off() || !h) return;
   const body = h.querySelector('.body'); if (!body || body.querySelector('.h695')) return;
   for (const bx of body.querySelectorAll('.box')) {
    const t = bx.querySelector('h3');
    if (t && /GAME MODES/.test(t.textContent)) { const ul = bx.querySelector('ul'); if (ul) ul.innerHTML = modes().map(li).join(''); }
   }
   const fb = h.querySelector('[data-h604="how"]'); if (fb) fb.textContent = 'ASK MR. BAGGA';
   const frag = D.createElement('div'); frag.style.display = 'contents'; frag.className = 'h695';
   frag.innerHTML = boxes().map(b => '<div class="box" style="border-top-color:' + b[1] + '"><h3>' + esc(b[0]) + '</h3><ul>' + b[2].map(li).join('') + '</ul></div>').join('');
   body.appendChild(frag);
   H.patched = (H.patched | 0) + 1;
  } catch (e) { fail('help', e); }
 }
 let mo = null;
 setInterval(() => {
  try {
   const h = D.getElementById('lob604help'); if (!h) return;
   if (!mo) { mo = new MutationObserver(() => patchHelp(h)); mo.observe(h, { childList: true }); }
   if (h.style.display !== 'none') patchHelp(h);
  } catch (e) { fail('mo', e); }
 }, 400);
 function openHelpPage() {
  try {
   const C = Wn.V4014C && V4014C.C; if (C) C.classic = false;
   const i = D.getElementById('mrb4014'); if (i) i.blur();
   const f = D.getElementById('mrb4014f'); if (f) { f.style.cssText = 'display:none'; f.dataset.st = 'none'; }
   screen = 'menu';
   if (Wn.LOB604 && LOB604.openHelp) LOB604.openHelp();
  } catch (e) { fail('open', e); }
 }
 H.openHelpPage = openHelpPage;

 /* ================= MR. BAGGA ================= */
 const R = (id, kw, a, w) => ({ id: id, kw: kw, a: a, w: w || 1 });
 // outdated answers of his own entries (chips show these too); kw = his entry's new keyword list (null = keep)
 const UPD = {
  shoot: [null, () => 'TOUCH THE CAGE, PULL YOUR THUMB BACK AWAY FROM IT (FARTHER = HARDER), LET GO = SNIPE. RIGHT AT THE CREASE? TAP A CIRCLE.'],
  fo: [null, () => 'TAP DOWN, THEN MASH THE BUTTON ON SET. WHISTLE = SWIPE ANY WAY, THE BALL POPS THAT WAY. HOLD A WING FIRST = IT POPS TO HIM.'],
  bull: [null, () => 'LEFT THUMB RUNS AT HIM. HOLD BULL (RIGHT SIDE) = BULL DODGE. SHOULDER DOWN, RIGHT THROUGH HIM. LET GO EARLY = NOTHING. I USED TO DO IT IN MY SLEEP.'],
  fake: [null, () => 'TAP FAKE, THEN TAP A CIRCLE ON THE CAGE = SHOT FAKE. THE GOALIE BITES - SHOOT THE OTHER SIDE. FAKE + A TEAMMATE = FAKE PASS. WORKS EVERY TIME ON ROOKIES.'],
  air: [['air dive', 'airdive', 'dive', 'diving', 'jump', 'jumping', 'fly', 'flying', 'high flyer', 'dunk', 'jump shot', 'dive shot'],
   () => 'TAP JUMP = HE JUMPS. TAP JUMP AGAIN IN THE AIR = DIVE WHERE HIS STICK POINTS. PULL BACK ON THE CAGE IN THE AIR = JUMP / DIVE SHOT.'],
  check: [null, () => 'ON D GET ON HIM AND TAP CHECK = STICK CHECK. ONE CAN POP IT LOOSE IN THE BOX, TWO ON THE WINGS. HOLD CHECK = BODY HIT.'],
  hit: [null, () => 'HOLD CHECK = BODY HIT: THE BAR FILLS, THEN HE HITS. LONGER RUN-UP = HARDER. HIT HIM FROM THE FRONT - FROM BEHIND IS A FOUL.'],
  switch: [null, () => 'ON D TAP SWITCH = YOU TAKE THE GUY ON THEIR BALL. AUTO SWITCH: SETTINGS > CONTROLS.'],
  packs: [null, () => 'YARD SALE (TOP TABS): ' + FREE() + '. BASIC 5, RARE 15, LEGENDARY 50 + PLAYER PACKS. TAP A CARD TO FLIP. GRAY COMMON, BLUE RARE, GOLD LEGENDARY.'],
  online: [['online', 'multiplayer', 'friend', 'friends', 'play friends', 'play my friend', 'invite', 'versus', 'vs', 'head to head', 'pvp', '1v1', 'join', 'online season', 'play online'],
   () => 'PLAY > ONLINE. SIGN IN, THEN PLAY A FRIEND (HE TAPS JOIN), RUN AN ONLINE SEASON (GOLD ONLINE TROPHY), OR LOCKER LEAGUE: RANKED WITH YOUR CARD TEAM.'],
  dimes: [['dimes', 'dime', 'money', 'coins', 'coin', 'currency', 'cash', 'rich', 'get dimes', 'earn dimes', 'more dimes', 'free dimes', 'chinos', 'earn money'],
   () => '4 DIMES A WIN, 2 A LOSS, ANY MODE. WEEKLIES PAY 10 / 20. SELL ITEMS (SALES BAR: FULL = +10). RUSH HOUR: +20 A WIN. SPEND THEM IN THE YARD SALE. ME? I SIT ON MINE.'],
  season: [['season', 'pro season', 'playoffs', 'schedule', 'pro', 'pll', 'mll', 'league'],
   () => 'PLAY > PRO. PICK A LEAGUE, DRAFT A HEAD COACH (+ YOUR ROSTER IF YOU WANT), PLAY THE SCHEDULE + PLAYOFFS. WIN = TROPHY, 6 CARD FLIPS + THE COACH CARD.'],
  practice: [null, () => 'LOBBY > PRACTICE. OFFENSE OR D, A DRILL, SOME GRAY DUMMIES. TAP THE SIDELINE COACH FOR TIPS. HE IS NO ME, BUT HE TRIES.'],
  settings: [['settings', 'setting', 'difficulty', 'level', 'harder', 'easier', 'hard mode', 'easy mode', 'sound', 'mute', 'music', 'options', 'controls settings'],
   () => 'PLAY, THEN THE BOTTOM ROW OF PICK A MODE: SETTINGS. LEVEL, CLOCK, MUSIC, CHIRPS, CONTROLS (BUTTON LAYOUT, PASS MODE), ONLINE ALERTS.'],
  rules: [['rules', 'rule', 'penalty', 'penalties', 'flag', 'offsides', 'offside', 'shot clock', 'quarters', 'foul', 'fouls'],
   () => 'REAL LAX RULES: 4 QUARTERS, SHOT CLOCK, OFFSIDES, REFS FLAG REAL PENALTIES. TIED = GOLDEN GOAL OT, THEN BRAVEHEART 1 ON 1.'],
  gear: [['gear', 'equip', 'items', 'item', 'locker room', 'locker', 'stick', 'sticks', 'helmet', 'cleats', 'visor', 'auto best', 'equip items', 'tape'],
   () => 'TAP A GEAR SLOT NEXT TO YOUR BIG PLAYER (OR A CARD > EQUIP ITEMS), PICK AN ITEM. AUTO BEST FILLS THEM ALL. TAPE = +2 STICK FOR 3 GAMES.'],
  crew: [['crew', 'team crew', 'staff', 'hire', 'crew card', 'crew cards', 'crew member', 'trainer', 'coordinator'],
   () => 'ONE CREW CARD AT A TIME: LOBBY CREW SLOT, TAP +. TRAINER, SPEED, STRENGTH, OC, DC, FACEOFF OR GOALIE COACH. FROM PACKS + THE PASSES.'],
  pass2: [['game pass', 'gamepass', 'battle pass', 'pass level', 'pass levels', 'winter pass', 'season pass', 'season 1 pass'],
   () => 'GAME PASS: 50 DIMES, 100 LEVELS, OLD FOXWORTH AT 100. WINTER PASS: 120, JOHNNY TALLY AT 100. LETTY: +9 A WIN, +3 A LOSS. COUNTS BEFORE YOU BUY.'],
  world: [['world games', 'world', 'country', 'countries', 'national team', 'gold globe'],
   () => 'PLAY > WORLD GAMES: PICK A COUNTRY, WIN THE TOURNAMENT = GOLD GLOBE + 6 CARD FLIPS + THAT COACH CARD.'],
  custom: [['custom card', 'custom cards', 'custom player', 'create a player', 'create player', 'make my own player', 'my own guy', 'build a player', 'custom'],
   () => 'CUSTOM CARDS = MADE-UP PLAYERS. BONUS PULLS IN PACKS, THE CUSTOM CARD PACK, YOUR FIRST WIN. RENAME: EDIT NAMES (PRO). RAREST ONE? MINE.'],
  tutorial: [null, () => 'HELP (?) IN THE LOBBY: REPLAY MAIN, UI, BOX, WHAT\'S NEW' + (is17() ? ', FACEOFF' : '') + '. OR TAP A BUTTON DOWN THERE AND I SHOW YOU ONE MOVE.'],
  chirp: [['chirp', 'chirps', 'trash talk', 'talk', 'voice', 'chirp loadout', 'voice lines'],
   () => 'IN A GAME TAP CHIRP = YOUR BENCH LETS ONE FLY. PICK YOUR LINES IN THE CHIRP TAB. NEW ONES: PACKS + PASSES.'],
  weekly: [['weekly', 'weekly challenges', 'weeklies', 'challenge', 'challenges'], null]
 };
 const NEW = () => {
  const L = [
   R('n_ult', ['ultimate card', 'ultimate cards', 'get ultimate', 'ultimate coach', 'ultimate version', 'out of 120', 'over 100', 'ultimate', 'ultimate rating'],
    'WIN THE ULTIMATE TOURNAMENT. EVERY CARD THAT PLAYED FOR YOU - CARD TEAMS TOO - FLIPS ULTIMATE: +5 EVERYTHING, OUT OF 120. YOUR COACH CARD TOO. NOT CREW OR MASCOTS.'),
   R('n_ultt', ['ultimate tournament', 'unlock ultimate', 'ultimate locked', 'ultimate mode', 'play ultimate'],
    'ULTIMATE UNLOCKS WITH 6 TROPHIES: PLL, MLL, BAGGA LAX, MEGA, NATTY + WORLD GAMES. WIN IT = ULTIMATE TROPHY + ULTIMATE CARDS.'),
   R('n_coach', ['coach card', 'coach cards', 'head coach', 'coach', 'coaches', 'get a coach'],
    'COACH CARDS: PACKS, OR WIN A TITLE WITH A TEAM = ITS HEAD COACH CARD. PUT HIM IN A CARD TEAM\'S HEAD COACH SLOT - HE BOOSTS THE TEAM.'),
   R('n_bxc', ['box coach', 'box coach card', 'box coaches'],
    'BOX COACH CARDS (ROUND BOX FRAME, BOX TAG): BOX PLAYER PACKS, OR WIN A BBS TITLE WITH THAT TEAM. A BOX CARD TEAM NEEDS ONE.'),
   R('n_lock', ['box card team locked', 'card team locked', 'team locked', 'locked', 'box team locked', 'cant start box'],
    'A BOX CARD TEAM NEEDS A BOX COACH CARD - FIELD COACHES DON\'T COUNT. GET ONE (BOX PLAYER PACKS, BBS TITLES), PUT HIM IN ITS HEAD COACH SLOT. UNLOCKED.', 1.1),
   R('n_ct', ['card team', 'card teams', 'add card team', 'make a card team', 'my own team', 'build a team', 'custom team'],
    'PRO TEAM PICKER > ADD CARD TEAM. YOUR CARDS BY POSITION + A COACH CARD (ONE TEAM PER COACH). BOX CARD TEAMS NEED A BOX COACH. UP TO 8.'),
   R('n_mas', ['mascot', 'mascots', 'get mascot', 'mascot pack', 'kragor', 'bodie', 'team logo', 'logo', 'yeti'],
    'MASCOT PACK (25) OR KRAGOR (60) IN THE YARD SALE. LOCKER > CARDS > MASCOT: TAP ONE, PICK A TEAM. HE IS THAT TEAM\'S LOGO + ON ITS SIDELINE.'),
   R('n_pro', ['pro pass', 'bagga lax pro', 'subscription', 'subscribe', 'monthly', 'cancel pro', 'chrome', 'chrome helmet', 'banner', 'name color', 'username'],
    'BAGGA LAX PRO, TOP OF THE YARD SALE: $1.99 A MONTH. WEAR HAIR + BEARDS, EDIT NAMES, USERNAME BANNER + COLOR, 17 CHROME HELMETS, 100 DIMES A MONTH. CANCEL = YOUR LOOKS + NAMES STAY SAVED.'),
   R('n_hair', ['hair', 'beard', 'haircut', 'hairstyle', 'mullet', 'lettuce', 'braid', 'skullet', 'dreads', 'customize', 'skin color', 'change hair'],
    'TAP YOUR PLAYER IN THE LOBBY, OR A CARD > CUSTOMIZE. HAIR + BEARDS COME IN PACKS, PRO WEARS THEM. SKIN IS FREE. LETTUCE IS THE RARE ONE. THE BRAID IS THE BEST ONE.'),
   R('n_yule', ['yule snatcher', 'yule', 'snatcher', 'grinch', 'copy crew', 'steal crew'],
    'THE YULE SNATCHER: LEGENDARY CREW, 100 DIMES. AT KICKOFF YOUR TEAM GETS THE OTHER TEAM\'S CREW BOOSTS. NO BOOST OF HIS OWN. NOTHING IF THEY HAVE NO CREW.'),
   R('n_rush', ['rush hour', 'rush', 'ranked rush', 'double points', '2x', 'happy hour', '4pm'],
    'RANKED RUSH HOUR: 4:00-5:30 PM ET, EVERY DAY. ONLINE WIN = 2X RANK POINTS + 20 DIMES. LOSS = +5 DIMES. WATCH FOR THE TAG ON PLAY.'),
   R('n_ghost', ['ghost team', 'ghost teams', 'ghost', 'ghosts', 'bot', 'bots', 'cpu opponent', 'nobody online', 'no one online'],
    'GHOST TEAMS: LOCKER LEAGUE FINDS NOBODY = YOU PLAY A REAL PLAYER\'S CARD TEAM, RUN BY THE AI. GHOST TAG BY THE NAME. ONLY YOUR RANK MOVES.'),
   R('n_q', ['queue', 'pop up', 'popup', 'someone online', 'someones online', 'notification', 'notifications', 'alert', 'alerts', 'online alerts', 'dont show again'],
    'SOMEONE SEARCHING LOCKER LEAGUE ALONE = A POP-UP: JOIN, IGNORE, DON\'T SHOW AGAIN. SETTINGS > ONLINE ALERTS TURNS THEM BACK ON.'),
   R('n_stk', ['stick stats', 'stick stat', 'shot speed', 'accuracy', 'durability', 'hold stat', 'stick rating', 'stick ratings'],
    'TAP A STICK: SHOT SPEED, ACCURACY, DURABILITY, HOLD. 50 = +4 POWER / ACCURACY / STICK. DURABILITY = BREAKS LESS, HOLD = DROPS LESS. ITEM EFFECTS ON.'),
   R('n_fos', ['faceoff stick', 'faceoff sticks', 'fo stick', 'fogo stick', 'fogo use', 'use my stick', 'rake', 'plunge'],
    'FACEOFF STICKS ADD RAKE, CLAMP + PLUNGE (= FACEOFF). A FOGO USES FACEOFF STICKS ONLY. D POLES ADD CHECK STRENGTH (= DEFENSE).'),
   R('n_pink', ['pink', 'pink boost', 'pink numbers', 'item boost', 'item boosts', 'boost tiers', 'tiers', 'diminishing', 'max rating', 'boosts'],
    'PINK = ITEM BOOSTS ON A CARD (ITEM EFFECTS ON). FULL TO 90, HALF 90-95, A QUARTER PAST 95, NEVER OVER 99. ULTIMATE: 1/8 PAST 100, MAX 120.'),
   R('n_alt', ['alternate', 'alternates', 'alternate card', 'alternate cards', 'alt card', 'alt cards', 'alternate uniform', 'alternate uniforms', 'alt uni'],
    'ALTERNATES = A TEAM\'S EXTRA UNIFORMS. GET THEM IN UNIFORM PACKS + BUNDLES, PICK ONE WITH UNIFORM. ONLINE CLASH: TOSS LOSER PICKS AN ALTERNATE.', 1.1),
   R('n_uni', ['uniform', 'uniforms', 'jersey', 'jerseys', 'kit', 'kits', 'uni', 'unis', 'ugly sweater', 'change uniform'],
    'LOBBY > UNIFORM: PICK ONE FOR THAT TEAM. EACH TEAM KEEPS ITS OWN. NO-TEAM KITS GO ONLY ON TEAMS YOU PUT THEM ON. UNIFORM PACKS IN THE YARD SALE.'),
   R('n_portal', ['transfer portal', 'portal', 'field to box', 'box to field', 'move to box', 'player to box', 'move a player'],
    'TRANSFER PORTAL: 40 DIMES. TAP A CARD > USE TRANSFER PORTAL = FIELD TO BOX OR BOX TO FIELD. BACK COSTS ANOTHER. NOT WHILE HE IS ON A CARD TEAM.'),
   R('n_bxcard', ['box card', 'box cards', 'box player', 'box players', 'round corners', 'box player pack'],
    'BOX CARDS HAVE ROUND CORNERS. BOX PLAYER PACK (30) OR THE WINTER PASS. THEY PLAY BOX ONLY - UNLESS YOU PORTAL THEM.'),
   R('n_box', ['box lax', 'box', 'box mode', 'indoor', 'bbs', 'bagga box series', 'box season', 'rink', 'wall pass'],
    'PLAY > BOX: 5 ON 5 + GOALIES ON A RINK. BOARDS IN PLAY, FAKE BEFORE YOU SHOOT. WIN THE BAGGA BOX SERIES = BBS TROPHY.', .9),
   R('n_car', ['career', 'career card', 'career mode', 'career ticket', 'my player'],
    'PLAY > CAREER CARD. ONE CAREER TICKET (20, YARD SALE) = ONE CAREER: HIGH SCHOOL TO THE PROS. FINISH = A CAREER CARD. NEVER IN PACKS.'),
   R('n_fran', ['franchise', 'gm', 'be the coach'], 'PLAY > FRANCHISE: YOU\'RE THE COACH. RUN THE TEAM SEASON AFTER SEASON.'),
   R('n_col', ['college', 'ncaa', 'natty', 'college season'], 'PLAY > COLLEGE: RUN A PROGRAM. WIN THE NATIONAL TITLE = NATTY TROPHY (ONE OF THE 6 FOR ULTIMATE).'),
   R('n_tour', ['tournament', 'tournaments', 'special games', 'event', 'events', 'turkey bowl', 'veterans', 'limited'],
    'TOURNAMENTS: WORLD GAMES, ULTIMATE' + (is17() ? ', FOA' : '') + ' + LIMITED SPECIAL GAMES (TILES ON PICK A MODE WHILE THEY RUN). WIN = TROPHY.'),
   R('n_ll', ['locker league', 'ranked', 'rank', 'ranks', 'rank up', 'squid', 'jade king', 'baggatwaan', 'division', 'divisions', 'climb'],
    'LOCKER LEAGUE = RANKED, WITH YOUR CARD TEAM. SQUID, FISH, DIRTY, GROSS, NASTY, BAGGATWAAN (I-V), THEN JADE KING. THE SERVER SCORES IT.'),
   R('n_title', ['title', 'titles', 'win a title', 'championship', 'champion', 'champions', 'win the season'],
    'WIN A TITLE = FLIP 6 CARDS FROM THAT ROSTER + THAT TEAM\'S HEAD COACH CARD + THE TROPHY. ALL MINE, OBVIOUSLY.'),
   R('n_tro', ['trophy', 'trophies', 'trophy shelf', 'shelf'],
    'TROPHIES: PLL, MLL, BAGGA LAX, MEGA, NATTY, GOLD GLOBE, ULTIMATE, BBS, GOLD ONLINE' + (is17() ? ', FOA' : '') + '. THEY GO ON YOUR LOBBY SHELF.', .95),
   R('n_clip', ['clip', 'clips', 'replay', 'save a play', 'highlight', 'highlights', 'record', 'video'],
    'IN A GAME TAP CLIP (TOP BAR) = SAVE THE LAST PLAY. WATCH THEM IN THE CLIPS TAB. NEW ONES REPLACE THE OLDEST.'),
   R('n_celly', ['celly', 'cellys', 'cellies', 'celebration', 'celebrate', 'dance', 'goal celebration'],
    'PUT A CELLY IN A PLAYER\'S CELLY SLOT. HE DOES IT WHEN HE SCORES (AUTO CELLY IN SETTINGS). PREVIEW ONE IN THE YARD SALE OR LOCKER.'),
   R('n_letty', ['letty', 'xp', 'pass xp', 'green gem'],
    'LETTY = PASS XP. +9 A WIN, +3 A LOSS, +3 / +5 A WEEKLY. 5 LETTY = 1 PASS LEVEL. IT COUNTS EVEN BEFORE YOU BUY THE PASS.'),
   R('n_sell', ['sell', 'selling', 'sell items', 'locker sales', 'sales bar'],
    'HOLD AN ITEM IN THE LOCKER ROOM = SELL. IT FILLS THE LOCKER SALES BAR - RARER FILLS FASTER. FULL BAR = +10 DIMES.'),
   R('n_daily', ['daily', 'free pack', 'daily pack', 'free stuff', 'daily free', 'free', 'free stick pack', 'watch ad', 'ads'],
    () => FREE() + '. YARD SALE > DAILY FREE. RED ! = ONE IS READY.'),
   R('n_see', ['see inside', 'whats in a pack', 'odds', 'pack odds', 'inside'],
    'TAP SEE INSIDE ON A PACK OR BANNER: WHAT CAN COME OUT + THE ODDS. NO SURPRISES. EXCEPT ME.'),
   R('n_prev', ['preview', 'previews'], 'TAP PREVIEW ON A CELLY OR UNIFORM IN THE YARD SALE = WATCH IT BEFORE YOU BUY.'),
   R('n_again', ['buy again', 'rebuy', 'buy it again', 'buy twice', 'bundle again', 'again'],
    'BUY AGAIN: A BUNDLE YOU OWN SELLS AGAIN FOR ITS GEAR + CELLY. TEAM, UNIFORMS, CARDS + TROPHIES COME ONCE.'),
   R('n_rar', ['rarity', 'common', 'rare', 'legendary', 'gray', 'blue', 'gold', 'colors'],
    'GRAY = COMMON, BLUE = RARE, GOLD = LEGENDARY. PACKS: BASIC 5, RARE 15 (A RARE+ IN IT), LEGENDARY 50 (A LEGENDARY IN IT).', .9),
   R('n_ovr', ['ovr', 'overall', 'ratings', 'rating', 'stats', 'stat'],
    'OVR = HIS RATINGS. PINK = ITEM BOOSTS, WHITE = COACH / CREW. NORMAL CARDS TOP OUT AT 99, ULTIMATES AT 120.', .9),
   R('n_draft', ['draft', 'drafts', 'drafting', 'auto draft', 'draft pool'],
    'SEASONS CAN DRAFT: EVERY TEAM PICKS FROM ONE POOL (CARD PLAYERS IF YOU WANT) + A HEAD COACH DRAFT. ONLINE SEASON: HOST STARTS IT.'),
   R('n_quick', ['quick game', 'quick match', 'quick play', 'exhibition', 'one game'],
    'PLAY > QUICK GAME: ANY TWO TEAMS, VS CPU OR A FRIEND. YOUR CREW + GEAR COUNT. TIED? YOU PICK THE OT RULE.'),
   R('n_ot', ['overtime', 'ot', 'golden goal', 'braveheart', 'tie', 'tied', 'sudden death'],
    'TIED = GOLDEN GOAL OT, THEN 2OT, THEN BRAVEHEART: 1 ON 1, NEXT GOAL WINS. QUICK GAMES: PICK EXTRA QUARTER, GOLDEN GOAL OR BRAVEHEART.'),
   R('n_ach', ['achievement', 'achievements'], 'LOCKER ROOM > ACHIEVEMENTS. A POP-UP WHEN YOU GET ONE. BRAGGING RIGHTS ONLY.'),
   R('n_adv', ['advent', 'advent calendar', 'calendar', 'santa', 'doors'],
    'ADVENT CALENDAR (BOX LOBBY): 1 DOOR A DAY DEC 1-25, MISSED DAYS STACK. DOOR 25 = SANTA, LEGENDARY CREW.'),
   R('n_acct', ['account', 'sign in', 'login', 'log in', 'backup', 'cloud', 'username', 'password', 'pin'],
    'MAKE AN ACCOUNT (SIGN IN): IT BACKS UP YOUR SAVE AND YOU NEED IT FOR ONLINE + FRIENDS. KEEP YOUR PIN.'),
   R('n_stad', ['stadium', 'stadiums'], 'PICK A STADIUM BEFORE A QUICK OR ONLINE GAME. SPECIAL ONES: PACKS + LOCKER ROOM > STADIUMS.'),
   R('n_help', ['help', 'guide', 'help page', 'manual', 'faq', 'everything'],
    'TAP HELP PAGE (BOTTOM RIGHT) OR HELP (?) IN THE LOBBY: EVERY MODE, CARD, ITEM + ONLINE THING. OR JUST ASK ME.', .8),
   R('n_collab', ['collab', 'good stick'].concat(is17() ? ['watch more box', 'wmb'] : []),
    'COLLAB TEAMS: GOOD STICK CO.' + (is17() ? ' + WATCH MORE BOX (BOX)' : '') + '. THEIR PACKS IN THE YARD SALE. COLLAB NAMES CAN\'T BE EDITED.')
  ];
  if (is17()) L.push(R('n_foa', ['faceoff academy', 'face off academy', 'foa', 'foa tournament', 'greg', 'i95'],
   'PLAY > FOA TOURNAMENT: PICK A REGION + ONE OF YOUR FOGOS (FIELD OR BOX). ROUND ROBIN, THEN PLAYOFFS. WIN = FOA TROPHY + MVP BADGE (+2 FACEOFF).'));
  return L;
 };

 // ---- matching (his scorer, plus plurals / synonyms / typos) ----
 const SYN = { ult: 'ultimate', ults: 'ultimate', ultimates: 'ultimate', ultamate: 'ultimate', ultimite: 'ultimate', ultimat: 'ultimate', ulti: 'ultimate',
  mascott: 'mascot', mascoots: 'mascot', faceoffs: 'faceoff', fogos: 'fogo', unis: 'uni', coachs: 'coach', coaches: 'coach', yule: 'yule', cellies: 'celly',
  dimez: 'dimes', chino: 'dimes', chinos: 'dimes', $: 'dimes', ranks: 'rank', ranking: 'rank', rankings: 'rank', alts: 'alternate', alt: 'alternate',
  pkg: 'pack', pakc: 'pack', trophys: 'trophy', trophie: 'trophy', unifrom: 'uniform', unifroms: 'uniform' };
 const KEEP = new Set(['this', 'does', 'plus', 'his', 'has', 'was', 'yes', 'less', 'boss', 'glass', 'pass', 'class', 'cross', 'its', 'bus', 'always', 'bonus', 'status', 'series', 'odds', 'stats', 'xp', 'box', 'is', 'us', 'gps', 'ads', 'ghost', 'loss']);
 const stem = w => { w = SYN[w] || w; if (w.length > 3 && /s$/.test(w) && !/ss$/.test(w) && !KEEP.has(w)) w = w.slice(0, -1); return SYN[w] || w; };
 const norm = s => String(s || '').toLowerCase().replace(/[‘’']/g, '').replace(/\$/g, ' dimes ').replace(/[^a-z0-9]+/g, ' ').trim();
 const toks = s => norm(s).split(' ').filter(Boolean).map(stem);
 function dist(a, b, max) {
  if (a === b) return 0; if (Math.abs(a.length - b.length) > max) return max + 1;
  const n = a.length, m = b.length; let p2 = null, p = new Array(m + 1), c;
  for (let j = 0; j <= m; j++) p[j] = j;
  for (let i = 1; i <= n; i++) {
   c = new Array(m + 1); c[0] = i; let lo = c[0];
   for (let j = 1; j <= m; j++) {
    c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (p2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], p2[j - 2] + 1);
    if (c[j] < lo) lo = c[j];
   }
   if (lo > max) return max + 1; p2 = p; p = c;
  }
  return p[m];
 }
 const COMMON = new Set(['ball', 'play', 'game', 'team', 'goal', 'with', 'what', 'when', 'that', 'this', 'make', 'have', 'your', 'them', 'they', 'time', 'more', 'best', 'doe', 'does', 'long', 'good', 'want', 'like', 'just', 'guy', 'some', 'into', 'from', 'take', 'away', 'then', 'there', 'where', 'how', 'do', 'to', 'the', 'can', 'get', 'out', 'off', 'all', 'card', 'yard', 'hard', 'are', 'why', 'who', 'mean', 'work', 'free', 'tree', 'rare', 'care', 'stat', 'star', 'stick', 'pick', 'lock', 'rock', 'block', 'pack', 'back', 'pass', 'past', 'last', 'list', 'mine', 'line', 'win', 'won', 'one', 'own']);
 const tol = (k, ctx) => k.length >= 7 ? 2 : k.length >= 4 ? 1 : ctx && k.length === 3 ? 1 : 0;
 const near = (q, k, ctx) => {
  if (q === k) return true;
  if (COMMON.has(q) || COMMON.has(k)) return false;
  const t = tol(k, ctx); if (!t || q.length < 3) return false;
  return dist(q, k, t) <= t;
 };
 function score(ks, T, J) {
  let best = 0, second = 0;
  for (const k of ks) {
   const n = k.t.length; let s = 0;
   if (n === 1) {
    const w = k.t[0];
    if (T.includes(w)) s = 10; else if (w.length >= 3 && T.some(q => near(q, w, false))) s = 7; else if (w.length >= 5 && J.some(q => q.length >= w.length + 3 && q.includes(w))) s = 6;
   } else {
    for (let i = 0; i + n <= T.length && !s; i++) if (k.t.every((w, x) => T[i + x] === w)) s = 10 * n;
    if (!s && T.some(q => q === k.j)) s = 10 * n;
    if (!s) for (let i = 0; i + n <= T.length && !s; i++) if (k.t.every((w, x) => near(T[i + x], w, true))) s = 8 * n;
    if (!s) for (let i = 0; i < T.length && !s; i++) for (let L = 1; L <= Math.min(4, T.length - i) && !s; L++) { const c = T.slice(i, i + L).join(''); if (L !== n && (c === k.j || c.length >= 5 && dist(c, k.j, 1) <= 1)) s = 8 * n; }
    if (!s) { let i = 0, x = 0, gaps = 0; while (i < T.length && x < n) { if (near(T[i], k.t[x], true)) x++; else if (x > 0 && ++gaps > 1) { x = 0; gaps = 0; } i++; } if (x === n) s = 7 * n; }
   }
   if (s > best) { second = best; best = s; } else if (s > second) second = s;
  }
  return best + second * .25;
 }
 const W8 = { tips: .6, tutorial: .6, hi: .7, thanks: .8, me: .85, playbook: .9, settings: .9, dodge: .9 };
 let KB = null, KBk = '';
 function kb() {
  const k = (is17() ? 1 : 0) + '|' + ((Wn.V4014C && V4014C.QA || []).length);
  if (KB && KBk === k) return KB;
  const mk = e => ({ e: e, ks: e.kw.map(x => { const t = toks(x); return { t: t, j: t.join('') }; }) });
  const list = NEW().map(mk);
  for (const q of (Wn.V4014C && V4014C.QA) || []) if (q && q.id && Array.isArray(q.kw)) list.push(mk({ id: q.id, kw: (UPD[q.id] && UPD[q.id][0]) || q.kw, a: null, old: q, w: W8[q.id] || 1 }));
  KB = list; KBk = k; return KB;
 }
 function match(question) {
  const T = toks(question), J = T.length ? [T.join('')] : [];
  if (!T.length) return { e: null, s: 0 };
  let top = null, ts = 0;
  for (const x of kb()) { const s = score(x.ks, T, J) * (x.e.w || 1); if (s > ts + 1e-9) { ts = s; top = x.e; } }
  return ts >= 6 ? { e: top, s: ts } : { e: null, s: ts };
 }
 const ansOf = e => e.old ? e.old.a : typeof e.a === 'function' ? e.a() : e.a;
 const MISS = ['NOT IN MY PLAYBOOK, ROOKIE. TAP HELP PAGE (BOTTOM RIGHT) - EVERY MODE, CARD + ITEM IS IN THERE. OR ASK: HOW DO I GET DIMES?',
  'NEVER HEARD OF IT - AND I\'VE HEARD OF EVERYTHING. TRY HELP PAGE (BOTTOM RIGHT), OR ASK ME ABOUT CARDS, PACKS, MODES OR MOVES.'];
 let miss = 0;
 function answer(q) {
  const m = match(q);
  if (m.e) return { id: m.e.old ? m.e.id : null, a: ansOf(m.e), k: m.e.id, s: m.s };
  return { id: null, a: MISS[miss++ % MISS.length], k: null, s: m.s };
 }
 H.match = q => { const r = answer(q); return { k: r.k, a: r.a, s: +r.s.toFixed(1) }; };

 function applyUpd() {
  try {
   const Q = Wn.V4014C && V4014C.QA; if (!Array.isArray(Q) || off()) return;
   for (const q of Q) { const u = q && UPD[q.id]; if (u && u[1]) { const a = u[1](); if (q.a !== a) q.a = a; } }
  } catch (e) { fail('upd', e); }
 }
 // new typed asks -> our answer (chips keep his own, updated, answers)
 let seenT = -1;
 function reAnswer() {
  const V = Wn.V4014C; if (!V || !V.C || !V.LOG) return;
  const C = V.C, L = V.LOG.asks, last = L && L[L.length - 1];
  if (!last || last.__h695 || C.t0 === seenT) return;
  last.__h695 = 1; seenT = C.t0;
  if (last.how !== 'typed' || !C.q) return;
  const r = answer(C.q);
  C.a = r.a; C.id = r.id; C.demoBack = false;
  H.asks.push({ q: String(C.q).slice(0, 60), k: r.k });
  if (H.asks.length > 100) H.asks.shift();
 }
 function hook() {
  if (typeof Wn.drawHelp !== 'function' || !Wn.V4014C || !V4014C.on) return false;
  if (Wn.drawHelp.__h695) return true;
  const d0 = Wn.drawHelp;
  const d1 = function () {
   if (off()) return d0.apply(this, arguments);
   try { reAnswer(); } catch (e) { fail('re', e); }
   const C = V4014C.C;
   if (C && C.classic) { C.classic = false; openHelpPage(); return; }   // old controls page + help17 retired
   const b0 = Wn.button;
   Wn.button = function (label, x, y, w, h, fn, opt) {
    if (label === 'ALL CONTROLS') { label = 'HELP PAGE'; fn = openHelpPage; }
    return b0.call(this, label, x, y, w, h, fn, opt);
   };
   try { return d0.apply(this, arguments); } finally { Wn.button = b0; }
  };
  d1.__h695 = 1; Wn.drawHelp = d1;
  try { drawHelp = d1; } catch (e) {}
  return true;
 }
 let n = 0;
 const boot = () => { applyUpd(); if (!hook() && ++n < 40) setTimeout(boot, 250); else setTimeout(applyUpd, 4000); };
 boot();
 setInterval(() => { try { if (!off() && typeof screen !== 'undefined' && screen === 'help') applyUpd(); } catch (e) {} }, 1500);
})();
