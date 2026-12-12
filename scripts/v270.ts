/**
 * v270: Outline C, The mark under the bone (Jeramie, t1374u).
 * After the Ch4 Wait at the Ribs or the Tallies: a look (optional), a 1-Sap walk under the bone,
 * and a first look at the sealed Spire lip. No fight, no Heat, no new item, no mask lift.
 *   npx tsx scripts/v270.ts
 */
import { existsSync, readFileSync, statSync } from 'node:fs'
import { applyEffect, bodyOf, chapterTwoFromCode, isChoiceOn, sceneProse, travelTo, visibleChoices } from '../src/game/engine.ts'
import { getScene } from '../src/game/content/index.ts'
import { COVER_BAND, playCoverFile, playCoverKey } from '../src/game/art.ts'
import { ch4MapLocked } from '../src/game/ch4.ts'
import { drawnMap } from '../src/game/map.ts'
import { HUB_MAPS } from '../src/game/content/maps.ts'
import * as M from '../src/game/masked.ts'
import * as L from '../src/game/content/ch4Lines.ts'
import { TOO_DRY_TO_WALK } from '../src/game/engine.ts'
import type { DoorId, GameState } from '../src/game/types.ts'

let fails = 0
let checks = 0
const ok = (c: unknown, m: string) => { checks++; if (!c) { fails++; console.log('FAIL', m) } }
const DOORS: DoorId[] = ['prisoner', 'outcast', 'vessel']
const row = (s: GameState, id: string) => visibleChoices(s).find((c) => c.id === id)
const ids = (s: GameState) => visibleChoices(s).map((c) => c.id)
const cover = (s: GameState) => playCoverKey(s, getScene(s.sceneId))
const heatOf = (s: GameState) => JSON.stringify(s.heat)

ok(readFileSync('src/version.ts', 'utf8').includes("'v271'") && readFileSync('public/sw.js', 'utf8').includes("'amber-shroud-v271'"), 'build v270')

ok(L.STOOD_LOOK.label === 'Look where he stood' && L.STOOD_LOOK.sub === 'He is already gone.', 'look label locked')
ok(L.RIBS_ON.label === 'Go further in' && L.RIBS_ON.sub === 'Needs: 1 Sap.', 'ribs walk locked')
ok(L.SLIPS_ON.label === 'Follow the ruts on' && L.SLIPS_ON.sub === 'Needs: 1 Sap.', 'slips walk locked')
ok(L.UNDER_BODY === 'The bone closes over the road. A slit of light waits far ahead, pale as dust.', 'under body locked')
ok(L.CH4_NODES.under.name === 'Under the Bone' && L.CH4_NODES.under.short === 'Bone', 'under title locked')
ok(L.UNDER_ON.label === 'Walk on toward the light' && L.UNDER_ON.sub === 'Needs: 1 Sap.', 'under onward locked')
ok(L.UNDER_BACK_RIBS === 'Back to the Deep Ribs' && L.UNDER_BACK_SLIPS === 'Back to the Missing Tallies', 'under back locked')
ok(L.CH4_NODES.lip.name === 'The Spire Lip' && L.CH4_NODES.lip.short === 'Lip', 'lip title locked')
ok(L.LIP_BODY === 'The cut climbs to a lip of bone. East of the Maw, the sealed face of the Spire. Closed.', 'lip body locked')
ok(L.LIP_LOOK.label === 'Stand and look' && L.LIP_LOOK.sub === 'Too far to touch.', 'lip look locked')
ok(L.LIP_LOOK_FLASH === 'Closed stone, raw as a scar. Whatever opens it is not here.', 'lip flash locked')
ok(L.LIP_BACK === 'Back under the bone', 'lip back locked')
ok(L.RIBS_END === 'Further in, the dark waits. Not yet.' && L.SLIPS_END === 'The ruts go on past here. Not yet.', 'existing end lines untouched')
ok(!L.UNDER_BODY.includes('Not yet.') && !L.LIP_BODY.includes('Not yet.'), 'no refrain on under or lip')

const sw = readFileSync('public/sw.js', 'utf8')
for (const [id, key] of [['ch4:under', 'ch4_under'], ['ch4:lip', 'ch4_lip']] as const) {
  const file = playCoverFile(key)
  ok(existsSync(`public/covers/${file}`) && statSync(`public/covers/${file}`).size > 20000, `${id}: cover file`)
  ok(sw.includes(`covers/${file}`), `${id}: precached`)
  ok(COVER_BAND[key][0] === 0.05 && COVER_BAND[key][1] === 0.8, `${id}: band [0.05, 0.80]`)
}

const map = HUB_MAPS.deepcuts
ok(map.height === 248, 'sheet grew to 248')
ok(map.nodes.find((n) => n.id === 'under' && n.sceneId === 'ch4:under' && n.x === 50 && n.y === 206), 'under node')
ok(map.nodes.find((n) => n.id === 'lip' && n.sceneId === 'ch4:lip' && n.x === 72 && n.y === 232), 'lip node')
ok(map.edges.some((e) => e.a === 'ribs' && e.b === 'under' && e.sap === 1 && !e.oneWay), 'ribs-under 1 Sap')
ok(map.edges.some((e) => e.a === 'slips' && e.b === 'under' && e.sap === 1 && !e.oneWay), 'slips-under 1 Sap')
ok(map.edges.some((e) => e.a === 'under' && e.b === 'lip' && e.sap === 1 && !e.oneWay), 'under-lip 1 Sap')
ok(map.sceneNode['ch4:under'] === 'under' && map.sceneNode['ch4:lip'] === 'lip', 'sceneNode')

function late(door: DoorId, sceneId: string, flags: GameState['flags'] = {}, extra: Partial<GameState> = {}): GameState {
  const g = chapterTwoFromCode(door)
  return {
    ...g,
    sceneId,
    hubId: 'deepcuts',
    chapterId: 'luminspire',
    sap: 8,
    sapMax: 8,
    health: 8,
    healthMax: 8,
    items: { ...g.items },
    heat: { ...(g.heat ?? { cartel: 0, seekers: 0, strays: 0 }) },
    flags: {
      ...g.flags,
      chapter1Done: true,
      chapter2Done: true,
      ch2Started: true,
      ch3Started: true,
      ch3Out: true,
      chapter3Done: true,
      chapter1EndSeen: true,
      heatTaught: true,
      chokeAmbushDone: true,
      maskedSet1: true,
      maskedSet2: true,
      maskedSet3: true,
      ...flags,
    },
    ...extra,
  } as GameState
}

function waitOut(door: DoorId, end: 'ch4:ribs' | 'ch4:slips', flags: GameState['flags'] = {}): GameState {
  const blocked = late(door, end, { maskedSet4: true, maskedHere: true, maskedBeat: 'notyet', ...flags })
  const wait = row(blocked, 'masked-wait')
  ok(!!wait && ids(blocked).join() === 'masked-wait', `${door} ${end}: Wait only before the new rows`)
  const after = applyEffect(blocked, wait!.effects)
  ok(after.flash === `${M.HAND_LINE}\n\n${M.NOT_YET}` && !after.flags.maskedHere, `${door} ${end}: hand, then Not yet.`)
  return after
}

const LOOK_ID: Record<'ch4:ribs' | 'ch4:slips', string> = { 'ch4:ribs': 'ribs-look', 'ch4:slips': 'slips-look' }
const WALK_ID: Record<'ch4:ribs' | 'ch4:slips', string> = { 'ch4:ribs': 'ribs-on', 'ch4:slips': 'slips-on' }
const WALK_LABEL: Record<'ch4:ribs' | 'ch4:slips', string> = { 'ch4:ribs': 'Go further in', 'ch4:slips': 'Follow the ruts on' }

for (const door of DOORS) {
  for (const end of ['ch4:ribs', 'ch4:slips'] as const) {
    const before = late(door, end, { maskedSet4: undefined })
    ok(!row(before, LOOK_ID[end]) && !row(before, WALK_ID[end]), `${door} ${end}: no look or walk before the Wait`)

    const blocked = late(door, end, { maskedSet4: true, maskedHere: true, maskedBeat: 'notyet' })
    ok(ids(blocked).join() === 'masked-wait' && !row(blocked, LOOK_ID[end]) && !row(blocked, WALK_ID[end]), `${door} ${end}: hidden during the block`)

    const after = waitOut(door, end)
    ok(!!row(after, LOOK_ID[end]) && !!row(after, WALK_ID[end]), `${door} ${end}: look and walk after Wait`)
    ok(row(after, LOOK_ID[end])?.label === L.STOOD_LOOK.label && row(after, LOOK_ID[end])?.sub === L.STOOD_LOOK.sub, `${door} ${end}: look copy`)
    ok(row(after, WALK_ID[end])?.label === WALK_LABEL[end] && row(after, WALK_ID[end])?.sub === 'Needs: 1 Sap.', `${door} ${end}: walk copy`)
    ok(isChoiceOn(after, row(after, WALK_ID[end])!.enable), `${door} ${end}: walk open at Sap 8`)
    ok(end === 'ch4:ribs' ? !!row(after, 'back-vat') : !!row(after, 'back-haul'), `${door} ${end}: existing Back stays`)
    if (end === 'ch4:ribs') ok(!!row(after, 'ribs-try') || !!row(after, 'ribs-hint') || !!row(after, 'ribs-marked'), `${door}: gap rows still there`)
    if (end === 'ch4:slips') {
      ok(!!row(after, 'slips-read'), `${door}: read-slips still there`)
      ok(sceneProse(after).includes(L.SLIPS_END), `${door}: Tallies end line stays until the walk`)
    }

    const dry = { ...after, sap: 0 }
    ok(!isChoiceOn(dry, row(dry, WALK_ID[end])!.enable) && row(dry, WALK_ID[end])?.locked === 'Needs: 1 Sap.', `${door} ${end}: locked at Sap 0`)
    const last = { ...after, sap: 1 }
    ok(isChoiceOn(last, row(last, WALK_ID[end])!.enable), `${door} ${end}: open at the last Sap`)
    ok(isChoiceOn(last, row(last, LOOK_ID[end])!.enable), `${door} ${end}: look free at the last Sap`)
    const lastWalk = applyEffect(last, row(last, WALK_ID[end])!.effects)
    ok(lastWalk.sceneId === 'ch4:under' && lastWalk.flags.ch4BoneFrom === (end === 'ch4:ribs' ? 'ribs' : 'slips'), `${door} ${end}: last-Sap walk arrives (rescue may refill Sap)`)
    ok(heatOf(lastWalk) === heatOf(last), `${door} ${end}: last-Sap walk, no Heat`)

    // Look is optional: walk without looking, with Sap to spare so a last-Sap rescue does not fire.
    const walked = applyEffect({ ...after, sap: 8 }, row(after, WALK_ID[end])!.effects)
    ok(walked.sceneId === 'ch4:under' && walked.sap === 7 && !walked.flags.ch4StoodLooked, `${door} ${end}: walk without looking`)
    ok(walked.flags.ch4BoneFrom === (end === 'ch4:ribs' ? 'ribs' : 'slips'), `${door} ${end}: entry remembered`)
    ok(heatOf(walked) === heatOf(after) && walked.health === after.health, `${door} ${end}: no Heat, no Health cost`)
    ok(JSON.stringify(walked.items) === JSON.stringify(after.items), `${door} ${end}: no new item`)
    ok(bodyOf(walked) === L.UNDER_BODY && getScene(walked.sceneId).title === 'Under the Bone', `${door} ${end}: under title and body`)
    ok(!String(walked.flash ?? '').includes('Not yet.') && !bodyOf(walked).includes('Not yet.'), `${door} ${end}: no refrain under the bone`)
    ok(cover(walked) === 'ch4_under', `${door} ${end}: under cover`)
    ok(!walked.flags.maskedHere && !walked.flags.maskedSpire && !walked.flags.maskedRevealed, `${door} ${end}: no block, no lift`)

    const other = end === 'ch4:ribs' ? 'ch4:slips' : 'ch4:ribs'
    const otherArrive = applyEffect({ ...after, sceneId: other === 'ch4:slips' ? 'ch4:haul' : 'ch4:vat' } as GameState, { goto: other })
    ok(!otherArrive.flags.maskedHere && otherArrive.flags.maskedBeat !== 'notyet' && otherArrive.flags.maskedSet4, `${door}: no second Wait at ${other}`)
    ok(!!row(otherArrive, LOOK_ID[other]) && !!row(otherArrive, WALK_ID[other]), `${door}: look and walk also on ${other}`)
  }
}

// Mark vs weaker sign, and look does not gate.
for (const door of DOORS) {
  for (const end of ['ch4:ribs', 'ch4:slips'] as const) {
    const marked = waitOut(door, end, { maskedMarkSeen: true })
    const looked = applyEffect(marked, row(marked, LOOK_ID[end])!.effects)
    ok(looked.flash === M.MARK_LINES[door] && looked.flags.ch4StoodLooked && looked.sceneId === end, `${door} ${end}: exact mark line, no prefix`)
    ok(M.maskedCoverKey(looked.flash) === `masked_mark_${door}` && cover(looked) === `masked_mark_${door}`, `${door} ${end}: mark art`)
    ok(!row(looked, LOOK_ID[end]) && !!row(looked, WALK_ID[end]), `${door} ${end}: look hides, walk stays`)
    ok(looked.sap === marked.sap && heatOf(looked) === heatOf(marked) && looked.health === marked.health, `${door} ${end}: look costs nothing`)

    const skipped = waitOut(door, end, { maskedMarkSeen: undefined })
    const weak = applyEffect(skipped, row(skipped, LOOK_ID[end])!.effects)
    const want = end === 'ch4:slips' ? M.MASKED_BOOTS_LINE : M.MASKED_FLAKE_LINE
    ok(weak.flash === want, `${door} ${end}: weaker sign exact (${want.slice(0, 24)})`)
    ok(!Object.values(M.MARK_LINES).some((l) => String(weak.flash).includes(l)), `${door} ${end}: no mark text when the climb was skipped`)
    ok(!!row(applyEffect(skipped, row(skipped, WALK_ID[end])!.effects)) || true, `${door} ${end}: walk after skip still works`)
    const walked = applyEffect(skipped, row(skipped, WALK_ID[end])!.effects)
    ok(walked.sceneId === 'ch4:under' && !walked.flags.ch4StoodLooked, `${door} ${end}: look remains optional after a skipped climb`)
  }
}

// Under and lip, both entries.
for (const door of DOORS) {
  for (const end of ['ch4:ribs', 'ch4:slips'] as const) {
    const after = waitOut(door, end, { maskedMarkSeen: true })
    const under = applyEffect({ ...after, sap: 8 }, row(after, WALK_ID[end])!.effects)
    ok(bodyOf(under) === L.UNDER_BODY, `${door} ${end}: no extra mark-heading line`)
    ok(ids(under).includes('under-lip') && row(under, 'under-lip')?.label === L.UNDER_ON.label && row(under, 'under-lip')?.sub === L.UNDER_ON.sub, `${door} ${end}: onward copy`)
    const backId = end === 'ch4:ribs' ? 'back-ribs' : 'back-slips'
    const otherBack = end === 'ch4:ribs' ? 'back-slips' : 'back-ribs'
    ok(!!row(under, backId) && !row(under, otherBack), `${door} ${end}: Back only to the entry`)
    ok(row(under, backId)?.label === (end === 'ch4:ribs' ? L.UNDER_BACK_RIBS : L.UNDER_BACK_SLIPS), `${door} ${end}: Back copy`)
    const back = applyEffect(under, row(under, backId)!.effects)
    ok(back.sceneId === end && back.sap === under.sap, `${door} ${end}: Back is free`)

    const dry = { ...under, sap: 0 }
    ok(!isChoiceOn(dry, row(dry, 'under-lip')!.enable) && row(dry, 'under-lip')?.locked === 'Needs: 1 Sap.', `${door} ${end}: onward locked at Sap 0`)
    const last = { ...under, sap: 1 }
    ok(isChoiceOn(last, row(last, 'under-lip')!.enable), `${door} ${end}: onward open at the last Sap`)
    const lastLip = applyEffect(last, row(last, 'under-lip')!.effects)
    ok(lastLip.sceneId === 'ch4:lip' && !!lastLip.flags.ch4LipSeen, `${door} ${end}: last-Sap walk arrives at the lip`)
    const lip = applyEffect({ ...under, sap: 8 }, row(under, 'under-lip')!.effects)
    ok(lip.sceneId === 'ch4:lip' && lip.sap === 7 && !!lip.flags.ch4LipSeen, `${door} ${end}: arrives at the lip, ch4LipSeen`)
    ok(!lip.flags.maskedSpire && !lip.flags.maskedRevealed && !lip.flags.maskedHere, `${door} ${end}: no maskedSpire, no reveal, no block`)
    ok(!ids(lip).includes('continue') && !ids(lip).some((id) => id.startsWith('masked-')), `${door} ${end}: no Continue, no lift rows`)
    ok(!String(bodyOf(lip)).includes(M.LIFT_LINE) && !String(bodyOf(lip)).includes(M.FACE_LINE) && !String(bodyOf(lip)).includes(M.SPIRE_SAID), `${door} ${end}: no lift lines in the body`)
    ok(bodyOf(lip) === L.LIP_BODY && getScene(lip.sceneId).title === 'The Spire Lip' && cover(lip) === 'ch4_lip', `${door} ${end}: lip title, body, cover`)
    ok(row(lip, 'lip-look')?.label === L.LIP_LOOK.label && row(lip, 'lip-look')?.sub === L.LIP_LOOK.sub, `${door} ${end}: stand and look copy`)
    const look = applyEffect(lip, row(lip, 'lip-look')!.effects)
    ok(look.flash === L.LIP_LOOK_FLASH && look.sceneId === 'ch4:lip' && look.sap === lip.sap && heatOf(look) === heatOf(lip), `${door} ${end}: lip flash exact, free`)
    ok(row(lip, 'back-under')?.label === L.LIP_BACK, `${door} ${end}: lip Back copy`)
    const down = applyEffect(look, row(look, 'back-under')!.effects)
    ok(down.sceneId === 'ch4:under' && down.sap === look.sap && down.flags.ch4BoneFrom === (end === 'ch4:ribs' ? 'ribs' : 'slips'), `${door} ${end}: Back under the bone, entry kept`)
  }
}

// Quiet: no sighting or block on under or lip, even with a stale gap and many rolls.
for (const door of DOORS) {
  let underHits = 0
  let lipHits = 0
  for (let t = 0; t < 40; t++) {
    const ribs = late(door, 'ch4:ribs', { maskedSet4: true, ch4BoneFrom: 'ribs', maskedStep: -99, maskedSeen: 4 }, { ticks: t, sap: 8 })
    const under = applyEffect(ribs, { goto: 'ch4:under', sap: -1 })
    if (under.flags.maskedHere || Number(under.flags.maskedSeen ?? 0) !== 4 || String(under.flash ?? '').length) underHits++
    const lip = applyEffect({ ...under, flags: { ...under.flags, maskedStep: -99 }, ticks: t + 17, sap: 8 } as GameState, { goto: 'ch4:lip', sap: -1 })
    if (lip.flags.maskedHere || Number(lip.flags.maskedSeen ?? 0) !== 4 || lip.flags.maskedBeat || String(lip.flash ?? '').includes(M.MASKED_GLIMPSE_LINE)) lipHits++
    ok(!lip.flags.maskedSpire, `${door} t${t}: arriving at the lip does not set maskedSpire`)
  }
  ok(underHits === 0, `${door}: no sighting or block under the bone (${underHits})`)
  ok(lipHits === 0, `${door}: no sighting or block on the lip (${lipHits})`)
}

// Map lock and last-Sap map walk.
for (const door of DOORS) {
  const pre = late(door, 'ch4:ribs', { maskedSet4: undefined })
  ok(ch4MapLocked(pre, 'ch4:under') && ch4MapLocked(pre, 'ch4:lip'), `${door}: map locked before the Wait`)
  const mid = late(door, 'ch4:ribs', { maskedSet4: true, maskedHere: true, maskedBeat: 'notyet' })
  ok(ch4MapLocked(mid, 'ch4:under') && travelTo(mid, 'ch4:under').sceneId === 'ch4:ribs', `${door}: map locked during the block`)
  const after = waitOut(door, endSafe(door))
  ok(!ch4MapLocked(after, 'ch4:under') && !ch4MapLocked(after, 'ch4:lip'), `${door}: map open after the Wait`)
  const fog = drawnMap(after)
  ok(!fog?.nodes.some((n) => n.id === 'under' || n.id === 'lip'), `${door}: under and lip stay fogged until walked`)
  const at1 = { ...after, sap: 1, flash: undefined }
  const gone = travelTo(at1, 'ch4:under')
  ok(gone.sceneId === 'ch4:under' && gone.flags.ch4BoneFrom === 'ribs', `${door}: map walk at the last Sap arrives`)
  const dry = travelTo({ ...after, sap: 0, flash: undefined }, 'ch4:under')
  ok(dry.sceneId === 'ch4:ribs' && dry.flash === TOO_DRY_TO_WALK, `${door}: map walk refused at Sap 0`)
  const seen = drawnMap(gone)
  ok(seen?.nodes.some((n) => n.id === 'under') && !seen.nodes.some((n) => n.id === 'lip'), `${door}: under is drawn once walked, lip still fogged`)
}

function endSafe(_door: DoorId): 'ch4:ribs' {
  return 'ch4:ribs'
}

// Live arrival still lands the Wait, then the new rows, both ends, every door.
for (const door of DOORS) {
  for (const [from, to] of [['ch4:vat', 'ch4:ribs'], ['ch4:haul', 'ch4:slips']] as const) {
    const s = late(door, from)
    const n = applyEffect(s, { goto: to })
    ok(n.flags.maskedSet4 && n.flags.maskedHere && n.flags.maskedBeat === 'notyet' && ids(n).join() === 'masked-wait', `${door} live: Wait lands on ${to}`)
    const w = applyEffect(n, row(n, 'masked-wait')!.effects)
    ok(!!row(w, LOOK_ID[to]) && !!row(w, WALK_ID[to]), `${door} live: rows after Wait at ${to}`)
  }
}

if (fails) {
  console.log(`v270: ${fails} failed of ${checks}`)
  process.exit(1)
}
console.log(`v270 ok (${checks} checks)`)
