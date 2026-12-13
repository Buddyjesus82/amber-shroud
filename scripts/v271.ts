/**
 * v271: chapter-link rows on the Map sheet (Jeramie, t1375u / t1376u), and the Gear sheet off-hand name (t1378u).
 * Seam 1: Maw Rim (maw:rim) <-> Red Maw Approach (ch2:approach), after chapter1Done, chapter1EndSeen and ch2Started.
 * Seam 2: The Abyssal Ribs (ch2:ribs) <-> Supply Wagon (ch3:supply), after chapter2Done and ch3Out.
 * 2 Sap, Needs: 3 Sap. Road fight only on seam 1. Hidden while returnAt is set. No Causeway <-> Cut row.
 *   npx tsx scripts/v271.ts
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { applyEffect, isChoiceOn, visibleChoices } from '../src/game/engine.ts'
function realCp(s: GameState): GameState {
  return { ...s, checkpoint: undefined, flash: undefined } as GameState
}

import {
  CHAPTER_LINK_LOCK, LINK_BACK_RIBS, LINK_BACK_RIM, LINK_DOWN_APPROACH, LINK_ON_WAGON, chapterLink, chapterLinkShowsRim,
} from '../src/game/chapterLink.ts'
import type { DoorId, GameState } from '../src/game/types.ts'

let fails = 0
let checks = 0
const ok = (c: unknown, m: string) => { checks++; if (!c) { fails++; console.log('FAIL', m) } }
const DOORS: DoorId[] = ['prisoner', 'outcast', 'vessel']

function mk(door: DoorId, scene: string, hub: string | null, chapter: string | null, flags: Record<string, unknown>, sap = 6): GameState {
  const g = newGameSafe(door)
  return { ...g, door, sceneId: scene, hubId: hub, chapterId: chapter, sap, health: 6, hands: 3, flags: { ...g.flags, noMasked: true, ...flags } } as GameState
}
import { newGame } from '../src/game/engine.ts'
function newGameSafe(door: DoorId): GameState { return newGame(door) }

const clear = (s: GameState): GameState => ({ ...s, flash: undefined, flags: { ...s.flags, encounterHere: false, hunterHere: false, strayHunterHere: false, maskedHere: false } })
const kept = (s: GameState) => {
  const f = { ...s.flags } as Record<string, unknown>
  for (const k of ['encounterHere', 'hunterHere', 'strayHunterHere', 'maskedHere', 'encounterKind', 'roadFightSeen', 'encounterAt', 'huntQuiet', 'fightQuiet', 'sceneSteps', 'mapHere', 'rimRoadSeen', 'mawSeen', 'kaelenGap', 'kaelenPassing', 'kaelenHub',
    'encounterHp', 'encounterTerrain', 'encounterOpen', 'encounterPair', 'encounterController', 'ch2pSeen', 'ch2oSeen', 'ch2vSeen', 'barrowSeen', 'mapKnown']) delete f[k]
  return JSON.stringify({ flags: f, hands: s.hands, checkpoint: s.checkpoint ? { ...s.checkpoint, updatedAt: 0 } : null, items: s.items, heat: s.heat })
}

ok(readFileSync('src/version.ts', 'utf8').includes("'v273'") && readFileSync('public/sw.js', 'utf8').includes("'amber-shroud-v273'"), 'build v271')

// Locked lines, verbatim.
ok(LINK_DOWN_APPROACH === 'Walk down to the Approach.', 'label Rim -> Approach')
ok(LINK_BACK_RIM === 'Walk back to the Rim.', 'label Approach -> Rim')
ok(LINK_ON_WAGON === 'Walk on to the Supply Wagon.', 'label Ribs -> Wagon')
ok(LINK_BACK_RIBS === 'Walk back to the Abyssal Ribs.', 'label Wagon -> Ribs')
ok(CHAPTER_LINK_LOCK === 'Needs: 3 Sap.', 'sub / lock text')

const base2 = { chapter1Done: true, chapter1EndSeen: true, ch2Started: true }
const base3 = { ...base2, chapter2Done: true, ch3Started: true, ch3Stripped: true, ch3Out: true, ch3SupplyOpen: true }

for (const door of DOORS) {
  // ── Seam 1 rows ──
  const rim = mk(door, 'maw:rim', 'redmaw', 'into-the-maw', base2)
  const ap = mk(door, 'ch2:approach', null, 'into-the-maw', base2)
  const r1 = chapterLink(rim)
  const r2 = chapterLink(ap)
  ok(r1?.label === LINK_DOWN_APPROACH && r1.sub === 'Needs: 3 Sap.' && r1.effects.goto === 'ch2:approach' && r1.effects.sap === -2, `${door}: Rim row`)
  ok(r2?.label === LINK_BACK_RIM && r2.sub === 'Needs: 3 Sap.' && r2.effects.goto === 'maw:rim' && r2.effects.sap === -2, `${door}: Approach row`)
  ok(r1?.effects.homeRoad === true && r2?.effects.homeRoad === true, `${door}: seam 1 rolls like the return road`)
  ok(chapterLinkShowsRim(rim), `${door}: Rim sheet drawn in Chapter Two`)

  // Gates
  ok(!chapterLink(mk(door, 'maw:rim', 'redmaw', null, { chapter1Done: true, chapter1EndSeen: true })), `${door}: Rim shut before ch2Started`)
  ok(!chapterLink(mk(door, 'maw:rim', 'redmaw', null, { chapter1Done: true, ch2Started: true })), `${door}: Rim shut before chapter1EndSeen`)
  ok(!chapterLink(mk(door, 'ch2:approach', null, 'into-the-maw', { chapter1Done: true, chapter1EndSeen: true })), `${door}: Approach shut before ch2Started`)
  ok(!chapterLink(mk(door, 'maw:rim', 'redmaw', 'into-the-maw', { ...base2, returnAt: 'ch2:p-jaws' })), `${door}: Rim hidden while returnAt`)
  ok(!chapterLink(mk(door, 'ch2:approach', null, 'into-the-maw', { ...base2, returnAt: 'ch2:p-jaws' })), `${door}: Approach hidden while returnAt`)
  ok(!chapterLinkShowsRim(mk(door, 'maw:rim', 'redmaw', 'into-the-maw', { ...base2, returnAt: 'ch2:p-jaws' })), `${door}: mid-return Rim keeps its own sheet rule`)
  ok(!chapterLink(mk(door, 'maw:market', 'redmaw', 'into-the-maw', base2)), `${door}: not at the Bone Market`)
  ok(!chapterLink({ ...rim, flags: { ...rim.flags, encounterHere: true } }), `${door}: hidden in a fight`)

  // Costs / last-Sap rule
  ok(!isChoiceOn({ ...rim, sap: 2 }, r1!.enable) && !isChoiceOn({ ...rim, sap: 1 }, r1!.enable), `${door}: Rim row locked under 3 Sap`)
  ok(isChoiceOn({ ...rim, sap: 3 }, r1!.enable), `${door}: Rim row open at 3 Sap`)
  const at3 = applyEffect({ ...rim, sap: 3 }, r1!.effects)
  ok(at3.sceneId === 'ch2:approach' && at3.sap === 1, `${door}: 3 Sap -> Approach at 1 Sap (${at3.sceneId}, ${at3.sap})`)

  // Round trip, flags / checkpoint / hands unchanged, no returnAt
  const rimStart = { ...rim, checkpoint: realCp(rim) } as GameState
  const down = clear(applyEffect(rimStart, r1!.effects))
  ok(down.sceneId === 'ch2:approach' && down.hubId == null && down.chapterId === 'into-the-maw' && down.sap === 4, `${door}: Rim -> Approach lands (${down.sceneId}/${down.hubId}/${down.chapterId})`)
  ok(!down.flags.returnAt, `${door}: seam 1 does not set returnAt`)
  const backRow = chapterLink(down)
  ok(backRow?.label === LINK_BACK_RIM, `${door}: Approach offers the way back`)
  const up = clear(applyEffect(down, backRow!.effects))
  ok(up.sceneId === 'maw:rim' && up.hubId === 'redmaw' && up.chapterId === 'into-the-maw' && up.sap === 2, `${door}: Approach -> Rim lands (${up.sceneId}/${up.hubId})`)
  ok(kept(up) === kept(rimStart), `${door}: seam 1 round trip keeps flags, Hands, checkpoint`)
  ok(up.sceneId !== 'ch1:end', `${door}: no End of Chapter One card on the way back`)

  // Chapter 3 standing at the Rim side is not possible without returnAt in normal play; from Chapter 3 the Approach keeps luminspire.
  const ap3 = mk(door, 'ch2:approach', null, 'luminspire', { ...base3 })
  const l3 = chapterLink(ap3)
  if (l3) {
    const n = applyEffect(ap3, l3.effects)
    ok(n.sceneId === 'maw:rim' && n.chapterId === 'luminspire', `${door}: Chapter 3 Approach -> Rim keeps luminspire (${n.chapterId})`)
  }

  // ── Seam 2 rows ──
  const ribs = mk(door, 'ch2:ribs', null, 'luminspire', base3)
  const wagon = mk(door, 'ch3:supply', 'barrow', 'luminspire', base3)
  const s1 = chapterLink(ribs)
  const s2 = chapterLink(wagon)
  ok(s1?.label === LINK_ON_WAGON && s1.sub === 'Needs: 3 Sap.' && s1.effects.goto === 'ch3:supply' && s1.effects.sap === -2, `${door}: Ribs row`)
  ok(s2?.label === LINK_BACK_RIBS && s2.sub === 'Needs: 3 Sap.' && s2.effects.goto === 'ch2:ribs' && s2.effects.sap === -2, `${door}: Wagon row`)
  ok(!s1?.effects.homeRoad && !s2?.effects.homeRoad, `${door}: seam 2 never rolls a road fight`)
  ok(!chapterLink(mk(door, 'ch2:ribs', null, 'into-the-maw', { ...base2 })), `${door}: Ribs shut before chapter2Done`)
  ok(!chapterLink(mk(door, 'ch2:ribs', null, 'luminspire', { ...base3, ch3Out: false })), `${door}: Ribs shut before the wagon escape`)
  ok(!chapterLink(mk(door, 'ch3:supply', 'barrow', 'luminspire', { ...base3, ch3Out: false })), `${door}: Wagon shut before the escape`)
  ok(!chapterLink(mk(door, 'ch3:supply', 'barrow', 'luminspire', { ...base3, chapter2Done: false })), `${door}: Wagon shut before chapter2Done`)
  ok(!chapterLink(mk(door, 'ch3:capture', 'barrow', 'luminspire', base3)), `${door}: no row at the Exit`)
  ok(!chapterLink(mk(door, 'ch2:heart', null, 'luminspire', base3)), `${door}: no row at the Heart`)
  ok(!isChoiceOn({ ...wagon, sap: 2 }, s2!.enable) && isChoiceOn({ ...wagon, sap: 3 }, s2!.enable), `${door}: Wagon row Needs 3`)

  const ribsStart = { ...ribs, checkpoint: realCp(ribs) } as GameState
  const toWagon = clear(applyEffect(ribsStart, s1!.effects))
  ok(toWagon.sceneId === 'ch3:supply' && toWagon.hubId === 'barrow' && toWagon.chapterId === 'luminspire' && toWagon.sap === 4 && !toWagon.flags.encounterHere, `${door}: Ribs -> Wagon (${toWagon.sceneId}/${toWagon.hubId})`)
  const toRibs = clear(applyEffect(clear(wagon), s2!.effects))
  ok(toRibs.sceneId === 'ch2:ribs' && toRibs.hubId == null && toRibs.chapterId === 'luminspire' && toRibs.sap === 4 && !toRibs.flags.encounterHere, `${door}: Wagon -> shared Abyssal Ribs (${toRibs.sceneId}/${toRibs.hubId}/${toRibs.chapterId})`)
  const wagonStart = clear({ ...wagon, checkpoint: realCp(wagon) } as GameState)
  const away = clear(applyEffect(wagonStart, s2!.effects))
  const round = clear(applyEffect(away, chapterLink(away)!.effects))
  ok(away.sceneId === 'ch2:ribs' && away.checkpoint?.sceneId === wagonStart.checkpoint?.sceneId, `${door}: Wagon -> Ribs keeps the checkpoint (${away.checkpoint?.sceneId})`)
  ok(round.sceneId === 'ch3:supply' && kept(round) === kept(wagonStart), `${door}: seam 2 round trip keeps flags, Hands, checkpoint, strip`)
  ok(!toRibs.flags.returnAt && !round.flags.returnAt, `${door}: seam 2 does not set returnAt`)

  // Chapter 4: seam 2 still works and stays in Chapter 4 state.
  const ribs4 = mk(door, 'ch2:ribs', null, 'luminspire', { ...base3, chapter3Done: true })
  const n4 = applyEffect(ribs4, chapterLink(ribs4)!.effects)
  ok(n4.sceneId === 'ch3:supply' && n4.flags.chapter3Done, `${door}: seam 2 in Chapter 4 keeps chapter3Done`)

  // ── No paid Causeway <-> Cut row ──
  const cut = mk(door, 'ch3:ossuary', 'deepcuts', 'luminspire', { ...base3, chapter3Done: true })
  const causeway = mk(door, 'ch3:causeway', 'barrow', 'luminspire', { ...base3, chapter3Done: true, causewayCrossed: true })
  ok(!chapterLink(cut) && !chapterLink(causeway), `${door}: no chapter-link row at the Cut or the Causeway`)
  ok(visibleChoices(cut).some((c) => c.id === 'back-causeway' && c.label === 'Back up the causeway' && !(c.effects.sap ?? 0)), `${door}: free Back up the causeway stays`)

  // ── Ch2 end card cannot restart Chapter Three after it is done ──
  const end = mk(door, 'ch2:end', null, 'luminspire', base3)
  const cont = visibleChoices(end).find((c) => c.id === 'continue')
  if (cont) {
    const n = applyEffect(end, cont.effects)
    ok(n.sceneId === 'ch2:end', `${door}: Continue on the Chapter Two end card after chapter2Done stays put (${n.sceneId})`)
  }
  const endFirst = mk(door, 'ch2:end', null, 'into-the-maw', { ...base2 })
  const contFirst = visibleChoices(endFirst).find((c) => c.id === 'continue')
  if (contFirst) {
    const n = applyEffect(endFirst, contFirst.effects)
    ok(n.sceneId === 'ch3:capture' && n.flags.chapter2Done, `${door}: first-time Continue still starts Chapter Three`)
  }
}

// Seam 1 road fight can roll (like the return road); seam 2 never does, over many ticks.
let seam1Fights = 0
let seam2Fights = 0
for (const door of DOORS) {
  for (let t = 0; t < 60; t++) {
    const a = applyEffect({ ...mk(door, 'ch2:approach', null, 'into-the-maw', base2), ticks: t }, chapterLink(mk(door, 'ch2:approach', null, 'into-the-maw', base2))!.effects)
    if (a.flags.encounterHere) seam1Fights++
    const b = applyEffect({ ...mk('prisoner', 'maw:rim', 'redmaw', 'into-the-maw', base2), ticks: t }, chapterLink(mk(door, 'maw:rim', 'redmaw', 'into-the-maw', base2))!.effects)
    if (b.flags.encounterHere) seam1Fights++
    const c = applyEffect({ ...mk(door, 'ch3:supply', 'barrow', 'luminspire', base3), ticks: t }, chapterLink(mk(door, 'ch3:supply', 'barrow', 'luminspire', base3))!.effects)
    if (c.flags.encounterHere) seam2Fights++
    const d = applyEffect({ ...mk(door, 'ch2:ribs', null, 'luminspire', base3), ticks: t }, chapterLink(mk(door, 'ch2:ribs', null, 'luminspire', base3))!.effects)
    if (d.flags.encounterHere) seam2Fights++
  }
}
ok(seam1Fights > 0, `seam 1 rolls road fights sometimes (${seam1Fights})`)
ok(seam2Fights === 0, `seam 2 never rolls a road fight (${seam2Fights})`)

// Map sheet wiring
const sheet = readFileSync('src/components/MapSheet.tsx', 'utf8')
ok(sheet.includes('<ChapterLinkRow state={state} onChange={onChange} onClose={onClose} />'), 'Map sheet renders the footer row')
ok(readFileSync('src/game/returnRoad.ts', 'utf8').includes('if (chapterLinkShowsRim(state as GameState)) return true'), 'Rim sheet drawn in Chapter Two through the mid-return exception')
ok(sheet.includes("{chapterTwoLocked(state) && !map?.hubId.startsWith('ch2') && !midChapterAwayMap(state) ? ("), 'v184 backtrack condition unchanged')

// Gear: off hand shows the item's own name.
function walk(dir: string, out: string[] = []): string[] {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n)
    if (statSync(p).isDirectory()) walk(p, out)
    else if (/\.(tsx?|css|html)$/.test(n)) out.push(p)
  }
  return out
}
const hits = walk('src').filter((p) => readFileSync(p, 'utf8').includes('Parry Blade'))
ok(hits.length === 0, `'Parry Blade' no longer appears in src (${hits.join(', ')})`)
ok(readFileSync('src/components/InventorySheet.tsx', 'utf8').includes("slot === 'offhand' && item && item.offhand !== 'shield' ? 'Strike +1'"), 'off-hand Strike +1 unchanged')

if (fails) {
  console.log(`v271: ${fails} failed of ${checks}`)
  process.exit(1)
}
console.log(`v271 ok (${checks} checks)`)
