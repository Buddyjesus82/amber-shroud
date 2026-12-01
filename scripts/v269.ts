/** v269: capture Fight Strike/Shell tags, Marta dropped from the causeway line, knife lock stays knife-only, Choke Needs 6 comment (Jeramie, t1366u). */
import { readFileSync } from 'node:fs'
import { applyEffect, isChoiceOn, newGame, visibleChoices } from '../src/game/engine.ts'
import { CAUSEWAY_PAID, CH3_FIGHT_HEALTH, CH3_FIGHT_RESULT } from '../src/game/content/luminspire.ts'
import { choicePills, equippedShell, equippedStrike } from '../src/game/kit.ts'
import { ROAD_INTO_LOCK, ROAD_INTO_NEED } from '../src/game/returnRoad.ts'
import type { GameState, ItemId } from '../src/game/types.ts'

let fails = 0
let checks = 0
const ok = (c: unknown, m: string) => { checks++; if (!c) { fails++; console.log('FAIL', m) } }
const row = (s: GameState, id: string) => visibleChoices(s).find((c) => c.id === id)

ok(readFileSync('src/version.ts', 'utf8').includes("'v269'") && readFileSync('public/sw.js', 'utf8').includes("'amber-shroud-v269'"), 'build v269')

// ── 3. Drop "Marta" from the causeway arrival line (no new words) ──
ok(CAUSEWAY_PAID === 'Nobody calls out behind you.', 'causeway line is the first sentence only')
ok(!CAUSEWAY_PAID.includes('Marta') && !CAUSEWAY_PAID.includes('Pryce'), 'her name is gone')
{
  const g = newGame('outcast')
  const paid = {
    ...g, sceneId: 'ch3:rustvein', hubId: 'barrow', chapterId: 'luminspire', sap: 4, health: 5,
    flags: { ...g.flags, ch3Started: true, ch3Stripped: true, ch3Out: true, ch3VaultDone: true, crosshavenGateOpen: true, barrowMap: true, martaMet: true, martaTollPaid: true, noMasked: true },
  } as GameState
  const c = applyEffect(paid, row(paid, 'walk-causeway-paid')!.effects)
  ok(c.sceneId === 'ch3:causeway' && c.flash === CAUSEWAY_PAID && c.flash === 'Nobody calls out behind you.', 'Walk the causeway still uses the trimmed line')
}

// ── 4. Capture Fight shows Strike and Shell next to Health −1; the strip is unchanged ──
{
  const g = newGame('vessel')
  const s = {
    ...g, sceneId: 'ch3:capture', hubId: 'barrow', chapterId: 'luminspire', sap: 5, health: 6,
    items: { ...g.items, rusted_dagger: 1, scav_wrap: 1 },
    equipped: { weapon: 'rusted_dagger', armor: 'scav_wrap' },
    flags: { ...g.flags, chapter1Done: true, chapter2Done: true, noMasked: true },
  } as GameState
  const fight = row(s, 'fight')!
  ok(fight.label === 'Fight' && fight.sub === 'Six of them. One of you.', 'Fight row label and sub unchanged')
  const pills = choicePills(s, fight).map((p) => p.text)
  ok(pills.includes('Health -1'), `Health −1 tag remains (${pills.join(', ')})`)
  ok(pills.includes(`Strike ${equippedStrike(s)}`) && pills.includes(`Shell ${equippedShell(s)}`), `Strike and Shell rows from the kit (${pills.join(', ')})`)
  ok(equippedStrike(s) > 0, 'Strike is a real kit number')
  const after = applyEffect(s, fight.effects)
  ok(after.sceneId === 'ch3:wagon' && after.health === 5 && !!after.flags.ch3Stripped && after.flags.ch3Strip == null, 'Fight still strips onto the wagon, Health −1')
  ok(after.flash?.startsWith('Health −1.\n') && after.flash.includes(CH3_FIGHT_HEALTH) && after.flash.includes(CH3_FIGHT_RESULT), 'fight result is still the Health −1 line, then It ends before it starts')
}

// ── 6. Ditch-camp pry stays knife-only; the lock already asks for a knife ──
{
  const g = newGame('prisoner')
  const at = (items: Partial<Record<ItemId, number>>): GameState =>
    ({
      ...g, sceneId: 'ch2:ditch', chapterId: 'into-the-maw', sap: 5, health: 6,
      items: { ...items },
      equipped: {},
      flags: { ...g.flags, chapter1Done: true, ch2Started: true, noMasked: true },
    }) as GameState
  const pry = (s: GameState) => row(s, 'pry')!
  const tools = at({ wrench: 1, ironwood_baton: 1, valerius_baton: 1 })
  ok(pry(tools).label === 'Pry the codes out with a knife' && pry(tools).locked === 'Needs: a knife', 'lock already asks for a knife')
  ok(!isChoiceOn(tools, pry(tools).enable), 'wrench and batons do not count as a knife')
  for (const id of ['needle_knife', 'rusted_dagger', 'shiv'] as const) {
    const s = at({ [id]: 1 })
    ok(isChoiceOn(s, pry(s).enable), `${id} opens the pry`)
  }
}

// ── 7. Toward the Approach comment and lock agree: Needs 6 ──
ok(ROAD_INTO_NEED === 6 && ROAD_INTO_LOCK === 'Needs: 6 Sap', 'ROAD_INTO_NEED is 6')
ok(readFileSync('src/game/returnRoad.ts', 'utf8').includes('(2 Sap, Needs 6, road fights, same back down)'), 'the v263 comment now says Needs 6')
ok(!readFileSync('src/game/returnRoad.ts', 'utf8').includes('Needs 3, road fights'), 'the stale Needs 3 comment is gone')

if (fails) {
  console.log(`v269: ${fails} failed of ${checks}`)
  process.exit(1)
}
console.log(`v269 ok (${checks} checks)`)
