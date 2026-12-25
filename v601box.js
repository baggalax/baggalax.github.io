/* v601box.js - BAGGA LAX 1.6 (CHRISTMAS UPDATE) B1: BOX LAX MODE - MENU BUTTON + BOX TEAMS + TEAM PICKER (milestone 1)
 * New mode (no bug). Approved mockups: box_mode_menu.png, box_team_select.png.
 *  - PLAY > game modes: a red BOX LAX button under ULTIMATE, snow cap along the top, small pixel tree, green NEW tag.
 *  - BOX teams: the current NLL franchises as CITY NAME + team colours only (no team names, no logos). Albany is gone
 *    (that franchise is now Oshawa). Badges are our own 5x7 city letter on the game's shield (badge()).
 *  - PICK YOUR TEAM (BOX LAX - 5 ON 5 + GOALIES): 4-column grid, colour bar per team, BACK. Rosters, the rink and the
 *    5-on-5 game: v601rink.js. Pick your team, then the opponent -> a box quick game with the real NLL rosters
 *    (parody names; PLL players keep their in-game name).
 * Ids: new team ids BX*** only (never reused). No storage keys, item ids or net messages touched.
 * Kill switch: window.__rl_no601box = true (button + screen gone, game exactly as 1.5).
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.__rl_v601box_loaded) return;
 Wn.__rl_v601box_loaded = 1;
 const off = () => !!(Wn.__rl_no601box || Wn.__rl_v124gb);
 const LOG = { err: 0, lastErr: null, opens: 0, picks: 0 };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 4) try { console.warn('v601box', w, e); } catch (x) {} };
 const GL = { B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'], T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'], P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  G: ['.###.', '#...#', '#....', '#.###', '#...#', '#...#', '.###.'], H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'], R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  V: ['#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..'], C: ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'], S: ['.###.', '#...#', '#....', '.###.', '....#', '#...#', '.###.'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'], O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'] };
 // [id, city, c1, c2] - colours only, no names / logos
 const DEF = [['BXBUF', 'BUFFALO', '#ff6a13', '#002f87'], ['BXTOR', 'TORONTO', '#003da5', '#ffffff'], ['BXPHI', 'PHILADELPHIA', '#c8102e', '#1b1b1b'], ['BXGEO', 'GEORGIA', '#ffc72c', '#1b1b1b'],
  ['BXHAL', 'HALIFAX', '#0057b8', '#ffd200'], ['BXROC', 'ROCHESTER', '#002855', '#ff7a00'], ['BXVAN', 'VANCOUVER', '#1b1b1b', '#a2aaad'], ['BXCAL', 'CALGARY', '#c8102e', '#ffc72c'],
  ['BXSAS', 'SASKATCHEWAN', '#43b02a', '#1b1b1b'], ['BXSDG', 'SAN DIEGO', '#002d62', '#6cace4'], ['BXCOL', 'COLORADO', '#7a0019', '#b9975b'], ['BXLVG', 'LAS VEGAS', '#d4a843', '#1b1b1b'],
  ['BXOTT', 'OTTAWA', '#1b1b1b', '#c8102e'], ['BXOSH', 'OSHAWA', '#e35205', '#1b1b1b']];
 const TEAMS6 = DEF.map(([id, city, c1, c2]) => ({ id: id, abbr: city.replace(/[^A-Z]/g, '').slice(0, 3), name: city, full: city, city: '', lg: 'BOX', era: 'BOX LAX', c1: c1, c2: c2, icon: GL[city[0]], coach: '', coachNote: '', off: 4, def: 4, box601: true, roster: [] }));
 const RED = '#ff4f5e';
 let last = 'menu';

 /* ---------- PLAY menu: BOX LAX button under ULTIMATE ---------- */
 try {
  const MB0 = Wn.menuBars;
  if (typeof MB0 === 'function') Wn.menuBars = function () {
   const rows = MB0.apply(this, arguments);
   try {
    if (off() || !Array.isArray(rows) || !Wn.M37 || M37.page !== 'play' || !Wn.V469 || V469.page !== 'reg' || rows.some(r => r && r[0] && r[0].box601)) return rows;
    const ui = rows.findIndex(r => r && r.some(e => e && e.label === 'ULTIMATE'));
    const bi = rows.findIndex(r => r && r[0] && (r[0].label === 'BACK' || r[0].m37 === 'back'));
    const tpl = (rows[ui >= 0 ? ui : 0] || [])[0] || {};
    const row = [Object.assign({}, tpl, { label: 'BOX LAX', bg: RED, box601: 1, col25: 0, big: false, fn: openLobby })];
    if (ui >= 0) rows.splice(ui + 1, 0, row); else if (bi >= 0) rows.splice(bi, 0, row); else rows.push(row);
   } catch (e) { fail('bars', e); }
   return rows;
  };
  const MBar0 = Wn.menuBar;
  if (typeof MBar0 === 'function') Wn.menuBar = function (b) {
   const r = MBar0.apply(this, arguments);
   try {
    if (!off() && b && b.box601 && b.w > 0) {
     const S = '#ffffff', s = '#cfe8f4';
     rect(b.x, b.y - 1, b.w, 2, S);                                          // snow cap
     for (let x = b.x + 2; x < b.x + b.w - 2; x += 7) { rect(x, b.y + 1, 2, 1, S); if ((x / 7 | 0) % 2) rect(x + 1, b.y + 2, 1, 1, s); }
     const lab = 'NEW', tw = textW(lab), cx = b.x + b.w - tw - 10, cy = b.y - 3; // corner tag, like FREE on the Yard Sale (never over the label)
     rect(cx - 1, cy - 1, tw + 6, 9, '#000'); rect(cx, cy, tw + 4, 7, '#7dff7a'); text(lab, cx + 2, cy + 1, 1, '#0b1a20');
     const tx = b.x + 16, ty = b.y + 3;                                       // tiny pixel tree
     rect(tx + 2, ty, 1, 1, '#ffe14d'); rect(tx + 1, ty + 1, 3, 2, '#1f8a3c'); rect(tx, ty + 3, 5, 3, '#1f8a3c'); rect(tx + 1, ty + 4, 1, 1, '#ffe14d'); rect(tx + 3, ty + 3, 1, 1, '#ffffff'); rect(tx + 2, ty + 6, 1, 2, '#6b4423');
    }
   } catch (e) { fail('bar', e); }
   return r;
  };
 } catch (e) { fail('menu', e); }

 /* ---------- BOX team picker ---------- */
 function openPick() {
  if (off()) return;
  try { last = screen === 'box601' ? last : screen; } catch (e) {}
  LOG.opens++;
  screen = 'box601';
  try { panelDirty(); } catch (e) {}
 }
 function drawPick() {
  bgStripes(true);
  text('PICK YOUR TEAM', W / 2, 4, 2, '#fff', 'center', '#000');
  text(mine ? mine.name + ' - NOW PICK YOUR OPPONENT' : 'BOX LAX - 5 ON 5 + GOALIES', W / 2, 16, 1, mine ? '#ffe14d' : '#8fe3f0', 'center');
  const cols = 4, gx = 6, top = 25, cw = Math.floor((W - gx * 2 - (cols - 1) * 3) / cols), ch = 30;
  TEAMS6.forEach((t, i) => {
   const c = i % cols, r = i / cols | 0, x = gx + c * (cw + 3), y = top + r * (ch + 3);
   rect(x, y + 2, cw, ch, '#000'); rect(x, y, cw, ch, mine === t ? '#2c3b4c' : '#1a2430'); if (mine === t) text('YOU', x + 3, y + 4, 1, '#ffe14d'); rect(x, y, cw, 2, t.c1 === '#1b1b1b' ? t.c2 : t.c1);
   try { badge(t, Math.round(x + cw / 2 - 6), y + 4, 1); } catch (e) {}
   text(t.name, x + cw / 2, y + ch - 8, 1, '#fff', 'center');
   hit('BOX601 ' + t.id, x, y, cw, ch, () => pick(t), t.name);
  });
  const bx = gx + 3 * (cw + 3), by = top + 3 * (ch + 3) + Math.round((ch - 15) / 2); // the free cell, bottom right
  button('BACK', bx, by, cw, 15, () => { screen = last && last !== 'box601' ? last : 'menu'; try { panelDirty(); } catch (e) {} }, { bg: '#c9d6d9' });
 }
 // ---- rosters: real 2025-26 NLL rosters (statscrew season stats), parody names. Players who also play in the PLL keep their
 // existing in-game name + skin (box_name_map.csv, for Charlie to check). Row: [name, pos, spd, pow, acc, fin, stk, str, def,
 // gb, fo, sav, skin|null]. Ratings from per-game production ranked across the league; skin null = the game's default
 // (Charlie sets them in the skin review sheet / Edit Names). Never card-pack players (nocard486) until the Winter Pass packs.
 const ROS = {"BXTOR":[["Owen Fitzgerald","A",78,81,85,89,84,69,48,71,12,0,3],["Moe Mattstead","A",78,78,88,83,85,60,40,57,12,0,null],["Brian Thornton","A",77,80,84,88,84,62,40,58,12,0,2],["Holden Deering","A",77,79,85,85,83,61,40,62,12,0,0],["Jasper Dawiford","M",76,75,79,77,80,66,47,63,22,0,null],["Clem Bouscombe","M",75,76,75,79,78,63,43,57,22,0,null],["Emerson Wickliffe","SSDM",75,66,67,62,73,79,83,84,24,0,0],["Dag Cragate","M",74,72,76,71,76,68,54,64,22,0,null],["Maverick Bivens","D",68,55,50,40,62,83,88,80,10,0,0],["Ike Morridge","M",73,72,73,70,74,67,55,58,22,0,null],["Finn Healy","D",66,56,43,41,59,82,89,74,10,0,5],["Bo Kriwick","LSM",70,55,50,40,63,83,95,87,18,0,null],["Cal Weimore","D",68,52,50,40,63,77,79,66,10,0,null],["Pip Mazzworth","SSDM",74,60,63,51,69,78,83,81,24,0,null],["Jethro Jackvale","D",66,55,41,40,57,79,83,69,10,0,null],["Jethro Jubefield","D",65,57,40,42,55,83,88,80,67,0,null],["Ernie Gasgate","D",65,53,41,40,55,79,90,62,10,0,null],["Rory Hudsmore","M",71,65,69,58,69,68,59,61,22,0,null],["Evan Cole","FO",68,54,40,42,56,70,43,82,80,0,4],["Ned Rosridge","G",56,40,44,40,62,62,44,48,5,72,null],["Buck Hostmarsh","D",63,53,40,40,52,79,82,71,10,0,null],["Ty Holohollow","G",56,40,44,40,62,62,44,48,5,86,null]],"BXBUF":[["Shane Dempster","A",79,81,89,90,87,64,40,62,12,0,0],["Keaton Barrowman","A",79,81,88,89,87,64,40,62,12,0,0],["Jules Resehollow","A",77,79,85,85,83,64,40,62,12,0,null],["Axel Kingsley","A",78,79,86,86,84,64,40,62,12,0,0],["Kip Buchcombe","M",76,77,77,80,79,69,56,66,22,0,null],["Tad Nantdley","M",75,76,75,78,78,69,56,66,22,0,null],["Cash Scanstead","M",74,73,72,73,75,69,56,66,22,0,null],["Scooter Priworth","D",68,58,49,45,63,78,78,70,10,0,null],["Ned Weiton","SSDM",75,64,65,59,71,72,72,70,24,0,null],["Duke Robistead","D",68,58,47,44,61,78,78,70,10,0,null],["Merle Snodley","LSM",72,59,52,46,66,76,80,74,18,0,null],["Marv Spanwick","D",66,56,43,41,59,78,78,70,10,0,null],["Seth Hawthorne","D",65,53,41,40,55,78,78,70,10,0,2],["Tad Doolvale","D",67,54,47,40,59,78,78,70,10,0,null],["Monty McCamarsh","SSDM",72,58,57,47,65,72,72,70,24,0,null],["Monty Vinridge","G",56,40,44,40,62,62,44,48,5,86,null],["Ty Whitfield","D",64,51,40,40,53,78,78,70,10,0,null],["Phil Dawsworth","M",69,64,61,56,64,69,56,66,22,0,null],["Cal Farrmore","FO",67,49,40,40,54,72,56,76,86,0,null],["Zane Beltdley","M",69,65,60,58,64,69,56,66,22,0,null],["Ernie Consbrook","G",56,40,44,40,62,62,44,48,5,72,null]],"BXHAL":[["Zack Hilliard","A",78,81,87,90,86,62,40,66,12,0,0],["Colt Jamiford","A",77,79,84,85,82,60,40,58,12,0,null],["Rad Stamarsh","A",78,79,86,86,85,62,40,62,12,0,null],["Jules Knoton","A",76,78,80,83,80,61,40,53,12,0,null],["Cormac Hathaway","M",75,74,76,75,77,67,43,73,22,0,0],["Buzz Bombwell","M",74,72,76,71,76,63,47,53,22,0,null],["Victor Kerr","SSDM",75,64,67,58,72,77,78,84,24,0,0],["Skip Keoridge","M",75,74,74,74,76,64,45,56,22,0,null],["Wes MacLefield","M",74,73,74,72,75,63,44,54,22,0,null],["Noah Deering","FO",72,53,52,40,64,78,64,91,93,0,0],["Drew Gorman","LSM",72,59,52,47,66,83,92,87,18,0,5],["Clint Armsvale","SSDM",73,63,57,57,67,74,84,64,24,0,null],["Alf Blummore","M",73,72,71,72,74,69,56,66,22,0,null],["Norm Thomley","D",67,58,43,44,60,81,87,70,10,0,null],["Chet Romaworth","D",66,57,41,42,57,76,76,64,10,0,null],["Woody Hilson","G",56,40,44,40,62,62,44,48,5,86,null],["Eddie Oconwell","D",64,54,40,40,53,75,75,62,10,0,null],["Moe Wilswick","D",65,52,42,40,55,76,83,59,10,0,null],["Denny Hutcley","G",56,40,44,40,62,62,44,48,5,72,null],["Jules Pearwick","M",68,64,60,56,63,63,48,51,22,0,null]],"BXROC":[["Darian Worthington","A",79,82,89,90,87,66,40,76,12,0,0],["Rad Lancgate","A",79,79,89,85,86,64,40,67,12,0,null],["Josh Holt","A",78,82,84,90,85,65,40,71,12,0,1],["Donovan Aubrey","A",78,80,86,88,84,66,40,74,12,0,0],["Gavin Maguire","M",75,76,74,78,78,70,55,69,22,0,3],["Devin Hennessy","M",75,74,76,74,77,62,43,54,22,0,0],["Kirby Wateford","M",74,71,77,69,76,62,43,53,22,0,null],["Quentin Sinclair","M",74,73,76,73,76,65,49,58,22,0,0],["Dane Hollis","SSDM",74,65,58,61,70,76,84,75,24,0,5],["Jules Medegate","M",72,68,70,64,71,68,55,64,22,0,null],["Toby Jensington","SSDM",72,62,56,55,66,78,83,81,24,0,null],["Monty Gilrvale","M",71,71,63,68,68,71,59,71,22,0,null],["Clem Tuttmarsh","LSM",69,55,46,40,60,81,89,84,18,0,null],["Jules Thomwick","FO",69,53,42,41,57,77,64,88,78,0,null],["Ike Llofield","D",65,53,40,40,54,76,74,64,10,0,null],["Dale Coathollow","D",64,51,40,40,53,82,84,79,10,0,null],["Tito Bilridge","D",64,52,41,40,54,75,80,58,10,0,null],["Reese Hartworth","G",56,40,44,40,62,62,44,48,5,72,null],["Brick Gillmarsh","M",68,64,60,56,63,66,60,52,22,0,null],["Nico Kapbury","M",70,67,64,62,67,69,48,74,59,0,null],["Reese Hutcley","G",56,40,44,40,62,62,44,48,5,86,null]],"BXVAN":[["Knox Balford","A",79,82,89,91,87,64,40,72,12,0,null],["Jules Kinstead","A",78,81,86,89,85,63,40,67,12,0,null],["Shane Briggs","A",78,82,84,90,85,60,40,59,12,0,0],["Noah Hawley","A",78,79,86,85,84,63,40,66,12,0,0],["Marv Klarmarsh","M",76,75,78,77,79,65,51,57,22,0,null],["Corky Biancombe","G",56,40,44,40,62,62,44,48,5,86,null],["Skip Simpworth","SSDM",74,65,62,60,71,70,72,62,24,0,null],["August Twining","SSDM",74,64,63,58,71,77,83,79,24,0,0],["Rip Sherridge","M",73,70,71,68,73,63,47,52,22,0,null],["Julian Dalrymple","D",68,56,49,41,62,83,84,81,10,0,0],["Red Dilley","LSM",71,58,50,45,64,81,94,78,18,0,null],["Sal Charfield","D",67,56,47,40,61,80,85,69,10,0,null],["Murph Beeington","D",66,55,44,40,59,78,80,69,10,0,null],["Jethro Cornhollow","D",66,54,46,40,59,80,78,76,10,0,null],["Jasper Subowick","M",70,68,63,64,67,64,50,54,22,0,null],["Rory Callmarsh","M",69,66,62,59,65,68,58,60,22,0,null],["Biff Mydsstead","M",69,64,62,56,64,64,51,52,22,0,null],["Murph Adlfield","FO",67,49,40,40,53,66,43,66,79,0,null],["Clem Otowick","G",56,40,44,40,62,62,44,48,5,72,null]],"BXCAL":[["Harvey Bancroft","A",79,80,88,87,86,60,40,54,12,0,0],["Ted Coobrook","A",79,82,87,91,86,66,40,69,12,0,null],["Biff Mayley","A",78,80,85,87,84,65,40,68,12,0,null],["Hank Dickwell","A",77,79,84,86,83,65,40,63,12,0,null],["Norm Mannley","M",75,74,77,75,78,65,46,61,22,0,null],["Rip Loewley","M",75,74,75,74,77,64,49,55,22,0,null],["Hank Matsmore","SSDM",74,61,63,52,70,73,72,72,24,0,null],["Moe Gautbrook","M",73,67,72,61,72,63,46,54,22,0,null],["Jasper Dunbbury","M",73,73,64,72,73,65,48,59,22,0,null],["Ezzy Salabury","D",66,51,46,40,58,84,87,81,10,0,null],["Knox Peppmarsh","D",67,59,42,45,60,77,75,69,10,0,null],["Rad Isahollow","SSDM",72,60,58,50,65,72,74,70,24,0,null],["Bo Laimarsh","LSM",69,55,46,40,60,82,91,86,18,0,null],["Zane Gaskins","FO",69,55,40,45,57,74,49,91,90,0,1],["Lefty Leclhollow","D",65,51,43,40,56,79,78,73,10,0,null],["Ace Walton","G",56,40,44,40,62,62,44,48,5,86,null],["Jethro Follfield","D",64,51,41,40,54,75,73,64,10,0,null],["Brick Smivale","D",64,54,40,40,54,79,80,70,10,0,null],["Chet Bowmwell","G",56,40,44,40,62,62,44,48,5,72,null],["Mack Sykridge","D",63,51,40,40,51,75,79,57,10,0,null]],"BXSAS":[["Rex Keenton","A",78,81,88,89,86,64,40,69,12,0,null],["Zeke Manton","A",78,81,87,89,85,59,40,58,12,0,null],["Rusty Churstead","A",78,81,87,89,85,62,40,66,12,0,null],["Arlo Shanbury","A",77,79,85,86,84,59,40,55,12,0,null],["Beck Halfield","M",75,75,77,76,78,65,49,59,22,0,null],["Lionel Reddick","M",75,73,76,73,77,66,43,69,22,0,0],["Jonesy Zawamore","M",74,72,73,71,75,62,45,51,22,0,null],["Jeb Boudvale","SSDM",75,64,65,59,72,79,84,83,24,0,null],["Kade Amesbury","SSDM",75,65,64,60,71,78,81,83,24,0,0],["Ray Barnridge","D",67,58,46,44,61,84,90,79,10,0,null],["Merle Acchridge","D",67,58,43,44,60,80,83,74,10,0,null],["Hank Garlridge","D",68,56,49,40,62,83,88,78,10,0,null],["Monty Hossbrook","LSM",70,58,47,45,63,83,95,86,18,0,null],["Dorian Twining","FO",69,56,40,45,57,72,43,88,89,0,0],["Abe Jayfield","D",66,51,46,40,57,79,87,66,10,0,null],["Wyatt Pullman","D",68,55,48,40,61,79,80,70,10,0,0],["Beck Kidton","M",69,64,61,56,64,71,63,68,22,0,null],["Ford Scigington","G",56,40,44,40,62,62,44,48,5,86,null],["Crash McClvale","M",68,64,59,56,63,67,53,60,22,0,null],["Tuck Kiazhollow","G",56,40,44,40,62,62,44,48,5,72,null]],"BXSDG":[["Devin McKenna","A",78,79,87,85,85,65,40,68,12,0,2],["Thane Radford","A",78,80,86,87,84,67,42,67,12,0,0],["Nico Blakely","SSDM",77,68,70,66,77,80,86,85,24,0,0],["Cy Robimore","A",77,78,84,84,83,61,40,58,12,0,null],["Beck McInridge","A",77,81,83,88,83,61,40,57,12,0,null],["Dex Watsvale","M",75,76,76,78,78,64,50,53,22,0,null],["Oakley Landry","M",75,73,78,73,78,70,58,68,22,0,0],["Nico Armimore","M",74,73,75,73,76,67,47,68,22,0,null],["Clem Smacombe","M",74,72,75,71,76,65,48,60,22,0,null],["Ty Diciton","SSDM",73,57,63,45,69,75,76,77,24,0,null],["Archie Steley","M",72,70,67,67,70,64,50,55,22,0,null],["Arthur Hathaway","D",66,53,44,40,57,82,87,75,10,0,0],["Perry Kenyon","FO",69,53,43,40,58,78,64,90,95,0,4],["Devin Fairfax","M",73,72,72,70,74,68,53,66,22,0,0],["Gabe Bradton","D",65,55,40,40,55,80,83,72,10,0,null],["Hank Deering","D",65,54,41,40,56,76,75,67,10,0,0],["Clint Origdley","G",56,40,44,40,62,62,44,48,5,72,null],["Mason Rourke","LSM",69,55,44,40,58,83,94,86,18,0,3],["Malcolm Archibald","D",67,57,45,41,59,76,77,64,10,0,0],["Zane Deakbrook","D",64,54,40,40,54,77,82,63,10,0,null],["Corky Dunkstead","G",56,40,44,40,62,62,44,48,5,86,null],["Will Whalen","D",64,51,40,40,53,81,85,74,10,0,4]],"BXCOL":[["Wiley Malcwick","A",78,81,87,90,86,67,40,69,12,0,null],["Lincoln Gorham","A",79,80,88,88,86,64,40,64,12,0,0],["Alf Kewstead","A",79,82,88,91,87,62,40,63,12,0,null],["Beck Sargate","M",76,74,81,75,80,64,48,57,22,0,null],["Dex McInwell","M",75,76,73,78,77,64,43,62,22,0,null],["Toby Velbury","M",75,73,77,73,77,65,46,59,22,0,null],["Jules Chashollow","M",74,72,74,71,75,67,54,59,22,0,null],["Chase Cullen","A",75,75,80,78,79,62,40,59,12,0,4],["Ozzie Rahworth","M",74,75,68,76,75,65,52,55,22,0,null],["Tuck Edwason","SSDM",74,64,63,59,71,74,77,73,24,0,null],["Rex Hopton","LSM",72,55,54,40,66,82,88,88,18,0,null],["Jethro Gillbury","SSDM",73,59,63,48,69,77,79,81,24,0,null],["Abe Stevridge","D",66,57,42,42,58,76,79,61,10,0,null],["Jarrett Eckert","FO",70,55,44,44,60,76,57,90,85,0,0],["Sean Walsh","D",66,55,44,40,58,79,81,71,10,0,0],["Brock Crane","D",66,55,43,40,58,79,85,68,10,0,2],["Clem Noccombe","D",66,55,42,40,57,79,86,65,10,0,null],["Dante Stockton","G",56,40,44,40,62,62,44,48,5,86,0],["Chip Coomore","D",64,51,41,40,54,75,80,57,10,0,null],["Ollie Dowson","D",65,55,40,40,56,82,88,74,10,0,null],["Norm Whitworth","G",56,40,44,40,62,62,44,48,5,72,null]],"BXLVG":[["Harvey Ormsby","A",79,79,89,86,86,65,40,71,12,0,0],["Murph Jonwell","A",79,81,88,89,86,66,40,70,12,0,null],["Colin Sterling","A",78,81,86,90,85,64,40,65,12,0,0],["Darius Tarver","M",76,78,77,82,80,72,56,77,22,0,0],["Knox Killton","M",75,77,75,80,78,63,46,55,22,0,null],["Jonesy Webscombe","M",75,74,76,74,77,62,43,53,22,0,null],["Crash Frasridge","A",76,77,80,81,80,61,40,57,12,0,null],["Deacon Sneed","SSDM",75,65,64,60,72,80,86,84,64,0,0],["Kirby Crowwell","M",74,73,75,72,76,64,47,56,22,0,null],["Barney Goodson","SSDM",73,64,59,59,69,76,81,74,24,0,null],["Ace Malcington","M",73,72,72,71,74,68,46,71,22,0,null],["Tad Belley","LSM",71,58,48,44,63,82,94,83,18,0,null],["Jules Lafowick","D",66,55,45,40,59,83,87,80,10,0,null],["Duke Belgdley","D",66,53,45,40,58,81,90,68,10,0,null],["Gil Stokdley","D",65,51,44,40,56,75,76,59,10,0,null],["Lou Kelstead","G",56,40,44,40,62,62,44,48,5,86,null],["Ty Hambury","FO",69,54,43,42,58,73,48,87,81,0,null],["Nate Presford","M",70,69,62,65,67,67,52,63,22,0,null],["Rudy Bladley","D",65,51,43,40,56,79,82,69,10,0,null],["Bo Soenhollow","D",66,57,40,43,58,80,88,68,10,0,null],["Arlo Buqcombe","G",56,40,44,40,62,62,44,48,5,72,null],["Zane Yougate","D",63,51,40,40,51,71,68,55,10,0,null]],"BXOTT":[["Alvin Howland","A",79,82,88,91,87,67,40,74,12,0,0],["Rory Hellvale","A",78,80,88,88,86,65,40,70,12,0,null],["Roscoe Oconmarsh","A",78,78,87,84,84,59,40,58,12,0,null],["Colt Kearvale","A",77,78,83,84,82,62,40,62,12,0,null],["Len Sundbrook","M",75,75,75,77,77,62,43,54,22,0,null],["Percy Capuworth","M",74,74,73,74,76,64,46,57,22,0,null],["Skip Firridge","M",74,73,71,73,75,62,45,52,22,0,null],["Knox Browgate","SSDM",73,64,59,58,69,76,80,75,24,0,null],["Corky Jonstead","LSM",71,58,50,45,64,84,95,89,18,0,null],["Benny Noseington","D",67,55,47,40,60,84,89,83,10,0,null],["Jett Arkwright","SSDM",73,64,56,58,67,77,86,76,24,0,0],["Norm Volkworth","D",65,55,40,40,55,76,77,63,10,0,null],["Mack Marihollow","D",65,56,40,40,55,82,91,71,10,0,null],["Rusty Kurmarsh","FO",68,53,40,40,56,75,58,85,72,0,null],["Jeb Saunmore","D",64,51,41,40,54,77,85,60,10,0,null],["Lonnie Magnwell","D",64,51,40,40,53,78,82,68,10,0,null],["Archie Borgley","M",68,64,59,56,63,65,51,55,22,0,null],["Jory Thorbrook","M",71,68,66,64,69,68,54,66,46,0,null],["Tito Carlmore","G",56,40,44,40,62,62,44,48,5,86,null],["Zeke Higgwick","G",56,40,44,40,62,62,44,48,5,72,null]],"BXOSH":[["Lionel Bainter","A",79,82,88,90,86,64,40,62,12,0,0],["Tex Kurworth","A",78,81,86,90,85,64,40,62,12,0,null],["Duke Thebrook","A",77,80,83,87,83,64,40,62,12,0,null],["Camden Putnam","A",77,78,84,83,82,64,40,62,12,0,0],["Bennie Holbrook","M",76,75,78,77,79,69,56,66,22,0,0],["Red Benedley","M",75,75,78,76,78,69,56,66,22,0,null],["Tito Claley","M",74,74,75,74,76,69,56,66,22,0,null],["Jonesy Nishson","D",68,58,48,45,63,78,78,70,10,0,null],["Pip Kascworth","SSDM",73,64,61,57,69,72,72,70,24,0,null],["Wade Johafield","SSDM",73,62,59,55,67,72,72,70,24,0,null],["Chip Watkcombe","M",73,64,73,56,72,69,56,66,22,0,null],["Jethro Friddley","D",67,53,47,40,59,78,78,70,10,0,null],["Merle Byrbury","FO",70,54,43,43,59,72,56,76,74,0,null],["Ned Chayson","LSM",69,55,44,40,58,76,80,74,18,0,null],["Denny Jamihollow","G",56,40,44,40,62,62,44,48,5,86,null],["Zeke Massbrook","D",64,53,40,40,53,78,78,70,10,0,null],["Knox Rubihollow","D",63,51,40,40,52,78,78,70,10,0,null],["Ambrose Kidbrook","G",56,40,44,40,62,62,44,48,5,72,null],["Merle Triwell","M",73,72,71,71,74,69,56,66,22,0,null],["Brick Gibsvale","M",69,65,61,57,64,69,56,66,22,0,null]],"BXGEO":[["Sonny Jackworth","A",78,80,87,88,85,61,40,62,12,0,null],["Garrett Wickliffe","A",78,80,87,87,85,66,40,69,12,0,2],["Norm Byrbury","A",77,81,80,89,82,66,40,70,12,0,null],["Buck Colley","A",77,76,85,81,82,64,40,60,12,0,null],["Kip Benebrook","M",76,74,79,75,79,69,49,73,22,0,null],["Jonesy MacIndley","SSDM",75,66,68,61,73,78,85,81,24,0,null],["Rad Conngate","M",74,75,71,76,76,64,45,56,22,0,null],["Jonesy Hickson","D",68,58,48,45,63,84,91,78,10,0,null],["Dewey Millard","LSM",72,60,50,49,66,83,94,84,18,0,0],["Kip Moomarsh","M",74,72,74,71,75,65,46,59,22,0,null],["Arlo Wiedwick","D",68,57,48,42,62,82,87,78,10,0,null],["Toby Ecclley","M",74,73,72,72,75,67,53,61,22,0,null],["Jonesy Henrdley","D",67,57,45,43,60,79,84,69,10,0,null],["Sammy Schestead","SSDM",73,63,59,56,68,74,79,71,24,0,null],["Kirby Tarbfield","M",71,66,68,60,69,69,67,57,22,0,null],["Xavier Rigsby","G",56,40,44,40,62,62,44,48,5,86,0],["Buzz Trumridge","FO",70,55,41,45,59,72,61,71,65,0,null],["Kirk Ewing","D",64,53,40,40,53,80,86,69,10,0,4],["Lars McGrhollow","M",69,64,61,56,64,68,60,57,22,0,null],["Dash Shangate","G",56,40,44,40,62,62,44,48,5,72,null]],"BXPHI":[["Zack Merriman","A",78,81,86,88,84,60,40,55,12,0,0],["Scooter Leclley","M",75,74,78,75,78,63,43,56,22,0,null],["Eli Fannworth","A",77,78,83,83,82,60,40,55,12,0,null],["Lawson Colfield","SSDM",77,69,70,66,77,72,69,73,24,0,0],["Lionel Wentworth","A",77,77,85,81,82,61,40,59,12,0,0],["Beau Merritt","A",76,78,81,84,81,61,40,55,12,0,0],["Lars Nielwell","M",75,75,75,77,77,66,49,61,22,0,null],["Lou Sinfington","M",74,72,73,71,75,64,47,57,22,0,null],["Ted Longford","M",74,72,73,70,74,69,56,66,22,0,null],["Clem Corbley","D",67,53,47,40,59,81,84,76,10,0,null],["Alf Pacwell","LSM",70,57,48,43,62,81,86,88,18,0,null],["Len Pattdley","D",66,55,43,40,58,83,85,82,10,0,null],["Reese Wagnton","D",65,55,41,40,56,81,87,72,10,0,null],["Dutch Birkwell","D",68,59,44,46,62,78,78,70,10,0,null],["Norm Damuridge","G",56,40,44,40,62,62,44,48,5,86,null],["Max Armswell","D",64,54,40,40,54,78,87,60,10,0,null],["Iggy Davbury","M",68,64,59,56,63,72,65,67,22,0,null],["Buzz Columarsh","FO",68,49,40,40,54,72,55,78,78,0,null],["Emmett Messbury","SSDM",71,60,53,51,63,69,71,59,24,0,null],["Denny Knobrook","G",56,40,44,40,62,62,44,48,5,72,null]]};
 const SK = ['spd', 'pow', 'acc', 'fin', 'stk', 'str', 'def', 'gb', 'fo', 'sav'];
 function buildRosters() {
  if (buildRosters.done) return; buildRosters.done = 1;
  TEAMS6.forEach(t => {
   const rows = ROS[t.id] || [];
   t.roster = rows.map((a, j) => {
    const id = t.id + '-' + j, p = { id: id, n: a[0], pos: a[1], r: {}, real: true, team: t.id, box601: true, nocard486: true };
    SK.forEach((k, q) => p.r[k] = a[2 + q]);
    p.ovr = typeof ovrOf === 'function' ? ovrOf(p) : 75;
    let sk = null; try { const v = SKINS[id]; sk = v != null ? v : a[12] != null ? a[12] : defaultSkin(p); } catch (e) { sk = a[12] || 0; }
    p.skin = sk | 0;
    PLAYERS[id] = p; return id;
   });
  });
 }
 // box teams live in GH_REG only while a box game runs (T(id) finds them; card packs / seasons / grids never see them)
 function reg(on) {
  try {
   for (const t of TEAMS6) { if (on) GH_REG[t.id] = t; else if (GH_REG[t.id] === t) delete GH_REG[t.id]; }
  } catch (e) { fail('reg', e); }
 }
 let mine = null;
 function pick(t) {
  LOG.picks++;
  if (!mine) { mine = t; setMyTeam(t.id); try { SFX.tap(); } catch (e) {} return; }
  if (t === mine) { mine = null; return; }
  start(mine, t);
 }
 function start(u, o) {
  if (off()) return;
  buildRosters(); reg(true);
  const keep = {}; try { for (const k of ['qteam16', 'qplay26', 'team']) keep[k] = LS.get(k, null); } catch (e) {}
  try { mine = null; newGame(u.id, o.id, 'quick', true, { box601: 1, label: 'BOX LAX' }); LOG.games = (LOG.games || 0) + 1; }
  catch (e) { fail('start', e); reg(false); }
  try { for (const k in keep) { if (keep[k] == null) LS.del ? LS.del(k) : LS.set(k, null); else LS.set(k, keep[k]); } } catch (e) {}
 }
 // unregister when no box game is running
 setInterval(() => { try { const G = typeof game !== 'undefined' ? game : null; if (!(G && G.box601) && !inLobby() && screen !== 'box601') reg(false); else reg(true); } catch (e) {} }, 1000);
 try {
  const R0 = Wn.render;
  if (typeof R0 === 'function') Wn.render = function () {
   if (!off() && typeof screen !== 'undefined' && screen === 'box601') {
    const s0 = screen;
    try { screen = 'box601'; } catch (e) {}
    const r = R0.apply(this, arguments);   // base render: unknown screen = stripes + HUD layers
    try { if (screen === s0) drawPick(); } catch (e) { fail('draw', e); }
    return r;
   }
   return R0.apply(this, arguments);
  };
 } catch (e) { fail('render', e); }
 /* ---------- BOX LAX LOBBY (same layout as the other modes; snow on the floor, light snowfall, twinkling locker lights) ---------- */
 const LK = 'box601';                                   // new save key (rl_box601): { team }
 const myTeam = () => { try { const v = LS.get(LK, null); return v && v.team && TEAMS6.some(t => t.id === v.team) ? v.team : null; } catch (e) { return null; } };
 const setMyTeam = id => { try { LS.set(LK, Object.assign({}, LS.get(LK, {}) || {}, { team: id })); } catch (e) {} };
 const inLobby = () => { try { return !off() && typeof screen !== 'undefined' && screen === 'menu' && Wn.M37 && M37.page === 'box601'; } catch (e) { return false; } };
 function openLobby() {
  if (off()) return;
  buildRosters(); reg(true);
  try { M37.go('box601'); } catch (e) { M37.page = 'box601'; }
  try { panelDirty(); } catch (e) {}
 }
 function playBox() {
  const t = myTeam();
  if (!t) { mine = null; openPick(); return; }
  mine = TEAMS6.find(x => x.id === t); openPick();      // team already chosen: the picker asks for the opponent
 }
 try {
  const MB1 = Wn.menuBars;
  Wn.menuBars = function () {
   if (!inLobby()) return MB1.apply(this, arguments);
   return [
    [{ label: 'PLAY BOX GAME', fn: playBox, big: true, sc: 2, bg: '#ff4f5e', m37: 1, h37: 26, box601L: 1 }],
    [{ label: 'BOX TEAMS', fn: () => { mine = null; openPick(); }, big: true, sc: 2, bg: '#cfe8f4', m37: 1, h37: 18 }],
    [{ label: 'WINTER PASS', fn: () => { try { Wn.WINTER601 ? WINTER601.open() : toast('WINTER PASS - COMING IN THIS BUILD', '#7dff7a'); } catch (e) {} }, big: true, sc: 2, bg: '#7dff7a', m37: 1, h37: 18 }],
    [{ label: 'BACK', fn: () => { try { M37.go('play'); } catch (e) { M37.page = 'play'; } }, bg: '#c9d6d9', m37: 'back', h37: 15 }]
   ];
  };
  const MBr1 = Wn.menuBar;
  Wn.menuBar = function (b) {
   const r = MBr1.apply(this, arguments);
   try { if (b && b.box601L && inLobby()) { const { bx, bw } = lobbyBounds(); text('BOX LAX', Math.round(bx + bw / 2), 22, 1, '#ffe14d', 'center', '#000'); } } catch (e) {}
   return r;
  };
  // the lobby shows your BOX team (box sprites through v601boxspr: BOX601.lobby())
  const LT1 = Wn.lobbyTeam;
  Wn.lobbyTeam = function () { if (inLobby()) { reg(true); return myTeam(); } return LT1.apply(this, arguments); };
 } catch (e) { fail('lobby', e); }
 // snow over the whole locker-room floor (under the players), twinkling Christmas lights along the lockers
 try {
  const LR0 = Wn.lobbyRoom;
  if (typeof LR0 === 'function') Wn.lobbyRoom = function (L) {
   const r = LR0.apply(this, arguments);
   try {
    if (inLobby() && !(Wn.ROOM755 && ROOM755.snowy())) {   // the 3D room has its own snow + lights
     const bot = 102, t = (typeof menuT === 'number' ? menuT : 0);
     rect(0, bot, L, H - bot, '#e9f1f7'); rect(0, bot, L, 2, '#c9d6e0');                   // snow floor
     for (let i = 0; i < 70; i++) { const x = (i * 53) % L, y = bot + 4 + (i * 17) % Math.max(1, H - bot - 6); px(x, y, i % 3 ? '#d6e2ec' : '#ffffff'); }
     for (let x = 0; x < L; x += 5) rect(x, bot - 1, 3, 1, '#f4f8fb');                       // drift lip
     // snow piled on the locker tops, a few drips down the front edges, small icicles (subtle, fixed - no flicker)
     if (!Wn.__rl_no601snowtop) {
      const lw = 26, top = 16;
      for (let x = 2, i = 0; x < L - 4; x += lw + 2, i++) {
       const hx = n => ((i * 7 + n * 13) % 5);
       rect(x - 1, top - 2, lw + 2, 2, '#eef4f8'); rect(x + 2 + hx(1), top - 3, 9, 1, '#eef4f8'); rect(x + 14 + hx(2) % 3, top - 3, 7, 1, '#f8fbfd');
       rect(x - 1, top - 2, lw + 2, 1, '#ffffff');
       rect(x, top, lw, 1, '#dfe9f0');                                                        // the cap rolls over the front edge
       for (const d of [1 + hx(3), 9 + hx(4) % 3, 18 + hx(5) % 4]) rect(x + d, top + 1, 2, 1 + (d + i) % 2, '#dfe9f0');   // drips
       for (const d of [5 + hx(6) % 3, 13 + hx(7) % 2, 22 - hx(8) % 3]) { rect(x + d, top + 1, 1, 2 + (d + i) % 3, 'rgba(200,232,248,.85)'); px(x + d, top + 1, '#ffffff'); }   // icicles
      }
     }
     const cols = ['#ff4f5e', '#7dff7a', '#ffe14d', '#3fa6ff', '#ff9a3d'];                 // light string on the lockers
     for (let x = 3, i = 0; x < L - 2; x += 6, i++) {
      const y = 14 + Math.round(Math.sin(x / 9) * 1.5);
      px(x, y - 1, '#20302a');
      const on = ((Math.floor(t * 2.2) + i) % 3) !== 0;
      rect(x, y, 2, 2, on ? cols[i % cols.length] : 'rgba(80,80,80,.7)');
      if (on) { g.save(); g.globalAlpha = .25; rect(x - 1, y - 1, 4, 4, cols[i % cols.length]); g.restore(); }
     }
    }
   } catch (e) { fail('room', e); }
   return r;
  };
  const DL0 = Wn.drawLobbyLeftIn;
  if (typeof DL0 === 'function') Wn.drawLobbyLeftIn = function (L) {
   const r = DL0.apply(this, arguments);
   try {
    if (inLobby() && Wn.__rl_1224snowfall) {   // Dec 24 (Charlie): no more falling snow after the loading screen (was: light, slow snowfall)
     const t = (typeof menuT === 'number' ? menuT : 0);
     g.save(); g.globalAlpha = .8;
     for (let i = 0; i < 26; i++) { const x = (i * 37.3 + Math.sin(t * .7 + i) * 4) % L, y = (i * 23.1 + t * (6 + i % 4 * 2)) % H; px(Math.round(x), Math.round(y), '#ffffff'); }
     g.restore();
    }
   } catch (e) { fail('fall', e); }
   return r;
  };
 } catch (e) { fail('roomwrap', e); }

 Wn.BOX601 = { on: () => !off(), build: buildRosters, lobby: inLobby, myTeam: myTeam, openLobby: openLobby, TEAMS: TEAMS6, LOG: LOG, openPick: openPick, start: (a, b) => start(TEAMS6.find(t => t.id === a) || TEAMS6[0], TEAMS6.find(t => t.id === b) || TEAMS6[1]), reg: reg };
})();
