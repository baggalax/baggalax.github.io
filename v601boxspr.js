/* v601boxspr.js - BAGGA LAX 1.6 B1: BOX LAX SPRITES (field player + goalie), approved by Charlie
 * New art (no bug). Box field player: slightly broader rounded shoulders, long sleeves, flat-back box helmet, small ears
 *   (side view: ear in the ear hole; front view: one shaded pixel tucked inside the helmet outline), jersey one row longer
 *   (top row of the old shorts = jersey colour), SHOES (black upper + white sole) instead of cleats. Same collars + shorts
 *   system as everyone (uniMask belt -> team shorts colour).
 * Box goalie (approved v4: standing front/side v4, kneeling front v3, kneeling side v4): big square silhouette, flared
 *   shoulder pads up to the neck, arms out wide, pads in the shorts colour, normal-size head, box helmet with ears, the
 *   game's own goalie stick head upside down near the floor, in line with the shaft, one hand. The shaft is drawn in
 *   body letters (light grey 'v' + outline 'o') so the stick/gear systems never strip it (they treat X/Y as stick). STANDS in the lobby / locker
 *   / versus / walk-ins. IN GAME he is always on his knees and the kneel angle follows the ball (side / front / back).
 * Only where Box Lax is on: a box game (game.box601), the box lobby (BOX601.lobby), or window.__box601spr (QA).
 *   Everywhere else the regular sprites draw exactly as before. Frames are added to RL12.FR under new names only
 *   (bx_*, bxgoalie_*); no existing frame, item id, storage key or net message changes.
 * Kill switch: window.__rl_no601spr = true.
 */
(function () {
 'use strict';
 const Wn = window;
 if (Wn.__rl_v601spr_loaded || typeof RL12 === 'undefined' || !RL12.FR) return;
 Wn.__rl_v601spr_loaded = 1;
 const off = () => !!(Wn.__rl_no601spr || Wn.__rl_v124gb);
 const LOG = { err: 0, lastErr: null, map: 0, miss: {} };
 const fail = (w, e) => { LOG.err++; LOG.lastErr = w + ': ' + String(e && e.message || e).slice(0, 160); if (LOG.err < 4) try { console.warn('v601spr', w, e); } catch (x) {} };
 const FR = {"bx_idle":[7,24,[8,-20],["..............MMM.","..............MmM.",".....ooooo...MmnmM","..oooHHHHwoo.MnmnM",".ohHHHHHHHHwoMmnmM",".ohHHHHHHHHHHoMmM.",".ohHooHHHHooooMMM.",".ohoSZoHoZcSccoX..",".ohosSooSSccSccX..","..oooooSSScSccoX..","....ooooCCCCCo.X..","..oJJJJJooooo.X...","..ojJJJJJjjjjTGG..","..ojJJJjJJJJo.gG..","..ojJJJJjjJJo.X...","..oJJJJJJJJJo.X...","..ojjjjjjjjjTGG...","..ojJJJjJJJJogG...","..oJJJJoJJJJoX....","..oJJJJoJJJJoX....","...ooSSossoo.X....","....oWWovvo.......","....okkkkkko......","....oWWWWWWo......",".....oooooo......."]],"bx_run0":[7,23,[11,-19],["..................MM.","......ooooo......MmnM","...oooHHHHwoo...MmnmM","..ohHHHHHHHHwo..MnmnM","..ohHHHHHHHHHHo.MmnmM","..ohHooHHHHoooooMnmM.","..ohoSZoHoZcScco.MM..","..ohosSooSSccSccX....","...oooooSSScSccoX....",".....ooooCCCCCoX.....","...oJJJJJooooo.X.....","...ojJJJJJjjjjTGG....","..ojJJJjjJJJoXgG.....","..ojJJJJJjjJoX.......","..oJJJJJJJJTGG.......","..ojjjjjjjjjgG.......","..ojJJJjJJJJX........",".oJJJJooJJJXo........","oJJJJo..oJJXJo.......",".oSSo....osso........","oWWo......ovvo.......","okkko.....okkko......","oWWWo.....oWWWo......",".ooo.......ooo......."]],"bx_run1":[6,24,[11,-20],[".................MM.",".....ooooo......MmnM","..oooHHHHwoo...MmnmM",".ohHHHHHHHHwo..MnmnM",".ohHHHHHHHHHHo.MmnmM",".ohHooHHHHoooooMnmM.",".ohoSZoHoZcScco.MM..",".ohosSooSSccSccX....","..oooooSSScSccoX....","....ooooCCCCCoX.....","..oJJJJJooooo.X.....","..ojJJJJJjjjjTGG....","..ojJJJjjJJJoXgG....",".ojJJJJJjjJoX.......",".oJJJJJJJJTGG.......",".ojjjjjjjjjgG.......",".ojJJJjJJJJX........",".oJJJJoJJJXo........",".oJJJJoJJJXo........","..ooSSossoo.........","..oSSo.osso.........","..oWWo.ovvo.........","..okkkookkko........","..oWWWooWWWo........","...ooo..ooo........."]],"bx_run2":[6,23,[11,-19],[".................MM.",".....ooooo......MmnM","..oooHHHHwoo...MmnmM",".ohHHHHHHHHwo..MnmnM",".ohHHHHHHHHHHo.MmnmM",".ohHooHHHHoooooMnmM.",".ohoSZoHoZcScco.MM..",".ohosSooSSccSccX....","..oooooSSScSccoX....","....ooooCCCCCoX.....","..oJJJJJooooo.X.....","..ojJJJJJjjjjTGG....",".ojJJJjjJJJoXgG.....",".ojJJJJJjjJoX.......",".oJJJJJJJJTGG.......",".ojjjjjjjjjgG.......",".ojJJJjJJJJX........",".oJJJJoJJJXo........","oJJJJooJJJXo........",".oossooSSoo.........",".ovvo..oWWo.........",".okkko.okkko........",".oWWWo.oWWWo........","..ooo...ooo........."]],"bx_run3":[6,24,[11,-20],[".................MM.",".....ooooo......MmnM","..oooHHHHwoo...MmnmM",".ohHHHHHHHHwo..MnmnM",".ohHHHHHHHHHHo.MmnmM",".ohHooHHHHoooooMnmM.",".ohoSZoHoZcScco.MM..",".ohosSooSSccSccX....","..oooooSSScSccoX....","....ooooCCCCCoX.....","..oJJJJJooooo.X.....","..ojJJJJJjjjjTGG....","..ojJJJjjJJJoXgG....",".ojJJJJJjjJoX.......",".oJJJJJJJJTGG.......",".ojjjjjjjjjgG.......",".ojJJJjJJJJX........",".oJJJJoJJJXo........",".oJJJJoJJJXo........","..ooossoooo.........","...ossSSo...........","...ovvWWo...........","...okkkkko..........","...oWWWWWo..........","....ooooo..........."]],"bx_shoot0":[13,23,[-10,-20],[".MMMM................","MnmnmM...ooooo.......",".MnmnM.ooHHHHwoo.....","..onmnMHHHHHHHHwo....","..MMMMhHHHHHHHHHHo...","..ohhooHHHHHHHoooooo.","..ohoSZoHHHHoZcScco..","..ohosSoXhHoSSccScco.","...o...ooXooSSScScco.",".........oGGoCCCCCo..",".......oJJgGjjoooo...",".......ojJJJXJjJJo...",".......ojJJTGGJJJo...",".......ojJJJgGJJJo...",".......oJJJJJJXJJo...",".......ojjjjjjjXjo...",".......ojJJJjJJJJo...",".......oJJJJooJJJJo..","......oJJJJo..oJJJJo.",".......oSSo....osso..","......oWWo......ovvo.","......okkko.....okkko","......oWWWo.....oWWWo",".......ooo.......ooo."]],"bx_shoot1":[7,22,[15,-15],["........ooooo.............",".....oooHHHHwoo...........","....ohHHHHHHHHwo..........","....ohHHHHHHHHHHo.........","....ohHooHHHHoooooo...MMMM","....ohoSZooZcScco...MmnmnM","....ohosSoSSccScco.MmnmnmM","....oooooSSScScco..MnmnmM.","......ooooCCCCCo..X.MMMM..","....oJJJJJoooojTGG........","....ojJJJJJjjjXXgG........","....ojJJJjjjjXGG..........","...ojJJJJJXXJgG...........","...oJJJJJXJJJo............","...ojjjjjjjjjo............","...ojJJJjJJJJo............","..oJJJJooJJJJo............",".oJJJJo..oJJJJo...........",".oSSo....osso.............","oWWo......ovvo............","okkko.....okkko...........","oWWWo.....oWWWo...........",".ooo.......ooo............"]],"bx_shoot2":[7,22,[14,-4],["........ooooo............",".....oooHHHHwoo..........","....ohHHHHHHHHwo.........","....ohHHHHHHHHHHo........","....ohHooHHHHoooooo......","....ohoSZooZcScco........","....ohosSoSSccScco.......","....oooooSSScScco........","......ooooCCCCCo.........","....oJJJJJooooo..........","....ojJJJJJjJJo..........","....ojJJJjjXjjo..........","...ojJJJJJjXXjj..........","...oJJJJJJJJTGGGG........","...ojjjjjjjjjgGgG........","...ojJJJjJJJJo...X.MMMM..","..oJJJJooJJJJo....MnmnmM.",".oJJJJo..oJJJJo...MmnmnmM",".oSSo....osso.....MmnmnM.","oWWo......ovvo.....MMMM..","okkko.....okkko..........","oWWWo.....oWWWo..........",".ooo.......ooo..........."]],"bx_cradle0":[7,27,[6,-23],["............MM...","...........MnmM..","...........MmnmM.","...........MnmnM.","...........MmnmM.","......ooooo.MmnM.","...oooHHHHwooMM..","..ohHHHHHHHHwoX..","..ohHHHHHHHHHHX..","..ohHooHHHHoooXoo","..ohoSZoHoZcScXo.","..ohosSooSSccXcco","...oooooSSScSXco.",".....ooooCCCCGG..","...oJJJJJoojjgG..","...ojJJJJJjJJX...","..ojJJJjjJJJX....","..ojJJJJJTGGX....","..oJJJJJJJgGo....","..ojjjjjjjjXo....","..ojJJJjJJJXo....",".oJJJJooJJJXo....","oJJJJo..oJJJJo...",".oSSo....osso....","oWWo......ovvo...","okkko.....okkko..","oWWWo.....oWWWo..",".ooo.......ooo..."]],"bx_cradle1":[6,28,[8,-24],[".............MMM.",".............MmM.","............MmnmM","............MnmnM","............MmnmM",".....ooooo...MmM.","..oooHHHHwoo.MMM.",".ohHHHHHHHHwo.X..",".ohHHHHHHHHHHoX..",".ohHooHHHHoooXoo.",".ohoSZoHoZcScXo..",".ohosSooSSccSXco.","..oooooSSScScXo..","....ooooCCCCGG...","..oJJJJJoojjgG...","..ojJJJJJjJJX....","..ojJJJjjJJXo....",".ojJJJJJTGGo.....",".oJJJJJJJgGo.....",".ojjjjjjjjXo.....",".ojJJJjJJXJo.....",".oJJJJoJJXJo.....",".oJJJJoJJJJo.....","..ooSSossoo......","..oSSo.osso......","..oWWo.ovvo......","..okkkookkko.....","..oWWWooWWWo.....","...ooo..ooo......"]],"bx_cradle2":[6,26,[10,-22],["................MM.","...............MmnM","..............MmnmM","..............MnmnM",".....ooooo....MmnmM","..oooHHHHwoo..MnmM.",".ohHHHHHHHHwo..MM..",".ohHHHHHHHHHHo.X...",".ohHooHHHHoooooX...",".ohoSZoHoZcSccX....",".ohosSooSSccScXo...","..oooooSSScScXo....","....ooooCCCCGG.....","..oJJJJJoojjgG.....","..ojJJJJJjJJX......",".ojJJJjjJJXo.......",".ojJJJJJTGGo.......",".oJJJJJJJgGo.......",".ojjjjjjjXjo.......",".ojJJJjJXJJo.......",".oJJJJoJXJJo.......","oJJJJooJJJJo.......",".oossooSSoo........",".ovvo..oWWo........",".okkko.okkko.......",".oWWWo.oWWWo.......","..ooo...ooo........"]],"bx_cradle3":[6,28,[8,-24],[".............MMM.",".............MmM.","............MmnmM","............MnmnM","............MmnmM",".....ooooo...MmM.","..oooHHHHwoo.MMM.",".ohHHHHHHHHwo.X..",".ohHHHHHHHHHHoX..",".ohHooHHHHoooXoo.",".ohoSZoHoZcScXo..",".ohosSooSSccSXco.","..oooooSSScScXo..","....ooooCCCCGG...","..oJJJJJoojjgG...","..ojJJJJJjJJX....","..ojJJJjjJJXo....",".ojJJJJJTGGo.....",".oJJJJJJJgGo.....",".ojjjjjjjjXo.....",".ojJJJjJJXJo.....",".oJJJJoJJXJo.....",".oJJJJoJJJJo.....","..ooossoooo......","...ossSSo........","...ovvWWo........","...okkkkko.......","...oWWWWWo.......","....ooooo........"]],"bx_hit0":[7,25,[11,-21],["..................MMM","..................MmM","................MmnmM",".........ooooo..MnmnM","......oooHHHHwooMmnmM",".....ohHHHHHHHHwoMmM.",".....ohHHHHHHHHHHMMM.",".....oHHooHHHooooXo..",".....ohoSZooZcSccX...",".....ohosSoSSccScXo..",".....oooooSSScSccX...",".......ooooCCCCCX....","....oJJJJJooojTGG....","....ojJJJJJjjJogG....","....ojJJJjjjJJoX.....","....ojJJJJJJjTGG.....","....oJJJJJJJJJgG.....","...ojjjjjjjjjX.......","...ojJJJjJJJJX.......","..oJJJJooJJJJX.......",".oJJJJo..oJJJJo......","..oSSo....osso.......","oWWo......ovvo.......","okkko.....okkko......","oWWWo.....oWWWo......",".ooo.......ooo......."]],"bx_hit1":[7,25,[16,-21],[".......................MMM.",".......................MmnM","......................MmnmM",".............ooooo...MnmnM.",".........ooooHHHHwoo.MmnmM.","........ohhHHHHHHHHwoMnmM..","........ohHHHHHHHHHHoMMM...","........ohHooHHHHooooXo....","........ohoSZoHoZcSccX.....","........ohosSoSSccScXo.....","........oooooSSScSccX......","..........ooooCCCCTGG......",".......oJJJJJoojjogG.......",".......ojJJJJJjJJo.X.......",".......ojJJJjjjJJoX........","......ojJJJJJJjjTGG........","......oJJJJJJJJJogG........",".....ojjjjjjjjjoX..........",".....ojJJJjJJJJoX..........","...ooJJJJoJJJJo.X..........",".oJJJJoo.oJJJJo............","..oSSo....osso.............",".oWWo......ovvo............","okkko.....okkko............","oWWWo.....oWWWo............",".ooo.......ooo............."]],"bx_getup0":[7,23,[8,-19],["..............MMM.","..............MmM.",".............MmnmM",".............MnmnM",".....ooooo...MmnmM","..oooHHHHwoo..MmM.",".ohHHHHHHHHwo.MMM.",".ohHHHHHHHHHHo.X..",".ohHooHHHHoooooX..",".ohoSZoHoZcSccoX..",".ohosSooSSccSccX..","..oooooSSScSccX...","....ooooCCCCCTGG..","..oJJJJJooojj.gG..","..ojJJJJJjjJo.X...","..ojJJJjjjJJo.X...","..ojJJJJJJjjTGG...","..oJJJJJJJJJogG...","..ojjjjjjjjjoX....","...osssoSSoo.X....","..oWWoooWWo.......",".okkko.okkko......",".oWWWo.oWWWo......","..ooo...ooo......."]],"bx_d8S_idle_R":[8,22,[9,-17],["......ooooo.........",".....oHHHHHo........","....oHHHHwHHo...MMM.","...oHHHHHHHHHo.MmnmM","...ohoooooooho.MnmnM","...osScZcScSso.MmnmM","...ocSoScSoSco..MnM.","....ocScScSco...MMM.","..ooooCCCCCoooo..X..",".ojJJJoooooJJJjo.X..","oJoJJJJJJJJJJJoJoX..","oToJJJJJJJJJJJoToX..","oGGJJJJJJJJJJJGGG...",".gGJJJJJJJJJJJGgg...",".ooojjjjjjjjjooo....","...oJJJJjJJJJo......","...oJJJJoJJJJo......","...oJJJJoJJJJo......","....oSSo.oSSo.......","....oWWo.oWWo.......","...okkko.okkko......","...oWWWo.oWWWo......","....ooo...ooo......."]],"bx_d8N_idle_R":[8,22,[9,-17],["......ooooo.........",".....oHHHHHo........","....oHHwHHHHo...MMM.","...oHHHHHHHHHo.MmnmM","...ohHHHHHHHho.MnmnM","...ohHHHHHHHho.MmnmM","...ohhhhhhhhho..MnM.","...oohhhhhhhoo..MMM.","..oooooSSSooooo..X..",".ojJJJJJJJJJJJjo.X..","oJoJJJJJJJJJJJoJoX..","oToJJJJJJJJJJJoToX..","oGGJJJJJJJJJJJGGG...",".gGJJJJJJJJJJJGgg...",".ooojjjjjjjjjooo....","...oJJJJjJJJJo......","...oJJJJoJJJJo......","...oJJJJoJJJJo......","....oSSo.oSSo.......","....oWWo.oWWo.......","...okkko.okkko......","...oWWWo.oWWWo......","....ooo...ooo......."]],"bx_d8S_run0_R":[8,22,[9,-17],["......ooooo.........",".....oHHHHHo........","....oHHHHwHHo...MMM.","...oHHHHHHHHHo.MmnmM","...ohoooooooho.MnmnM","...osScZcScSso.MmnmM","...ocSoScSoSco..MnM.","....ocScScSco...MMM.","..ooooCCCCCoooo..X..",".ojJJJoooooJJJjo.X..","oJoJJJJJJJJJJJoJoX..","oToJJJJJJJJJJJoToX..","oGGJJJJJJJJJJJGGG...",".gGJJJJJJJJJJJGgg...",".ooojjjjjjjjjooo....","...oJJJJjJJJJo......","...oJJJJoJJJJo......","...oJJJJoJJJJo......","....oWWo.oSSo.......","....okko.oWWo.......","....oWWo.okkko......",".....oo..oWWWo......","..........ooo......."]],"bx_d8N_run0_R":[8,22,[9,-17],["......ooooo.........",".....oHHHHHo........","....oHHwHHHHo...MMM.","...oHHHHHHHHHo.MmnmM","...ohHHHHHHHho.MnmnM","...ohHHHHHHHho.MmnmM","...ohhhhhhhhho..MnM.","...oohhhhhhhoo..MMM.","..oooooSSSooooo..X..",".ojJJJJJJJJJJJjo.X..","oJoJJJJJJJJJJJoJoX..","oToJJJJJJJJJJJoToX..","oGGJJJJJJJJJJJGGG...",".gGJJJJJJJJJJJGgg...",".ooojjjjjjjjjooo....","...oJJJJjJJJJo......","...oJJJJoJJJJo......","...oJJJJoJJJJo......","....oWWo.oSSo.......","....okko.oWWo.......","....oWWo.okkko......",".....oo..oWWWo......","..........ooo......."]],"bx_d8S_run1_R":[8,23,[9,-18],["......ooooo.........",".....oHHHHHo........","....oHHHHwHHo...MMM.","...oHHHHHHHHHo.MmnmM","...ohoooooooho.MnmnM","...osScZcScSso.MmnmM","...ocSoScSoSco..MnM.","....ocScScSco...MMM.","..ooooCCCCCoooo..X..",".ojJJJoooooJJJjo.X..","oJoJJJJJJJJJJJoJoX..","oToJJJJJJJJJJJoToX..","oGGJJJJJJJJJJJGGG...",".gGJJJJJJJJJJJGgg...",".ooojjjjjjjjjooo....","...oJJJJjJJJJo......","...oJJJJoJJJJo......","...oJJJJoJJJJo......","...oJJJJoJJJJo......","....oSSo.oSSo.......","....oWWo.oWWo.......","...okkko.okkko......","...oWWWo.oWWWo......","....ooo...ooo......."]],"bx_d8N_run1_R":[8,23,[9,-18],["......ooooo.........",".....oHHHHHo........","....oHHwHHHHo...MMM.","...oHHHHHHHHHo.MmnmM","...ohHHHHHHHho.MnmnM","...ohHHHHHHHho.MmnmM","...ohhhhhhhhho..MnM.","...oohhhhhhhoo..MMM.","..oooooSSSooooo..X..",".ojJJJJJJJJJJJjo.X..","oJoJJJJJJJJJJJoJoX..","oToJJJJJJJJJJJoToX..","oGGJJJJJJJJJJJGGG...",".gGJJJJJJJJJJJGgg...",".ooojjjjjjjjjooo....","...oJJJJjJJJJo......","...oJJJJoJJJJo......","...oJJJJoJJJJo......","...oJJJJoJJJJo......","....oSSo.oSSo.......","....oWWo.oWWo.......","...okkko.okkko......","...oWWWo.oWWWo......","....ooo...ooo......."]],"bx_d8S_run2_R":[8,22,[9,-17],["......ooooo.........",".....oHHHHHo........","....oHHHHwHHo...MMM.","...oHHHHHHHHHo.MmnmM","...ohoooooooho.MnmnM","...osScZcScSso.MmnmM","...ocSoScSoSco..MnM.","....ocScScSco...MMM.","..ooooCCCCCoooo..X..",".ojJJJoooooJJJjo.X..","oJoJJJJJJJJJJJoJoX..","oToJJJJJJJJJJJoToX..","oGGJJJJJJJJJJJGGG...",".gGJJJJJJJJJJJGgg...",".ooojjjjjjjjjooo....","...oJJJJjJJJJo......","...oJJJJoJJJJo......","...oJJJJoJJJJo......","....oSSo.oWWo.......","....oWWo.okko.......","...okkko.oWWo.......","...oWWWo..oo........","....ooo............."]],"bx_d8N_run2_R":[8,22,[9,-17],["......ooooo.........",".....oHHHHHo........","....oHHwHHHHo...MMM.","...oHHHHHHHHHo.MmnmM","...ohHHHHHHHho.MnmnM","...ohHHHHHHHho.MmnmM","...ohhhhhhhhho..MnM.","...oohhhhhhhoo..MMM.","..oooooSSSooooo..X..",".ojJJJJJJJJJJJjo.X..","oJoJJJJJJJJJJJoJoX..","oToJJJJJJJJJJJoToX..","oGGJJJJJJJJJJJGGG...",".gGJJJJJJJJJJJGgg...",".ooojjjjjjjjjooo....","...oJJJJjJJJJo......","...oJJJJoJJJJo......","...oJJJJoJJJJo......","....oSSo.oWWo.......","....oWWo.okko.......","...okkko.oWWo.......","...oWWWo..oo........","....ooo............."]],"bx_d8S_run3_R":[8,23,[9,-18],["......ooooo.........",".....oHHHHHo........","....oHHHHwHHo...MMM.","...oHHHHHHHHHo.MmnmM","...ohoooooooho.MnmnM","...osScZcScSso.MmnmM","...ocSoScSoSco..MnM.","....ocScScSco...MMM.","..ooooCCCCCoooo..X..",".ojJJJoooooJJJjo.X..","oJoJJJJJJJJJJJoJoX..","oToJJJJJJJJJJJoToX..","oGGJJJJJJJJJJJGGG...",".gGJJJJJJJJJJJGgg...",".ooojjjjjjjjjooo....","...oJJJJjJJJJo......","...oJJJJoJJJJo......","...oJJJJoJJJJo......","...oJJJJoJJJJo......","....oSSo.oSSo.......","....oWWo.oWWo.......","...okkko.okkko......","...oWWWo.oWWWo......","....ooo...ooo......."]],"bx_d8N_run3_R":[8,23,[9,-18],["......ooooo.........",".....oHHHHHo........","....oHHwHHHHo...MMM.","...oHHHHHHHHHo.MmnmM","...ohHHHHHHHho.MnmnM","...ohHHHHHHHho.MmnmM","...ohhhhhhhhho..MnM.","...oohhhhhhhoo..MMM.","..oooooSSSooooo..X..",".ojJJJJJJJJJJJjo.X..","oJoJJJJJJJJJJJoJoX..","oToJJJJJJJJJJJoToX..","oGGJJJJJJJJJJJGGG...",".gGJJJJJJJJJJJGgg...",".ooojjjjjjjjjooo....","...oJJJJjJJJJo......","...oJJJJoJJJJo......","...oJJJJoJJJJo......","...oJJJJoJJJJo......","....oSSo.oSSo.......","....oWWo.oWWo.......","...okkko.okkko......","...oWWWo.oWWWo......","....ooo...ooo......."]],"bxgoalie_stand_front":[15,30,null,[".............ooooo.............","............oHHHHHo............","......oooo.oHHHHwHHo.oooo......","....ooJJJJoHHHHHHHHHoJJJJoo....","...oJwwwJJohoooooooooJJwwwJo...","..oJJJJJJjosScZcScSsojJJJJJJo..","..oJJJJJJjocSoScSoScojJJJJJJo..","..oJJJJJJjjocScScScojjJJJJJJo..","..oJJJJJJjjooCCCCCoojjJJJJJJo..",".ooTTTTTJJJJJJJJJJJJJJJTTTTToo.","oJJJJJJooJJJJJJJJJJJJJooJJJJJJo","oJJJJJJooJJJJJJJJJJJJJooJJJJJJo","JJJJJJo.oJJJJJJJJJJJJJo.oJJJJJJ","JJJJJJo.oJJJJJJJJJJJJJo.oJJJJJJ","oJJJJJJooJJJJJJJJJJJJJooJJJJJJo","oJJJJJJooJjjjjjjjjjjjJooJJJJJJo",".oTTTTTooJJJJJJJJJJJJJooTTTTTo.",".oGGGGGoojjjjjjjjjjjjjooGGYXGo.",".ogggggooJJJJJJJJJJJJJoogYXggo.","..ooooo.oJJJJJJJJJJJJJoYXXooo..","........oJJJJJjojJJJJJYX.......","........oJJJJJjojJJJMMX........","........oWWWWWjojWMMmMo........","........oJJJJJjoMMnmnMo........","........oJJJJJjMmnmnmMo........","........oWWWWWMmnmnmMWo........","........oJJJJJjMmnmnMJo........","........oJJJJJjMMmnmMJo........","........okkkkkkokMMMkko........","........oWWWWWWoWWWWWWo........",".........oooooo.oooooo.........","...............................","..............................."]],"bxgoalie_stand_side":[9,30,null,[".........ooooo..............","......oooHHHHwoo............","..oooohHHHHHHHHwo...........",".oJJJohHHHHHHHHHHo..........","oJwwwohHooHHHHoooo..........","oJJJJohoSZoHoZcScco.........","oJJJJohosSooSSccScco........","oJJJJJoooooSSScScco.........","oJJJJJJJooooCCCCCo..........","oJJJJJJJJJJJJJJJJooo........",".oJJJJJJJJJJJJJJJJJJo.......",".oJJJJJJJJJJJJJJJJJJo.......",".oJJJJJJJJJJJJJJJJJJoo......",".oJJJJJJJJJJJJJJJJJJJJo.....",".oJJJJJJJJJJJJJJoJJJJJo.....",".oJjjjjjjjjjjjjJoJJJJJo.....",".oJJJJJJJJJJJJJJoTTTTTo.....",".ojjjjjjjjjjjjjjooGGvoGo....","..oJJJJJJJJJJJJo.oggvogo....","..oJJJJJJJJJJJJo..ooovo.....","...oJJJJJJJJJjo......vMMM...","...oJJJJJJJJJjo.....MMnmM...","...oWWWWWWWWWjo.....MnmnmMM.","...oJJJJJJJJJjo....MnmnmnmM.","...oJJJJJJJJJjo....MmnmnmnM.","...oWWWWWWWWWjo....MnmnmnmnM","...oJJJJJJJJJjo....MmnmnmnM.","...oJJJJJJJJJjo....MnmnmnmnM","...okkkkkkkkkkko...MmnmnmnM.","...oWWWWWWWWWWWWo...MmnmnM..","....oooooooooooo.....MMnMM..",".......................M....","............................"]],"bxgoalie_kneel_front":[15,27,null,[".............ooooo.............","............oHHHHHo............","......oooo.oHHHHwHHo.oooo......","....ooJJJJoHHHHHHHHHoJJJJoo....","...oJwwwJJohoooooooooJJwwwJo...","..oJJJJJJjosScZcScSsojJJJJJJo..","..oJJJJJJjocSoScSoScojJJJJJJo..","..oJJJJJJjjocScScScojjJJJJJJo..","..oJJJJJJjjooCCCCCoojjJJJJJJo..",".ooTTTTTJJJJJJJJJJJJJJJTTTTToo.","oJJJJJJooJJJJJJJJJJJJJooJJJJJJo","oJJJJJJooJJJJJJJJJJJJJooJJJJJJo","JJJJJJo.oJJJJJJJJJJJJJo.oJJJJJJ","JJJJJJo.oJJJJJJJJJJJJJo.oJJJJJJ","oJJJJJJooJJJJJJJJJJJJJooJJJJJJo","oJJJJJJooJjjjjjjjjjjjJooJJJJJJo",".oTTTTTooJJJJJJJJJJJJJooTTTTTo.",".oGGGGGoojjjjjjjjjjjjjooGGvoGo.",".ogggggo.oJJJJJJJJJJJo.ogvoggo.","..ooooo..oJJJJJJJJJJJo..ovooo..",".........oJJJJJoJJJJJo..vo.....",".........oJJJJJoJJJJJo.vo......",".........oJJJJJoJJJJJo.vo......",".........oJJJJJoJJJJMMvo.......",".........oJJJJJoJJJMmnMM.......","........oWWWWWWoWWMmnmnmM......","........ojjjjjjoMMmnmnmnM......",".........oooooo.MmnmnmnmM......","................MnmnmnmnM......","................MmnmnmnmM......","................MnmnmnmMM......","................MmnmnmM........",".................MMMMMM........"]],"bxgoalie_kneel_side":[17,26,null,[".................ooooo............","..............oooHHHHwoo..........","..........oooohHHHHHHHHwo.........",".........oJJJohHHHHHHHHHHo........","........oJwwwohHooHHHHoooo........","........oJJJJohoSZoHoZcScco.......","........oJJJJohosSooSSccScco......","........oJJJJJoooooSSScScco.......","........oJJJJJJJooooCCCCCo........","........oJJJJJJJJJJJJJJJJooo......",".........oJJJJJJJJJJJJJJJJJJo.....",".........oJJJJJJJJJJJJJJJJJJo.....",".........oJJJJJJJJJJJJJJJJJJoo....",".........oJJJJJJJJJJJJJJJJJJJJo...",".........oJJJJJJJJJJJJJJoJJJJJo...",".........oJjjjjjjjjjjjjJoJJJJJo...",".........oJJJJJJJJJJJJJJoTTTTTo...",".........ojjjjjjjjjjjjjjooGGvoGo..","..........oJJJJJJJJJJJJo.oggvgoo..","..........oJJJJJJJJJJJJo..ooovo...","...........oooJJJJJJJjo.......o...",".............oJJJJJJJjo.......vMMM","...oooooooooooJJJJJJJjo......MMnmM","...okkkWWWWWWWWWWWWWWWWo.....MnmnM","...okkkJJJJJJJJJJJJJJJJo.....MmnmM","...oWWWjjjjjjjjjjjjjjjjo....MmnmnM","...oooooooooooooooooooo.....MnmnmM","............................MmnmnM","............................MnmnmM",".............................MnmnM",".............................MMMMM"]],"bx_bench_cheer0":[8,32,null,["...................MM.","..................MmnM",".................MmnmM",".................MnmnM",".................MmnmM",".................MnmM.","..................MM..","..................X...","..................X...",".................X....","......ooooo......X....",".....oHHHHHo.....X....","GG..oHHHHwHHo..GGX....","gG.oHHHHHHHHHo.gX.....",".j.ohooooooooo.jX.....",".j.ocScZcScSco.j......","..jocSoScSoScoj.......","..j.ocScScSco.j.......","..j.ooCCCCCoo.j.......","...jJJoooooJJj........","..ojJJJJJJJJJjo.......","..oJJJJJJJJJJJo.......","..oJJJJJJJJJJJo.......","...oJJJJJJJJJo........","...ojjjjjjjjjo........","...oJJJJjJJJJo........","...oJJJJoJJJJo........","...oJJJJoJJJJo........","....oSSo.oSSo.........","....oWWo.oWWo.........","...okkko.okkko........","...oWWWo.oWWWo........","....ooo...ooo........."]],"bx_bench_cheer1":[8,34,null,["...................MM.","..................MmnM",".................MmnmM",".................MnmnM",".................MmnmM",".................MnmM.","..................MM..","..................X...","..................X...",".................X....","......ooooo......X....",".....oHHHHHo.....X....","GG..oHHHHwHHo..GGX....","gG.oHHHHHHHHHo.gX.....",".j.ohooooooooo.jX.....",".j.ocScZcScSco.j......","..jocSoScSoScoj.......","..j.ocScScSco.j.......","..j.ooCCCCCoo.j.......","...jJJoooooJJj........","..ojJJJJJJJJJjo.......","..oJJJJJJJJJJJo.......","..oJJJJJJJJJJJo.......","...oJJJJJJJJJo........","...ojjjjjjjjjo........","...oJJJJjJJJJo........","...oJJJJoJJJJo........","...oJJJJoJJJJo........","....oSSo.oSSo.........","....oWWo.oWWo.........","...okkko.okkko........","...oWWWo.oWWWo........","....ooo...ooo........."]],"bxgoalie_kneel_back":[15,26,null,[".............ooooo.............","............oHHHHHo............","......oooo.oHHHHwHHo.oooo......","....ooJJJJoHHHHHHHHHoJJJJoo....","...oJwwwJJoHHHHHHHHHoJJwwwJo...","..oJJJJJJjshHHHHHHHhsjJJJJJJo..","..oJJJJJJjohhHHHHHhhojJJJJJJo..","..oJJJJJJjjohhhhhhhojjJJJJJJo..","..oJJJJJJjjooJJJJJoojjJJJJJJo..",".ooTTTTTJJJJJJJJJJJJJJJTTTTToo.","oJJJJJJooJJJJJJJJJJJJJooJJJJJJo","oJJJJJJooJJJJJJJJJJJJJooJJJJJJo","JJJJJJo.oJJJJJJJJJJJJJo.oJJJJJJ","JJJJJJo.oJJJJJJJJJJJJJo.oJJJJJJ","oJJJJJJooJJJJJJJJJJJJJooJJJJJJo","oJJJJJJooJjjjjjjjjjjjJooJJJJJJo",".oTTTTTooJJJJJJJJJJJJJooTTTTTo.",".oGGGGGoojjjjjjjjjjjjjooGGGGGo.",".ogggggo.oJJJJJJJJJJJo.ogggggo.","..ooooo..oJJJJJJJJJJJo..ooooo..",".........oJJJJJoJJJJJo.........",".........oJJJJJoJJJJJo.........","........ooJJJJJoJJJJJoo........",".......oWWWWWWWoWWWWWWWo.......",".......oJJJJJJJoJJJJJJJo.......",".......ojjjjjjjojjjjjjjo.......",".......okkkkkkkokkkkkkko.......","........oWWWWWo.oWWWWWo........",".........ooooo...ooooo........."]],"bxgoalie_kneel_side_L":[16,26,null,["............ooooo.................","..........oowHHHHooo..............",".........owHHHHHHHHhoooo..........","........oHHHHHHHHHHhoJJJo.........","........ooooHHHHooHhowwwJo........",".......occScZoHoZSohoJJJJo........","......occSccSSooSsohoJJJJo........",".......occScSSSoooooJJJJJo........","........oCCCCCooooJJJJJJJo........","......oooJJJJJJJJJJJJJJJJo........",".....oJJJJJJJJJJJJJJJJJJo.........",".....oJJJJJJJJJJJJJJJJJJo.........","....ooJJJJJJJJJJJJJJJJJJo.........","...oJJJJJJJJJJJJJJJJJJJJo.........","...oJJJJJoJJJJJJJJJJJJJJo.........","...oJJJJJoJjjjjjjjjjjjjJo.........","...oTTTTToJJJJJJJJJJJJJJo.........","..oGovGGoojjjjjjjjjjjjjjo.........","..oogvggo.oJJJJJJJJJJJJo..........","...ovooo..oJJJJJJJJJJJJo..........","...o.......ojJJJJJJJooo...........","MMMv.......ojJJJJJJJo.............","MmnMM......ojJJJJJJJooooooooooo...","MnmnM.....oWWWWWWWWWWWWWWWWkkko...","MmnmM.....oJJJJJJJJJJJJJJJJkkko...","MnmnmM....ojjjjjjjjjjjjjjjjWWWo...","MmnmnM.....oooooooooooooooooooo...","MnmnmM............................","MmnmnM............................","MnmnM.............................","MMMMM............................."]]};
 for (const k in FR) if (!RL12.FR[k]) RL12.FR[k] = FR[k];
 // 1.6 B1 (Charlie): FRONT-VIEW box frames for the lobby / bench / walk-ins (the hero was sideways: bench_idle mapped to
 // the side frame bx_idle). Built here from the approved box front frame bx_d8S_idle_R (small ears, long sleeves, shoes).
 //   bx_lobby0 / bx_lobby1     the front stance + its 1-row bob (like bench_idle0/1)
 //   bx_lobby_cg1..3           FACE CAGE flip-up: the cage lifts off the face (face shows, no cage) and sits up on the helmet
 //   bxgoalie_kd1..3           the box goalie dropping from the front stand to the front kneel (leg rows fold away)
 try {
  const B = RL12.FR.bx_d8S_idle_R;
  if (B) {
   const R = B[3].map(r => r.split(''));
   const mk = (rows, dy) => [B[0], B[1] + (dy || 0), B[2], rows.map(r => r.join(''))];
   RL12.FR.bx_lobby0 = mk(R);
   const bob = R.slice(0, 17).concat(R.slice(18));                                     // one leg row less = 1 px bob
   RL12.FR.bx_lobby1 = mk(bob, -1);
   // cage cells: 'c' / 'Z' on the three face rows under the brim
   const FR0 = 5, FR1 = 7, cage = [];
   for (let r = FR0; r <= FR1; r++) R[r].forEach((ch, c) => { if (ch === 'c' || ch === 'Z') cage.push([r, c, ch]); });
   const bare = () => { const A = R.map(r => r.slice()); for (const [r, c] of cage) A[r][c] = 'S'; return A; };
   const lay = (A, s) => { for (const [r, c, ch] of cage) { const y = r - s; if (y >= 0 && A[y][c] !== '.') A[y][c] = ch === 'Z' ? 'c' : ch; } return A; };
   RL12.FR.bx_lobby_cg1 = mk(lay(bare(), 1));
   RL12.FR.bx_lobby_cg2 = mk(lay(bare(), 3));
   // up: the cage folded flat on top of the helmet (2 new rows above the head), the whole face open
   const top = bare(), w = top[0].length, cs = cage.map(q => q[1]), c0 = Math.min(...cs), c1 = Math.max(...cs);
   const r1 = Array(w).fill('.'), r2 = Array(w).fill('.');
   for (let c = c0; c <= c1; c++) { r1[c] = 'c'; r2[c] = (c - c0) % 2 ? '.' : 'c'; }
   r1[c0 - 1] = 'o'; r1[c1 + 1] = 'o';
   top[1][c0 - 1] = 'c'; top[1][c1 + 1] = 'c';                                         // the hinge straps down the helmet sides
   RL12.FR.bx_lobby_cg3 = mk([r1, r2].concat(top), 2);
  }
  const S = RL12.FR.bxgoalie_stand_front;
  if (S) {
   const rows = S[3];
   for (let k = 1; k <= 3; k++) RL12.FR['bxgoalie_kd' + k] = [S[0], S[1] - k, S[2], rows.slice(0, 20).concat(rows.slice(20 + k))];
  }
 } catch (e) { fail('front', e); }
 // lobby idles (per hero, random): cage flip every 8-15 s (hold 3 s), goalie kneel every 6-10 s (hold 1 s)
 const IDL = new Map, CG = ['bx_lobby0', 'bx_lobby_cg1', 'bx_lobby_cg2', 'bx_lobby_cg3'], KD = ['bxgoalie_stand_front', 'bxgoalie_kd1', 'bxgoalie_kd2', 'bxgoalie_kd3', 'bxgoalie_kneel_front'];
 const nowS = () => (Wn.__bx601t != null ? Wn.__bx601t : performance.now() / 1000);
 function seq(key, list, gapA, gapB, hold, step) {
  const t = nowS(), n = list.length - 1, tr = n * step;
  let s = IDL.get(key);
  if (!s) { s = { at: t + 1.5 + Math.random() * 3 }; IDL.set(key, s); if (IDL.size > 40) IDL.delete(IDL.keys().next().value); }
  let d = t - s.at;
  if (d > tr * 2 + hold) { s.at = t + gapA + Math.random() * (gapB - gapA); d = -1; }
  if (d < 0) return list[0];
  if (d < tr) return list[Math.min(n, Math.floor(d / step) + 1)];
  if (d < tr + hold) return list[n];
  return list[Math.max(0, n - 1 - Math.floor((d - tr - hold) / step))];
 }
 const idleKey = pos => String(Wn.__v17hp || pos || '');
 const lobbyIdle = () => { try { return !Wn.__rl_no601idle && typeof screen === 'string' && screen === 'menu'; } catch (e) { return false; } };
 const frontHero = pos => { if (!has('bx_lobby0')) return 'bx_idle'; return lobbyIdle() ? seq('f' + idleKey(pos), CG, 8, 15, 3, .08) : 'bx_lobby0'; };
 const frontGk = pos => lobbyIdle() && has('bxgoalie_kd3') ? seq('g' + idleKey(pos), KD, 6, 10, 1, .08) : 'bxgoalie_stand_front';
 const G0 = () => { try { return game; } catch (e) { return null; } };
 function ctx() {
  if (off()) return false;
  if (Wn.__box601spr) return true;
  try { const G = G0(); if (G && G.box601) return true; } catch (e) {}
  try { if (Wn.BOX601 && BOX601.lobby && BOX601.lobby()) return true; } catch (e) {}
  try { if (!Wn.__rl_no1224boxlob && typeof screen === 'string' && (screen === 'menu' || screen === 'gear17') && typeof lobbyTeam === 'function' && /^BX[A-Z]{3}$/.test(String(lobbyTeam() || ''))) return true; } catch (e) {}   // Dec 24 (Charlie): a box team in the quick lobby is a box lobby
  return false;
 }
 const has = n => !!RL12.FR[n];
 const BENCHM = { bench_idle0: 'bx_lobby0', bench_idle1: 'bx_lobby1', bench_cheer0: 'bx_bench_cheer0', bench_cheer1: 'bx_bench_cheer1' };
 function boxName(n, keeper) {
  if (!n) return n;
  if (BENCHM[n] && has(BENCHM[n])) return BENCHM[n];
  if (keeper || /^g_|goalie/.test(n)) return 'bxgoalie_kneel_front';   // (frame12 picks the angle by the ball, below)

  if (/^pole_|^lobby_pole/.test(n)) return n;                 // poles keep their long-pole art
  if (has('bx_' + n)) return 'bx_' + n;
  let m = /^d8([NS])[A-Z]*_(idle|run\d|cr\d|pidle|prun\d)_[RL]$/.exec(n);
  if (m) {
   const pose = m[2].replace(/^cr/, 'cradle').replace(/^pidle$/, 'idle').replace(/^prun/, 'run');
   const d = 'bx_d8' + m[1] + '_' + (/^cradle/.test(pose) ? 'idle' : pose) + '_R';
   if (has(d)) return d;
   if (has('bx_' + pose)) return 'bx_' + pose;
  }
  LOG.miss[n] = (LOG.miss[n] || 0) + 1;
  return n;
 }
 // BOX GOALIE IN GAME: always on his knees, the kneel angle follows the ball (visual only; his movement + saves are the
 // game's own). Ball out in front -> SIDE view facing it; ball on the close (screen-bottom) side -> FRONT; far (top) side
 // -> BACK. Hysteresis: a new angle must hold for 0.25 s and clear the boundary by a margin, so he never flickers.
 function gkAngle(p) {
  let want = p.gk601a || 'front';
  try {
   const G = typeof game !== 'undefined' ? game : null, b = G && G.ball;
   if (b && typeof b.x === 'number') {
    const gx = p.x > MIDX ? GX : DGX, dx = Math.abs(b.x - gx), dy = b.y - CY, k = .9, m = p.gk601a ? 6 : 0;
    let w = 'side';
    if (dy > dx * k + 10 + (p.gk601a === 'side' ? m : -m)) w = 'front';
    else if (dy < -(dx * k + 10 + (p.gk601a === 'side' ? m : -m))) w = 'back';
    const t = typeof menuT === 'number' ? menuT : 0;
    if (w !== p.gk601a) { if (p.gk601w !== w) { p.gk601w = w; p.gk601t = t; } else if (t - p.gk601t >= .25 || !p.gk601a) { p.gk601a = w; } }
    else p.gk601w = w;
    want = p.gk601a || w;
    if (want === 'side') {   // face the ball: the game draws with the facing it chose last frame (p._fright)
     const right = b.x > p.x, fr = p._fright !== false;
     return right === fr ? 'bxgoalie_kneel_side' : 'bxgoalie_kneel_side_L';
    }
   }
  } catch (e) { fail('angle', e); }
  return want === 'back' ? 'bxgoalie_kneel_back' : 'bxgoalie_kneel_front';
 }
 try {
  const F0 = Wn.frame12;
  if (typeof F0 === 'function') Wn.frame12 = function (p) {
   const n = F0.apply(this, arguments);
   try {
    if (ctx()) {
     const k = typeof isKeeper === 'function' && isKeeper(p);
     if (k) { LOG.map++; return gkAngle(p); }
     const b = boxName(n, k); if (b !== n) LOG.map++; return b;
    }
   } catch (e) { fail('frame', e); }
   return n;
  };
 } catch (e) { fail('wrap', e); }
 try {
  const N0 = Wn.draw12ns;
  if (typeof N0 === 'function') Wn.draw12ns = function (name) {
   try { if (ctx()) { const b = boxName(name, false); if (b !== name) { const a = Array.prototype.slice.call(arguments); a[0] = b; return N0.apply(this, a); } } } catch (e) { fail('ns', e); }
   return N0.apply(this, arguments);
  };
 } catch (e) { fail('wrapns', e); }
 // in game the box goalie draws at 87.5% (so he doesn't cover the whole goal); lobby / pregame sizes are untouched
 try {
  const DP0 = Wn.drawPlayer12;
  if (typeof DP0 === 'function') Wn.drawPlayer12 = function (p) {
   try {
    const G = typeof game !== 'undefined' ? game : null;
    if (ctx() && G && G.box601 && p && typeof isKeeper === 'function' && isKeeper(p)) {
     const X = Math.round(p.x), Y = Math.round(p.y);
     g.save(); g.translate(X, Y); g.scale(.875, .875); g.translate(-X, -Y);
     try { return DP0.apply(this, arguments); } finally { g.restore(); }
    }
   } catch (e) { fail('gksize', e); }
   return DP0.apply(this, arguments);
  };
 } catch (e) { fail('wrapDP', e); }
 // the BENCH (and anything else drawn straight through RL12.draw: walk-ins, celebrations): box frames too
 const BENCH = { bench_idle0: 'bx_lobby0', bench_idle1: 'bx_lobby1', bench_cheer0: 'bx_bench_cheer0', bench_cheer1: 'bx_bench_cheer1' };
 try {
  const D0 = RL12.draw;
  RL12.draw = function (gg, name) {
   try {
    if (ctx() && typeof name === 'string' && !/^bx|^prop_|^coach|^f14|^ref/.test(name)) {
     const b = BENCH[name] || boxName(name, false);
     if (b && b !== name && has(b)) { const a = Array.prototype.slice.call(arguments); a[1] = b; LOG.map++; return D0.apply(this, a); }
    }
   } catch (e) { fail('draw', e); }
   return D0.apply(this, arguments);
  };
 } catch (e) { fail('wrapDraw', e); }
 // pregame / versus / lobby heroes / walk-ins / cards: these pick their frame through lobbyFrame + vsFrame
 for (const fn of ['lobbyFrame', 'vsFrame']) {
  try {
   const f0 = Wn[fn];
   if (typeof f0 !== 'function') continue;
   Wn[fn] = function () {
    const n = f0.apply(this, arguments);
    try {
     if (ctx()) {
      const side = fn === 'vsFrame' || !!arguments[1];
      if (/goalie|^g_/.test(n)) { LOG.map++; return side ? 'bxgoalie_stand_front' : frontGk(arguments[0]); }   // the box goalie STANDS off the floor
      if (!side && /^bench|^lobby/.test(n)) { LOG.map++; return frontHero(arguments[0]); }   // lobby / locker hero: FRONT view (box has no long poles)
      if (has('bx_idle')) { LOG.map++; return 'bx_idle'; }
     }
    } catch (e) { fail(fn, e); }
    return n;
   };
  } catch (e) { fail('wrap ' + fn, e); }
 }
 // the box goalie is a much bigger sprite (31x31 vs the 22-row field hero): in the lobby / locker hero spot draw him smaller
 // so his helmet is not cut off by the top bar (same feet spot, whole pixels)
 try {
  const LH0 = Wn.lobbyHero;
  if (typeof LH0 === 'function') Wn.lobbyHero = function (cx, feetY, pos, kit, skin, gray, k) {
   try {
    if (ctx() && typeof k === 'number' && k > 1 && /^bxgoalie/.test(lobbyFrame(pos, arguments[11]))) {
     const a = Array.prototype.slice.call(arguments); a[6] = Math.max(1, Math.round(k * 24 / 31)); LOG.gkFit = a[6]; return LH0.apply(this, a);
    }
   } catch (e) { fail('lhfit', e); }
   return LH0.apply(this, arguments);
  };
 } catch (e) { fail('wrapLH', e); }
 Wn.BOXSPR601 = { on: () => !off(), ctx: ctx, IDL: IDL, boxName: boxName, LOG: LOG, names: Object.keys(FR) };
})();
