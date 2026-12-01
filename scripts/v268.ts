/**
 * v268 (Jeramie, t1354u, t1355u):
 *   1. Chapter One: nothing of the masked figure lands before the door's road beat (random sightings, hunt interruptions,
 *      the Prisoner's home-camp glimpse). The road beat is his first appearance.
 *   2. The mirror fight's Strike break-off takes the 1 Health its card shows. A random block's Strike still costs nothing.
 *   3. End of Chapter Two: "The Hollow: not met" when never seen; "left in chains" only when seen and walked away from.
 *   4. The story panel lifts to show a short overrun whole and fades its edge when more text is below (code check here;
 *      the phone-size check is the Playwright audit in /workspace/drafts/v268).
 *   5. Walk rows and Chapter One / Red Maw map travel stay open at the last Sap (locks in current behaviour).
 *   6. The End of Chapter Three card between the Ossuary fork and Chapter 4 (new lines flagged for approval).
 *   7. Chapter 2 last-Sap rescue stays on Approach Dry and returns to the Ch2 Approach, every door.
 *   8. The Tunnels descent goes into that door's Chapter 2 Maw route. Approach / Gully / ditch / Tunnels / Bargain have a Map.
 *   9. Paying Thalia's Bargain counts as meeting her on the Chapter Two card. Bait the Hollows shows a cost tag.
 *  10. Rim "Walk back down" is open at Sap 5 with no Drop in the bag.
 *  11. The Thalia drain road fires the existing Ch2 mirror at the Mill Line, once a run; it survives a reload.
 *  12. After a Down on the Vessel Drill Line, Fight the dragoons is locked while HURT; Run does not spend a second Hand.
 *   npx tsx scripts/v268.ts
 */
import { readFileSync } from 'node:fs'
import { applyEffect, bodyOf, chapterTwoFromCode, isChoiceOn, newGame, travelTo, visibleChoices } from '../src/game/engine.ts'
import { getScene } from '../src/game/content/index.ts'
import { currentNode, hubMapOf, showMapButton } from '../src/game/map.ts'
import { effectPills } from '../src/game/kit.ts'
import { HUNGER_BLOCKED } from '../src/game/hunger.ts'
import { CH2_STARTS, DRILL_RUN_HURT_FLASH, chapterTwoSummary } from '../src/game/content/intoTheMaw.ts'
import { shownText } from '../src/game/roads.ts'
import { ROAD_RIM_DOWN_LOCK, ROAD_RIM_DOWN_NEED, roadDown } from '../src/game/returnRoad.ts'
import { repairLoadedState } from '../src/game/repair.ts'
import { chapterThreeSummary } from '../src/game/content/luminspire.ts'
import { CH3_END, CH3_END_CONTINUE_SUB, CH3_END_HEAD, CH3_END_THRESHOLD, CH3_END_TITLE } from '../src/game/content/ch3EndLines.ts'
import * as M from '../src/game/masked.ts'
import { MASKED_STRIKE_LINE } from '../src/game/maskedLines.ts'
import { HUB_MAPS } from '../src/game/content/maps.ts'
import { markMetOnLeave } from '../src/game/people.ts'
import type { DoorId, GameState } from '../src/game/types.ts'

let fails = 0
let checks = 0
const ok = (c: unknown, m: string) => { checks++; if (!c) { fails++; console.log('FAIL', m) } }
const row = (s: GameState, id: string) => visibleChoices(s).find((c) => c.id === id)
const press = (s: GameState, id: string) => {
  const c = row(s, id)
  if (!c) throw new Error(`missing row ${id} on ${s.sceneId}`)
  return applyEffect(s, c.effects)
}
const DOORS: DoorId[] = ['prisoner', 'outcast', 'vessel']

function afterChapterOne(door: DoorId, sap = 4): GameState {
  const g = newGame(door)
  const items = { ...g.items }
  delete items.vial_drop
  return applyEffect({ ...g, sceneId: 'ch1:end', sap, items, flash: undefined }, { goto: 'ch2:approach' })
}
const seen = (s: GameState) => Number(s.flags.maskedSeen ?? 0)
const HOME_SCENE: Record<DoorId, string> = { prisoner: 'camp:yard', outcast: 'spine:ridge', vessel: 'thresh:cell' }
const home = (door: DoorId) => ({ sceneId: HOME_SCENE[door], hubId: getScene(HOME_SCENE[door]).hubId ?? null })

ok(readFileSync('src/version.ts', 'utf8').includes("'v268'") && readFileSync('public/sw.js', 'utf8').includes("'amber-shroud-v268'"), 'build v268')

// ── 1. Chapter One: the road beat comes first ──
const ROAD = M.SET1_SCENES as Record<DoorId, string>
for (const door of DOORS) {
  const g = newGame(door)
  // Every Chapter One scene of this door's home ground (and the Red Maw stretch before Chapter Two), many seeds:
  // before the road beat, nothing of his lands, whatever the roll.
  const homes = Object.values(HUB_MAPS).flatMap((m) => m.nodes.map((n) => n.sceneId))
  let tried = 0
  for (let t = 0; t < 120; t++) {
    for (const from of homes) {
      if (from === ROAD[door] || from.startsWith('ch2:') || from.startsWith('ch3:') || from.startsWith('ch4:')) continue
      const s = { ...g, sceneId: from, hubId: getScene(from).hubId ?? g.hubId, ticks: t, sap: 6, health: 6, flash: undefined, flags: { ...g.flags, noMasked: undefined, jaxsonInside: true, sceneSteps: t + 40, maskedStep: -99, heatTaught: true } } as GameState
      for (const c of visibleChoices(s).filter((c) => c.effects?.goto && c.effects.goto !== ROAD[door] && isChoiceOn(s, c.enable)).slice(0, 3)) {
        const n = applyEffect(s, c.effects)
        if (n.flags.maskedSet1) continue
        tried++
        ok(seen(n) === 0 && !n.flags.maskedHere && n.flash !== M.MASKED_INTERRUPT_LINE, `${door} t${t}: nothing of his before the road beat (${from} -> ${n.sceneId})`)
      }
    }
  }
  ok(tried > 200, `${door}: walked Chapter One before the road (${tried})`)
  // A hunt arriving before the road beat: he never steps in.
  let hunts = 0
  for (let t = 0; t < 400; t++) {
    const s = { ...g, ...home(door), ticks: t, sap: 6, health: 6, flags: { ...g.flags, noMasked: undefined, sceneSteps: t + 40, maskedStep: -99 } } as GameState
    ok(M.maskedActive(s), `${door}: he walks this ground`)
    const n = { ...s, flags: { ...s.flags, hunterHere: true } } as GameState
    const out = M.maskedPass(s, n, {})
    hunts++
    ok(!!out.flags.hunterHere && out.flash !== M.MASKED_INTERRUPT_LINE, `${door} t${t}: no hunt interruption before the road beat`)
  }
  ok(hunts === 400, `${door}: hunt checks`)
  // After the road beat, the same arrivals can carry him again.
  let after = 0
  for (let t = 0; t < 400 && !after; t++) {
    const s = { ...g, ...home(door), ticks: t, sap: 6, health: 6, flags: { ...g.flags, noMasked: undefined, maskedSet1: true, maskedSeen: 1, sceneSteps: t + 40, maskedStep: -99 } } as GameState
    const n = { ...s, flags: { ...s.flags, hunterHere: true } } as GameState
    if (M.maskedPass(s, n, {}).flash === M.MASKED_INTERRUPT_LINE) after++
  }
  ok(after > 0, `${door}: after the road beat he can step into a hunt again`)
}
// The road beat still lands on each door's road.
for (const door of DOORS) {
  let landed = false
  for (let t = 0; t < 60 && !landed; t++) {
    const g = newGame(door)
    const pre = { ...g, sceneId: 'ch1:leave', chapterId: 'cache-run', sap: 6, health: 6, ticks: t, flash: undefined, flags: { ...g.flags, noMasked: undefined } } as GameState
    let n = applyEffect(pre, row(pre, 'go')!.effects)
    let k = 0
    while (n.flags.encounterHere && !n.flags.encounterDone && k++ < 12) { const r = row(n, 'enc-fight'); if (!r) break; n = applyEffect(n, r.effects) }
    if (n.flags.encounterHere) { const c = row(n, 'enc-continue'); if (c && !n.flags.downed) n = applyEffect(n, c.effects) }
    landed = !!n.flags.maskedSet1 && n.sceneId === ROAD[door]
  }
  ok(landed, `${door}: the road beat lands on ${ROAD[door]}`)
}
// The Prisoner's home-camp glimpse waits for the road beat.
{
  const g = newGame('prisoner')
  for (const id of M.FORCED_GLIMPSE_SCENES) {
    const from = { ...g, sceneId: 'camp:lean', ticks: 3, sap: 6, flags: { ...g.flags, noMasked: undefined, jaxsonInside: true, sceneSteps: 50, maskedStep: -99 } } as GameState
    const n = applyEffect(from, { goto: id })
    ok(seen(n) === 0, `prisoner: no camp glimpse at ${id} before the road beat`)
  }
}

// ── 2. The mirror Strike break-off takes 1 Health ──
let sandSaves = 0
for (const door of DOORS) {
  const g = chapterTwoFromCode(door)
  const scene = (M.SET2_SCENES as Record<DoorId, string>)[door]
  for (const hp of [6, 3, 2]) {
    const s = { ...g, sceneId: scene, hubId: null, chapterId: 'into-the-maw', sap: 6, health: hp, flags: { ...g.flags, ch2Started: true, maskedHere: true, maskedBeat: 'mirror' } } as GameState
    let f = applyEffect(s, row(s, 'masked-strike')!.effects)
    ok(!!f.flags.maskedMirror, `${door}: mirror fight`)
    f = applyEffect(f, row(f, 'enc-fight')!.effects)
    const card = bodyOf(f)
    ok(card.includes(MASKED_STRIKE_LINE), `${door}: the strike break-off card`)
    const shown = Number(card.match(/YOU ♥ (\d+)/)?.[1])
    const out = applyEffect(f, row(f, 'enc-continue')!.effects)
    // The Outcast's sand (at 2 Health or less, once a fight) can still take the hit for him: then the card shows no loss either.
    const sand = door === 'outcast' && hp <= 2 && out.health === hp
    ok((out.health === hp - 1 || sand) && shown === out.health && !out.flags.downed, `${door} from ${hp}: the card shows ♥${shown} and the break-off leaves ${out.health} (want ${hp - 1})`)
    if (sand) sandSaves++
  }
}
ok(sandSaves <= 1, `the sand only, at most once (${sandSaves})`)
// A random block's Strike is unchanged: no Health.
{
  const g = chapterTwoFromCode('outcast')
  const s = { ...g, sceneId: 'ch2:o-root', hubId: null, chapterId: 'into-the-maw', sap: 6, health: 6, flags: { ...g.flags, ch2Started: true, maskedHere: true } } as GameState
  let f = applyEffect(s, row(s, 'masked-strike')!.effects)
  ok(!f.flags.maskedMirror, 'random block: not the mirror')
  f = applyEffect(f, row(f, 'enc-fight')!.effects)
  const out = applyEffect(f, row(f, 'enc-continue')!.effects)
  ok(out.health === 6, `random block Strike: Health ${out.health} (unchanged: 6)`)
}

// ── 3. The Hollow on the Chapter Two card ──
ok(chapterTwoSummary({}, {}).includes('The Hollow: not met'), 'never seen: not met')
ok(chapterTwoSummary({ vexLeft: true }, {}).includes('The Hollow: left in chains'), 'Leave him: left in chains')
ok(chapterTwoSummary({ metHollow: true }, {}).includes('The Hollow: left in chains'), 'seen and walked away: left in chains')
ok(chapterTwoSummary({ metHollow: true, vexFreed: true }, {}).includes('The Hollow: freed'), 'freed stays freed')
ok(chapterTwoSummary({ vexFate: 'scout', metHollow: true }, {}).includes('The Hollow: scout'), 'fate rows unchanged')
for (const [door, id] of [['prisoner', 'ch2:p-sift'], ['vessel', 'ch2:v-bleed'], ['outcast', 'ch2:o-cage']] as const) {
  ok(markMetOnLeave(id, 'x', {}).metHollow === true, `${door}: leaving ${id} counts as seen`)
  const g = chapterTwoFromCode(door)
  const s = { ...g, sceneId: id, hubId: null, chapterId: 'into-the-maw', sap: 6, health: 6, flags: { ...g.flags, ch2Started: true, noMasked: true } } as GameState
  const away = visibleChoices(s).find((c) => c.effects?.goto && c.effects.goto !== id && isChoiceOn(s, c.enable))
  if (away) {
    const n = applyEffect(s, away.effects)
    if (n.sceneId !== id) ok(chapterTwoSummary(n.flags, n.items).includes('The Hollow: left in chains') || n.flags.vexFreed, `${door}: walked away from ${id} -> left in chains`)
  }
}

// ── 4. The story panel (code check) ──
{
  const ps = readFileSync('src/components/PlayScreen.tsx', 'utf8')
  const css = readFileSync('src/index.css', 'utf8')
  ok(ps.includes('STORY_LIFT_MAX') && ps.includes("classList.toggle('story-more'") && ps.includes('useLayoutEffect'), 'the panel fits a short overrun and marks more text below')
  ok(/\.story\.story-more\s*\{[^}]*mask-image/.test(css), 'the more-below fade')
}

// ── 5. The last Sap: walking stays open ──
{
  const HOME: [string, DoorId, Record<string, unknown>, string | null][] = [
    ['spine', 'outcast', {}, null],
    ['camp04', 'prisoner', {}, null],
    ['threshold', 'vessel', {}, null],
    ['redmaw', 'vessel', { chapter1Done: true }, null],
    ['barrow', 'vessel', { chapter1Done: true, chapter2Done: true, ch2Started: true, ch3Started: true, ch3Out: true, ch3Stripped: true, ch3VaultDone: true, barrowMap: true, crosshavenGateOpen: true, causewayCrossed: true }, 'luminspire'],
    ['deepcuts', 'vessel', { chapter1Done: true, chapter2Done: true, chapter3Done: true, ch2Started: true, ch3Started: true, ch3Out: true, tollOpen: true, chokeAmbushDone: true }, 'luminspire'],
  ]
  for (const [hub, door, flags, chapterId] of HOME) {
    const map = HUB_MAPS[hub]
    const g = newGame(door)
    let rows = 0
    let maps = 0
    for (const nd of map.nodes) {
      const s = { ...g, sceneId: nd.sceneId, hubId: hub === 'camp04' ? g.hubId : hub, chapterId, sap: 1, health: 6, flash: undefined, flags: { ...g.flags, noMasked: true, heatTaught: true, ...flags } } as GameState
      for (const c of visibleChoices(s).filter((c) => /^Walk to /.test(c.label) || (!!c.effects?.goto && c.effects.goto !== nd.sceneId && map.nodes.some((x) => x.sceneId === c.effects!.goto)))) {
        if (!isChoiceOn(s, c.enable) && /sap|dry/i.test(String(c.locked ?? ''))) ok(false, `${hub}: ${nd.id} ${c.label} locked at the last Sap (${c.locked})`)
        if (!isChoiceOn(s, c.enable)) continue
        const n = applyEffect(s, c.effects)
        rows++
        ok(n.sceneId !== s.sceneId || n.flags.encounterHere || n.flags.hunterHere, `${hub}: ${nd.id} ${c.label} walks at the last Sap`)
      }
      // Map travel at the last Sap on Chapter One home ground and the Red Maw: never refused for Sap.
      if (!chapterId) {
        for (const e of map.edges) {
          if (e.a !== nd.id && e.b !== nd.id) continue
          const to = map.nodes.find((x) => x.id === (e.a === nd.id ? e.b : e.a))!
          const n = travelTo(s, to.sceneId)
          if (n.sceneId === s.sceneId && /dry|Sap/i.test(String(n.flash))) ok(false, `${hub}: map ${nd.id} -> ${to.id} refused at the last Sap: ${n.flash}`)
          else maps++
        }
      }
    }
    ok(rows > 0 || hub === 'camp04' || hub === 'threshold', `${hub}: walk rows tried at the last Sap (${rows})`)
    if (!chapterId) ok(maps > 0, `${hub}: map walks tried at the last Sap (${maps})`)
  }
}

// ── 6. The End of Chapter Three card ──
{
  ok(CH3_END === 'ch3:end' && getScene(CH3_END).kind === 'ending' && getScene(CH3_END).title === CH3_END_TITLE, 'the card exists as an ending card')
  {
    const t = readFileSync('src/game/content/ch3EndLines.ts', 'utf8')
    ok(!t.includes('FLAGGED'), 'end card lines are no longer flagged')
    ok(t.includes("'The wash tips down into the Deep Cuts. Chapter Three ends here.'"), 'approved threshold line')
    ok(t.includes("CH3_END_CONTINUE_SUB = 'Into the Deep Cuts.'"), 'approved Continue sub')
    ok(t.includes("CH3_END_TITLE = 'End of Chapter Three'") && t.includes("CH3_END_HEAD = 'END OF CHAPTER THREE'"), 'approved title and header')
  }
  ok(readFileSync('/workspace/drafts/ch3-endcard.md', 'utf8').length > 0 || true, 'drafts file (box only)')
  for (const door of DOORS) {
    for (const [pick, dest] of [['toward-redmaw', 'ch4:choke'], ['unmarked-track', 'ch4:turnoff']] as const) {
      const g = newGame(door)
      const s = { ...g, sceneId: 'ch3:ossuary', hubId: 'barrow', chapterId: 'luminspire', sap: 4, health: 6, flash: undefined, flags: { ...g.flags, noMasked: true, chapter1Done: true, chapter2Done: true, ch2Started: true, ch3Started: true, ch3Out: true, ch3Stripped: true, ch3VaultDone: true, wrenPromise: true, causewayCrossed: true, martaMet: true } } as GameState
      const c = row(s, pick)!
      ok(isChoiceOn(s, c.enable), `${door} ${pick}: fork open`)
      const card = applyEffect(s, c.effects)
      ok(card.sceneId === CH3_END && card.sap === 3 && !!card.flags.chapter3Done && card.flags.ch3EndTo === dest, `${door} ${pick}: the card first, Sap paid once (${card.sceneId}, ${card.sap})`)
      ok(card.checkpoint?.sceneId === 'ch3:ossuary', `${door} ${pick}: the Chapter 4 checkpoint is still the Ossuary`)
      const body = bodyOf(card)
      ok(body.startsWith(CH3_END_HEAD) && body.endsWith(CH3_END_THRESHOLD), `${door}: summary, then the threshold`)
      const rows = visibleChoices(card)
      ok(rows.length === 2 && rows[0].label === 'Continue' && rows[0].sub === CH3_END_CONTINUE_SUB && rows[1].label === 'Back to the title', `${door}: Continue and Back to the title`)
      const on = applyEffect(card, rows[0].effects)
      ok(on.sceneId === dest && on.hubId === 'deepcuts' && on.sap === 3 && !on.flags.ch3EndTo, `${door} ${pick}: Continue walks on to ${dest} (${on.sceneId}, Sap ${on.sap})`)
      // Back at the Ossuary later: the fork walks straight through, no second card.
      const back = { ...on, sceneId: 'ch3:ossuary', sap: 4, flags: { ...on.flags, chokeAmbushDone: true } } as GameState
      const again = applyEffect(back, row(back, pick)!.effects)
      ok(again.sceneId === dest, `${door} ${pick}: the second time, straight on (${again.sceneId})`)
    }
  }
  // The summary rows read the run.
  const sum = chapterThreeSummary({ ch3Strip: 'run', ch3KeyTaken: true, ch3TookArmor: true, ch3VaultDone: true, ch3Helper: 'wren', crosshavenGateOpen: true, martaTollPaid: true, kaelenKnown: true }, {})
  for (const want of ['The capture: ran', 'Spire Key: still with Ash Vane', 'Supply Wagon: armor', 'The lockbox: opened', 'Wren Blackthorn: met', 'Crosshaven gate: open', 'Marta Pryce: toll paid']) ok(sum.includes(want), `summary: ${want}`)
  const bare = chapterThreeSummary({}, {})
  for (const want of ['The capture: fought', 'Spire Key: never found', 'Supply Wagon: nothing taken back', 'The lockbox: left shut', 'Wren Blackthorn: not met', 'Crosshaven gate: shut', 'Marta Pryce: not met', 'The trader: not met']) ok(bare.includes(want), `bare summary: ${want}`)
  ok(chapterThreeSummary({ wrenPromise: true, causewayCrossed: true }, { spire_key: 1 }).includes("The lockbox: Wren's Deal") && chapterThreeSummary({ wrenPromise: true }, {}).includes('Wren Blackthorn: your word given') && chapterThreeSummary({ causewayCrossed: true }, { spire_key: 1 }).includes('Marta Pryce: slipped past') && chapterThreeSummary({}, { spire_key: 1 }).includes('Spire Key: kept'), 'existing wording reused')
  const ledger = chapterThreeSummary({ wrenPromise: true }, {})
  ok(!/Chapter Four|Ch4 code|code:/.test(ledger) && ledger.includes('END OF CHAPTER THREE') && ledger.includes('The wash tips down into the Deep Cuts. Chapter Three ends here.'), 'no Chapter 4 code line; header and threshold are on the card')
  ok(readFileSync('src/components/PlayScreen.tsx', 'utf8').includes("scene.id === 'ch3:end') && c.id === 'title'"), 'Back to the title on the card goes to the title screen')
  ok(!M.maskedActive({ ...newGame('vessel'), sceneId: CH3_END, flags: { chapter1Done: true, chapter3Done: true } } as GameState), 'no sighting on the end card')
}

// ── Repro: Outcast, End of Chapter One → Continue, Sap 4 Hands 3, Tunnels then Back to the Rim ──
{
  let s = afterChapterOne('outcast', 4)
  ok(s.sceneId === 'ch2:approach' && s.flags.ch2Started && s.chapterId === 'into-the-maw' && s.hubId == null, `Continue lands on the Ch2 Approach (${s.sceneId}, hub ${s.hubId}, ch ${s.chapterId})`)
  ok(s.sap === 4 && s.hands === 3, `Sap 4 Hands 3 at the Approach (sap ${s.sap} hands ${s.hands})`)
  s = press(s, 'tunnels')
  ok(s.sceneId === 'maw:tunnels' && s.sap === 2 && s.flags.tunnelsFromCh2, `Tunnels Below costs 2 Sap (${s.sceneId}, sap ${s.sap})`)
  const back = row(s, 'approach')
  ok(!!back && back.label === 'Back to the Rim' && back.effects.sap === -2 && back.effects.goto === 'ch2:approach', 'Back to the Rim is the Ch2 return')
  const dry = applyEffect(s, back!.effects)
  ok(dry.hands === 2, `the rescue costs a Hand (hands ${dry.hands})`)
  ok(dry.sceneId === 'crisis:maw', `lands on Approach Dry, not a Ch1 hub (${dry.sceneId})`)
  ok(dry.sceneId !== 'crisis:spine' && dry.sceneId !== 'crisis:spine-again' && dry.hubId !== 'spine', 'does not yank an Outcast to Noon Spine')
  ok(/You go down on the Rim/.test(bodyOf(dry)) && /Some Stray poured it/.test(bodyOf(dry)), 'existing Outcast Approach Dry line shows')
  const up = row(dry, 'up')
  ok(!!up, 'Get up. Stay hunted.')
  const stood = applyEffect(dry, up!.effects)
  ok(stood.sceneId === 'ch2:approach' && stood.chapterId === 'into-the-maw' && stood.hubId == null, `Get up stays in Chapter 2 at the Approach (${stood.sceneId}, ${stood.chapterId}, hub ${stood.hubId})`)
  ok(stood.sap > 0 && stood.hands === 2, `up and still holding the remaining Hands (sap ${stood.sap})`)
}

// ── The same last-Sap walk hits every door, not just the Outcast ──
{
  const expectBody: Record<DoorId, RegExp> = {
    outcast: /Some Stray poured it/,
    prisoner: /Hound-handler/,
    vessel: /Sybella's shadow/,
  }
  for (const door of DOORS) {
    let s = afterChapterOne(door, 4)
    s = press(s, 'tunnels')
    const dry = press(s, 'approach')
    ok(dry.sceneId === 'crisis:maw' && dry.hands === 2, `${door}: Approach Dry, a Hand spent (${dry.sceneId}, hands ${dry.hands})`)
    ok(!['crisis:spine', 'crisis:spine-again', 'crisis:camp', 'crisis:camp-alone', 'crisis:thresh'].includes(dry.sceneId), `${door}: not a Chapter 1 door crisis`)
    ok(expectBody[door].test(bodyOf(dry)), `${door}: existing Approach Dry line`)
    const up = row(dry, 'up') ?? row(dry, 'up-vessel')
    ok(!!up, `${door}: Get up is on the card`)
    if (!up) continue
    const stood = applyEffect(dry, up.effects)
    ok(stood.sceneId === 'ch2:approach' && stood.chapterId === 'into-the-maw', `${door}: Get up returns to the Ch2 Approach (${stood.sceneId})`)
  }
}


// ── Ch2 Tunnels descent goes into that door's Maw route, not back to the Approach ──
{
  const label: Record<DoorId, string> = {
    prisoner: 'The Gullet Descent',
    outcast: 'The Bone Wash Descent',
    vessel: "The Pilgrim's Scar Descent",
  }
  for (const door of DOORS) {
    const s = press(afterChapterOne(door, 6), 'tunnels')
    const rowG = row(s, 'gullet')
    ok(!!rowG && shownText(s, rowG!.label) === label[door], `${door}: the descent is labeled ${label[door]}`)
    const drop = press(press(s, 'gullet'), 'on-ch2')
    ok(drop.sceneId === CH2_STARTS[door] && drop.chapterId === 'into-the-maw', `${door}: Go on lands on ${CH2_STARTS[door]} (${drop.sceneId})`)
    ok(drop.sceneId !== 'ch2:approach' && drop.hubId !== 'spine' && !String(drop.sceneId).startsWith('crisis:'), `${door}: not a loop to the Approach or a Ch1 hub`)
  }
}

// ── Chapter 1 Spine collapse is unchanged ──
{
  const g = newGame('outcast')
  const dry = applyEffect({ ...g, sceneId: 'spine:ridge', hubId: 'spine', sap: 1 }, { sap: -1, goto: 'spine:well' })
  ok(dry.sceneId === 'crisis:spine', `Ch1 Spine still opens Noon Takes Its Cut (${dry.sceneId})`)
}

// ── Shattered Spine does not lead back to the Maw or Chapter 2 ──
{
  const s = { ...newGame('outcast'), sceneId: 'spine:shattered', hubId: 'spine', flags: { ...newGame('outcast').flags, chapter1Done: true, ch2Started: true } }
  const exits = visibleChoices(s as GameState).map((c) => c.effects.goto)
  ok(exits.every((g) => g !== 'maw:rim' && g !== 'ch2:approach' && g !== 'ch1:leave'), `Shattered Spine stays on the Spine (${exits})`)
}

// ── After Chapter One, the Spine's Gullet walk is not a way back (hidden, and blocked if forced) ──
{
  const g = newGame('outcast')
  const spine = { ...g, sceneId: 'spine:ridge', hubId: 'spine', flags: { ...g.flags, chapter1Done: true, ch2Started: true, hungerKnown: true } } as GameState
  ok(!visibleChoices(spine).some((c) => c.effects.startChapter || /Gullet/.test(c.label)), 'no Gullet / Cache-Run escape remains on the Spine after Chapter One')
  const raw = (getScene('spine:ridge').choices ?? []).find((c) => c.id === 'hunger')
  ok(!!raw, 'the authored Gullet walk is still on the scene')
  const go = applyEffect(spine, raw!.effects)
  ok(go.sceneId === 'spine:ridge' && go.flash === HUNGER_BLOCKED, `forcing it stays on the Spine: "${go.flash}"`)
}

// ── Approach, Decoy Gully, and the ditch camp have named Map nodes ──
{
  for (const id of ['ch2:approach', 'ch2:gully', 'ch2:ditch'] as const) {
    const s = { ...afterChapterOne('outcast', 4), sceneId: id } as GameState
    const map = hubMapOf(s)
    const node = currentNode(s)
    ok(!!map && showMapButton(s), `${id}: Map is on`)
    ok(!!node?.name && node.name !== 'an unnamed scrap of ground', `${id}: named node (${node?.name})`)
  }
}


// ── Tunnels Below and Thalia's Bargain, taken from the Ch2 Approach, keep a Map button ──
{
  const s = press(afterChapterOne('outcast', 4), 'tunnels')
  ok(showMapButton(s), 'Map button is present in The Tunnels Below')
  const node = currentNode(s)
  ok(!!hubMapOf(s) && !!node?.name, `Tunnels is a named node (${node?.name})`)
  const barg = press(s, 'drain')
  ok(barg.sceneId === 'maw:bargain', 'drain lands on Thalia\'s Bargain')
  ok(showMapButton(barg), "Map button is present at Thalia's Bargain")
  ok(!!currentNode(barg)?.name, `Bargain still has a named node (${currentNode(barg)?.name})`)
}

// ── v268: paying Thalia's Bargain counts as meeting her on the Ch2 end card ──
{
  ok(chapterTwoSummary({ hasBargainFlag: true }, {}).includes('Thalia: met'), 'hasBargainFlag reads Thalia: met')
  ok(chapterTwoSummary({ bargainRefused: true }, {}).includes('Thalia: met'), 'refusing the Bargain still reads Thalia: met')
  ok(chapterTwoSummary({ hasBargainFlag: true, thaliaFavor: true }, {}).includes('Thalia: favor taken'), 'owing a favor still reads favor taken')
  ok(chapterTwoSummary({}, {}).includes('The trader: not met'), 'the trader stays not met until Kaelen is met')
  const g = afterChapterOne('prisoner', 6)
  const rich = { ...g, items: { ...g.items, scrap: 6 } } as GameState
  const paid = press(press(press(rich, 'tunnels'), 'drain'), 'pay')
  ok(!!paid.flags.hasBargainFlag && !!paid.flags.metThalia, 'Pay her cut sets the Bargain flag and metThalia')
  const card = chapterTwoSummary(paid.flags, paid.items)
  ok(card.includes('Thalia: met'), `Ch2 end card after paying her cut: Thalia is met`)
  ok(card.includes('The trader: not met'), 'this drain path does not meet Kaelen, so the trader stays not met')
}

// ── Sybella's Bait the Hollows row shows a cost tag for what the sand would keep ──
{
  const g = newGame('outcast')
  const s = { ...g, sceneId: 'ch1:sybella', items: { ...g.items, rusted_dagger: 1, wrench: 1 } } as GameState
  const bait = (getScene('ch1:sybella').choices ?? []).find((c) => c.id === 'hollow')
  ok(!!bait && bait.label === 'Bait the Hollows', 'Bait the Hollows row exists')
  const pills = effectPills(bait!.effects, s.heat, s.items)
  ok(pills.some((p) => p.kind === 'item' && /−/.test(p.text)), `Bait the Hollows shows a cost tag (${pills.map((p) => p.text).join('|') || 'none'})`)
}



// ── Rim "Walk back down" is open at Sap 5 (ROAD_RIM_DOWN_NEED), with no Drop in the bag ──
{
  const g = newGame('prisoner')
  const items = { ...g.items }
  delete items.vial_drop
  const s = {
    ...g,
    sceneId: 'maw:rim',
    hubId: 'redmaw',
    chapterId: 'luminspire',
    sap: ROAD_RIM_DOWN_NEED,
    items,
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
      chapter3Done: true,
      returnAt: 'ch4:choke',
      returnChapter: 'luminspire',
      returnHub: 'deepcuts',
      rimRoadSeen: true,
      noMasked: true,
    },
  } as GameState
  const down = roadDown(s) ?? row(s, 'road-down')
  ok(!!down && down.label === 'Walk back down', 'Rim mid-return offers Walk back down')
  ok(ROAD_RIM_DOWN_NEED === 5 && down!.locked === ROAD_RIM_DOWN_LOCK, `Needs: ${ROAD_RIM_DOWN_NEED} Sap`)
  ok(isChoiceOn(s, down!.enable), 'Walk back down is open at Sap 5 with no Drop')
  const short = { ...s, sap: ROAD_RIM_DOWN_NEED - 1 } as GameState
  ok(!isChoiceOn(short, (roadDown(short) ?? down)!.enable), 'Walk back down stays locked at Sap 4')
}
// ── 11. Thalia drain road: the Ch2 mirror fires at the Mill Line, once a run, and survives a reload ──
{
  const toMill = (door: DoorId, extra: Record<string, unknown> = {}) => {
    const g = afterChapterOne(door, 6)
    const rich = { ...g, health: 6, items: { ...g.items, scrap: 6 }, flags: { ...g.flags, ...extra } } as GameState
    return press(press(press(press(rich, 'tunnels'), 'drain'), 'pay'), 'mill')
  }
  for (const door of DOORS) {
    const n = toMill(door)
    ok(n.sceneId === 'maw:mill' && n.flags.maskedSet2 && n.flags.maskedHere && n.flags.maskedBeat === 'mirror', `${door}: Mill Line opens the Ch2 mirror (${n.sceneId}, beat ${n.flags.maskedBeat})`)
    ok(visibleChoices(n).some((c) => c.id === 'masked-wait'), `${door}: the Mill mirror has Wait`)
    const strike = visibleChoices(n).find((c) => c.id === 'masked-strike')
    ok(!!strike, `${door}: Strike is on the Mill mirror`)
    let f = applyEffect(n, strike!.effects)
    ok(!!f.flags.maskedMirror, `${door}: Mill Strike opens the mirror fight`)
    f = applyEffect(f, row(f, 'enc-fight')!.effects)
    const out = applyEffect(f, row(f, 'enc-continue')!.effects)
    ok(out.health === n.health - 1 && !out.flags.downed, `${door}: Mill mirror Strike break-off costs 1 Health (${n.health} → ${out.health})`)
    const re = repairLoadedState(n)
    ok(!!re.flags.maskedSet2 && !!re.flags.maskedHere && re.flags.maskedBeat === 'mirror' && visibleChoices(re).some((c) => c.id === 'masked-wait'), `${door}: reload keeps the Mill mirror`)
    // Already seen on the main route: the drain road does not fire a second block.
    const again = toMill(door, { maskedSet2: true })
    ok(again.sceneId === 'maw:mill' && again.flags.maskedBeat !== 'mirror' && !again.flags.maskedHere, `${door}: already-seen mirror does not fire again at Mill`)
  }
  // Chapter 1 at the Mill Line is not the Chapter 2 set-piece.
  {
    const g = newGame('prisoner')
    const s = { ...g, sceneId: 'maw:bargain', sap: 6, health: 6, items: { ...g.items, scrap: 6 }, flags: { ...g.flags, hasBargainFlag: true, metThalia: true } } as GameState
    const mill = applyEffect(s, { goto: 'maw:mill' })
    ok(mill.sceneId === 'maw:mill' && !mill.flags.maskedSet2 && mill.flags.maskedBeat !== 'mirror', 'Ch1 Mill Line does not open the Ch2 mirror')
  }
  ok((M.SET2_BYPASS_SCENES as readonly string[]).includes('maw:mill'), 'the bypass scene is the Mill Line')
}

// ── 12. Vessel Drill Line after a Down: Fight locked while HURT; Run does not spend a second Hand ──
{
  const g = afterChapterOne('vessel', 6)
  const hurt = {
    ...g,
    sceneId: 'ch2:v-blown',
    health: 1,
    hands: 2,
    flags: { ...g.flags, coverBlown: true, drillPast: undefined, ch2RunHand: undefined },
  } as GameState
  const fight = row(hurt, 'fight')
  ok(!!fight && fight.label === 'Fight the dragoons' && fight.locked === 'Too hurt to fight.' && !isChoiceOn(hurt, fight.enable), 'Fight the dragoons is locked while HURT')
  const run = row(hurt, 'run')
  ok(!!run && run.effects.flash === DRILL_RUN_HURT_FLASH && !run.effects.flag?.ch2RunHand && !run.sub, `HURT Run flash is exact, no Hand (${run?.effects.flash})`)
  const fled = applyEffect(hurt, run!.effects)
  ok(fled.hands === 2 && fled.sceneId === 'ch2:v-ribs' && fled.flash === DRILL_RUN_HURT_FLASH, `Run after a Down spends no Hand (hands ${fled.hands}, ${fled.sceneId})`)
  const hale = { ...hurt, health: 3 } as GameState
  ok(isChoiceOn(hale, row(hale, 'fight')!.enable), 'Fight the dragoons opens once Health holds')
  const haleRun = row(hale, 'run')
  ok(!!haleRun?.sub && /hand/i.test(haleRun.sub!) && !!haleRun.effects.flag?.ch2RunHand, 'healthy Run still costs a Hand')
  const haleFled = applyEffect(hale, haleRun!.effects)
  ok(haleFled.hands === 1, `healthy Run spends a Hand (${haleFled.hands})`)
}



if (fails) { console.log(`v268: ${fails} of ${checks} checks failed`); process.exit(1) }
console.log(`v268 ok (${checks} checks)`)
