/**
 * v273: Outline B, Wren's word, paid (Jeramie, pt1388u: B-01..B-06 EXISTING verbatim, option 1 on B-07..B-16, every recommended open call).
 * Wren's kept Watch after the Wait. Retriever Ground off the Deep Cuts sheet, past the end of the ruts.
 * The one break: "Tell them where she waits" (Deal-holders only). Lockout only: she is gone, no road word, no ribs mark or hint. No Heat, no fight.
 *   npx tsx scripts/v273.ts
 */
import { existsSync, readFileSync, statSync } from 'node:fs'
import { applyEffect, bodyOf, chapterTwoFromCode, isChoiceOn, sceneOf, sceneProse, travelTo, visibleChoices, BONE_WALK } from '../src/game/engine.ts'
import { getScene } from '../src/game/content/index.ts'
import { coverBand, playCoverKey } from '../src/game/art.ts'
import { ch4MapLocked } from '../src/game/ch4.ts'
import { currentNode, drawnMap } from '../src/game/map.ts'
import { HUB_MAPS } from '../src/game/content/maps.ts'
import * as M from '../src/game/masked.ts'
import * as L from '../src/game/content/ch4Lines.ts'
import { CH3_WREN_WORD, RUSTVEIN_WREN, chapterThreeSummary } from '../src/game/content/luminspire.ts'
import type { DoorId, GameState } from '../src/game/types.ts'

let fails = 0
let checks = 0
const ok = (c: unknown, m: string) => { checks++; if (!c) { fails++; console.log('FAIL', m) } }
const DOORS: DoorId[] = ['prisoner', 'outcast', 'vessel']
const row = (s: GameState, id: string) => visibleChoices(s).find((c) => c.id === id)
const ids = (s: GameState) => visibleChoices(s).map((c) => c.id).join()
const cover = (s: GameState) => playCoverKey(s, getScene(s.sceneId))
const heatOf = (s: GameState) => JSON.stringify(s.heat)
const itemsOf = (s: GameState) => JSON.stringify(s.items)
const press = (s: GameState, id: string) => {
  const c = row(s, id)
  if (!c) throw new Error(`no ${id} on ${s.sceneId}: ${ids(s)}`)
  return applyEffect(s, c.effects)
}
const clean = (s: GameState): GameState => ({ ...s, flash: undefined })
const noReveal = (s: GameState) => !s.flags.maskedSpire && !s.flags.maskedRevealed && !s.flags.maskedHere && !s.flags.maskedBeat

ok(readFileSync('src/version.ts', 'utf8').includes("'v273'") && readFileSync('public/sw.js', 'utf8').includes("'amber-shroud-v273'"), 'build v273')

// ── Locked lines, word for word ──
ok(L.WREN_KEPT_BODY === 'She is off the road, one boot in the red dust, watching the wash behind you.', 'B-01')
ok(L.WREN_KEPT_SAY === '"You came," Wren says. "The ribs have decoys. I\'ll mark the true gap. Walk that one."', 'B-02')
ok(L.WREN_KEPT_AFTER === 'She does not wait for thanks.', 'B-03')
ok(L.WREN_KEPT_BUTTON.label === 'Walk on' && L.WREN_KEPT_BUTTON.sub === 'She will mark the true gap.', 'B-04')
ok(L.WREN_BROKEN_BODY === 'The stone she stood on is empty. One boot print, already filling with red dust. She is gone.', 'B-05')
ok(L.WREN_BROKEN_BUTTON.label === 'Walk on' && L.WREN_BROKEN_BUTTON.sub === 'The ribs are ahead, unmarked.', 'B-06')
ok(L.STACK_EAST.label === 'Follow the last ruts east' && L.STACK_EAST.sub === 'Needs: 1 Sap.', 'B-07')
ok(L.IRON_NAME.name === 'Retriever Ground' && L.IRON_NAME.short === 'Ground', 'B-08')
ok(L.IRON_BODY === "Black-iron banners hang from posts driven into the bone, the same as the wagon's. The net did not end at Luminspire.", 'B-09')
ok(L.WREN_WORD_ECHO === 'You gave Wren your word.' && L.WREN_WORD_ECHO === CH3_WREN_WORD, 'B-10 reuses the Chapter 3 line')
ok(L.IRON_LOOK.label === 'Look along the banners' && L.IRON_LOOK.sub === 'They all face one way.', 'B-11')
ok(L.IRON_LOOK_FLASH === 'The banners all face the cut. Whatever this ground keeps, it keeps it looking at the road.', 'B-12')
ok(L.IRON_TELL.label === 'Tell them where she waits' && L.IRON_TELL.sub === 'She will not wait again.', 'B-13')
ok(L.IRON_TOLD === 'They write it down. Far back in the wash, the stone she stood on goes cold.', 'B-14')
ok(L.STACK_BACK === 'Back up the ruts', 'B-15 reuses STACK_BACK')
const NEW_LINES = [L.STACK_EAST.label, L.IRON_NAME.name, L.IRON_BODY, L.IRON_LOOK.label, L.IRON_LOOK.sub, L.IRON_LOOK_FLASH, L.IRON_TELL.label, L.IRON_TELL.sub, L.IRON_TOLD]
ok(NEW_LINES.every((t) => !/Zafir|Not yet|mask/i.test(t)), 'no name, no refrain, no mask on the new ground')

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
    items: { ...g.items, scrap: 3 },
    heat: { cartel: 2, seekers: 3, strays: 1 },
    flags: {
      ...g.flags,
      chapter1Done: true, chapter2Done: true, ch2Started: true, ch3Started: true, ch3Out: true, chapter3Done: true,
      chapter1EndSeen: true, heatTaught: true, chokeAmbushDone: true, tollOpen: true, maskedSet1: true, maskedSet2: true, maskedSet3: true,
      noMasked: true,
      ...flags,
    },
    ...extra,
  } as GameState
}
const DEAL = { ch3Helper: 'wren', wrenPromise: true }
const KEPT_BODY = `${L.WREN_KEPT_BODY}\n\n${L.WREN_KEPT_SAY}\n\n${L.WREN_KEPT_AFTER}`
const NOPROMISE_BODY = `${L.WREN_NOPROMISE_BODY}\n\n${L.WREN_NOPROMISE_SAY}`
const perDoor: Record<string, string[]> = {}
const note = (k: string, v: string) => { perDoor[k] = [...(perDoor[k] ?? []), v] }

for (const door of DOORS) {
  // ── The Watch: first pass stays as v263/v264 pin it; kept after the Wait ──
  const first = late(door, 'ch4:wren', DEAL)
  ok(sceneProse(first) === NOPROMISE_BODY && ids(first) === 'wren-word-scrap,wren-walk,back-toll', `${door}: Deal held before the Wait: Watch unchanged`)
  const kept = late(door, 'ch4:wren', { ...DEAL, maskedSet4: true })
  ok(sceneProse(kept) === KEPT_BODY, `${door}: kept Watch after the Wait, body exact`)
  ok(ids(kept) === 'wren-walk-kept,back-toll', `${door}: kept rows (${ids(kept)})`)
  ok(row(kept, 'wren-walk-kept')?.label === 'Walk on' && row(kept, 'wren-walk-kept')?.sub === 'She will mark the true gap.', `${door}: kept Walk on, exact`)
  ok(cover(kept) === 'ch4_wren' && cover(first) === 'ch4_wren', `${door}: Wren's cover while she is there`)
  const kv = press(kept, 'wren-walk-kept')
  ok(kv.sceneId === 'ch4:vat' && kv.flags.wrenMarkedRibs === true && kv.sap === kept.sap && heatOf(kv) === heatOf(kept) && itemsOf(kv) === itemsOf(kept), `${door}: kept Walk on is free and marks the ribs`)
  const ribsMarked = clean(applyEffect({ ...kv, sceneId: 'ch4:ribs' }, {}))
  ok(bodyOf(ribsMarked) === L.RIBS_MARKED && !!row(ribsMarked, 'ribs-marked') && !row(ribsMarked, 'ribs-try'), `${door}: her mark is on the ribs`)
  ok(sceneProse(late(door, 'ch4:wren', { ...DEAL, maskedSet4: true, maskedHere: true })) === NOPROMISE_BODY, `${door}: not kept while a block is up`)
  // No Deal (or a Corvus helper) after the Wait: the live Watch.
  for (const f of [{}, { ch3Helper: 'corvus' }, { ch3Helper: 'wren' }]) {
    const s = late(door, 'ch4:wren', { ...f, maskedSet4: true })
    ok(sceneProse(s) === NOPROMISE_BODY && ids(s) === 'wren-word-scrap,wren-walk,back-toll' && cover(s) === 'ch4_wren', `${door} ${JSON.stringify(f)}: no Deal after the Wait, Watch unchanged`)
  }

  // ── Stack: the east row needs the east look AND the Lip ──
  for (const [f, show] of [[{}, false], [{ ch4StackLooked: true }, false], [{ ch4LipSeen: true }, false], [{ ch4StackLooked: true, ch4LipSeen: true }, true]] as const) {
    const s = late(door, 'ch4:stack', { maskedSet4: true, ch4RutsSeen: true, ch4HaulFollowed: true, ...f })
    ok(!!row(s, 'stack-east') === show, `${door} ${JSON.stringify(f)}: east row ${show ? 'shows' : 'hidden'}`)
  }
  // Played path: Under -> Lip -> Under -> Ruts -> Stack -> look east -> the row.
  for (const deal of [true, false]) {
    const tag = `${door}${deal ? ' Deal' : ' no Deal'}`
    let s = late(door, 'ch4:under', { maskedSet4: true, ch4BoneFrom: 'ribs', ...(deal ? DEAL : {}) })
    s = clean(press(s, 'under-lip'))
    ok(s.sceneId === 'ch4:lip' && s.flags.ch4LipSeen === true, `${tag}: Lip seen`)
    s = clean(press(clean(press(clean(press(s, 'back-under')), 'under-ruts')), 'ruts-on'))
    ok(s.sceneId === 'ch4:stack' && !row(s, 'stack-east'), `${tag}: no east row before the look`)
    s = clean(press(s, 'stack-look'))
    const east = row(s, 'stack-east')
    ok(!!east && east.label === L.STACK_EAST.label && east.sub === L.STACK_EAST.sub && east.locked === 'Needs: 1 Sap.', `${tag}: east row exact`)
    ok(ids(s) === 'stack-take,stack-cask-look,stack-east,stack-back', `${tag}: stack rows (${ids(s)})`)
    ok(!isChoiceOn({ ...s, sap: 0 }, east?.enable) && isChoiceOn({ ...s, sap: 1 }, east?.enable), `${tag}: east row needs 1 Sap, and the last Sap is enough`)
    const last = press({ ...s, sap: 1 }, 'stack-east')
    ok(last.sceneId === 'ch4:iron', `${tag}: walk east on the last Sap (never refused; an empty meter then follows the usual Down rule)`)
    const iron = press(s, 'stack-east')
    ok(iron.sceneId === 'ch4:iron' && iron.sap === s.sap - 1 && iron.flags.ch4IronSeen === true, `${tag}: 1 Sap into Retriever Ground`)
    ok(heatOf(iron) === heatOf(s) && iron.health === s.health && itemsOf(iron) === itemsOf(s) && !iron.flags.encounterHere && noReveal(iron), `${tag}: no Heat, no fight, no Health, quiet`)

    // ── Retriever Ground ──
    ok(sceneOf(iron).title === 'Retriever Ground' && sceneOf(iron).kind === 'story' && iron.hubId === 'deepcuts', `${tag}: title, story`)
    ok(bodyOf(iron) === (deal ? `${L.IRON_BODY}\n\n${L.WREN_WORD_ECHO}` : L.IRON_BODY), `${tag}: body${deal ? ' + your word' : ''}`)
    ok(ids(iron) === (deal ? 'iron-look,iron-tell,iron-back' : 'iron-look,iron-back'), `${tag}: rows (${ids(iron)})`)
    ok(cover(iron) === 'ch4_iron', `${tag}: cover`)
    ok(currentNode(iron)?.id === 'stack' && !HUB_MAPS.deepcuts.sceneNode['ch4:iron'], `${tag}: off the sheet, the map holds the Stack pin`)
    const look = press(clean(iron), 'iron-look')
    ok(look.sceneId === 'ch4:iron' && look.flash === L.IRON_LOOK_FLASH && look.flags.ch4IronLooked === true && look.sap === iron.sap && heatOf(look) === heatOf(iron) && !row(look, 'iron-look'), `${tag}: look once, free`)
    ok(row(iron, 'iron-look')?.label === L.IRON_LOOK.label && row(iron, 'iron-look')?.sub === L.IRON_LOOK.sub, `${tag}: look row exact`)
    const back = press(clean(look), 'iron-back')
    ok(back.sceneId === 'ch4:stack' && back.sap === look.sap && row(look, 'iron-back')?.label === 'Back up the ruts', `${tag}: Back up the ruts, free`)
    ok(travelTo({ ...clean(look), sap: 0 }, 'ch4:stack').sceneId === 'ch4:stack', `${tag}: map back to the Stack is free at Sap 0`)
    ok(travelTo({ ...clean(look), sap: 1 }, 'ch4:ruts').sceneId === 'ch4:ruts', `${tag}: map walk to the ruts on the last Sap`)
    note(`iron${deal}`, [ids(s), ids(iron), ids(look)].join('|'))

    if (!deal) {
      ok(!row(iron, 'iron-tell') && !row(look, 'iron-tell'), `${tag}: no break row without the Deal`)
      continue
    }
    // ── The break ──
    const t = row(look, 'iron-tell')
    ok(t?.label === L.IRON_TELL.label && t?.sub === L.IRON_TELL.sub && t?.tone === 'danger' && !t?.enable, `${tag}: break row exact, danger, no gate`)
    const told = press(clean(look), 'iron-tell')
    ok(told.sceneId === 'ch4:iron' && told.flash === L.IRON_TOLD && told.flags.wrenPromiseBroken === true, `${tag}: the break, flash exact`)
    ok(told.sap === look.sap && heatOf(told) === heatOf(look) && itemsOf(told) === itemsOf(look) && told.health === look.health && told.hands === look.hands, `${tag}: 0 Sap, no Heat change, nothing taken`)
    ok(!row(told, 'iron-tell') && ids(clean(told)) === 'iron-back' && bodyOf(told) === L.IRON_BODY, `${tag}: once; your-word line gone; only Back`)
    ok(noReveal(told) && told.flags.wrenPromise === true, `${tag}: no reveal; the Deal stays on record`)
    note('broken', ids(clean(told)))

    // ── Lockout on return ──
    const w = clean(applyEffect({ ...told, sceneId: 'ch4:wren', flash: undefined }, {}))
    ok(sceneProse(w) === L.WREN_BROKEN_BODY && ids(w) === 'wren-walk-broken,back-toll', `${tag}: Watch: she is gone, no road word (${ids(w)})`)
    ok(cover(w) === 'ch4_wren_gone', `${tag}: Watch: empty-stone cover`)
    const dry = { ...w, items: { ...w.items, scrap: 0 } }
    ok(ids(dry) === 'wren-walk-broken,back-toll', `${tag}: no Sap road word either`)
    const wb = press(w, 'wren-walk-broken')
    ok(wb.sceneId === 'ch4:vat' && !wb.flags.wrenMarkedRibs === !w.flags.wrenMarkedRibs && heatOf(wb) === heatOf(w), `${tag}: Walk on, nothing new, no Heat`)
    const ribs = clean(applyEffect({ ...wb, sceneId: 'ch4:ribs', flags: { ...wb.flags, wrenRibHint: true, wrenRoadWord: true, wrenMarkedRibs: true } }, {}))
    ok(bodyOf(ribs) === L.RIBS_BLIND && !!row(ribs, 'ribs-try') && !row(ribs, 'ribs-marked') && !row(ribs, 'ribs-hint'), `${tag}: ribs blind after the break (mark and hint gone)`)
    const keptAfter = late(door, 'ch4:wren', { ...DEAL, maskedSet4: true, wrenPromiseBroken: true })
    ok(sceneProse(keptAfter) === L.WREN_BROKEN_BODY && !row(keptAfter, 'wren-walk-kept'), `${tag}: never kept again`)
    // Chapter 3 history unchanged.
    const rv = late(door, 'ch3:rustvein', { ...DEAL, wrenPromiseBroken: true, martaMet: true, crosshavenGateOpen: true, barrowMap: true }, { hubId: 'barrow' })
    ok(sceneProse(rv).includes(RUSTVEIN_WREN), `${tag}: Rustvein still remembers the word`)
    ok(chapterThreeSummary({ ...DEAL, wrenPromiseBroken: true }, {}) === chapterThreeSummary({ ...DEAL }, {}), `${tag}: Chapter 3 summary unchanged`)
  }
}
for (const [k, v] of Object.entries(perDoor)) ok(v.length === 3 && new Set(v).size === 1, `${k}: same for every door`)

// Before the break the ribs still read the hint and the mark as before.
{
  const h = clean(applyEffect(late('outcast', 'ch4:ribs', { wrenRibHint: true }), {}))
  ok(bodyOf(h) === L.RIBS_HINT && !!row(h, 'ribs-hint'), 'hint still works with the promise unbroken')
}

// Quiet: no sighting or block on Retriever Ground.
ok(M.maskedQuietScene('ch4:iron'), 'Retriever Ground is a quiet scene')
for (const door of DOORS) {
  let hits = 0
  for (let tk = 0; tk < 40; tk++) {
    const st = late(door, 'ch4:stack', { maskedSet4: true, ch4StackLooked: true, ch4LipSeen: true, maskedStep: -99, maskedSeen: 4, noMasked: undefined, ...DEAL }, { ticks: tk })
    const r = applyEffect(st, { goto: 'ch4:iron', sap: -1 })
    if (r.flags.maskedHere || Number(r.flags.maskedSeen ?? 0) !== 4 || r.flags.maskedBeat || String(r.flash ?? '').length) hits++
    const t2 = applyEffect({ ...r, flags: { ...r.flags, maskedStep: -99 }, ticks: tk + 13 } as GameState, row(r, 'iron-tell')!.effects)
    if (t2.flags.maskedHere || t2.flags.maskedSpire || t2.flags.maskedRevealed || t2.flags.maskedBeat) hits++
  }
  ok(hits === 0, `${door}: no sighting, block or reveal on Retriever Ground (${hits})`)
}

// Map: unchanged sheet (13 nodes, height 248, no iron node), bone carve-out unchanged.
const map = HUB_MAPS.deepcuts
ok(map.height === 248 && map.nodes.length === 13 && !map.nodes.some((n) => n.sceneId === 'ch4:iron'), 'Deep Cuts sheet unchanged, Retriever Ground off it')
ok(BONE_WALK.size === 4 && !BONE_WALK.has('ch4:iron'), 'boneWalk unchanged')
ok(!ch4MapLocked(late('prisoner', 'ch4:iron', { maskedSet4: true }), 'ch4:stack'), 'map from Retriever Ground is not locked')
ok(!drawnMap(late('prisoner', 'ch4:iron', { maskedSet4: true, deepcutsSeen: 'cut,stack' }))?.nodes.some((n) => n.sceneId === 'ch4:iron'), 'no Retriever Ground node drawn')

// Covers: two new files, no person, precached and wired.
const sw = readFileSync('public/sw.js', 'utf8')
for (const [k, f] of [['ch4_iron', 'ch4-iron.jpg'], ['ch4_wren_gone', 'ch4-wren-gone.jpg']] as const) {
  ok(existsSync(`public/covers/${f}`) && statSync(`public/covers/${f}`).size > 20000, `${f} exists`)
  ok(sw.includes(`covers/${f}`), `${f} precached`)
  const b = coverBand(k)
  ok(b[0] >= 0 && b[1] <= 1 && b[0] < b[1], `${k} crop band`)
}
ok(readFileSync('src/game/art.ts', 'utf8').includes("ch4_iron: 'ch4-iron.jpg'") && readFileSync('src/game/art.ts', 'utf8').includes("ch4_wren_gone: 'ch4-wren-gone.jpg'"), 'covers wired')
ok(existsSync('public/covers/ch4-wren.jpg'), 'the locked Watch cover is still there')

console.log(fails ? `v273: ${fails} FAIL of ${checks}` : `v273 ok (${checks} checks)`)
if (fails) process.exit(1)
