/** v183: gully horn, turret run; v262 removes the Vessel market/stilt hop. npx tsx scripts/v183.ts */
import { readFileSync } from 'node:fs'
import { chapterTwoFromCode, bodyOf, visibleChoices, applyEffect, interpret } from '../src/game/engine.ts'
import type { GameState } from '../src/game/types.ts'
let fails = 0
const ok = (c: unknown, m: string) => { if (!c) { fails++; console.log('FAIL', m) } }
ok(readFileSync('public/sw.js', 'utf8').includes("CACHE = 'amber-shroud-v264'"), 'SW cache v183')
ok(readFileSync('src/version.ts', 'utf8').includes("'v264'"), 'Build label v183')
const v = chapterTwoFromCode('vessel')
const at = (sceneId: string, items: object = {}, flags: object = {}) => ({ ...v, sceneId, health: 10, items: { ...v.items, ...items }, flags: { ...v.flags, ...flags } }) as GameState
const pick = (s: GameState, id: string) => applyEffect(s, visibleChoices(s).find((c) => c.id === id)!.effects)
// 1: no Miller in the gully
const raw = at('ch2:gully', { cartel_transponder: 0 })
ok(!/Miller/.test(bodyOf(raw)), 'gully body')
for (const c of visibleChoices(raw)) ok(!/Miller/.test(JSON.stringify(c)), `gully row ${c.id}`)
const spl = at('ch2:gully', { cartel_transponder: 1 })
for (const c of visibleChoices(spl)) ok(!/Miller/.test(JSON.stringify(c)), `gully splice row ${c.id}`)
// 2: raw run is severe; with the splice it is as before
const r = pick(raw, 'run'); ok(r.health === 4 && r.heat.cartel === raw.heat.cartel + 3, 'raw run −6 / +3')
const r2 = pick(spl, 'run'); ok(r2.health === 6 && r2.heat.cartel === spl.heat.cartel + 2, 'spliced run −4 / +2')
// 3: v262: the free Vessel Bone Market / Stilt Shade hop is gone. Every door uses the same trek.
for (const from of ['ch2:v-outpost', 'ch2:v-stair']) {
  const s = at(from)
  ok(!visibleChoices(s).some((c) => c.id === 'market' || c.id === 'stilt' || c.label === 'Bone Market' || c.label === 'Stilt Shade'), `${from} has no free market or stilt hop`)
  for (const w of ['bone market', 'go to the market', 'where is ossa', 'go to the stilt shade']) {
    const next = interpret(s, w)
    ok(next.sceneId === from, `${from} typed '${w}' stays put (${next.sceneId})`)
  }
}
ok(!visibleChoices(at('maw:market')).some((c) => c.id === 'back-ch2'), 'Ch1 market has no Chapter Two Back hop')
if (fails) { console.log(`${fails} FAILED`); process.exit(1) }
console.log('v183 ok')
