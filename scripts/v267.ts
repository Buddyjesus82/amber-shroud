/**
 * v267 (Jeramie, t1349u):
 *   1. Vessel: the Valerius warning beat at the top of the Smuggler's Run (option 2, "Drop into the run"). Gear open; the fight waits.
 *   2. The Ch4 "Not yet" block is Wait-only, like the Spire. His random blocks keep Strike / Chase / Wait.
 *   3. No random sighting on the first scene after the opening's "Get up" (the Vessel's whole Crucible escape counts as one).
 *   4. The mirror fight's break-off is unchanged.
 *   5. The Bleeding Room never calls the Hollow chained once he is freed. Existing words only.
 *   6. End of Chapter Two: anyone met earlier counts as met (Thalia, Sybella, Ossa, Murch, Kip and Mara).
 *   7. Barrow, after the trail-runner's map: every Relay-stretch scene keeps its Walk rows, and the look text matches them.
 *   npx tsx scripts/v267.ts
 */
import { readFileSync } from 'node:fs'
import { applyEffect, bodyOf, chapterTwoFromCode, equipBlock, isChoiceOn, newGame, visibleChoices } from '../src/game/engine.ts'
import { getScene } from '../src/game/content/index.ts'
import { BLEED_FREED_BODY, chapterTwoSummary, VALERIUS_DROP_LABEL, VALERIUS_WARNING } from '../src/game/content/intoTheMaw.ts'
import * as M from '../src/game/masked.ts'
import { RELAY_STRETCH } from '../src/game/engine.ts'
import { compassMoves } from '../src/game/map.ts'
import { HUB_MAPS } from '../src/game/content/maps.ts'
import type { DoorId, GameState } from '../src/game/types.ts'

let fails = 0
let checks = 0
const ok = (c: unknown, m: string) => { checks++; if (!c) { fails++; console.log('FAIL', m) } }
const row = (s: GameState, id: string) => visibleChoices(s).find((c) => c.id === id)
const DOORS: DoorId[] = ['prisoner', 'outcast', 'vessel']

ok(readFileSync('src/version.ts', 'utf8').includes("'v268'") && readFileSync('public/sw.js', 'utf8').includes("'amber-shroud-v268'"), 'build v267')

// ── 1. The Valerius warning beat ──
ok(VALERIUS_WARNING === 'Valerius is already on the stone below. Once you drop into the run, there is no time to change your hands.', 'approved warning, word for word')
ok(VALERIUS_DROP_LABEL === 'Drop into the run', 'approved button, word for word')
const vessel2 = (sceneId: string, extra: Record<string, unknown> = {}, items: Record<string, number> = {}): GameState => {
  const g = chapterTwoFromCode('vessel')
  return { ...g, sceneId, hubId: null, chapterId: 'into-the-maw', sap: 6, health: 6, items: { ...g.items, scrap: 2, ...items }, flash: undefined, flags: { ...g.flags, ch2Started: true, noMasked: true, ...extra } } as GameState
}
for (const how of ['sap', 'scrap'] as const) {
  const s = vessel2('ch2:v-bleed', { vexFreed: true, coverBlown: true })
  const runs = visibleChoices(s).filter((c) => c.id === 'smuggle')
  ok(runs.length === 2 && runs.every((r) => r.label === "Smuggler's Run"), "Smuggler's Run rows unchanged")
  const r = runs.find((c) => (how === 'sap' ? c.effects.sap : c.effects.remove))!
  const n = applyEffect(s, r.effects)
  ok(n.sceneId === 'ch2:v-ribs' && !n.flags.encounterHere && !n.flags.hunterHere, `${how}: the run stops at the beat, no fight yet`)
  ok(bodyOf(n).includes(VALERIUS_WARNING) && !bodyOf(n).includes('trail turns back'), `${how}: the warning is the scene's text`)
  const fight = row(n, 'fight')
  ok(!!fight && fight.label === VALERIUS_DROP_LABEL && isChoiceOn(n, fight.enable), `${how}: "Drop into the run" is the fight row`)
  ok(!visibleChoices(n).some((c) => c.label === 'Fight Valerius'), `${how}: no "Fight Valerius" on the Vessel beat`)
  // Gear stays open on the beat.
  const gear = { ...n, items: { ...n.items, wrench: 1 } } as GameState
  ok(equipBlock(gear, 'wrench' as never, 'weapon') === null, `${how}: you can change your hands here`)
  // The fight starts only on the button.
  const f = applyEffect(n, fight!.effects)
  ok(f.flags.encounterHere && f.flags.encounterKind === 'overseer' && f.flags.ch2Fight === 'valerius', `${how}: the drop starts the Valerius fight`)
  ok(equipBlock({ ...f, items: { ...f.items, wrench: 1 } } as GameState, 'wrench' as never, 'weapon') !== null, `${how}: once dropped, hands are locked`)
}
// With the Spire Key, the collapse is still on offer at the beat; rest is still allowed there.
{
  const n = vessel2('ch2:v-ribs', { vexFreed: true, coverBlown: true, drillPast: true }, { spire_key: 1 })
  ok(!!row(n, 'collapse') && !!row(n, 'fight'), 'the Key still offers the collapse beside the drop')
  const won = vessel2('ch2:v-ribs', { ch2Won_valerius: true, drillPast: true })
  ok(bodyOf(won).includes('trail turns back') && !bodyOf(won).includes(VALERIUS_WARNING), 'after Valerius, the old line returns')
}
// The other doors' Valerius rows are untouched.
for (const id of ['ch2:p-abyss', 'ch2:o-abyss']) {
  const fight = (getScene(id).choices ?? []).find((c) => c.id === 'fight')
  ok(fight?.label === 'Fight Valerius' && !getScene(id).variants?.some((v) => v.body === VALERIUS_WARNING), `${id}: unchanged`)
}

// ── 2. "Not yet" is Wait-only; random blocks keep their rows ──
{
  const g = newGame('outcast')
  const base = { ...g, sceneId: 'ch4:ribs', hubId: 'deepcuts', chapterId: 'luminspire', flags: { ...g.flags, chapter3Done: true, maskedHere: true } } as GameState
  const notyet = { ...base, flags: { ...base.flags, maskedBeat: 'notyet' } } as GameState
  ok(visibleChoices(notyet).map((c) => c.id).join() === 'masked-wait', '"Not yet": Wait only')
  const w = applyEffect(notyet, row(notyet, 'masked-wait')!.effects)
  ok(w.flash === `${M.HAND_LINE}\n\n${M.NOT_YET}` && !w.flags.maskedHere, '"Not yet": the hand, then "Not yet."')
  ok(visibleChoices(base).map((c) => c.id).join() === 'masked-strike,masked-chase,masked-wait', 'random block: Strike, Chase, Wait')
  const mirror = { ...base, flags: { ...base.flags, maskedBeat: 'mirror' } } as GameState
  ok(visibleChoices(mirror).map((c) => c.id).join() === 'masked-strike,masked-chase,masked-wait', 'Ch2 mirror block: Strike, Chase, Wait')
}

// ── 3. No random sighting on the first scene after "Get up" ──
for (const door of DOORS) {
  let walked = 0
  for (let t = 0; t < 200; t++) {
    const g = newGame(door)
    let s = { ...g, ticks: t, flags: { ...g.flags, noMasked: undefined, sceneSteps: t, maskedStep: -99 } } as GameState
    // Walk the opening and, for the Vessel, the whole Crucible escape, taking each first open row.
    for (let i = 0; i < 6; i++) {
      const from = s.sceneId
      if (i > 0 && !from.startsWith('open:') && !M.OPENING_SCENES.has(from)) break
      const r = visibleChoices(s).find((c) => isChoiceOn(s, c.enable) && c.id !== 'masked-drop')
      if (!r) break
      const n = applyEffect({ ...s, flags: { ...s.flags, maskedStep: -99 } }, r.effects)
      ok(Number(n.flags.maskedSeen ?? 0) === Number(s.flags.maskedSeen ?? 0), `${door} t${t}: nothing of his on ${from} -> ${n.sceneId}`)
      walked++
      s = n
    }
  }
  ok(walked > 0, `${door}: walked the opening`)
}
ok(['thresh:crucible-rig', 'thresh:stairs', 'thresh:crucible-stairs', 'thresh:court-guard'].every((id) => M.OPENING_SCENES.has(id)), 'the Crucible escape counts as the first scene')

// ── 4. The mirror break-off: unchanged ──
{
  const g = chapterTwoFromCode('outcast')
  // v268 (Jeramie, t1354u): the Strike break-off now takes the 1 Health its card shows (6 -> 5). Guard rounds unchanged.
  for (const [move, hp, want] of [['enc-fight', 6, 5], ['enc-guard', 6, 3], ['enc-guard', 2, 1]] as const) {
    let s = { ...g, sceneId: 'ch2:o-stilts', hubId: null, chapterId: 'into-the-maw', sap: 6, health: hp, flags: { ...g.flags, ch2Started: true, maskedHere: true, maskedBeat: 'mirror' } } as GameState
    let f = applyEffect(s, row(s, 'masked-strike')!.effects)
    ok(!!f.flags.maskedMirror, 'mirror fight')
    let k = 0
    while (!f.flags.encounterDone && k++ < 8) f = applyEffect(f, row(f, move)!.effects)
    const out = applyEffect(f, row(f, 'enc-continue')!.effects)
    ok(out.health === want && !out.flags.downed, `mirror ${move} from ${hp}: Health ${out.health} (rule: ${want})`)
    s = out
  }
}

// ── 5. The Bleeding Room, freed ──
{
  const chained = vessel2('ch2:v-bleed')
  ok(bodyOf(chained).includes('A runner chained to a vein'), 'before: the room as written')
  for (const how of ['quiet', 'rite', 'force', 'hand'] as const) {
    const s = vessel2('ch2:v-bleed', { cupPassed: true }, { rusted_dagger: 1 })
    const fx = visibleChoices({ ...s, equipped: { weapon: 'rusted_dagger' }, heat: { ...s.heat, seekers: 0 } } as GameState).find((c) => c.id === how)
    const n = fx ? applyEffect(s, fx.effects) : { ...s, flags: { ...s.flags, vexFreed: true } }
    const body = bodyOf({ ...n, flash: undefined } as GameState)
    ok(!!n.flags.vexFreed && !/chain/i.test(body), `freed (${how}): no chains in the room's text`)
    ok(body.includes(BLEED_FREED_BODY), `freed (${how}): the room's own second paragraph`)
  }
  const src = readFileSync('src/game/content/intoTheMaw.ts', 'utf8')
  ok(src.includes(`The Hollow stares at the cup on your belt. 'They hung one of those on me once. I think. It didn't fill.'\`,`), 'the freed text is the existing line, not a new one')
}

// ── 6. End of Chapter Two: met earlier counts ──
{
  const sum = (f: Record<string, unknown>) => chapterTwoSummary(f, {})
  ok(sum({}).includes('Thalia: not met'), 'Thalia: never met still reads not met')
  for (const f of [{ metThalia: true }, { thaliaBelieves: true }, { thaliaKnows: true }]) ok(sum(f).includes('Thalia: met'), `Thalia met via ${Object.keys(f)[0]}`)
  ok(sum({ thaliaCalledOff: true, metThalia: true }).includes('Thalia: called off'), 'Thalia: a deal still reads as the deal')
  ok(sum({ metSybella: true }).includes('Sybella: met') && sum({ metSybella: true, sybellaBargain: true }).includes('Sybella: bargain struck'), 'Sybella')
  ok(sum({ metOssa: true }).includes('Ossa: met'), 'Ossa')
  ok(sum({ metMurch: true }).includes('Murch "The Socket": met') && sum({ metMurch: true, murchProtected: true }).includes('safe: vendor ahead'), 'Murch')
  ok(sum({ metKip: true }).includes('Kip and Mara: met') && sum({ metKip: true, kipFate: 'hands' }).includes('camp-hands'), 'Kip and Mara')
  ok(sum({ metKaelen: true }).includes(': met'), 'Kaelen (already right)')
  // Real walks: the Vessel's Court sets Thalia met; leaving Kip's ditch or Murch's bay sets them met.
  {
    const g = newGame('vessel')
    const s = { ...g, sceneId: 'thresh:court', hubId: 'threshold', flags: { ...g.flags, noMasked: true } } as GameState
    const out = visibleChoices(s).find((c) => c.effects?.goto && c.effects.goto !== 'thresh:court')
    const n = applyEffect(s, out!.effects)
    ok(!!n.flags.metThalia && sum(n.flags).includes('Thalia: met'), `Vessel: leaving the Court counts Thalia met (${n.sceneId})`)
  }
  for (const [door, scene, flag] of [['vessel', 'ch2:v-murch', 'metMurch'], ['prisoner', 'ch2:p-bays', 'metMurch'], ['outcast', 'ch2:o-strays', 'metMurch'], ['prisoner', 'ch2:ditch', 'metKip']] as const) {
    const g = chapterTwoFromCode(door)
    const s = { ...g, sceneId: scene, hubId: null, chapterId: 'into-the-maw', sap: 6, health: 6, flags: { ...g.flags, ch2Started: true, noMasked: true } } as GameState
    const out = visibleChoices(s).find((c) => c.effects?.goto && c.effects.goto !== scene && isChoiceOn(s, c.enable) && !c.effects.ambush)
    if (!out) { ok(false, `${scene}: a way out`); continue }
    const n = applyEffect(s, out.effects)
    ok(!!n.flags[flag], `${door}: leaving ${scene} counts ${flag} (${n.sceneId})`)
  }
}

// ── 7. The Relay stretch after the trail-runner's map ──
{
  const map = HUB_MAPS.barrow!
  const mk = (door: DoorId, sceneId: string, mapTaken: boolean): GameState => {
    const g = newGame(door)
    return { ...g, sceneId, hubId: 'barrow', chapterId: 'luminspire', sap: 6, health: 6, items: { ...g.items }, flash: undefined,
      flags: { ...g.flags, noMasked: true, chapter1Done: true, chapter2Done: true, ch2Started: true, ch3Started: true, ch3Stripped: true, ch3Out: true, ch3Waited: true, ch3SupplyOpen: true, ch3TentOpen: true, ch3VaultDone: true, barrowSeen: 'capture,trench,relay,siphon,wagon,supply,tent,crosshaven', ...(mapTaken ? { barrowMap: true } : {}) } } as GameState
  }
  const nameOf = (sceneId: string) => map.nodes.find((n) => n.sceneId === sceneId)?.name
  for (const door of DOORS) {
    for (const id of RELAY_STRETCH) {
      const after = mk(door, id, true)
      const rows = visibleChoices(after)
      const goes = new Set(rows.filter((c) => isChoiceOn(after, c.enable)).map((c) => c.effects?.goto).filter(Boolean))
      // Every road the look text names has an open button that walks it.
      for (const m of compassMoves(after)) ok(goes.has(m.sceneId), `${door} ${id}: "${m.dir}: ${m.name}" has a button after the map`)
      // Nothing lost against the scrap that was still drawing (same rows, minus none).
      const before = mk(door, id, false)
      const was = new Set(visibleChoices(before).filter((c) => isChoiceOn(before, c.enable)).map((c) => c.effects?.goto).filter(Boolean))
      for (const to of was) ok(goes.has(to), `${door} ${id}: the walk to ${to} survives the map`)
      // Existing wording only: "Walk to <place>" with the map's own place names.
      for (const r of rows.filter((c) => c.id.startsWith('walk-'))) ok(r.label === `Walk to ${nameOf(r.effects.goto!)}`, `${door} ${id}: ${r.label}`)
      ok(rows.some((c) => c.id !== 'look' && c.effects?.goto && isChoiceOn(after, c.enable)), `${door} ${id}: a way on besides Look around`)
    }
    // The reported screens.
    const wagon = mk(door, 'ch3:wagon', true)
    ok(['ch3:relay', 'ch3:supply'].every((to) => visibleChoices(wagon).some((c) => c.effects?.goto === to && isChoiceOn(wagon, c.enable))), `${door}: the Citadel Approach walks North to the Relay and South to the Supply Wagon`)
    const supply = mk(door, 'ch3:supply', true)
    ok(visibleChoices(supply).some((c) => c.effects?.goto === 'ch3:wagon' && isChoiceOn(supply, c.enable)), `${door}: the Supply Wagon walks back to the Citadel Approach`)
    const walked = applyEffect(wagon, visibleChoices(wagon).find((c) => c.effects?.goto === 'ch3:supply')!.effects)
    ok(walked.sceneId === 'ch3:supply' && walked.sap === wagon.sap - 1, `${door}: the walk costs its 1 Sap`)
  }
}

console.log(fails ? `v267: ${fails} FAILED of ${checks}` : `v267 ok (${checks} checks)`)
process.exit(fails ? 1 : 0)
