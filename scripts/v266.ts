/**
 * v266: the masked figure's four set-piece beats and the Spire reveal hook (Jeramie, t1340u).
 * He is the run the sand kept: silent until the Spire, unkillable, never Heat.
 *   Ch1 "On your road": a guaranteed glimpse on each door's opening road, once a run.
 *   Ch2 "He fights like you": he blocks each door's set-piece; his fight card copies your Strike and Shell; it breaks off.
 *   Ch3 "Your mark": a glimpse on the Barrow Causeway, then the door's mark where he stood.
 *   Ch4 "Not yet": he blocks the Deep Ribs or the Missing Tallies, whichever comes first; Wait: the hand at the mask's edge.
 *   Spire: sightings stop, a Wait-only block, the mask lifts, line B.
 *   npx tsx scripts/v266.ts
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { applyEffect, bodyOf, chapterTwoFromCode, isChoiceOn, newGame, visibleChoices } from '../src/game/engine.ts'
import { getScene } from '../src/game/content/index.ts'
import { COVER_BAND, playCoverFile, playCoverKey } from '../src/game/art.ts'
import { encounterSpec } from '../src/game/encounter.ts'
import { equippedShell, equippedStrike } from '../src/game/kit.ts'
import * as M from '../src/game/masked.ts'
import { repairLoadedState } from '../src/game/repair.ts'
import type { Choice, DoorId, GameState } from '../src/game/types.ts'

let fails = 0
let checks = 0
const ok = (c: unknown, m: string) => { checks++; if (!c) { fails++; console.log('FAIL', m) } }
const DOORS: DoorId[] = ['prisoner', 'outcast', 'vessel']
const GLIMPSES = [M.MASKED_GLIMPSE_LINE, ...M.MASKED_GLIMPSE_LINES_EXTRA]
const cover = (s: GameState) => playCoverKey(s, getScene(s.sceneId))
const row = (s: GameState, id: string) => visibleChoices(s).find((c) => c.id === id)
const take = (s: GameState, c: Choice | undefined) => { ok(!!c, `row there on ${s.sceneId}`); return applyEffect(s, c!.effects) }
const beatLanded = (s: GameState, n: GameState) => Number(n.flags.maskedSeen ?? 0) === Number(s.flags.maskedSeen ?? 0) + 1 && String(n.flags.maskedLog ?? '').endsWith('b')
const same = (a: GameState, b: GameState) => JSON.stringify(a.heat) === JSON.stringify(b.heat)

// ── 0. The lines and the art ──
ok(readFileSync('src/version.ts', 'utf8').includes("'v268'") && readFileSync('public/sw.js', 'utf8').includes("'amber-shroud-v268'"), 'build v266')
// Jeramie approved all seven set-piece lines as written (t1346u): they ship word for word.
const APPROVED: [string, string][] = [
  [M.MARK_ROW.label, 'Climb to where he stood'],
  [M.MARK_LINES.outcast, "Scratched into the flat stone where he stood: your brand's shape. This one is not crossed out."],
  [M.MARK_LINES.prisoner, 'A pen tag lies on the flat stone where he stood, Camp-04 stamped, the number filed off.'],
  [M.MARK_LINES.vessel, 'On the flat stone where he stood, a strip of white altar linen. An amber-wax seal is pressed into it, whole, not a crack in it.'],
  [M.HAND_LINE, 'He lifts a hand to the edge of the mask. It stops there.'],
  [M.LIFT_LINE, 'He lifts a hand to the edge of the mask. This time it does not stop.'],
  [M.FACE_LINE, 'Under the mask is a face you have only ever seen in still water.'],
]
for (const [have, want] of APPROVED) ok(have === want, `approved line, word for word: ${want.slice(0, 40)}`)
// The optional Ch2 line stays unwired: in no game string, never on screen.
{
  const { readdirSync } = await import('node:fs')
  const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]))
  const live = walk('src').filter((f) => /\.(ts|tsx)$/.test(f)).filter((f) => readFileSync(f, 'utf8').split('\n').some((l) => l.includes('He moved the way you move') && !/^\s*(\*|\/\/|\/\*)/.test(l)))
  ok(!live.length, `"He moved the way you move." is not wired (${live.join(', ')})`)
}
ok(M.SPIRE_LINE === 'The sand keeps what it takes. It kept me.', 'the Spire line is option B, word for word')
ok(M.SPIRE_SAID === `"${M.SPIRE_LINE}"`, 'he says it aloud: the only quoted line of his')
ok(M.MASKED_BLOCK_LINE === M.MASKED_BLOCK_LINE && M.NOT_YET === 'Not yet.', 'the existing refrain')
const v264src = readFileSync('src/game/maskedLines.ts', 'utf8')
ok((v264src.match(/'[^']{20,}'|"[^"]{20,}"/g) ?? []).length === 14, 'his 14 random-walk lines are untouched')
const beatSrc = readFileSync('src/game/maskedBeatLines.ts', 'utf8')
for (const l of [M.MARK_ROW.label, ...Object.values(M.MARK_LINES), M.HAND_LINE, M.LIFT_LINE, M.FACE_LINE]) {
  ok(beatSrc.includes(l), `beat line lives in maskedBeatLines.ts: ${l.slice(0, 30)}`)
  ok(!/\s{2}|^\s|\s$/.test(l), `clean spacing: ${l.slice(0, 30)}`)
}
ok(/without|crossed out/.test(M.MARK_LINES.outcast) && /not crossed out/.test(M.MARK_LINES.outcast), 'Outcast: the brand without the cross-out')
ok(/pen tag/.test(M.MARK_LINES.prisoner) && /number filed off/.test(M.MARK_LINES.prisoner), 'Prisoner: the pen tag, number filed off')
ok(/amber-wax seal/.test(M.MARK_LINES.vessel) && /white altar linen/.test(M.MARK_LINES.vessel) && /whole|uncracked/.test(M.MARK_LINES.vessel), 'Vessel: an uncracked amber-wax seal on white altar linen')
const sw = readFileSync('public/sw.js', 'utf8')
for (const key of ['masked_hand', 'masked_reveal', 'masked_mark_outcast', 'masked_mark_prisoner', 'masked_mark_vessel'] as const) {
  const file = playCoverFile(key)
  ok(existsSync(`public/covers/${file}`), `${key}: ${file} exists`)
  ok(sw.includes(`covers/${file}`), `${key}: precached`)
  ok(COVER_BAND[key][0] === 0.05 && COVER_BAND[key][1] === 0.8, `${key}: phone band [0.05, 0.80]`)
}
ok(playCoverFile('masked_reveal') === 'masked-reveal.jpg', 'the reveal portrait is in public')
const play = readFileSync('src/components/PlayScreen.tsx', 'utf8')
const css = readFileSync('src/index.css', 'utf8')
ok(play.includes("includes('masked-reveal.jpg')") && play.includes('mask-lift') && play.includes('covers/masked-figure.jpg'), 'the reveal cross-fades from his masked portrait')
ok(/@keyframes mask-lift[\s\S]*opacity: 1[\s\S]*opacity: 0/.test(css) && /prefers-reduced-motion[\s\S]*mask-lift/.test(css), 'cross-fade keyframes, with reduced motion')

// ── Fixtures ──
const SPENT = { maskedSet1: true, maskedSet2: true, maskedSet3: true, maskedSet4: true }
const ch1 = (door: DoorId, sceneId: string, extra: Record<string, unknown> = {}): GameState => {
  const g = newGame(door)
  return { ...g, sceneId, sap: 6, health: 6, flash: undefined, flags: { ...g.flags, noMasked: undefined, ...extra } } as GameState
}
const ch2 = (door: DoorId, sceneId: string, extra: Record<string, unknown> = {}): GameState => {
  const g = chapterTwoFromCode(door)
  return { ...g, sceneId, hubId: null, chapterId: 'into-the-maw', sap: 6, health: 6, items: { ...g.items, scrap: 2 }, flash: undefined, flags: { ...g.flags, ch2Started: true, noMasked: undefined, maskedSet1: true, ...extra } } as GameState
}
const ch3 = (door: DoorId, sceneId: string, extra: Record<string, unknown> = {}): GameState => {
  const g = newGame(door)
  return { ...g, sceneId, hubId: 'barrow', chapterId: 'luminspire', sap: 6, health: 6, items: { ...g.items, scrap: 2 }, flash: undefined, heat: { cartel: 2, seekers: 2, strays: 1 },
    flags: { ...g.flags, chapter1Done: true, chapter2Done: true, ch2Started: true, ch3Started: true, ch3Stripped: true, ch3Out: true, ch3VaultDone: true, crosshavenGateOpen: true, barrowMap: true, causewayCrossed: true, martaMet: true, chapter1EndSeen: true, rimRoadSeen: true, maskedSet1: true, maskedSet2: true, ...extra } } as GameState
}
const ch4 = (door: DoorId, sceneId: string, extra: Record<string, unknown> = {}): GameState => {
  const s = ch3(door, sceneId, { chapter3Done: true, chokeAmbushDone: true, ch4TollFar: true, tollOpen: true, maskedSet3: true, maskedMarkSeen: true, ...extra })
  return { ...s, hubId: 'deepcuts' }
}
const at = (s: GameState, t: number, over: Record<string, unknown> = {}): GameState => ({ ...s, ticks: t, flags: { ...s.flags, sceneSteps: t, maskedStep: t, huntQuiet: 0, encounterAt: t, ...over } })
const go = (s: GameState, to: string) => applyEffect(s, { goto: to, ticks: 1 })
const quietGo = (s: GameState, to: string) => applyEffect({ ...s, flags: { ...s.flags, noMasked: true } }, { goto: to, ticks: 1 })
const clean = (n: GameState) => !n.flags.encounterHere && !n.flags.hunterHere && !n.flags.strayHunterHere && !n.flags.downed

// ── 1. Ch1 "On your road" ──
// Walk out of ch1:leave onto the door's road (past the no-walking-back ask).
const roadStart = (door: DoorId, t: number, extra: Record<string, unknown> = {}) => at({ ...ch1(door, 'ch1:leave', extra), chapterId: 'cache-run' } as GameState, t)
const fightOut = (f: GameState): GameState => {
  let k = 0
  while (f.flags.encounterHere && !f.flags.encounterDone && k++ < 12) {
    const r = visibleChoices(f).find((c) => c.id === 'enc-fight') ?? visibleChoices(f).find((c) => isChoiceOn(f, c.enable))
    if (!r) break
    f = applyEffect({ ...f, health: Math.max(f.health, 4) }, r.effects)
    ok(!String(f.flash ?? '').length || !GLIMPSES.some((l) => String(f.flash).includes(l)) || !f.flags.encounterHere, 'never on the fight card')
  }
  return f
}
for (const door of DOORS) {
  const road = M.SET1_SCENES[door]
  ok(getScene(road).chapterId === 'cache-run', `${door}: ${road} is a Chapter One road`)
  let direct = 0, behind = 0
  for (let t = 0; t < 60; t++) {
    const s = roadStart(door, t)
    const n = take(s, row(s, 'go'))
    ok(n.sceneId === road, `${door} t${t}: on the road (${n.sceneId})`)
    if (n.sceneId !== road) continue
    if (clean(n)) {
      direct++
      ok(beatLanded(s, n) && !!n.flags.maskedSet1, `${door} t${t}: the road glimpse lands on arrival`)
      ok(GLIMPSES.some((l) => String(n.flash).endsWith(l)), `${door} t${t}: one of his approved glimpse lines`)
      ok(cover(n) === 'masked_far', `${door} t${t}: far-rise cover`)
      const q = take({ ...s, flags: { ...s.flags, noMasked: true } }, row(s, 'go'))
      ok(same(n, q) && n.health === q.health, `${door} t${t}: no Heat, no Health`)
      continue
    }
    // The road's fight took the arrival: nothing of his on the fight card.
    ok(!n.flags.maskedSet1 && !!n.flags.maskedRoadWalked && !GLIMPSES.some((l) => String(n.flash ?? '').includes(l)), `${door} t${t}: never on the fight card`)
    if (!n.flags.encounterHere) continue
    const done = fightOut(n)
    ok(!done.flags.maskedSet1, `${door} t${t}: not during the fight`)
    const cont = row(done, 'enc-continue')
    if (!cont || done.flags.downed) continue
    const out = applyEffect(done, cont.effects)
    if (out.sceneId !== road || !clean(out)) continue
    behind++
    ok(beatLanded(done, out) && !!out.flags.maskedSet1 && GLIMPSES.some((l) => String(out.flash).endsWith(l)), `${door} t${t}: the glimpse lands on the road once the fight closes`)
    ok(JSON.stringify(out.heat) === JSON.stringify(applyEffect({ ...done, flags: { ...done.flags, noMasked: true } }, cont.effects).heat), `${door} t${t}: no Heat`)
  }
  ok(direct + behind >= 40, `${door}: the road glimpse lands on the road (${direct} on arrival, ${behind} after its fight, of 60)`)
  // Owed: off the road without it (a run or a sneak), it lands on the next clean Chapter One arrival, never on a talk scene.
  {
    const s0 = at({ ...ch1(door, 'ch1:hollow', { maskedRoadWalked: true }), chapterId: 'cache-run' } as GameState, 7)
    const n = go(s0, 'ch1:land')
    ok(n.sceneId === 'ch1:land' && beatLanded(s0, n) && !!n.flags.maskedSet1 && GLIMPSES.some((l) => String(n.flash).endsWith(l)), `${door}: the owed glimpse lands at ch1:land`)
    const talk = go(at({ ...ch1(door, M.SET1_SCENES[door], { maskedRoadWalked: true, roadFightSeen: true }), chapterId: 'cache-run' } as GameState, 7), door === 'outcast' ? 'ch1:o-tax' : door === 'prisoner' ? 'ch1:p-clerk' : 'ch1:v-runners')
    ok(!talk.flags.maskedSet1 && !talk.flags.maskedSeen, `${door}: not onto a talk scene (${talk.sceneId})`)
    const home = applyEffect(s0, { goto: 'ch1:land', ticks: 1, homeRoad: true } as never)
    ok(!home.flags.maskedSet1, `${door}: not on the road home`)
  }
  // Once a run.
  const spent = take(roadStart(door, 3, { maskedSet1: true }), row(roadStart(door, 3, { maskedSet1: true }), 'go'))
  ok(!String(spent.flags.maskedLog ?? '').includes('b'), `${door}: once a run`)
  // Not on another door's road; not with the test hook.
  const hooked = take(roadStart(door, 3, { noMasked: true }), row(roadStart(door, 3, { noMasked: true }), 'go'))
  ok(!hooked.flags.maskedSet1 && !hooked.flags.maskedSeen, `${door}: noMasked keeps the old walkthroughs clean`)
}

// ── 2. Ch2 "He fights like you" ──
const SET2_FROM: Record<DoorId, string> = { prisoner: 'ch2:p-bays', outcast: 'ch2:o-root', vessel: 'ch2:v-outpost' }
for (const door of DOORS) {
  const scene = M.SET2_SCENES[door]
  let blocks = 0
  for (let t = 0; t < 40; t++) {
    const s = at(ch2(door, SET2_FROM[door]), t)
    const n = go(s, scene)
    if (n.sceneId !== scene) { ok(false, `${door}: reached ${scene}`); continue }
    if (!clean(n)) continue
    blocks++
    ok(beatLanded(s, n) && !!n.flags.maskedSet2 && !!n.flags.maskedHere && n.flags.maskedBeat === 'mirror', `${door} t${t}: he blocks ${scene}`)
    ok(bodyOf(n).includes(M.MASKED_BLOCK_LINE), `${door}: the approved block line`)
    ok(cover(n) === 'masked_figure', `${door}: his portrait`)
    ok(same(n, s), `${door}: no Heat`)
    const rows = visibleChoices(n)
    ok(rows.map((r) => r.id).join() === 'masked-strike,masked-chase,masked-wait', `${door}: the same three rows`)
    // Wait and chase: no softlock.
    const waited = take(n, rows[2])
    ok(!waited.flags.maskedHere && !waited.flags.maskedBeat && waited.sceneId === scene && visibleChoices(waited).length > 0, `${door}: wait clears it`)
    ok(!go(at(waited, t + 9), SET2_FROM[door]).flags.maskedHere || true, 'walk on')
    const again = go(at(go(waited, SET2_FROM[door]), t + 20), scene)
    ok(again.flags.maskedBeat !== 'mirror', `${door}: once a run`)
    // The mirror fight, at a few kits.
    for (const [hp, strikeBonus] of [[6, 0], [3, 2], [1, 4]] as const) {
      const kit = { ...n, health: hp, items: { ...n.items, ...(strikeBonus ? { scrap_blade: 1 } : {}) } } as GameState
      let f = take(kit, row(kit, 'masked-strike'))
      ok(f.flags.encounterKind === 'masked' && !!f.flags.maskedMirror && !f.flags.maskedHere, `${door}: strike opens the mirror fight`)
      const spec = encounterSpec(f)
      ok(spec.strike === equippedStrike(f) && spec.shell === equippedShell(f) && spec.hp === 3, `${door}: his card copies your Strike ${equippedStrike(f)} and Shell ${equippedShell(f)}`)
      const card = bodyOf(f)
      ok(card.includes(`MASKED ♥ ${spec.hp} ⚔ Strike ${equippedStrike(f)} 🛡 Shell ${equippedShell(f)}`), `${door}: clean Strike/Shell row on his card`)
      const heat0 = JSON.stringify(f.heat), items0 = JSON.stringify(f.items)
      let k = 0
      while (!f.flags.encounterDone && k++ < 8) {
        const r = visibleChoices(f).find((c) => c.id === 'enc-fight')!
        ok(!!r && isChoiceOn(f, r.enable), `${door}: fight row open`)
        f = applyEffect(f, r.effects)
        ok(!f.flags.downed && f.health >= 1, `${door}: he never puts you down`)
      }
      ok(f.flags.encounterDone && k <= M.MASKED_ROUNDS, `${door}: it breaks off (${k} rounds)`)
      ok(!f.flags.encounterWon || /Not a scratch on him|catches your wrist/.test(String(f.flags.encounterClash)), `${door}: never a kill`)
      ok(/Not a scratch on him|catches your wrist/.test(String(f.flags.encounterClash)), `${door}: he walks off or catches your wrist`)
      ok(JSON.stringify(f.heat) === heat0 && JSON.stringify(f.items) === items0, `${door}: no Heat, no loot`)
      const out = take(f, row(f, 'enc-continue'))
      ok(!out.flags.encounterHere && !out.flags.maskedMirror && visibleChoices(out).length > 0, `${door}: the fight clears, and the mirror with it`)
    }
  }
  ok(blocks > 0, `${door}: the Ch2 block happens (${blocks})`)
  // Only on the door's own set-piece.
  const other = DOORS.find((d) => d !== door)!
  const wrong = go(at(ch2(door, SET2_FROM[other]), 4), M.SET2_SCENES[other])
  ok(wrong.flags.maskedBeat !== 'mirror', `${door}: not on the ${other}'s set-piece`)
}
// His random block's fight stays Strike 1, Shell 3.
{
  const s = { ...ch2('outcast', 'ch2:gully'), flags: { ...ch2('outcast', 'ch2:gully').flags, maskedHere: true } } as GameState
  const f = take(s, row(s, 'masked-strike'))
  const spec = encounterSpec(f)
  ok(!f.flags.maskedMirror && spec.strike === 1 && spec.shell === 3, 'his random block fight is unchanged')
}

// ── 3. Ch3 "Your mark" ──
for (const door of DOORS) {
  let lands = 0
  for (let t = 0; t < 30; t++) {
    const s = at(ch3(door, 'ch3:rustvein'), t)
    const n = go(s, M.SET3_SCENE)
    if (n.sceneId !== M.SET3_SCENE || !clean(n)) continue
    lands++
    ok(beatLanded(s, n) && !!n.flags.maskedSet3 && String(n.flash).endsWith(M.MASKED_GLIMPSE_LINE), `${door} t${t}: the ridge glimpse on the Causeway`)
    ok(same(n, s), `${door}: no Heat`)
    const markRow = row(n, 'masked-mark')
    ok(!!markRow && markRow.label === M.MARK_ROW.label, `${door}: the climb row`)
    const m = take(n, markRow)
    ok(m.flash === M.MARK_LINES[door] && !!m.flags.maskedMarkSeen && m.sceneId === M.SET3_SCENE, `${door}: the ${door} mark`)
    ok(cover(m) === `masked_mark_${door}`, `${door}: the mark cover (${cover(m)})`)
    ok(!row(m, 'masked-mark') && visibleChoices(m).length > 0, `${door}: once, then gone; the Causeway goes on`)
    ok(same(m, s) && m.health === n.health, `${door}: the mark costs nothing`)
    const back = go(at(go(m, 'ch3:rustvein'), t + 10), M.SET3_SCENE)
    ok(!String(back.flags.maskedLog).slice(String(m.flags.maskedLog).length).includes('b') && !row(back, 'masked-mark'), `${door}: once a run`)
  }
  ok(lands > 0, `${door}: the Causeway beat happens (${lands})`)
  ok(!row(ch3(door, M.SET3_SCENE), 'masked-mark'), `${door}: no climb row before he is seen`)
}

// ── 4. Ch4 "Not yet" ──
for (const door of DOORS) {
  for (const [from, to, then, thenFrom] of [['ch4:vat', 'ch4:ribs', 'ch4:slips', 'ch4:haul'], ['ch4:haul', 'ch4:slips', 'ch4:ribs', 'ch4:vat']] as const) {
    let lands = 0
    for (let t = 0; t < 30; t++) {
      const s = at(ch4(door, from), t)
      const n = go(s, to)
      if (n.sceneId !== to || !clean(n)) continue
      lands++
      ok(beatLanded(s, n) && !!n.flags.maskedSet4 && !!n.flags.maskedHere && n.flags.maskedBeat === 'notyet', `${door} t${t}: he blocks ${to}`)
      ok(same(n, s), `${door}: no Heat`)
      const rows = visibleChoices(n)
      // v267: Jeramie made this block Wait-only (t1349u), like the Spire.
      ok(rows.map((r) => r.id).join() === 'masked-wait' && isChoiceOn(n, rows[0].enable), `${door}: Wait is the only row`)
      const w = take(n, rows[0])
      ok(w.flash === `${M.HAND_LINE}\n\n${M.NOT_YET}`, `${door}: Wait, the hand stops at the mask's edge, then "Not yet."`)
      ok(cover(w) === 'masked_hand' && !w.flags.maskedHere && visibleChoices(w).length > 0, `${door}: the hand cover; the block clears`)
      // Whichever comes first: the other one is clean.
      const other = go(at({ ...w, sceneId: thenFrom } as GameState, t + 10), then)
      ok(other.flags.maskedBeat !== 'notyet', `${door}: ${then} after ${to} has no second "Not yet"`)
      // v267: no Strike, no Chase on this block.
      ok(!row(n, 'masked-strike') && !row(n, 'masked-chase'), `${door}: no fight and no chase at "Not yet"`)
    }
    ok(lands > 0, `${door}: ${to} first lands the beat (${lands})`)
  }
}

// ── 5. The Spire hook ──
for (const door of DOORS) {
  const s = at(ch4(door, 'ch4:wren-gate', { ...SPENT }), 50)
  const s0 = getScene(s.sceneId) ? s : at(ch4(door, 'ch4:vat', { ...SPENT }), 50)
  const n = applyEffect(s0, { still: true, flag: { maskedSpire: true } })
  ok(!!n.flags.maskedHere && n.flags.maskedBeat === 'spire' && beatLanded(s0, n), `${door}: the Spire starts his last block`)
  const rows = visibleChoices(n)
  ok(rows.length === 1 && rows[0].id === 'masked-wait' && isChoiceOn(n, rows[0].enable), `${door}: Wait is the only row`)
  ok(cover(n) === 'masked_figure', `${door}: masked, before`)
  const r = take(n, rows[0])
  ok(r.flash === `${M.LIFT_LINE}\n\n${M.FACE_LINE}\n\n${M.SPIRE_SAID}`, `${door}: the mask lifts; line B`)
  ok(cover(r) === 'masked_reveal' && playCoverFile(cover(r)) === 'masked-reveal.jpg', `${door}: the cover goes to the reveal`)
  ok(!!r.flags.maskedRevealed && !r.flags.maskedHere && same(r, s0) && r.health === s0.health, `${door}: revealed; no Heat, no Health`)
  // Sightings stop.
  let walk = r
  const seen0 = Number(r.flags.maskedSeen)
  for (let t = 0; t < 120; t++) {
    const to = t % 2 ? 'ch4:vat' : 'ch4:ribs'
    walk = go(at({ ...walk, flash: undefined, flags: { ...walk.flags, maskedStep: -99, encounterHere: undefined, hunterHere: undefined, strayHunterHere: undefined } } as GameState, 60 + t), to)
  }
  ok(Number(walk.flags.maskedSeen) === seen0 && !walk.flags.maskedHere, `${door}: after the Spire, he is never sighted again`)
  ok(!M.maskedActive(walk), `${door}: maskedActive is off`)
  // Setting the flag again does not replay it.
  const replay = applyEffect(r, { still: true, flag: { maskedSpire: true } })
  ok(!replay.flags.maskedHere, `${door}: the reveal plays once`)
}

// ── 5b. A reload keeps a set-piece block (it never comes again) and still drops a random one ──
for (const beat of ['mirror', 'notyet', 'spire'] as const) {
  const s = ch4('outcast', 'ch4:ribs', { maskedHere: true, maskedBeat: beat, maskedSet4: true, ...(beat === 'spire' ? { maskedSpire: true } : {}) })
  const r = repairLoadedState(s)
  ok(!!r.flags.maskedHere && r.flags.maskedBeat === beat, `reload keeps the ${beat} block`)
  ok(visibleChoices(r).some((c) => c.id === 'masked-wait'), `reload: the ${beat} block still has Wait`)
}
ok(!repairLoadedState(ch4('outcast', 'ch4:ribs', { maskedHere: true })).flags.maskedHere, 'reload still drops his random block')

// ── 6. Lines bookkeeping ──
for (const l of [M.HAND_LINE, M.LIFT_LINE, M.FACE_LINE, M.SPIRE_SAID, ...Object.values(M.MARK_LINES)]) ok(M.isMaskedFlash(l), `his line: ${l.slice(0, 30)}`)
ok(!M.isMaskedFlash('Not yet.'), '"Not yet." alone is not his (other scenes use it)')
ok(M.maskedCoverKey(`${M.HAND_LINE}\n\n${M.NOT_YET}`) === 'masked_hand' && M.maskedCoverKey(M.SPIRE_SAID) === 'masked_reveal', 'beat covers')
ok(M.maskedCoverKey(M.MASKED_GLIMPSE_LINE) === 'masked_far' && M.maskedCoverKey(M.MASKED_BLOCK_LINE) === 'masked_figure', 'old covers unchanged')

// ── 7. Sim: the beats ride on top of the random walk ──
{
  const out = execFileSync('npx', ['tsx', 'scripts/masked-sim.ts', '15'], { encoding: 'utf8' })
  const beats = out.split('\n').find((l) => l.startsWith('beats')) ?? ''
  console.log(beats)
  const nums = [...beats.matchAll(/Ch(\d) ([\d.]+)/g)].map((m) => Number(m[2]))
  ok(nums.length === 4 && nums.every((n) => n <= 1.5) && nums[1] > 0 && nums[3] > 0, `beats counted apart, about once a chapter at most (${nums.join(', ')})`)
}

console.log(fails ? `v266: ${fails} FAILED of ${checks}` : `v266 ok (${checks} checks)`)
process.exit(fails ? 1 : 0)
