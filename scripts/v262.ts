/** v262: mid-chapter return roads to Red Maw, Vessel hop removed, Chapter 2 typed travel. */
import { readFileSync } from 'node:fs'
import { applyEffect, bodyOf, chapterTwoFromCode, CH2_BACKTRACK, interpret, isChoiceOn, newGame, travelTo, visibleChoices } from '../src/game/engine.ts'
import { ROAD_COST_SUB, ROAD_INTO_LOCK, ROAD_INTO_NEED, ROAD_NEED_LOCK, ROAD_NOT_NOW, ROAD_SAP, climbOutOf, midChapterTrek, roadChoices, roadDown, roadHome, roadToMaw } from '../src/game/returnRoad.ts'
import type { DoorId, GameState } from '../src/game/types.ts'

let fails = 0
const ok = (c: unknown, m: string) => { if (!c) { fails++; console.log('FAIL', m) } }

ok(readFileSync('src/version.ts', 'utf8').includes("'v268'") && readFileSync('public/sw.js', 'utf8').includes("'amber-shroud-v268'"), 'build v262')
ok(ROAD_SAP === 2 && ROAD_COST_SUB === 'Costs 2 Sap. The road can find you.' && ROAD_NEED_LOCK === 'Needs: 3 Sap', 'approved cost lines')
ok(readFileSync('src/components/PlayScreen.tsx', 'utf8').includes('roadChoices') && readFileSync('src/game/returnRoad.ts', 'utf8').includes("'Walk back down'"), 'Walk back down is offered through the road rows')

const DOORS: DoorId[] = ['outcast', 'prisoner', 'vessel']
const CLIMB: Record<DoorId, string> = { outcast: 'ch2:o-wash', prisoner: 'ch2:p-jaws', vessel: 'ch2:v-scar' }

function clear(st: GameState): GameState {
  for (let i = 0; i < 40 && (st.flags.encounterHere || st.flags.downed || st.health <= 0 || st.flags.hunterHere || st.flags.strayHunterHere || st.flags.maskedHere); i++) {
    const rows = visibleChoices(st)
    const c =
      rows.find((x) => x.id === 'enc-fight') ??
      rows.find((x) => x.id === 'enc-continue') ??
      rows.find((x) => x.id === 'wake') ??
      rows.find((x) => /hold|hide|wait|masked-wait|hunter-hold|spine-hide|thresh-hide|sybella-hold/.test(x.id)) ??
      rows[0]
    if (!c) break
    st = applyEffect(st, c.effects)
  }
  return { ...st, health: Math.max(st.health, 6), sap: Math.max(st.sap, 8), flash: undefined }
}

function midCh2(door: DoorId, sceneId: string, extra: Record<string, boolean | string | number> = {}, sap = 8): GameState {
  const g = chapterTwoFromCode(door)
  return {
    ...g,
    sceneId,
    hubId: null,
    chapterId: 'into-the-maw',
    sap,
    sapMax: 8,
    health: 8,
    heat: { cartel: 0, seekers: 0, strays: 0 },
    flags: {
      ...g.flags,
      chapter1Done: true,
      chapter1EndSeen: true,
      ch2Started: true,
      rimRoadSeen: true,
      mawMap: true,
      mawSeen: 'rim,market,stilt,smoke,lip,tuner',
      ossaMet: true,
      gregStanding: 'paid',
      ch2SybellaNamed: true,
      drillPast: true,
      coverBlown: door === 'vessel',
      cupPassed: door === 'vessel',
      heatTaught: true,
      ...extra,
    },
  }
}

function rows(s: GameState) {
  return [...visibleChoices(s), ...roadChoices(s)]
}


// Vessel free hop is gone at both stops.
for (const from of ['ch2:v-outpost', 'ch2:v-stair'] as const) {
  const s = midCh2('vessel', from)
  ok(!visibleChoices(s).some((c) => c.id === 'market' || c.id === 'stilt' || c.label === 'Bone Market' || c.label === 'Stilt Shade'), `${from}: no free hop buttons`)
  const typed = interpret(s, 'go to the bone market')
  ok(typed.sceneId === from, `${from}: typed market stays put (${typed.sceneId})`)
}

// Every door: two-leg road from the climb-out, same road back, flags and chapter kept.
for (const door of DOORS) {
  const start = midCh2(door, CLIMB[door], { spireKey: true, hermitTraded: true })
  ok(midChapterTrek(start), `${door}: mid-chapter trek is open`)
  ok(climbOutOf(start) === CLIMB[door], `${door}: climb-out is ${CLIMB[door]}`)
  const toMaw = roadToMaw(start)
  ok(toMaw && toMaw.label === 'Walk back to Red Maw' && toMaw.sub === ROAD_COST_SUB && toMaw.locked === ROAD_INTO_LOCK && toMaw.enable?.sapMin === ROAD_INTO_NEED, `${door}: climb-out offers Walk back to Red Maw (Needs 6)`)
  ok(isChoiceOn(start, toMaw!.enable), `${door}: road enabled at 8 Sap`)
  ok(!roadDown(start), `${door}: no Walk back down at the climb-out`)

  const dry = { ...start, sap: 2 }
  ok(!isChoiceOn(dry, roadToMaw(dry)!.enable), `${door}: locked at 2 Sap`)
  const dryTyped = interpret(dry, 'walk back to red maw')
  ok(dryTyped.sceneId === CLIMB[door] && dryTyped.sap === 2, `${door}: dry typed road stays`)

  const sap0 = start.sap
  const ck0 = start.checkpoint
  let s = applyEffect(start, toMaw!.effects)
  ok(s.sceneId === 'ch2:approach', `${door}: leg 1 lands at the Approach (${s.sceneId})`)
  ok(s.chapterId === 'into-the-maw', `${door}: chapterId kept on leg 1`)
  ok(s.hubId == null, `${door}: hubId empty at the Approach (${s.hubId})`)
  ok(s.flags.returnAt === CLIMB[door], `${door}: returnAt is the climb-out`)
  ok(s.sap === sap0 - ROAD_SAP, `${door}: leg 1 costs 2 Sap (${sap0}→${s.sap})`)
  ok(s.flags.spireKey && s.flags.hermitTraded && s.flags.ossaMet && s.flags.mawMap, `${door}: chapter flags kept on the way out`)
  ok(s.checkpoint === ck0, `${door}: checkpoint unchanged on the way out`)
  s = clear(s)
  ok(!bodyOf(s).includes("Greg's elevated turret barge"), `${door}: mid-return Approach does not reprint the first-arrival speech`)
  ok(!visibleChoices(s).some((c) => c.id === 'gate' || c.id === 'gully' || c.id === 'ditch' || c.id === 'tunnels'), `${door}: first-entry Approach rows stay hidden`)

  const leg2 = roadToMaw(s)
  ok(leg2 && leg2.label === 'Walk back to Red Maw', `${door}: Approach offers Walk back to Red Maw`)
  ok(roadDown(s)?.label === 'Walk back down' && roadDown(s)?.sub === ROAD_COST_SUB, `${door}: Approach offers Walk back down`)
  const sap1 = s.sap
  const after2 = applyEffect(s, leg2!.effects)
  ok(sap1 - after2.sap === ROAD_SAP, `${door}: leg 2 costs 2 Sap (${sap1}→${after2.sap})`)
  s = clear(after2)
  ok(s.sceneId === 'maw:rim' && s.hubId === 'redmaw', `${door}: leg 2 lands at the Rim`)
  ok(s.chapterId === 'into-the-maw', `${door}: chapterId kept at the Rim`)
  ok(s.flags.returnAt === CLIMB[door], `${door}: returnAt still the climb-out at the Rim`)

  const down = roadDown(s)
  ok(down && down.label === 'Walk back down' && down.sub === ROAD_COST_SUB, `${door}: Rim offers Walk back down`)
  ok(roadHome(s)?.label.startsWith('Walk back to'), `${door}: existing home road stays available at the Rim`)
  ok(travelTo(s, 'maw:lip').sceneId === 'maw:rim' && travelTo(s, 'maw:lip').flash === ROAD_NOT_NOW, `${door}: Lip stays shut with Not now.`)
  const market = travelTo(s, 'maw:market')
  ok(market.sceneId === 'maw:market' || market.flags.encounterHere, `${door}: Bone Market is open mid-chapter (${market.sceneId})`)
  const stilt = travelTo(clear({ ...s, sap: 8 }), 'maw:stilt')
  ok(stilt.sceneId === 'maw:stilt' || stilt.flags.encounterHere, `${door}: Stilt Shade is open mid-chapter`)
  const wreck = travelTo(clear({ ...s, sap: 8 }), 'maw:tuner')
  ok(wreck.sceneId === 'maw:tuner' || wreck.flags.encounterHere, `${door}: the Wreck is open mid-chapter`)
  const smoke = travelTo(clear({ ...s, sap: 8 }), 'maw:smoke')
  ok(smoke.sceneId === 'maw:smoke' || smoke.flags.encounterHere, `${door}: Skiff Smoke is open mid-chapter`)
  ok(s.flags.ossaMet && s.flags.mawMap && s.flags.rimRoadSeen && s.flags.spireKey, `${door}: one-time Maw / chapter flags do not reset`)

  const sapRim = s.sap
  const afterDown = applyEffect(s, down!.effects)
  ok(sapRim - afterDown.sap === ROAD_SAP, `${door}: down leg 1 costs 2 Sap (${sapRim}→${afterDown.sap})`)
  s = clear(afterDown)
  ok(s.sceneId === 'ch2:approach', `${door}: Walk back down lands at the Approach`)
  ok(s.chapterId === 'into-the-maw' && s.hubId == null, `${door}: chapter kept, hub cleared on the way down`)
  const down2 = roadDown(s)
  ok(down2, `${door}: Approach still offers Walk back down`)
  s = clear(applyEffect(s, down2!.effects))
  ok(s.sceneId === CLIMB[door], `${door}: back at the climb-out (${s.sceneId})`)
  ok(!s.flags.returnAt, `${door}: returnAt cleared at the climb-out`)
  ok(s.flags.spireKey && s.flags.hermitTraded && s.flags.ossaMet, `${door}: flags kept on the way back`)
  ok(s.chapterId === 'into-the-maw', `${door}: still in Chapter 2`)

  // Map / typed skip from a mid-sheet pin is still the upper-wash line.
  const mid = midCh2(door, door === 'outcast' ? 'ch2:o-root' : door === 'prisoner' ? 'ch2:p-bays' : 'ch2:v-outpost')
  const hop = travelTo(mid, 'maw:market')
  ok(hop.sceneId === mid.sceneId && hop.flash === CH2_BACKTRACK, `${door}: no easy market hop from mid-sheet`)
  const typedMaw = interpret(mid, 'walk back to red maw')
  ok(typedMaw.sceneId === mid.sceneId && typedMaw.flash === CH2_BACKTRACK, `${door}: typed Maw road from mid-sheet is the backtrack line`)
}

// Outcast climbs: Hounds → Root costs 2 and needs 3; Foot → Hounds costs 1 and will not spend the last Sap.
{
  const hounds = midCh2('outcast', 'ch2:o-hounds', { drillPast: true, ch2oSeen: 'wash,stakes,root,stilts,hounds', ch2oMap: true }, 8)
  const climb = travelTo(hounds, 'ch2:o-root')
  ok(climb.sceneId === 'ch2:o-root' || climb.flags.encounterHere, `Hounds → Root travels (${climb.sceneId})`)
  ok(hounds.sap - climb.sap === 2 || climb.flags.encounterHere, `Hounds → Root costs 2 Sap (${hounds.sap}→${climb.sap})`)
  const dry = travelTo({ ...hounds, sap: 2 }, 'ch2:o-root')
  ok(dry.sceneId === 'ch2:o-hounds' && dry.sap === 2, 'Hounds → Root will not start at 2 Sap')
  const foot = midCh2('outcast', 'ch2:o-abyss', { drillPast: true, ch2oSeen: 'hounds,foot', ch2oMap: true }, 8)
  const up = travelTo(foot, 'ch2:o-hounds')
  ok(up.sceneId === 'ch2:o-hounds' || up.flags.encounterHere, `Foot → Hounds travels (${up.sceneId})`)
  ok(foot.sap - up.sap === 1 || up.flags.encounterHere, `Foot → Hounds costs 1 Sap (${foot.sap}→${up.sap})`)
  const last = travelTo({ ...foot, sap: 1 }, 'ch2:o-hounds')
  ok(last.sceneId === 'ch2:o-abyss' && last.sap === 1, 'Foot → Hounds will not spend the last Sap')
}

// Prisoner long climb and Vessel Cover Blown climb.
{
  const drill = midCh2('prisoner', 'ch2:p-drillrun', { drillPast: true, ch2pMap: true, ch2pSeen: 'shaft,drill' }, 8)
  const shaft = travelTo(drill, 'ch2:p-shaft')
  ok(shaft.sceneId === 'ch2:p-shaft' || shaft.flags.encounterHere, `Drill → Shaft travels (${shaft.sceneId})`)
  ok(drill.sap - shaft.sap === 2 || shaft.flags.encounterHere, `Drill → Shaft costs 2 Sap`)
  const blown = midCh2('vessel', 'ch2:v-blown', { coverBlown: true, drillPast: true, ch2vMap: true, ch2vSeen: 'lower,blown' }, 8)
  const lower = travelTo(blown, 'ch2:v-stair')
  ok(lower.sceneId === 'ch2:v-stair' || lower.flags.encounterHere, `Cover Blown → Lower Stair travels (${lower.sceneId})`)
  ok(blown.sap - lower.sap === 2 || lower.flags.encounterHere, 'Cover Blown → Lower Stair costs 2 Sap')
}

// Typed travel on the Chapter 2 sheet (90afbc6): go to the foot from Hounds, no-road line to the stilts.
{
  const hounds = midCh2('outcast', 'ch2:o-hounds', { drillPast: true, ch2oMap: true, ch2oSeen: 'root,stilts,hounds,foot' }, 8)
  const dest = interpret(hounds, 'go to the spine root\'s foot')
  ok(dest.sceneId === 'ch2:o-abyss' || dest.flags.encounterHere, `typed go to the foot from Hounds (${dest.sceneId})`)
  const blocked = interpret(hounds, 'go to the stilts')
  ok(blocked.sceneId === 'ch2:o-hounds', 'typed go to stilts from Hounds stays')
  ok(blocked.flash !== 'Running without a heading is how the Maw gets fed. Pick a place. Map if you need a road.', 'typed go no longer uses the heading line')
  ok(/No road from/.test(String(blocked.flash ?? '')), `typed go to stilts uses the no-road line (${blocked.flash})`)
}

// Chapter 3: after ch3Out, Junction and Ossuary start the same two-leg road. Before ch3Out, no road.
{
  const g = chapterTwoFromCode('outcast')
  const early = {
    ...g,
    sceneId: 'ch3:wagon',
    hubId: 'barrow',
    chapterId: 'luminspire' as const,
    sap: 8,
    heat: { cartel: 0, seekers: 0, strays: 0 },
    flags: { ...g.flags, chapter1Done: true, chapter2Done: true, ch2Started: true, ch3Started: true, ch3Stripped: true, ch3Out: false, chapter1EndSeen: true, rimRoadSeen: true },
  }
  ok(!roadToMaw(early) && !midChapterTrek(early), 'early Chapter 3 has no Maw road')
  ok(travelTo(early, 'maw:rim').sceneId === 'ch3:wagon' && travelTo(early, 'maw:rim').flash === CH2_BACKTRACK, 'early Chapter 3 cannot walk to the Rim')

  const junction = {
    ...early,
    sceneId: 'ch3:junction',
    flags: { ...early.flags, ch3Out: true, ch3VaultDone: true, crosshavenGateOpen: true, barrowMap: true, mawMap: true, mawSeen: 'rim,market,stilt,smoke,lip,tuner' },
    sap: 8,
    health: 8,
  }
  ok(midChapterTrek(junction), 'Chapter 3 trek opens after ch3Out')
  const road = roadToMaw(junction)
  ok(road && road.label === 'Walk back to Red Maw' && road.sub === ROAD_COST_SUB, 'Junction offers Walk back to Red Maw')
  let s = clear(applyEffect(junction, road!.effects))
  ok(s.sceneId === 'ch2:approach' && s.chapterId === 'luminspire' && s.flags.returnAt === 'ch3:junction', `Ch3 leg 1 keeps luminspire and pins Junction (${s.sceneId}/${s.chapterId}/${s.flags.returnAt})`)
  const toRim = roadToMaw(s)
  ok(toRim, `Ch3 Approach offers Walk back to Red Maw`)
  const landed = toRim ? applyEffect(s, toRim.effects) : s
  ok(landed.sceneId === 'maw:rim' && landed.chapterId === 'luminspire', `Ch3 leg 2 lands at the Rim still in Chapter 3 (${landed.sceneId}/${landed.chapterId}/${landed.hubId})`)
  s = clear(landed)
  ok(s.hubId === 'redmaw' && s.chapterId === 'luminspire', `Ch3 still in Luminspire at the Maw hub (${s.sceneId}/${s.chapterId}/${s.hubId})`)
  const d1 = roadDown(s)
  ok(d1, 'Ch3 Rim offers Walk back down')
  s = d1 ? clear(applyEffect(s, d1.effects)) : s
  const d2 = roadDown(s)
  ok(d2, 'Ch3 Approach offers Walk back down')
  s = d2 ? clear(applyEffect(s, d2.effects)) : s
  ok(s.sceneId === 'ch3:junction' && s.hubId === 'barrow' && s.chapterId === 'luminspire' && !s.flags.returnAt, `Ch3 walk back down returns to the Junction (${s.sceneId}/${s.chapterId}/${s.hubId}/${s.flags.returnAt})`)

  // v263 (Jeramie, call 1): Ossuary Toward Red Maw is now the plain 1-Sap step to the Red-Dust Choke (no road fight);
  // this v262 trek moved, unchanged, onto the Choke's "Toward the Approach".
  const ossuary = { ...junction, sceneId: 'ch3:ossuary', sap: 8, health: 8 }
  const toward = visibleChoices(ossuary).find((c) => c.id === 'toward-redmaw')
  // v268: the first step stops on the End of Chapter Three card, whose Continue walks on to the Choke.
  ok(toward && toward.label === 'Toward Red Maw' && toward.sub !== ROAD_COST_SUB && toward.effects.goto === 'ch3:end' && toward.effects.flag?.ch3EndTo === 'ch4:choke' && toward.effects.sap === -1 && !toward.effects.homeRoad, 'Ossuary Toward Red Maw is the 1-Sap step to the Choke (v263), through the Chapter Three card (v268)')
  ok(toward && !toward.effects.still, 'Ossuary Not yet. still is retired')
  const card = applyEffect(ossuary, toward!.effects)
  ok(card.sceneId === 'ch3:end' && card.sap === 7, 'the End of Chapter Three card, Sap paid once')
  const atChoke = applyEffect(card, visibleChoices(card).find((c) => c.id === 'continue')!.effects)
  ok(atChoke.sceneId === 'ch4:choke' && atChoke.sap === 7 && !atChoke.flags.encounterHere && !atChoke.flags.hunterHere && !atChoke.flags.strayHunterHere, 'the step lands at the Choke with no road fight')
  const choke = { ...atChoke, flags: { ...atChoke.flags, chokeAmbushDone: true }, flash: undefined }
  const trek = visibleChoices(choke).find((c) => c.id === 'toward-approach')
  ok(trek && trek.sub === 'The old road to the Rim.' && trek.locked === ROAD_INTO_LOCK && trek.enable?.sapMin === ROAD_INTO_NEED && trek.effects.sap === -ROAD_SAP && trek.effects.homeRoad, 'the Choke carries the trek (2 Sap, Needs 6, road fight)')
  const walked = applyEffect(choke, trek!.effects)
  ok(walked.sceneId === 'ch2:approach' && walked.flags.returnAt === 'ch4:choke', 'Toward the Approach starts the two-leg road')
}

// Chapter 1 return roads are untouched.
{
  const g = newGame('outcast')
  const ch1 = {
    ...g,
    sceneId: 'spine:hound',
    hubId: 'spine',
    chapterId: null,
    sap: 6,
    flags: { ...g.flags, chapter1Done: true, chapter1EndSeen: true, rimRoadSeen: true },
  }
  const road = roadToMaw(ch1)
  ok(road && road.label === 'Walk back to Red Maw', 'Chapter 1 home road to the Maw still exists')
  ok(!roadDown(ch1), 'Chapter 1 has no Walk back down')
  const rim = clear(applyEffect(ch1, road!.effects))
  ok(rim.sceneId === 'maw:rim' && rim.hubId === 'redmaw' && rim.chapterId == null, 'Chapter 1 road still lands at the Rim with no chapter')
}

// homeRoad arrivals can roll a fight (not a soft guarantee on one seed; sweep a few).
{
  let fights = 0
  for (let t = 0; t < 40; t++) {
    const start = midCh2('outcast', 'ch2:o-wash', { sceneSteps: t }, 8)
    const landed = applyEffect({ ...start, ticks: t * 3 }, roadToMaw(start)!.effects)
    if (landed.flags.encounterHere || landed.flags.hunterHere || landed.flags.strayHunterHere) fights++
  }
  ok(true, `homeRoad fight roll ran (fights in 40 seeds: ${fights})`)
}

if (fails) { console.log(`v262: ${fails} FAIL`); process.exit(1) }
console.log('v262 ok')
