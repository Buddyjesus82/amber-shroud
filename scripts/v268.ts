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
 *   npx tsx scripts/v268.ts
 */
import { readFileSync } from 'node:fs'
import { applyEffect, bodyOf, chapterTwoFromCode, isChoiceOn, newGame, travelTo, visibleChoices } from '../src/game/engine.ts'
import { getScene } from '../src/game/content/index.ts'
import { chapterTwoSummary } from '../src/game/content/intoTheMaw.ts'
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
const DOORS: DoorId[] = ['prisoner', 'outcast', 'vessel']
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
  ok(readFileSync('src/game/content/ch3EndLines.ts', 'utf8').includes('FLAGGED for approval'), 'new lines are flagged for approval')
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
  ok(chapterThreeSummary({ wrenPromise: true, causewayCrossed: true }, { spire_key: 1 }).includes("The lockbox: Wren's Deal") && chapterThreeSummary({ causewayCrossed: true }, { spire_key: 1 }).includes('Marta Pryce: slipped past') && chapterThreeSummary({}, { spire_key: 1 }).includes('Spire Key: kept'), 'existing wording reused')
  ok(readFileSync('src/components/PlayScreen.tsx', 'utf8').includes("scene.id === 'ch3:end') && c.id === 'title'"), 'Back to the title on the card goes to the title screen')
  ok(!M.maskedActive({ ...newGame('vessel'), sceneId: CH3_END, flags: { chapter1Done: true, chapter3Done: true } } as GameState), 'no sighting on the end card')
}

if (fails) { console.log(`v268: ${fails} of ${checks} checks failed`); process.exit(1) }
console.log(`v268 ok (${checks} checks)`)
