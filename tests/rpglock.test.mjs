// The RPG mode is open: worlds made for it can be picked and played, their systems run and the creator offers the
// mode. (It used to be locked for the release; this test keeps the gate honest from both sides.)
// Run: node tests/rpglock.test.mjs [repo root]
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { stage, browser, world } from './env.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = process.argv[2] ?? path.join(here, '..');
const ext = stage(root, 'rpglock');
browser({});
delete globalThis.__MUNDI_RPG;   // as in the real game, which never sets it
const W = await import(`${ext}/dist/core/world.js`);
let fails = 0, passes = 0;
const ok = (c, m) => { if (c) passes++; else { fails++; console.log('  FAIL', m); } };
ok(W.RPG_LOCKED === false, 'the RPG mode is open');
ok(W.MEDIEVAL_LOCKED === false, 'the medieval style is open');
const urban = world(ext, 'urban'), modern = world(ext, 'modern'), medieval = world(ext, 'medieval');
ok(!W.worldLocked(urban), 'a world made for the RPG is not locked');
ok(!W.worldLocked(modern) && !W.worldLocked(medieval), 'Life-Sim worlds are not locked');
const rpgWorld = { ...structuredClone(modern), id: 'x-rpg', mode: 'rpg', madeFor: 'lifesim' };
ok(!W.worldLocked(rpgWorld), 'a world whose game mode is RPG is playable');
const noClass = { ...structuredClone(modern), id: 'x-noclass', mode: 'rpg', rpg: { ...modern.rpg, classes: [] } };
ok(W.worldLocked(noClass), 'an RPG world without its RPG data is still locked');
const both = { ...structuredClone(medieval), id: 'x-both', tags: ['lifesim', 'rpg', 'fantasy'] };
ok(W.worldTags(both).includes('rpg') && W.allTags(both).includes('rpg'), 'the RPG tag shows (and stays in the world)');
ok(W.gameMode(both) === 'lifesim', 'it plays as Life-Sim until a game picks RPG');
ok(W.gameMode({ ...both, mode: 'rpg' }) === 'rpg', 'an RPG world plays as RPG');
ok(W.systemOn({ ...both, features: { towers: true, contracts: true } }, 'towers'), 'RPG systems run when turned on');
ok(W.GAME_MODES.find(m => m.id === 'rpg')?.soon !== true, 'the RPG mode card does not say "next update"');
console.log(`${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
