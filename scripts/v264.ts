/**
 * v264: the masked figure walks Chapters 2, 3 and 4 with his same rules (Jeramie: he is the player's own character, a
 * mystery until the Spire). Same roll, same gap, quiet on talk/job/shop scenes, the 1-in-4 hunt stop, a fight he never
 * loses or wins, no Heat, the Scrap swap once a run, only his existing lines and two covers. Per-chapter odds keep a run
 * near 8-11 sightings.
 *   npx tsx scripts/v264.ts
 */
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { applyEffect, chapterTwoFromCode, isChoiceOn, newGame, visibleChoices } from '../src/game/engine.ts'
import { allSceneIds, getScene } from '../src/game/content/index.ts'
import { playCoverKey } from '../src/game/art.ts'
import * as M from '../src/game/masked.ts'
import type { DoorId, GameState } from '../src/game/types.ts'

let fails = 0
let checks = 0
const ok = (c: unknown, m: string) => { checks++; if (!c) { fails++; console.log('FAIL', m) } }
const DOORS: DoorId[] = ['prisoner', 'outcast', 'vessel']

const LINES = [
  M.MASKED_GLIMPSE_LINE, ...M.MASKED_GLIMPSE_LINES_EXTRA, M.MASKED_BOOTS_LINE, M.MASKED_FLAKE_LINE, M.MASKED_DROP_LINE, M.MASKED_BLOCK_LINE,
  M.MASKED_INTERRUPT_LINE, M.MASKED_TOLL_LINE, M.MASKED_STRIKE_LINE, M.MASKED_WALKS_OFF_LINE, M.MASKED_CHASE_LINE, M.MASKED_WAIT_LINE, M.MASKED_TAKE_DROP_LINE,
]

// ── 0. Numbers and lines: nothing new ──
ok(M.MASKED_ODDS === 2 && M.MASKED_GAP === 2 && M.MASKED_INTERRUPT_ODDS === 4 && M.MASKED_ROUNDS === 3 && M.MASKED_WALKS === 'whole-run', 'his rules are unchanged')
ok(M.MASKED_CHAPTER_ODDS.join() === '2,5,10,10', `per-chapter odds (${M.MASKED_CHAPTER_ODDS.join()})`)
ok(M.MASKED_CHAPTER_ODDS[0] === M.MASKED_ODDS, 'Chapter One keeps the old 1 in 2')
const src = readFileSync('src/game/maskedLines.ts', 'utf8')
ok((src.match(/'[^']{20,}'|"[^"]{20,}"/g) ?? []).length === 14, 'still exactly his 14 lines')
ok(LINES.length === 14 && new Set(LINES).size === 14, 'his 14 lines, each once')
const sw = readFileSync('public/sw.js', 'utf8')
ok(sw.includes('covers/masked-figure.jpg') && sw.includes('covers/masked-far.jpg'), 'his two covers precached')

// ── Fixtures ──
const ch2 = (door: DoorId, sceneId: string, extra: Record<string, unknown> = {}): GameState => {
  const g = chapterTwoFromCode(door)
  return { ...g, sceneId, hubId: null, chapterId: 'into-the-maw', sap: 6, health: 6, items: { ...g.items, scrap: 2 }, flash: undefined, flags: { ...g.flags, ch2Started: true, noMasked: undefined, ...extra } } as GameState
}
const ch3 = (door: DoorId, sceneId: string, extra: Record<string, unknown> = {}): GameState => {
  const g = newGame(door)
  return { ...g, sceneId, hubId: 'barrow', chapterId: 'luminspire', sap: 6, health: 6, items: { ...g.items, scrap: 2 }, flash: undefined, heat: { cartel: 2, seekers: 2, strays: 1 },
    flags: { ...g.flags, chapter1Done: true, chapter2Done: true, ch2Started: true, ch3Started: true, ch3Stripped: true, ch3Out: true, ch3VaultDone: true, crosshavenGateOpen: true, barrowMap: true, causewayCrossed: true, martaMet: true, chapter1EndSeen: true, rimRoadSeen: true, ...extra } } as GameState
}
const ch4 = (door: DoorId, sceneId: string, extra: Record<string, unknown> = {}): GameState => {
  const s = ch3(door, sceneId, { chapter3Done: true, chokeAmbushDone: true, ch4TollFar: true, tollOpen: true, ...extra })
  return { ...s, hubId: 'deepcuts' }
}
const at = (s: GameState, t: number, over: Record<string, unknown> = {}): GameState => ({ ...s, ticks: t, flags: { ...s.flags, sceneSteps: t, maskedStep: -99, huntQuiet: 0, encounterAt: t, ...over } })
const arrive = (s: GameState, to: string, t: number, over: Record<string, unknown> = {}) => {
  const base = at(s, t, over)
  return { s: base, n: applyEffect(base, { goto: to, ticks: 1 }), quiet: applyEffect({ ...base, flags: { ...base.flags, noMasked: true } }, { goto: to, ticks: 1 }) }
}
const sighted = (s: GameState, n: GameState) => Number(n.flags.maskedSeen ?? 0) > Number(s.flags.maskedSeen ?? 0)

// Paths with plain ground on both ends: [maker, from, to].
type Leg = [(d: DoorId, id: string, x?: Record<string, unknown>) => GameState, string, string]
const LEGS: Record<number, Leg[]> = {
  2: [[ch2, 'ch2:approach', 'ch2:gully'], [ch2, 'ch2:irongut', 'ch2:ribs'], [ch2, 'ch2:o-root', 'ch2:o-stilts'], [ch2, 'ch2:p-bilge', 'ch2:p-supply'], [ch2, 'ch2:v-stair', 'ch2:v-garden']],
  3: [[ch3, 'ch3:crosshaven', 'ch3:gatehouse'], [ch3, 'ch3:courtyard', 'ch3:junction'], [ch3, 'ch3:causeway', 'ch3:ossuary'], [ch3, 'ch3:junction', 'ch3:courtyard']],
  4: [[ch4, 'ch4:vat', 'ch4:ribs'], [ch4, 'ch4:turnoff', 'ch4:haul'], [ch4, 'ch4:haul', 'ch4:slips'], [ch4, 'ch3:ossuary', 'ch4:choke'], [ch4, 'ch3:ossuary', 'ch4:turnoff']],
}

// ── 1. He appears in Chapters 2, 3 and 4, at about his chapter's odds; every sighting is clean ──
const seenLines = new Set<string>()
for (const ch of [2, 3, 4]) {
  let tries = 0, hits = 0
  for (const door of DOORS) {
    for (const [mk, from, to] of LEGS[ch]) {
      for (let t = 0; t < 240; t++) {
        const { s, n, quiet } = arrive(mk(door, from), to, t)
        if (n.sceneId !== to || quiet.flags.encounterHere || quiet.flags.hunterHere || quiet.flags.strayHunterHere) continue
        tries++
        if (!sighted(s, n)) continue
        hits++
        ok(M.maskedChapter(n) === ch, `Ch${ch}: chapter read as ${M.maskedChapter(n)}`)
        ok(JSON.stringify(n.heat) === JSON.stringify(quiet.heat), `Ch${ch} ${door} ${to} t${t}: no Heat change`)
        ok(n.health === quiet.health, `Ch${ch} ${door} ${to} t${t}: a sighting costs no Health`)
        // Only his lines were added to the screen.
        let rest = n.flash ?? ''
        const added: string[] = []
        for (const l of LINES) if (rest.includes(l) && !(quiet.flash ?? '').includes(l)) { added.push(l); rest = rest.replace(`\n\n${l}`, '').replace(l, '') }
        added.forEach((l) => seenLines.add(l))
        ok(n.flags.maskedHere || added.length === 1, `Ch${ch} ${door} ${to} t${t}: one line of his (${added.length})`)
        ok(rest.trim() === (quiet.flash ?? '').trim(), `Ch${ch} ${door} ${to} t${t}: nothing else added to the screen`)
        const cover = playCoverKey(n, getScene(n.sceneId))
        ok(cover === 'masked_figure' || cover === 'masked_far', `Ch${ch} ${door} ${to}: his cover (${cover})`)
        // No softlock: a row is always open; a block clears by waiting, chasing, or a fight that ends.
        const rows = visibleChoices(n)
        ok(rows.some((r) => isChoiceOn(n, r.enable)), `Ch${ch} ${door} ${to} t${t}: an open row`)
        if (n.flags.maskedHere) {
          ok(rows.map((r) => r.id).join() === 'masked-strike,masked-chase,masked-wait', `Ch${ch} block rows`)
          const waited = applyEffect(n, rows[2].effects)
          ok(!waited.flags.maskedHere && waited.sceneId === to && visibleChoices(waited).some((r) => isChoiceOn(waited, r.enable)), `Ch${ch} ${to}: wait clears the block`)
          let f = applyEffect({ ...n, health: 1 }, rows[0].effects)
          const heat0 = JSON.stringify(f.heat), items0 = JSON.stringify(f.items)
          let rounds = 0
          while (!f.flags.encounterDone && rounds++ < 8) f = applyEffect(f, visibleChoices(f).find((c) => c.id === 'enc-fight')!.effects)
          ok(f.flags.encounterDone && rounds <= M.MASKED_ROUNDS && !f.flags.downed && f.health >= 1, `Ch${ch} ${to}: his fight ends, never a Down`)
          ok(JSON.stringify(f.heat) === heat0 && JSON.stringify(f.items) === items0, `Ch${ch} ${to}: his fight moves no Heat, no loot`)
          const out = applyEffect(f, visibleChoices(f).find((c) => c.id === 'enc-continue')!.effects)
          ok(!out.flags.encounterHere && !out.flags.maskedHere && out.sceneId === to && visibleChoices(out).length > 0, `Ch${ch} ${to}: back on the ground after his fight`)
        }
        if (n.flags.maskedDrop) ok(rows.some((r) => r.id === 'masked-drop'), `Ch${ch} ${to}: his Drop can be taken`)
      }
    }
  }
  const odds = M.MASKED_CHAPTER_ODDS[ch - 1]
  const rate = hits / tries
  ok(hits > 0, `Ch${ch}: he can appear (${hits}/${tries})`)
  ok(rate > 0.5 / (odds + 1) && rate < 2 / (odds + 1), `Ch${ch}: rate near 1 in ${odds} (${hits}/${tries})`)
  console.log(`Ch${ch}: ${hits}/${tries} arrivals`)
}
ok([M.MASKED_GLIMPSE_LINE, M.MASKED_BOOTS_LINE, M.MASKED_FLAKE_LINE].every((l) => seenLines.has(l)), 'late chapters use his glimpse, boots and flake lines')

// ── 2. Never on a talk, job, shop, toll or flow card in Chapters 2-4, arriving or leaving ──
const late = allSceneIds().filter((id) => /^ch[234]:/.test(id))
const quietIds = late.filter((id) => M.maskedQuietScene(id))
for (const id of ['ch2:greg-toll', 'ch2:p-jaws', 'ch2:v-scar', 'ch2:v-greg', 'ch2:o-hermit', 'ch2:o-bounty', 'ch2:survivor', 'ch2:p-bays', 'ch2:v-outpost', 'ch2:ditch', 'ch3:tent', 'ch3:rustvein', 'ch4:toll', 'ch4:wren']) ok(quietIds.includes(id), `${id} is quiet`)
const shut = [...quietIds, ...M.MASKED_FLOW_SCENES, ...late.filter((id) => getScene(id).kind === 'ending')]
for (const id of ['ch2:gate', 'ch2:heart', 'ch2:end', 'ch2:trapped', 'ch2:stub', 'ch3:capture', 'ch3:wagon']) ok(shut.includes(id), `${id} never carries him`)
for (const id of shut) {
  const mk = id.startsWith('ch2:') ? ch2 : id.startsWith('ch3:') ? ch3 : ch4
  let hits = 0, leaves = 0
  for (let t = 0; t < 60; t++) {
    const into = arrive(mk('outcast', id === 'ch2:approach' ? 'ch2:gully' : 'ch2:approach'), id, t)
    if (sighted(into.s, into.n) || into.n.flags.maskedHere) hits++
    const out = arrive(mk('outcast', id), id.startsWith('ch4:') ? 'ch4:haul' : id.startsWith('ch3:') ? 'ch3:junction' : 'ch2:gully', t)
    if (sighted(out.s, out.n)) leaves++
  }
  ok(hits === 0, `${id}: never on arrival (${hits})`)
  if (M.maskedQuietScene(id)) ok(leaves === 0, `${id}: never on the result of leaving it (${leaves})`)
}

// ── 3. The Choke's pack-leader card is his own ──
{
  let pend = 0, after = 0
  for (const door of DOORS) for (let t = 0; t < 300; t++) {
    const a = arrive(ch4(door, 'ch3:ossuary', { chokeAmbushDone: undefined }), 'ch4:choke', t)
    if (sighted(a.s, a.n) || a.n.flags.maskedHere) pend++
    const b = arrive(ch4(door, 'ch3:ossuary'), 'ch4:choke', t)
    if (sighted(b.s, b.n)) after++
  }
  ok(pend === 0, `pending ambush: never on the Choke (${pend})`)
  ok(after > 0, `ambush settled: the Choke can carry him (${after})`)
  // The fork step into a pending Choke never carries him either.
  let fork = 0
  for (let t = 0; t < 200; t++) {
    const s = at(ch3('vessel', 'ch3:ossuary', { chapter1Done: true }), t)
    const row = visibleChoices(s).find((c) => c.id === 'toward-redmaw')
    if (!row) { ok(false, 'fork row'); break }
    const n = applyEffect(s, row.effects)
    if (n.sceneId === 'ch4:choke' && (sighted(s, n) || n.flags.maskedHere)) fork++
  }
  ok(fork === 0, `the fork into the Choke never carries him (${fork})`)
}

// ── 4. Never two scenes in a row; never on a fight or Down result ──
for (const ch of [2, 3, 4]) {
  let hits = 0, fightHits = 0, downHits = 0
  for (const door of DOORS) for (const [mk, from, to] of LEGS[ch]) for (let t = 0; t < 80; t++) {
    const s = at(mk(door, from), t)
    if (sighted(s, applyEffect({ ...s, flags: { ...s.flags, maskedStep: t } }, { goto: to, ticks: 1 }))) hits++
    if (sighted(s, applyEffect({ ...s, flags: { ...s.flags, encounterHere: true, encounterKind: 'jackal' } }, { goto: to, ticks: 1 }))) fightHits++
    if (sighted(s, applyEffect({ ...s, flags: { ...s.flags, downed: true } }, { goto: to, ticks: 1, unsetFlag: ['downed'] }))) downHits++
  }
  ok(hits === 0, `Ch${ch}: never on the scene after a sighting (${hits})`)
  ok(fightHits === 0, `Ch${ch}: never on a fight card's result (${fightHits})`)
  ok(downHits === 0, `Ch${ch}: never on the wake from a Down (${downHits})`)
}

// ── 5. The Scrap swap stays once a run ──
{
  let swaps = 0, again = 0
  for (const ch of [2, 3, 4]) for (const door of DOORS) for (const [mk, from, to] of LEGS[ch]) for (let t = 0; t < 400; t++) {
    const a = arrive(mk(door, from), to, t)
    if ((a.n.items.scrap ?? 0) < (a.quiet.items.scrap ?? 0) && a.n.flash?.includes(M.MASKED_TOLL_LINE)) {
      swaps++
      ok(a.n.flags.maskedTolled === true && (a.n.items.vial_drop ?? 0) === (a.quiet.items.vial_drop ?? 0) + 1, 'swap: Scrap -1, Drop +1, marked')
    }
    const b = arrive(mk(door, from), to, t, { maskedTolled: true })
    if (b.n.flash?.includes(M.MASKED_TOLL_LINE)) again++
  }
  ok(swaps > 0, `the swap can happen in the late chapters (${swaps})`)
  ok(again === 0, `never a second swap in a run (${again})`)
}

// ── 6. The hunt stop still works in Chapter Two (Red Maw hunts, his 1 in 4) ──
{
  let hunts = 0, stopped = 0
  for (let t = 0; t < 900; t++) {
    const g = ch2('prisoner', 'maw:lip', { chapter1Done: true, sybellaShadowStep: t, huntQuiet: 40, encounterAt: -99 })
    const s = { ...at({ ...g, hubId: 'redmaw', chapterId: null, heat: { ...g.heat, cartel: 6, seekers: 6 } } as GameState, t, { huntQuiet: 40, encounterAt: -99, sybellaShadowStep: -99 }), flags: { ...g.flags, ch2Started: undefined, sceneSteps: t, maskedStep: -99, huntQuiet: 40, encounterAt: -99, sybellaShadowStep: -99 } } as GameState
    const n = applyEffect(s, { goto: 'maw:hold', ticks: 1 })
    if (n.flags.hunterHere) hunts++
    else if (n.flash === M.MASKED_INTERRUPT_LINE) { stopped++; ok(JSON.stringify(n.heat) === JSON.stringify(s.heat), 'a stopped hunt moves no Heat') }
  }
  ok(hunts > 0 && stopped > 0 && stopped < hunts, `hunt stop still about 1 in 4 (${stopped} stopped, ${hunts} hunts)`)
}

// ── 7. Run totals by sim: about 8-11 a run, spread over all four chapters ──
{
  const out = execFileSync('npx', ['tsx', 'scripts/masked-sim.ts', '25'], { encoding: 'utf8' })
  const line = out.split('\n').find((l) => l.startsWith('all')) ?? ''
  const nums = [...line.matchAll(/Ch(\d) ([\d.]+)/g)].map((m) => Number(m[2]))
  const total = Number(/run ([\d.]+)/.exec(line)?.[1])
  console.log(line)
  ok(nums.length === 4 && nums.every((n) => n >= 1), `every chapter sees him (${nums.join(', ')})`)
  ok(total >= 7.5 && total <= 12, `about 8-11 a run (${total})`)
  ok(nums[0] < total * 0.45, `not front-loaded: Chapter One under half (${nums[0]} of ${total})`)
}

console.log(fails ? `v264: ${fails} FAILED of ${checks}` : `v264 ok (${checks} checks)`)
process.exit(fails ? 1 : 0)
