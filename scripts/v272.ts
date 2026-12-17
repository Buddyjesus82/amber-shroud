/**
 * v272: Outline A, The haul goes on (Jeramie, pt1383u: option 1 on every slot, every recommended open call).
 * Under the Bone -> The Cart Ruts -> Where the Ruts End. The cross-walk under the bone once the ruts are walked.
 * Marta's slips row at Rustvein. The Abyssal Ribs map hint (pt1381u). No fight, no Heat, no sighting, no mask lift.
 *   npx tsx scripts/v272.ts
 */
import { existsSync, readFileSync, statSync } from 'node:fs'
import { applyEffect, BONE_WALK, bodyOf, chapterTwoFromCode, isChoiceOn, newGame, travelTo, visibleChoices, TOO_DRY_TO_WALK } from '../src/game/engine.ts'
import { getScene } from '../src/game/content/index.ts'
import { playCoverKey } from '../src/game/art.ts'
import { ch4MapLocked } from '../src/game/ch4.ts'
import { currentNode, drawnMap, hubMapOf } from '../src/game/map.ts'
import { HUB_MAPS } from '../src/game/content/maps.ts'
import * as M from '../src/game/masked.ts'
import * as L from '../src/game/content/ch4Lines.ts'
import { MARTA_SLIPS, MARTA_SLIPS_ASK } from '../src/game/content/luminspire.ts'
import { ABYSSAL_RIBS_HINT, ABYSSAL_RIBS_SCENE, SAP_THIN_HINT, mapStandingHint } from '../src/game/chapterLink.ts'
import type { DoorId, GameState } from '../src/game/types.ts'

let fails = 0
let checks = 0
const ok = (c: unknown, m: string) => { checks++; if (!c) { fails++; console.log('FAIL', m) } }
const DOORS: DoorId[] = ['prisoner', 'outcast', 'vessel']
const row = (s: GameState, id: string) => visibleChoices(s).find((c) => c.id === id)
const ids = (s: GameState) => visibleChoices(s).map((c) => c.id)
const cover = (s: GameState) => playCoverKey(s, getScene(s.sceneId))
const heatOf = (s: GameState) => JSON.stringify(s.heat)
const itemsOf = (s: GameState) => JSON.stringify(s.items)
const press = (s: GameState, id: string) => applyEffect(s, row(s, id)!.effects)
const clean = (s: GameState): GameState => ({ ...s, flash: undefined })

ok(readFileSync('src/version.ts', 'utf8').includes("'v273'") && readFileSync('public/sw.js', 'utf8').includes("'amber-shroud-v273'"), 'build v272')

// ── Locked lines, word for word (sheet option 1) ──
ok(L.UNDER_RUTS.label === 'Follow the cart ruts' && L.UNDER_RUTS.sub === 'Needs: 1 Sap.', 'A-01')
ok(L.UNDER_TO_RIBS.label === 'Walk to the Deep Ribs' && L.UNDER_TO_SLIPS.label === 'Walk to the Missing Tallies' && L.UNDER_TO_RIBS.sub === 'Needs: 1 Sap.' && L.UNDER_TO_SLIPS.sub === 'Needs: 1 Sap.', 'A-02')
ok(L.CH4_NODES.ruts.name === 'The Cart Ruts' && L.CH4_NODES.ruts.short === 'Ruts', 'A-03')
ok(L.RUTS_BODY === 'The ruts run on under the bone, cut deep for a heavy load. Something raw was dragged along them, and not once.', 'A-04')
ok(L.RUTS_TALLIES === 'The same run the slips counted. It never went on the books.', 'A-05')
ok(L.RUTS_ON.label === 'Follow the ruts down' && L.RUTS_ON.sub === 'Needs: 1 Sap.', 'A-06')
ok(L.LIP_BACK === 'Back under the bone', 'A-07 reuses LIP_BACK')
ok(L.CH4_NODES.stack.name === 'Where the Ruts End' && L.CH4_NODES.stack.short === 'Ruts End', 'A-08')
ok(L.STACK_BODY === 'The ruts end in a hollow the wash was never meant to see. Raw amber in slabs, stacked out of the sun. Bone-casks beside them, still sealed.', 'A-09')
ok(L.STACK_TAKE.label === 'Take what you can carry' && L.STACK_TAKE.sub === 'Scrap and resin.', 'A-10')
ok(L.STACK_TAKEN === 'You break a slab at the seam and pry one cask just enough. Nothing wakes. Scrap +2. Resin Salve +1.', 'A-11')
ok(L.STACK_CASK.label === 'Look at the split cask' && L.STACK_CASK.sub === 'Amber and bone.', 'A-12')
ok(L.STACK_CASK_FLASH === 'One cask has split along its seam. Amber has run into the bone and set, the two grown into one.', 'A-13')
ok(L.STACK_LOOK.label === 'Look where the ruts point' && L.STACK_LOOK.sub === 'East.', 'A-14')
ok(L.STACK_LOOK_FLASH === 'The last ruts bend east. Toward the Maw, and past it.', 'A-15')
const veinKey = getScene('ch2:vein').variants?.find((v) => v.mode === 'append' && JSON.stringify(v.if).includes('spire_key'))?.body
ok(L.KEY_HUMS === 'The Spire Key hums back.' && veinKey === L.KEY_HUMS, 'A-16 reuses the Primary Vein line')
ok(L.STACK_BACK === 'Back up the ruts', 'A-17')
ok(MARTA_SLIPS_ASK.label === 'Ask about the slips' && MARTA_SLIPS_ASK.sub === 'Torn from a tally book.', 'A-18')
ok(MARTA_SLIPS === "Her pen stops. 'Same hand as the gate,' she says, and turns the page.", 'A-19')
ok(ABYSSAL_RIBS_HINT === 'You are at the Abyssal Ribs. Tap a connected name.' && ABYSSAL_RIBS_SCENE === 'ch2:ribs', 'Ribs hint locked')
// Old locked ground unchanged.
ok(L.UNDER_BODY === 'The bone closes over the road. A slit of light waits far ahead, pale as dust.', 'UNDER_BODY untouched')
ok(L.RIBS_END === 'Further in, the dark waits. Not yet.' && L.SLIPS_END === 'The ruts go on past here. Not yet.', 'RIBS_END / SLIPS_END kept')
const NEW_LINES = [L.UNDER_RUTS.label, L.UNDER_TO_RIBS.label, L.UNDER_TO_SLIPS.label, L.CH4_NODES.ruts.name, L.RUTS_BODY, L.RUTS_TALLIES, L.RUTS_ON.label, L.CH4_NODES.stack.name, L.STACK_BODY, L.STACK_TAKE.label, L.STACK_TAKE.sub, L.STACK_TAKEN, L.STACK_CASK.label, L.STACK_CASK.sub, L.STACK_CASK_FLASH, L.STACK_LOOK.label, L.STACK_LOOK.sub, L.STACK_LOOK_FLASH, L.STACK_BACK, MARTA_SLIPS_ASK.label, MARTA_SLIPS_ASK.sub, MARTA_SLIPS, ABYSSAL_RIBS_HINT]
ok(NEW_LINES.every((t) => !/Zafir|Not yet/.test(t)), 'no name, no refrain on the new ground')
ok(!M.MASKED_GLIMPSE_LINE || NEW_LINES.every((t) => !t.includes('mask')), 'no masked line on the new ground')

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
      chapter1Done: true, chapter2Done: true, ch2Started: true, ch3Started: true, ch3Out: true, chapter3Done: true,
      chapter1EndSeen: true, heatTaught: true, chokeAmbushDone: true, maskedSet1: true, maskedSet2: true, maskedSet3: true,
      noMasked: true,
      ...flags,
    },
    ...extra,
  } as GameState
}

const END_WALK: Record<'ch4:ribs' | 'ch4:slips', string> = { 'ch4:ribs': 'ribs-on', 'ch4:slips': 'slips-on' }
const BACK_ID: Record<'ch4:ribs' | 'ch4:slips', string> = { 'ch4:ribs': 'back-ribs', 'ch4:slips': 'back-slips' }
const CROSS_ID: Record<'ch4:ribs' | 'ch4:slips', string> = { 'ch4:ribs': 'under-to-slips', 'ch4:slips': 'under-to-ribs' }
const NOCROSS_ID: Record<'ch4:ribs' | 'ch4:slips', string> = { 'ch4:ribs': 'under-to-ribs', 'ch4:slips': 'under-to-slips' }
const OTHER: Record<'ch4:ribs' | 'ch4:slips', 'ch4:ribs' | 'ch4:slips'> = { 'ch4:ribs': 'ch4:slips', 'ch4:slips': 'ch4:ribs' }
const FROM: Record<'ch4:ribs' | 'ch4:slips', string> = { 'ch4:ribs': 'ribs', 'ch4:slips': 'slips' }
const noReveal = (s: GameState) => !s.flags.maskedSpire && !s.flags.maskedRevealed && !s.flags.maskedHere && !s.flags.maskedBeat
const perDoor: Record<string, string[]> = {}

for (const door of DOORS) {
  for (const end of ['ch4:ribs', 'ch4:slips'] as const) {
    for (const read of [false, true]) {
      const tag = `${door} ${end}${read ? ' read' : ''}`
      const atEnd = late(door, end, { maskedSet4: true, ...(read ? { readMissingTallies: true } : {}) })
      const under = clean(press(atEnd, END_WALK[end]))
      ok(under.sceneId === 'ch4:under' && under.flags.ch4BoneFrom === FROM[end], `${tag}: entry walk lands on Under`)
      // Under: v270 rows plus the ruts row. No cross row yet.
      ok(ids(under).join() === ['under-lip', BACK_ID[end], 'under-ruts'].join(), `${tag}: Under rows before the ruts (${ids(under).join()})`)
      ok(bodyOf(under) === L.UNDER_BODY, `${tag}: Under body untouched`)
      const ur = row(under, 'under-ruts')!
      ok(ur.label === L.UNDER_RUTS.label && ur.sub === L.UNDER_RUTS.sub && ur.locked === 'Needs: 1 Sap.' && ur.effects.sap === -1 && ur.effects.goto === 'ch4:ruts', `${tag}: ruts row copy and cost`)
      ok(!isChoiceOn({ ...under, sap: 0 }, ur.enable) && isChoiceOn({ ...under, sap: 1 }, ur.enable), `${tag}: ruts row locked at 0, open at the last Sap`)
      const lastRuts = applyEffect({ ...under, sap: 1 }, ur.effects)
      ok(lastRuts.sceneId === 'ch4:ruts', `${tag}: last-Sap walk to the ruts arrives`)

      // The Cart Ruts.
      const ruts = clean(press(under, 'under-ruts'))
      ok(ruts.sceneId === 'ch4:ruts' && ruts.hubId === 'deepcuts' && ruts.chapterId === 'luminspire', `${tag}: ruts lands`)
      ok(ruts.sap === under.sap - 1 && ruts.health === under.health && heatOf(ruts) === heatOf(under) && itemsOf(ruts) === itemsOf(under), `${tag}: ruts costs 1 Sap, nothing else`)
      ok(ruts.flags.ch4RutsSeen === true && ruts.flags.ch4BoneFrom === FROM[end] && noReveal(ruts), `${tag}: ch4RutsSeen, entry kept, quiet`)
      ok(getScene('ch4:ruts').title === 'The Cart Ruts', `${tag}: ruts title`)
      ok(bodyOf(ruts) === (read ? `${L.RUTS_BODY}\n\n${L.RUTS_TALLIES}` : L.RUTS_BODY), `${tag}: ruts body (${read ? 'slips read' : 'cold road'})`)
      ok(cover(ruts) === 'ch4_ruts', `${tag}: ruts cover`)
      ok(ids(ruts).join() === 'ruts-on,ruts-back', `${tag}: ruts rows`)
      ok(row(ruts, 'ruts-on')?.label === L.RUTS_ON.label && row(ruts, 'ruts-on')?.sub === 'Needs: 1 Sap.' && row(ruts, 'ruts-on')?.locked === 'Needs: 1 Sap.', `${tag}: ruts onward copy`)
      ok(!isChoiceOn({ ...ruts, sap: 0 }, row(ruts, 'ruts-on')!.enable) && isChoiceOn({ ...ruts, sap: 1 }, row(ruts, 'ruts-on')!.enable), `${tag}: ruts onward Needs 1`)
      ok(row(ruts, 'ruts-back')?.label === 'Back under the bone', `${tag}: ruts Back copy`)
      const backUnder = clean(press(ruts, 'ruts-back'))
      ok(backUnder.sceneId === 'ch4:under' && backUnder.sap === ruts.sap && backUnder.flags.ch4BoneFrom === FROM[end], `${tag}: ruts Back is free, entry kept`)

      // Cross row now shows, to the other end only.
      ok(!!row(backUnder, CROSS_ID[end]) && !row(backUnder, NOCROSS_ID[end]) && !!row(backUnder, BACK_ID[end]), `${tag}: cross row to the other end after the ruts`)
      const cr = row(backUnder, CROSS_ID[end])!
      ok(cr.label === (end === 'ch4:ribs' ? 'Walk to the Missing Tallies' : 'Walk to the Deep Ribs') && cr.sub === 'Needs: 1 Sap.' && cr.locked === 'Needs: 1 Sap.' && cr.effects.sap === -1, `${tag}: cross copy and cost`)
      ok(!isChoiceOn({ ...backUnder, sap: 0 }, cr.enable) && isChoiceOn({ ...backUnder, sap: 1 }, cr.enable), `${tag}: cross Needs 1`)
      const crossed = clean(press(backUnder, CROSS_ID[end]))
      ok(crossed.sceneId === OTHER[end] && crossed.sap === backUnder.sap - 1 && crossed.flags.maskedSet4 === true && !ids(crossed).includes('masked-wait') && noReveal(crossed), `${tag}: cross lands, no second Wait`)
      const reUnder = clean(press(crossed, END_WALK[OTHER[end]]))
      ok(reUnder.sceneId === 'ch4:under' && reUnder.flags.ch4BoneFrom === FROM[OTHER[end]] && !!row(reUnder, CROSS_ID[OTHER[end]]), `${tag}: entry follows the next Under visit`)

      // Where the Ruts End.
      const stack = clean(press(ruts, 'ruts-on'))
      ok(stack.sceneId === 'ch4:stack' && stack.sap === ruts.sap - 1 && stack.health === ruts.health && heatOf(stack) === heatOf(ruts), `${tag}: stack lands, 1 Sap`)
      ok(stack.flags.ch4HaulFollowed === true && noReveal(stack), `${tag}: ch4HaulFollowed, quiet`)
      ok(getScene('ch4:stack').title === 'Where the Ruts End', `${tag}: stack title`)
      ok(bodyOf(stack) === L.STACK_BODY, `${tag}: stack body, no key`)
      ok(cover(stack) === 'ch4_stack', `${tag}: stack cover`)
      ok(ids(stack).join() === 'stack-take,stack-cask-look,stack-look,stack-back', `${tag}: stack rows before the take`)
      ok(visibleChoices(stack).every((c) => c.effects.goto !== 'ch4:lip' && !String(c.effects.goto ?? '').startsWith('ch5') && !c.effects.flag?.maskedSpire), `${tag}: no row toward the Lip or the Spire`)
      const tk = row(stack, 'stack-take')!
      ok(tk.label === L.STACK_TAKE.label && tk.sub === L.STACK_TAKE.sub && !tk.enable, `${tag}: take copy, always open`)
      const took = press(stack, 'stack-take')
      ok(took.sceneId === 'ch4:stack' && took.flash === L.STACK_TAKEN, `${tag}: take flash (${took.flash})`)
      ok((took.items.scrap ?? 0) === (stack.items.scrap ?? 0) + 2 && (took.items.salve ?? 0) === (stack.items.salve ?? 0) + 1, `${tag}: Scrap +2, Resin Salve +1`)
      ok((took.items.vial_drop ?? 0) === (stack.items.vial_drop ?? 0), `${tag}: no Drop`)
      ok(took.sap === stack.sap && took.health === stack.health && heatOf(took) === heatOf(stack) && took.flags.ch4StackTaken === true, `${tag}: take costs nothing, no Heat`)
      ok(!row(took, 'stack-take') && ids(clean(took)).join() === 'stack-cask-look,stack-look,stack-back', `${tag}: take is once`)
      const cask = press(clean(took), 'stack-cask-look')
      ok(row(stack, 'stack-cask-look')?.label === L.STACK_CASK.label && row(stack, 'stack-cask-look')?.sub === L.STACK_CASK.sub, `${tag}: cask look copy`)
      ok(cask.flash === L.STACK_CASK_FLASH && cask.flags.ch4CaskLooked === true && !row(cask, 'stack-cask-look') && itemsOf(cask) === itemsOf(took) && heatOf(cask) === heatOf(took) && cask.sap === took.sap, `${tag}: cask look once, flavor only`)
      ok(!cask.flags.encounterHere, `${tag}: nothing wakes`)
      const look = press(clean(cask), 'stack-look')
      ok(row(stack, 'stack-look')?.label === L.STACK_LOOK.label && row(stack, 'stack-look')?.sub === L.STACK_LOOK.sub, `${tag}: east look copy`)
      ok(look.flash === L.STACK_LOOK_FLASH && look.flags.ch4StackLooked === true && !row(look, 'stack-look') && look.sap === cask.sap, `${tag}: east look once`)
      ok(ids(clean(look)).join() === 'stack-back' && row(look, 'stack-back')?.label === L.STACK_BACK, `${tag}: only Back after everything`)
      const out = clean(press(clean(look), 'stack-back'))
      ok(out.sceneId === 'ch4:ruts' && out.sap === look.sap, `${tag}: stack Back is free`)
      const again = clean(press(out, 'ruts-on'))
      ok(!row(again, 'stack-take') && (again.items.scrap ?? 0) === (took.items.scrap ?? 0), `${tag}: no second reward on a return`)
      ok(noReveal(again), `${tag}: still no reveal`)
      perDoor[`${end}${read}`] = [...(perDoor[`${end}${read}`] ?? []), [ids(under), ids(ruts), ids(stack), ids(backUnder)].join('|')]
    }
  }
}
for (const [k, v] of Object.entries(perDoor)) ok(v.length === 3 && new Set(v).size === 1, `${k}: same rows for every door`)

// Spire Key: only with the Key in the bag.
for (const door of DOORS) {
  const withKey = late(door, 'ch4:stack', { maskedSet4: true, ch4RutsSeen: true }, { items: { ...chapterTwoFromCode(door).items, spire_key: 1 } })
  ok(bodyOf(withKey) === `${L.STACK_BODY}\n\n${L.KEY_HUMS}`, `${door}: key in the bag hums back`)
  for (const f of [{ ch3KeyTaken: true }, { keySurrendered: true }, {}]) {
    const s = late(door, 'ch4:stack', { maskedSet4: true, ...f })
    const noKey = { ...s, items: { ...s.items } }
    delete noKey.items.spire_key
    ok(bodyOf(noKey) === L.STACK_BODY, `${door} ${JSON.stringify(f)}: no key line without the Key`)
  }
  ok(!visibleChoices(withKey).some((c) => JSON.stringify(c.effects).includes('spire_key')), `${door}: the Key opens nothing here`)
}

// Quiet: no sighting or block on the ruts or the stack, even with a stale gap and many rolls.
ok(M.maskedQuietScene('ch4:ruts') && M.maskedQuietScene('ch4:stack'), 'ruts and stack are quiet scenes')
for (const door of DOORS) {
  let hits = 0
  for (let t = 0; t < 40; t++) {
    const u = late(door, 'ch4:under', { maskedSet4: true, ch4BoneFrom: 'ribs', maskedStep: -99, maskedSeen: 4, noMasked: undefined }, { ticks: t })
    const r = applyEffect(u, { goto: 'ch4:ruts', sap: -1 })
    if (r.flags.maskedHere || Number(r.flags.maskedSeen ?? 0) !== 4 || r.flags.maskedBeat || String(r.flash ?? '').length) hits++
    const st = applyEffect({ ...r, flags: { ...r.flags, maskedStep: -99 }, ticks: t + 13 } as GameState, { goto: 'ch4:stack', sap: -1 })
    if (st.flags.maskedHere || Number(st.flags.maskedSeen ?? 0) !== 4 || st.flags.maskedBeat || String(st.flash ?? '').length) hits++
    if (st.flags.maskedSpire || st.flags.maskedRevealed) hits++
  }
  ok(hits === 0, `${door}: no sighting, block or reveal on the new ground (${hits})`)
}

// Map: height 248, two nodes in the southwest corner, 1-Sap edges, fog, locks, and the boneWalk carve-out.
const map = HUB_MAPS.deepcuts
ok(map.height === 248, 'sheet stays 248')
ok(map.nodes.some((n) => n.id === 'ruts' && n.sceneId === 'ch4:ruts' && n.x === 26 && n.y === 214 && n.name === 'The Cart Ruts' && n.short === 'Ruts'), 'ruts node')
ok(map.nodes.some((n) => n.id === 'stack' && n.sceneId === 'ch4:stack' && n.x === 26 && n.y === 240 && n.name === 'Where the Ruts End' && n.short === 'Ruts End'), 'stack node')
ok(map.nodes.every((n) => n.y <= map.height), 'every node on the sheet')
ok(map.edges.some((e) => e.a === 'under' && e.b === 'ruts' && e.sap === 1 && !e.oneWay) && map.edges.some((e) => e.a === 'ruts' && e.b === 'stack' && e.sap === 1 && !e.oneWay), 'under-ruts and ruts-stack, 1 Sap both ways')
ok(!map.edges.some((e) => (e.a === 'stack' || e.b === 'stack') && (e.a === 'lip' || e.b === 'lip')), 'no stack-lip edge')
ok(map.sceneNode['ch4:ruts'] === 'ruts' && map.sceneNode['ch4:stack'] === 'stack', 'sceneNode')
ok(['ch4:under', 'ch4:lip', 'ch4:ruts', 'ch4:stack'].every((id) => BONE_WALK.has(id)) && BONE_WALK.size === 4, 'boneWalk carve-out covers the bone road, the lip, the ruts and their end')
for (const door of DOORS) {
  const pre = late(door, 'ch4:under', { maskedSet4: undefined })
  ok(ch4MapLocked(pre, 'ch4:ruts') && ch4MapLocked(pre, 'ch4:stack'), `${door}: map locked before the Wait`)
  const mid = late(door, 'ch4:under', { maskedSet4: true, maskedHere: true, maskedBeat: 'notyet' })
  ok(ch4MapLocked(mid, 'ch4:ruts') && ch4MapLocked(mid, 'ch4:stack'), `${door}: map locked during the block`)
  const under = late(door, 'ch4:under', { maskedSet4: true, ch4BoneFrom: 'slips', deepcutsSeen: 'cut,turnoff,haul,slips,under' })
  ok(!ch4MapLocked(under, 'ch4:ruts') && !ch4MapLocked(under, 'ch4:stack'), `${door}: map open after the Wait`)
  ok(!drawnMap(under)?.nodes.some((n) => n.id === 'ruts' || n.id === 'stack'), `${door}: ruts and stack fogged until walked`)
  const w1 = travelTo({ ...under, sap: 1 }, 'ch4:ruts')
  ok(w1.sceneId === 'ch4:ruts' && w1.flags.ch4RutsSeen === true, `${door}: map walk to the ruts on the last Sap`)
  ok(drawnMap(w1)?.nodes.some((n) => n.id === 'ruts') && !drawnMap(w1)?.nodes.some((n) => n.id === 'stack'), `${door}: ruts drawn once walked, stack still fogged`)
  const w2 = travelTo({ ...w1, sap: 1, flash: undefined }, 'ch4:stack')
  ok(w2.sceneId === 'ch4:stack' && w2.flags.ch4HaulFollowed === true, `${door}: map walk to the stack on the last Sap`)
  const dry = travelTo({ ...w1, sap: 0, flash: undefined }, 'ch4:stack')
  ok(dry.sceneId === 'ch4:ruts' && dry.flash === TOO_DRY_TO_WALK, `${door}: map walk refused at Sap 0`)
  // Every other Chapter 4 hop keeps the mid-chapter Sap-1 block.
  const vat = late(door, 'ch4:vat', { maskedSet4: true, deepcutsSeen: 'cut,choke,toll,wren,vat' })
  const vatDry = travelTo({ ...vat, sap: 1 }, 'ch4:wren')
  ok(vatDry.sceneId === 'ch4:vat' && vatDry.flash === TOO_DRY_TO_WALK, `${door}: Vat -> Watch still refuses the last Sap`)
  const haul = late(door, 'ch4:haul', { maskedSet4: true, deepcutsSeen: 'cut,turnoff,haul,slips' })
  ok(travelTo({ ...haul, sap: 1 }, 'ch4:slips').sceneId === 'ch4:haul', `${door}: Haul -> Tallies still refuses the last Sap`)
}

// Marta at Rustvein: once, only after the slips and the end of the ruts.
for (const door of DOORS) {
  const base = { martaMet: true, readMissingTallies: true, ch4HaulFollowed: true, crosshavenGateOpen: true, barrowMap: true, causewayCrossed: true }
  const rv = late(door, 'ch3:rustvein', base, { hubId: 'barrow' })
  const r = row(rv, 'ask-slips')
  ok(!!r && r.label === MARTA_SLIPS_ASK.label && r.sub === MARTA_SLIPS_ASK.sub, `${door}: Marta row shows`)
  const asked = press(rv, 'ask-slips')
  ok(asked.sceneId === 'ch3:rustvein' && asked.flash === MARTA_SLIPS && asked.flags.martaSlipsAsked === true, `${door}: Marta answer`)
  ok(asked.sap === rv.sap && asked.health === rv.health && heatOf(asked) === heatOf(rv) && itemsOf(asked) === itemsOf(rv), `${door}: Marta row costs nothing`)
  ok(!row(asked, 'ask-slips'), `${door}: Marta row once`)
  for (const k of ['martaMet', 'readMissingTallies', 'ch4HaulFollowed'] as const) {
    ok(!row(late(door, 'ch3:rustvein', { ...base, [k]: undefined }, { hubId: 'barrow' }), 'ask-slips'), `${door}: no Marta row without ${k}`)
  }
}
ok(!/Corvin|sister|brother/i.test(MARTA_SLIPS), 'Marta does not name the hand')

// The Abyssal Ribs map hint: Ribs only, keyed on the scene, thin Sap still wins.
for (const door of DOORS) {
  for (const pin of [undefined, 'ch2p:foot', 'ch2o:root', 'ch2v:stair', 'barrow:supply']) {
    const g = newGame(door)
    const s = { ...g, sceneId: 'ch2:ribs', hubId: null, chapterId: 'luminspire', sap: 6, flags: { ...g.flags, chapter1Done: true, chapter1EndSeen: true, ch2Started: true, ...(pin ? { mapHere: pin } : {}) } } as GameState
    ok(hubMapOf(s) && mapStandingHint(s, currentNode(s)) === ABYSSAL_RIBS_HINT, `${door} pin ${pin ?? '-'}: Ribs hint (here: ${currentNode(s)?.name ?? 'none'})`)
    ok(mapStandingHint({ ...s, sap: 2 }, currentNode(s)) === SAP_THIN_HINT && mapStandingHint({ ...s, sap: 0 }, null) === SAP_THIN_HINT, `${door} pin ${pin ?? '-'}: thin Sap wins`)
  }
}
ok(mapStandingHint({ sap: 6, sceneId: 'ch4:ribs' }, { name: 'The Deep Ribs' }) === 'You are at The Deep Ribs. Tap a connected name.', 'Deep Ribs unchanged')
ok(mapStandingHint({ sap: 6, sceneId: 'ch2:heart' }, null) === 'You are at an unnamed scrap of ground. Tap a connected name.', 'other off-sheet places unchanged')
ok(mapStandingHint({ sap: 6, sceneId: 'ch3:supply' }, { name: 'Supply Wagon' }) === 'You are at Supply Wagon. Tap a connected name.', 'named nodes unchanged')
ok(SAP_THIN_HINT === 'Sap is thin. Walks still cost Drops — empty is a crisis.', 'thin Sap line unchanged')
const sheet = readFileSync('src/components/MapSheet.tsx', 'utf8')
ok(sheet.includes('{hint ?? mapStandingHint(state, here)}') && !sheet.includes('an unnamed scrap of ground'), 'Map sheet uses the one hint helper')

// Covers: custom art, stored and wired like the rest of Chapter 4.
for (const f of ['ch4-ruts.jpg', 'ch4-stack.jpg']) {
  const p = `public/covers/${f}`
  ok(existsSync(p) && statSync(p).size > 50_000, `${f} exists`)
  ok(readFileSync('public/sw.js', 'utf8').includes(`covers/${f}`), `${f} precached`)
}
const art = readFileSync('src/game/art.ts', 'utf8')
ok(art.includes("ch4_ruts: 'ch4-ruts.jpg'") && art.includes("ch4_stack: 'ch4-stack.jpg'") && art.includes("'ch4:ruts': 'ch4_ruts'") && art.includes("'ch4:stack': 'ch4_stack'"), 'cover keys wired')

if (fails) {
  console.log(`v272: ${fails} failed of ${checks}`)
  process.exit(1)
}
console.log(`v272 ok (${checks} checks)`)
