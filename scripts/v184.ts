/** v184: no Map back to Chapter One in Chapter Two. npx tsx scripts/v184.ts */
import { readFileSync } from 'node:fs'
import { chapterTwoFromCode, visibleChoices, applyEffect, interpret, travelTo, CH2_BACKTRACK } from '../src/game/engine.ts'
import type { GameState } from '../src/game/types.ts'
let fails = 0
const ok = (c: unknown, m: string) => { if (!c) { fails++; console.log('FAIL', m) } }
ok(readFileSync('public/sw.js', 'utf8').includes("CACHE = 'amber-shroud-v266'"), 'SW cache v184')
ok(readFileSync('src/version.ts', 'utf8').includes("'v266'"), 'Build label v184')
ok(CH2_BACKTRACK === 'The upper wash is behind you. The descent only goes deeper.', 'exact line')
const v = chapterTwoFromCode('vessel')
let s = applyEffect(v, visibleChoices(v)[0].effects)
ok(s.flags.ch2Started, 'ch2Started set on entering Chapter Two')
const at = (sceneId: string, flags: object = {}) => ({ ...s, sceneId, hubId: 'redmaw', flags: { ...s.flags, ...flags } }) as GameState
// Map clicks to Chapter One Red Maw places stay put
for (const from of ['ch2:approach', 'ch2:v-outpost']) {
  const t = travelTo(at(from), 'maw:gate')
  ok(t.sceneId === from && t.flash === CH2_BACKTRACK, `map blocked from ${from}`)
}
ok(!visibleChoices(at('ch2:v-outpost')).some((c) => c.id === 'market' || c.label === 'Bone Market'), 'no free Vessel market row')
const t2 = travelTo(at('ch2:v-outpost'), 'maw:stilt')
ok(t2.sceneId === 'ch2:v-outpost' && t2.flash === CH2_BACKTRACK, 'map blocked from the Outpost to Stilt Shade')
const ty = interpret(at('ch2:v-outpost'), 'go to the bone market')
ok(ty.sceneId === 'ch2:v-outpost', 'typed go to the bone market does not hop')
ok(!visibleChoices(at('maw:market')).some((c) => c.id === 'back-ch2'), 'no free Back hop on the market')
// v233 / v262: the sheet now shows the Chapter 2 maps; a mid-chapter Maw return is the exception.
ok(/chapterTwoLocked\(state\) && !map\?\.hubId\.startsWith\('ch2'\) && !midChapterAwayMap\(state\) \?/.test(readFileSync('src/components/MapSheet.tsx', 'utf8')), 'Map sheet shows no Ch1 places in Ch2 except a mid-chapter return')
if (fails) { console.log(`${fails} FAILED`); process.exit(1) }
console.log('v184 ok')
