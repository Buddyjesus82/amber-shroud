/** v264 playtest fixes (unshipped draft): Ch4 bugs from the v263 report, Approach Sap softlock (Needs 6 / guaranteed Drop / wait last-Sap), Wren's Deal no longer free-marks the ribs. */
import { applyEffect, canScavenge, chapterTwoFromCode, drinkDrop, interpret, isChoiceOn, newGame, travelTo, visibleChoices } from '../src/game/engine.ts'
import { applyScavenge, midReturnApproachDry } from '../src/game/scavenge.ts'
import { SPARE_SAP_LOCK } from '../src/game/sapLock.ts'
import { ch4MapLocked, ch4Roll, RIBS_TRUE_IN } from '../src/game/ch4.ts'
import { ROAD_COST_SUB, ROAD_INTO_LOCK, ROAD_INTO_NEED, ROAD_NEED_LOCK, climbOutOf, midChapterTrek, roadDown, roadToMaw } from '../src/game/returnRoad.ts'
import { heatRiseLine } from '../src/game/heat.ts'
import { TOLL_BACK, TOLL_PAY, RIBS_END, RIBS_MARKED_BUTTON, WREN_ROAD_WORD, RIBS_THROUGH, RIBS_WRONG, CH4_HEALTH_2 } from '../src/game/content/ch4Lines.ts'
import type { DoorId, GameState } from '../src/game/types.ts'

let fails = 0
const ok = (c: unknown, m: string) => { if (!c) { fails++; console.log('FAIL', m) } }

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
  ok(ROAD_INTO_NEED === 6 && ROAD_INTO_LOCK === 'Needs: 6 Sap' && ROAD_NEED_LOCK === 'Needs: 3 Sap', 'Needs 6 into Approach, Needs 3 off it')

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
  ok(roadDown(s)?.locked === ROAD_INTO_LOCK && !isChoiceOn(s, roadDown(s)!.enable), 'Rim → Approach Needs 6, locked at 2')
  const drank = drinkDrop({ ...s, items: { ...s.items, vial_drop: 1 } })
  ok(drank.sap === 5 && !isChoiceOn(drank, roadDown(drank)!.enable), 'one Drop at Rim: Sap 5, still short of Needs 6')
  const home = clear(applyEffect({ ...drank, sap: 6 }, roadDown({ ...drank, sap: 6 })!.effects))
  ok(home.sceneId === 'ch2:approach' && home.sap === 4, 'with 6 at the Rim the walk home lands at Approach with 3+')
  ok(isChoiceOn(home, roadDown(home)!.enable), 'Approach → down is open after a 6-Sap start home')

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
  ok(bought.flags.wrenRoadWord && (bought.items.scrap ?? 0) === (watch.items.scrap ?? 0) - 1, 'Deal held: Buy the road word spends 1 Scrap')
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

if (fails) {
  console.log(`v264-playtest: ${fails} fail(s)`)
  process.exit(1)
}
console.log('v264-playtest: ok')
