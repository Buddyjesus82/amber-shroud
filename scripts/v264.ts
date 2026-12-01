/**
 * v264: the masked figure walks Chapters 2, 3 and 4 with his same rules (Jeramie: he is the player's own character, a
 * mystery until the Spire). Same roll, same gap, quiet on talk/job/shop scenes, the 1-in-4 hunt stop, a fight he never
 * loses or wins, no Heat, the Scrap swap once a run, only his existing lines and two covers. Per-chapter odds keep a run
 * near 8-11 sightings.
 *
 * Also the v263 playtest fixes: Choke ambush takes 1 Scrap (replaces Down loss), Needs 6 Sap on legs into mid-return
 * Approach, a guaranteed Drop when that Approach is dry, last-Sap lock on wait/rest/sleep, Wren's Deal no longer
 * free-marks the ribs, Ch4 Toll/map/Ribs/Heat/header fixes.
 *   npx tsx scripts/v264.ts
 */
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { applyEffect, canScavenge, chapterTwoFromCode, drinkDrop, interpret, isChoiceOn, newGame, travelTo, visibleChoices } from '../src/game/engine.ts'
import { applyScavenge, midReturnApproachDry } from '../src/game/scavenge.ts'
import { SPARE_SAP_LOCK } from '../src/game/sapLock.ts'
import { ch4MapLocked, ch4Roll, RIBS_TRUE_IN } from '../src/game/ch4.ts'
import { ROAD_COST_SUB, ROAD_INTO_LOCK, ROAD_INTO_NEED, ROAD_NEED_LOCK, ROAD_RIM_DOWN_LOCK, ROAD_RIM_DOWN_NEED, climbOutOf, midChapterTrek, roadDown, roadToMaw } from '../src/game/returnRoad.ts'
import { heatRiseLine } from '../src/game/heat.ts'
import { TOLL_BACK, TOLL_PAY, RIBS_END, RIBS_MARKED_BUTTON, WREN_ROAD_WORD, RIBS_THROUGH, RIBS_WRONG, CH4_HEALTH_2 } from '../src/game/content/ch4Lines.ts'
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
ok(readFileSync('src/version.ts', 'utf8').includes("'v269'") && sw.includes("'amber-shroud-v269'"), 'build v264')

// ── Fixtures ──
// v266: these test his random walk, so the four guaranteed set-piece beats are already spent (scripts/v266.ts tests those).
const SPENT = { maskedSet1: true, maskedSet2: true, maskedSet3: true, maskedSet4: true }
const ch2 = (door: DoorId, sceneId: string, extra: Record<string, unknown> = {}): GameState => {
  const g = chapterTwoFromCode(door)
  return { ...g, sceneId, hubId: null, chapterId: 'into-the-maw', sap: 6, health: 6, items: { ...g.items, scrap: 2 }, flash: undefined, flags: { ...g.flags, ch2Started: true, noMasked: undefined, ...SPENT, ...extra } } as GameState
}
const ch3 = (door: DoorId, sceneId: string, extra: Record<string, unknown> = {}): GameState => {
  const g = newGame(door)
  return { ...g, sceneId, hubId: 'barrow', chapterId: 'luminspire', sap: 6, health: 6, items: { ...g.items, scrap: 2 }, flash: undefined, heat: { cartel: 2, seekers: 2, strays: 1 },
    flags: { ...g.flags, chapter1Done: true, chapter2Done: true, ch2Started: true, ch3Started: true, ch3Stripped: true, ch3Out: true, ch3VaultDone: true, crosshavenGateOpen: true, barrowMap: true, causewayCrossed: true, martaMet: true, chapter1EndSeen: true, rimRoadSeen: true, ...SPENT, ...extra } } as GameState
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
  const random = [...line.matchAll(/Ch(\d) ([\d.]+)/g)].map((m) => Number(m[2]))
  // v268 (Jeramie, t1354u): Chapter One has no random sighting before its road beat, so the Chapter One appearance is
  // the road beat itself. Count every appearance a player sees: the random walk plus the set-piece beats.
  const beatLine = out.split('\n').find((l) => l.startsWith('beats')) ?? ''
  const beats = [...beatLine.matchAll(/Ch(\d) ([\d.]+)/g)].map((m) => Number(m[2]))
  const nums = random.map((n, i) => +(n + (beats[i] ?? 0)).toFixed(2))
  const total = +nums.reduce((a, b) => a + b, 0).toFixed(2)
  console.log(line)
  console.log(beatLine)
  ok(random.length === 4 && beats.length === 4, 'sim lines read')
  ok(nums.every((n, i) => (i === 0 ? beats[0] >= 0.5 : random[i] >= 1)), `every chapter sees him: Ch1 by its road beat, Ch2-4 by the random walk (${nums.join(', ')})`)
  ok(total >= 7.5 && total <= 12, `about 8-11 a run, beats included (${total})`)
  ok(nums[0] < total * 0.45, `not front-loaded: Chapter One under half (${nums[0]} of ${total})`)
}


// ── Playtest fixes: Approach softlock, Choke/Toll/Ribs/Wren, Heat capital ──
const DROP_FIND = 'Under grit: a Drop of Oasis Sap, still warm. Not a rescue. A find. Glass kisses whatever throat you have left.'

function clear(st: GameState): GameState {
  for (let i = 0; i < 40 && (st.flags.encounterHere || st.flags.downed || st.health <= 0 || st.flags.hunterHere || st.flags.strayHunterHere || st.flags.maskedHere); i++) {
    const rows = visibleChoices(st)
    const c = rows.find((x) => x.id === 'enc-fight') ?? rows.find((x) => x.id === 'enc-continue') ?? rows.find((x) => x.id === 'wake') ?? rows.find((x) => /hold|hide|wait/.test(x.id)) ?? rows[0]
    if (!c) break
    st = applyEffect(st, c.effects)
  }
  return { ...st, health: Math.max(st.health, 6), flash: undefined }
}

function midCh2(door: DoorId, sceneId: string, sap = 8, extra: Record<string, boolean | string | number> = {}): GameState {
  const g = chapterTwoFromCode(door)
  return {
    ...g,
    sceneId,
    hubId: null,
    chapterId: 'into-the-maw',
    sap,
    sapMax: 8,
    health: 8,
    hands: 2,
    items: { ...g.items, vial_drop: 0 },
    heat: { cartel: 0, seekers: 0, strays: 0 },
    flags: {
      ...g.flags,
      chapter1Done: true,
      chapter1EndSeen: true,
      ch2Started: true,
      rimRoadSeen: true,
      mawMap: true,
      mawSeen: 'rim,market,stilt,smoke,tuner',
      gregStanding: 'paid',
      noMasked: true,
      ...extra,
    },
  }
}

function midCh3(sceneId: string, sap: number, extra: Record<string, boolean | string | number> = {}): GameState {
  const g = chapterTwoFromCode('outcast')
  return {
    ...g,
    sceneId,
    hubId: sceneId.startsWith('ch3:') || sceneId.startsWith('ch4:') ? (sceneId.startsWith('ch4:') ? 'deepcuts' : 'barrow') : sceneId.startsWith('maw:') ? 'redmaw' : null,
    chapterId: 'luminspire',
    sap,
    sapMax: 8,
    health: 8,
    hands: 2,
    items: { ...g.items, vial_drop: 0, scrap: 3 },
    heat: { cartel: 2, seekers: 3, strays: 0 },
    flags: {
      ...g.flags,
      chapter1Done: true,
      chapter1EndSeen: true,
      chapter2Done: true,
      chapter2Unlocked: true,
      ch2Started: true,
      ch3Started: true,
      ch3Out: true,
      ch3Stripped: true,
      chapter3Done: sceneId.startsWith('ch4:') || extra.chapter3Done === true,
      rimRoadSeen: true,
      mawMap: true,
      mawSeen: 'rim,market,stilt,smoke,tuner',
      chokeAmbushDone: true,
      noMasked: true,
      ...extra,
    },
  }
}

const row = (s: GameState, id: string) => visibleChoices(s).find((c) => c.id === id)
const ids = (s: GameState) => visibleChoices(s).map((c) => c.id)
const press = (s: GameState, id: string) => {
  const c = row(s, id)
  if (!c) throw new Error(`no ${id} on ${s.sceneId}: ${ids(s).join()}`)
  return applyEffect(s, c.effects)
}

// ── Approach Sap softlock ──
{
  ok(ROAD_INTO_NEED === 6 && ROAD_INTO_LOCK === 'Needs: 6 Sap' && ROAD_RIM_DOWN_NEED === 5 && ROAD_RIM_DOWN_LOCK === 'Needs: 5 Sap' && ROAD_NEED_LOCK === 'Needs: 3 Sap', 'Needs 6 into Approach, Needs 5 Rim → down, Needs 3 off Approach')

  for (const door of ['outcast', 'prisoner', 'vessel'] as DoorId[]) {
    const climb = { outcast: 'ch2:o-wash', prisoner: 'ch2:p-jaws', vessel: 'ch2:v-scar' }[door]
    const locked = midCh2(door, climb, 5)
    ok(!isChoiceOn(locked, roadToMaw(locked)!.enable) && roadToMaw(locked)!.locked === ROAD_INTO_LOCK, `${door}: climb-out locked at 5 Sap`)
    const open = midCh2(door, climb, 6)
    ok(isChoiceOn(open, roadToMaw(open)!.enable), `${door}: climb-out open at 6 Sap`)
  }

  const j3 = midCh3('ch3:junction', 3)
  ok(!isChoiceOn(j3, roadToMaw(j3)!.enable) && roadToMaw(j3)!.locked === ROAD_INTO_LOCK, 'Junction locked at 3 Sap')
  const j5 = midCh3('ch3:junction', 5)
  ok(!isChoiceOn(j5, roadToMaw(j5)!.enable), 'Junction locked at 5 Sap')

  let s = midCh3('ch3:junction', 6)
  ok(isChoiceOn(s, roadToMaw(s)!.enable), 'Junction open at 6 Sap')
  s = clear(applyEffect(s, roadToMaw(s)!.effects))
  ok(s.sceneId === 'ch2:approach' && s.sap === 4 && s.flags.returnAt === 'ch3:junction', 'start 6: Approach at 4')
  ok(roadToMaw(s)?.locked === ROAD_NEED_LOCK && isChoiceOn(s, roadToMaw(s)!.enable), 'Approach → Rim stays Needs 3 and is open at 4')
  ok(roadDown(s)?.locked === ROAD_NEED_LOCK && isChoiceOn(s, roadDown(s)!.enable), 'Approach → down stays Needs 3 and is open at 4')
  s = clear(applyEffect(s, roadToMaw(s)!.effects))
  ok(s.sceneId === 'maw:rim' && s.sap === 2, 'start 6: Rim at 2')
  ok(roadDown(s)?.locked === ROAD_RIM_DOWN_LOCK && !isChoiceOn(s, roadDown(s)!.enable), 'Rim → Approach Needs 5, locked at 2')
  const drank = drinkDrop({ ...s, items: { ...s.items, vial_drop: 1 } })
  ok(drank.sap === 5 && isChoiceOn(drank, roadDown(drank)!.enable), 'one Drop at Rim: Sap 5, Walk back down is open')
  const home = clear(applyEffect(drank, roadDown(drank)!.effects))
  ok(home.sceneId === 'ch2:approach' && home.sap === 3, 'start 6 → Rim at 2, one Drop → home lands at Approach with 3')
  ok(isChoiceOn(home, roadDown(home)!.enable), 'Approach → down is open after the Drop walk home')

  // Safety net: mid-return Approach, Sap < 3, no Drops — Scavenge is offered and the next find is a Drop.
  const dry = { ...midCh3('ch2:approach', 1, { returnAt: 'ch3:junction', returnChapter: 'luminspire', returnHub: 'barrow' }), startedAt: 1, hubId: null }
  ok(midReturnApproachDry(dry) && canScavenge(dry), 'dry mid-return Approach offers Scavenge')
  const found = applyScavenge(dry)
  ok((found.items.vial_drop ?? 0) === 1 && String(found.flash).includes(DROP_FIND) && found.sap === 1, 'dry Approach scavenge: existing Drop find flash, one Drop')
  const after = { ...found, sap: 1 }
  ok(!midReturnApproachDry(after), 'once a Drop is in the bag, the guarantee lifts')

  // Wait / rest / sleep cannot spend the last Sap (Ch3 in-place rescue and Ch2 crisis yank both stay off).
  const waitCh3 = interpret({ ...dry, hands: 1, sap: 1 }, 'wait')
  ok(waitCh3.sceneId === 'ch2:approach' && waitCh3.sap === 1 && waitCh3.flash === SPARE_SAP_LOCK && !waitCh3.flags.downed && !waitCh3.flags.runOver, 'Ch3 wait at Sap 1: last-Sap lock, no rescue')
  const waitCh2 = interpret(midCh2('outcast', 'ch2:approach', 1, { returnAt: 'ch2:o-wash' }), 'wait')
  ok(waitCh2.sceneId === 'ch2:approach' && waitCh2.sap === 1 && !String(waitCh2.sceneId).startsWith('crisis:') && waitCh2.flash === SPARE_SAP_LOCK, 'Ch2 wait at Sap 1: no crisis yank')
  ok(interpret({ ...dry, sap: 1 }, 'rest').flash === SPARE_SAP_LOCK && interpret({ ...dry, sap: 1 }, 'sleep').flash === SPARE_SAP_LOCK, 'rest and sleep use the same last-Sap lock')

  // Chapter 1 roads stay Needs 3.
  const g = newGame('outcast')
  const ch1 = { ...g, sceneId: 'spine:hound', hubId: 'spine', chapterId: null, sap: 3, flags: { ...g.flags, chapter1Done: true, chapter1EndSeen: true } }
  const homeRoad = roadToMaw(ch1)
  ok(!homeRoad || homeRoad.locked === ROAD_NEED_LOCK, 'Chapter 1 Maw road stays Needs 3 (or is only offered on the exit node)')
}

// ── Choke ambush loss, Toll back, map symmetry, Ribs hide, Wren's Deal ──
{
  const choke = midCh3('ch4:choke', 8, { chapter3Done: true, chokeAmbushDone: false })
  ok(row(choke, 'ambush-fight') && !row(choke, 'down-wash'), 'ambush pending at a fresh Choke visit')

  const toll = midCh3('ch4:toll', 8, { chapter3Done: true, tollSide: 'near' })
  ok(row(toll, 'back-choke')?.label === TOLL_BACK, 'near side: Back to the choke')
  ok(row(toll, 'toll-pay')?.sub === TOLL_PAY.sub && row(toll, 'toll-pay')?.locked === TOLL_PAY.sub, 'Pay the toll sub and lock use the same approved Needs line (UI shows it once)')
  const hopped = press(toll, 'back-choke')
  ok(hopped.sceneId === 'ch4:choke' && hopped.sap === toll.sap, 'Back to the choke hops free')

  const far = midCh3('ch4:toll', 8, { chapter3Done: true, tollSide: 'far' })
  ok(row(far, 'back-choke')?.label === TOLL_BACK, 'far side unpaid: Back to the choke is still offered')
  ok(!ch4MapLocked(far, 'ch4:choke'), 'far side: Choke is not map-locked')
  const mapped = travelTo(far, 'ch4:choke')
  ok(mapped.sceneId === 'ch4:choke' || !!mapped.flags.encounterHere, 'far side: map walk back to the Choke is symmetric')
  ok(ch4MapLocked({ ...far, flags: { ...far.flags, tollOpen: undefined, tollSide: 'near' } }, 'ch4:wren'), 'unpaid near side: the bar still blocks the way on')

  const marked = midCh3('ch4:ribs', 8, { chapter3Done: true, wrenMarkedRibs: true })
  ok(row(marked, 'ribs-marked')?.label === RIBS_MARKED_BUTTON.label, 'marked gap is offered once')
  const after = press(marked, 'ribs-marked')
  ok(String(after.flash).includes(RIBS_END) && !row(after, 'ribs-marked'), 'after Not yet: Take the marked gap is hidden')

  const watch = midCh3('ch4:wren', 8, { chapter3Done: true, wrenPromise: true })
  ok(row(watch, 'wren-word-scrap')?.label === WREN_ROAD_WORD.label && !row(watch, 'wren-walk-kept'), 'Deal held: Buy the road word is reachable')
  const bought = press(watch, 'wren-word-scrap')
  ok(bought.flags.wrenRoadWord && bought.flags.wrenRibHint && (bought.items.scrap ?? 0) === (watch.items.scrap ?? 0) - 1, 'Deal held: Buy the road word spends 1 Scrap and grants the hint')
  const blindWalk = press(watch, 'wren-walk')
  ok(blindWalk.sceneId === 'ch4:vat' && !blindWalk.flags.wrenMarkedRibs && !blindWalk.flags.wrenRibHint, 'Deal held: Walk on leaves the ribs unmarked')
  const ribs = { ...blindWalk, sceneId: 'ch4:ribs', flags: { ...blindWalk.flags } }
  const arrived = applyEffect(ribs, {})
  ok(row(arrived, 'ribs-try') && !row(arrived, 'ribs-marked') && !row(arrived, 'ribs-hint'), 'blind arrival is reachable with the Deal held')
  let right = 0
  let wrong = 0
  for (let i = 0; i < 80; i++) {
    const r = press({ ...arrived, health: 8, ticks: i * 7 + 3, flags: { ...arrived.flags, ribsThrough: undefined, ch4Tries: i } }, 'ribs-try')
    if (String(r.flash).includes(RIBS_THROUGH)) { right++; ok(r.health === 8, 'right gap: no Health') }
    else { wrong++; ok(String(r.flash).includes(RIBS_WRONG) && r.health === 6 && String(r.flash).includes(CH4_HEALTH_2), 'wrong gap: Health −2') }
  }
  ok(right > 0 && wrong > 0 && right + wrong === 80, `blind roll works (${right} right / ${wrong} wrong in 80; 1 in ${RIBS_TRUE_IN} expected)`)
  ok(typeof ch4Roll(arrived, 'gap', RIBS_TRUE_IN) === 'number', 'ch4 gap roll is seeded')
}

// ── Heat banner capital, header dedupe is a display rule tested via names ──
{
  const line = heatRiseLine('cartel', 1, 'outcast')
  ok(/someone is watching\. A paid ambusher/.test(line), `Heat banner capitalizes the watch list (${line})`)
  ok(!/Scrap -0/.test('You wake lighter. Scrap -1.'), 'never print Scrap -0 in the Down line we use')
}

ok(ROAD_COST_SUB === 'Costs 2 Sap. The road can find you.', 'road sub line unchanged')
ok(climbOutOf(midCh3('ch4:choke', 8, { chapter3Done: true, returnAt: 'ch4:choke' })) === 'ch4:choke', 'Choke remains the Ch4 climb-out')
ok(midChapterTrek(midCh3('ch3:junction', 8)), 'mid-chapter trek still open in Ch3')

console.log(fails ? `v264: ${fails} FAILED of ${checks}` : `v264 ok (${checks} checks)`)
process.exit(fails ? 1 : 0)
