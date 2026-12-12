/** v263: Chapter 4, The Deep Cuts. Thirteen nodes, Jeramie's lines word for word, the fork starts the chapter, v262 roads still work. */
import { existsSync, readFileSync, statSync } from 'node:fs'
import { applyEffect, bodyOf, chapterTwoFromCode, interpret, isChoiceOn, sceneOf, sceneProse, travelTo, visibleChoices } from '../src/game/engine.ts'
import { coverBand, playCoverFile, playCoverKey } from '../src/game/art.ts'
import { drawnMap, showMapButton } from '../src/game/map.ts'
import { HUB_MAPS } from '../src/game/content/maps.ts'
import { HANDS_MAX, restoreCheckpoint } from '../src/game/hands.ts'
import { KNOT_STRAYS_NOTE } from '../src/game/kit.ts'
import { ch4MapLocked, vatSeenOdds } from '../src/game/ch4.ts'
import { ROAD_INTO_LOCK, ROAD_INTO_NEED, ROAD_SAP, atCh3ClimbOut, climbOutOf, midChapterTrek, roadDown, roadToMaw } from '../src/game/returnRoad.ts'
import * as L from '../src/game/content/ch4Lines.ts'
import type { GameState } from '../src/game/types.ts'

let fails = 0
let checks = 0
const ok = (c: unknown, m: string) => { checks++; if (!c) { fails++; console.log('FAIL', m) } }

ok(readFileSync('src/version.ts', 'utf8').includes("'v272'") && readFileSync('public/sw.js', 'utf8').includes("'amber-shroud-v272'"), 'build v263')

const OSSUARY_BODY = 'The flagstones tip down into a dry wash. Bleached ribs stick out of the sand like fence posts, and Cartel mile-markers lie snapped and half-buried among them. Boot tracks come in from every direction. Far fewer lead back out.'
const g = chapterTwoFromCode('outcast')
/** Late Chapter 3, standing at the Ossuary Cut, the road out open. One Hand left. */
const cut = (flags: GameState['flags'] = {}, extra: Partial<GameState> = {}): GameState => ({
  ...g,
  sceneId: 'ch3:ossuary',
  hubId: 'barrow',
  chapterId: 'luminspire',
  sap: 8,
  sapMax: 8,
  health: 8,
  healthMax: 8,
  hands: 1,
  items: { ...g.items, scrap: 3 },
  heat: { cartel: 2, seekers: 1, strays: 1 },
  flags: { ...g.flags, chapter1Done: true, chapter2Done: true, ch2Started: true, ch3Started: true, ch3Stripped: true, ch3Out: true, ch3VaultDone: true, crosshavenGateOpen: true, barrowMap: true, causewayCrossed: true, chapter1EndSeen: true, rimRoadSeen: true, noMasked: true, mawMap: true, mawSeen: 'rim,market,stilt,smoke,lip,tuner', ...flags },
  ...extra,
} as GameState)
const row = (s: GameState, id: string) => visibleChoices(s).find((c) => c.id === id)
const ids = (s: GameState) => visibleChoices(s).map((c) => c.id)
const press1 = (s: GameState, id: string) => { const c = row(s, id); if (!c) throw new Error(`no ${id} on ${s.sceneId}: ${ids(s).join()}`); return applyEffect(s, c.effects) }
// v268: the first fork step stops on the End of Chapter Three card; Continue walks on (checked in section 2 and v268.ts).
const press = (s: GameState, id: string) => { const n = press1(s, id); return n.sceneId === 'ch3:end' ? press1(n, 'continue') : n }
const calm = (s: GameState): GameState => ({ ...s, flash: undefined })
const fightOut = (s: GameState): GameState => {
  for (let i = 0; i < 40 && s.flags.encounterHere; i++) {
    const r = visibleChoices(s)
    s = applyEffect(s, (r.find((x) => x.id === 'enc-fight') ?? r.find((x) => x.id === 'enc-continue') ?? r[0]).effects)
  }
  return s
}
/** Into Chapter 4 at the Choke, ambush settled (for the road checks). */
const settled = (flags: GameState['flags'] = {}, extra: Partial<GameState> = {}) => {
  const s = press(cut(flags, extra), 'toward-redmaw')
  return calm({ ...s, flags: { ...s.flags, chokeAmbushDone: true } })
}

// ── 1. The Ossuary Cut: the fork, approved lines ──
{
  const os = cut()
  ok(sceneProse(os) === `${OSSUARY_BODY}\n\n${L.CH4_FORK_ADD}`, 'Cut body + approved fork add')
  ok(ids(os).join() === 'read-markers,follow-tracks,toward-redmaw,unmarked-track,back-causeway', `Cut rows: ${ids(os).join()}`)
  ok(row(os, 'toward-redmaw')?.label === 'Toward Red Maw' && row(os, 'toward-redmaw')?.sub === L.CH4_FORK_NO_PROMISE_SUB, 'no promise: Tolls, ambush, red dust.')
  ok(row(cut({ wrenPromise: true }), 'toward-redmaw')?.sub === 'Where Wren pointed.', 'promise kept: Where Wren pointed.')
  ok(row(os, 'unmarked-track')?.label === 'The unmarked track' && row(os, 'unmarked-track')?.sub === "Off the Cartel's books.", 'unmarked track: sub unchanged')
  const dry = cut({}, { sap: 0 })
  ok(!isChoiceOn(dry, row(dry, 'toward-redmaw')?.enable) && row(dry, 'toward-redmaw')?.locked === 'Needs: 1 Sap.', 'fork step needs 1 Sap')
  // Before Chapter 3's road opens, the fork is not open (v253 stays as it was).
  ok(!sceneProse(cut({ ch3Out: false })).includes(L.CH4_FORK_ADD), 'fork add only once the road is open')
}

// ── 2. The first fork step starts Chapter 4: fresh fogged sheet, Hands 3, checkpoint at the Cut ──
{
  let fights = 0
  for (let t = 0; t < 40; t++) {
    const s = press(cut({ sceneSteps: t }, { ticks: t * 7 }), 'toward-redmaw')
    if (s.flags.encounterHere && s.flags.encounterKind !== 'packleader') fights++
    if (s.flags.hunterHere || s.flags.strayHunterHere || s.flags.maskedHere) fights++
  }
  ok(fights === 0, `Toward Red Maw: no road fight on entry (${fights} in 40 seeds)`)
  const os = cut()
  const card = press1(os, 'toward-redmaw')
  ok(card.sceneId === 'ch3:end' && card.sap === 7 && card.flags.chapter3Done && card.checkpoint?.sceneId === 'ch3:ossuary', 'v268: the first step stops on the End of Chapter Three card, Sap paid')
  const ch = press(os, 'toward-redmaw')
  ok(ch.sceneId === 'ch4:choke' && ch.sap === 7 && !ch.flash, 'Toward Red Maw: to the Choke, 1 Sap, no extra line')
  ok(ch.flags.chapter3Done && ch.hands === HANDS_MAX && ch.hubId === 'deepcuts' && ch.chapterId === 'luminspire', `Chapter 4 starts: Hands ${ch.hands}, hub ${ch.hubId}`)
  const cp = ch.checkpoint!
  ok(cp && cp.sceneId === 'ch3:ossuary' && cp.sap === 8 && cp.hands === HANDS_MAX && cp.flags.chapter3Done && cp.flags.chapter2Done && cp.flags.chapter1Done && cp.hubId === 'deepcuts', 'checkpoint: the Cut, before the step, earlier chapters kept')
  const tr = press(os, 'unmarked-track')
  ok(tr.sceneId === 'ch4:turnoff' && tr.sap === 7 && !tr.flash && tr.flags.chapter3Done && tr.hands === HANDS_MAX && tr.checkpoint?.sceneId === 'ch3:ossuary', 'unmarked track: to the Blank Turnoff, no line; also starts Chapter 4')
  // A second step does not move the checkpoint.
  const back = press(calm({ ...tr, hands: 1 }), 'back-cut')
  ok(back.sceneId === 'ch3:ossuary' && back.hubId === 'deepcuts' && back.hands === 1, 'back at the Cut in Chapter 4: Deep Cuts sheet, Hands unchanged')
  const again = press(calm(back), 'toward-redmaw')
  ok(again.hands === 1 && again.checkpoint?.sap === 8 && again.checkpoint.sceneId === 'ch3:ossuary', 'later fork steps keep the Chapter 4 checkpoint and Hands')
  // Out of hands: back to the Cut with the fork open, prior chapters kept.
  const reset = restoreCheckpoint({ ...again, sceneId: 'ch4:toll', flags: { ...again.flags, runOver: true, downed: true }, hands: 0 })!
  ok(reset.sceneId === 'ch3:ossuary' && reset.hands === HANDS_MAX && reset.flags.chapter3Done && reset.flags.chapter2Done && !reset.flags.runOver, 'out of Hands: the Cut, Hands 3, chapters kept')
  ok(row(reset, 'toward-redmaw')?.effects.goto === 'ch4:choke' && row(reset, 'unmarked-track')?.effects.goto === 'ch4:turnoff', 'reset: the fork is still open')
}

// ── 3. The Deep Cuts sheet ──
{
  const m = HUB_MAPS.deepcuts
  const N: [string, string, string, string][] = [
    ['choke', 'The Red-Dust Choke', 'Choke', 'ch4:choke'], ['toll', 'The Wash Toll', 'Toll', 'ch4:toll'], ['wren', "Wren's Watch", 'Watch', 'ch4:wren'],
    ['vat', 'The Vat Post', 'Vat', 'ch4:vat'], ['ribs', 'The Deep Ribs', 'Ribs', 'ch4:ribs'], ['turnoff', 'The Blank Turnoff', 'Turnoff', 'ch4:turnoff'],
    ['haul', 'The Haul Scar', 'Haul Scar', 'ch4:haul'], ['slips', 'The Missing Tallies', 'Tallies', 'ch4:slips'],
    ['under', 'Under the Bone', 'Bone', 'ch4:under'], ['lip', 'The Spire Lip', 'Lip', 'ch4:lip'],
    ['ruts', 'The Cart Ruts', 'Ruts', 'ch4:ruts'], ['stack', 'Where the Ruts End', 'Ruts End', 'ch4:stack'],
  ]
  for (const [id, name, short, sceneId] of N) {
    const n = m.nodes.find((x) => x.id === id)
    ok(n && n.name === name && n.short === short && n.sceneId === sceneId && m.sceneNode[sceneId] === id, `node ${id}: ${name} / ${short}`)
  }
  ok(m.nodes.length === 13 && m.nodes.some((n) => n.id === 'cut' && n.sceneId === 'ch3:ossuary') && m.defaultNode === 'cut', 'thirteen nodes, the Cut is the door')
  const E = ['cut-choke', 'choke-toll', 'toll-wren', 'wren-vat', 'vat-ribs', 'cut-turnoff', 'turnoff-haul', 'haul-slips', 'ribs-under', 'slips-under', 'under-lip', 'under-ruts', 'ruts-stack']
  ok(m.edges.length === E.length && E.every((k) => m.edges.some((e) => `${e.a}-${e.b}` === k && e.sap === 1 && !e.oneWay)), 'edges: 1 Sap, both ways')
  ok(L.CH4_MAP_TITLE === 'The Deep Cuts' && readFileSync('src/components/MapSheet.tsx', 'utf8').includes("if (map.hubId === 'deepcuts') return CH4_MAP_TITLE"), 'sheet title: The Deep Cuts')
  ok(m.maw.label === '' && readFileSync('src/components/MapSheet.tsx', 'utf8').includes('!map.maw.label ? null'), 'no new exit label on the sheet')
  const ch = press(cut(), 'toward-redmaw')
  ok(drawnMap(ch)?.nodes.map((n) => n.id).sort().join() === 'choke,cut', `fresh fog: only the Choke and the Cut (${drawnMap(ch)?.nodes.map((n) => n.id).join()})`)
  ok(showMapButton(calm({ ...ch, flags: { ...ch.flags, chokeAmbushDone: true } })), 'Map button on the Deep Cuts')
  const atCut = press(calm({ ...ch, flags: { ...ch.flags, chokeAmbushDone: true } }), 'back-cut')
  ok(showMapButton(atCut) && drawnMap(atCut)?.hubId === 'deepcuts', 'at the Cut in Chapter 4 the Map shows the Deep Cuts')
  ok(drawnMap(cut())?.hubId === 'barrow', 'before Chapter 4 the Cut stays on the Barrow sheet')
  const walk = travelTo(atCut, 'ch4:turnoff')
  ok(walk.sceneId === 'ch4:turnoff' && walk.sap === atCut.sap - 1, 'map walk Cut to Turnoff: 1 Sap')
  ok(!visibleChoices(walk).some((c) => c.id.startsWith('walk-')), 'no auto Walk rows (no unapproved text)')
}

// ── 4. The Red-Dust Choke and the ambush ──
{
  const ch = calm(press(cut(), 'toward-redmaw'))
  ok(sceneOf(ch).title === 'The Red-Dust Choke' && sceneOf(ch).kind === 'story', 'Choke: title, story (no road fight)')
  ok(sceneProse(ch) === `${L.CHOKE_BODY}\n\n${L.AMBUSH_INTRO}`, 'Choke body + ambush intro')
  ok(ids(ch).join() === 'ambush-fight,ambush-run', `ambush rows (no Knot): ${ids(ch).join()}`)
  ok(row(ch, 'ambush-fight')?.label === 'Stand and fight' && row(ch, 'ambush-fight')?.sub === 'They will not give the wash.' && row(ch, 'ambush-run')?.label === 'Run the dust' && !row(ch, 'ambush-run')?.sub, 'ambush labels exact')
  ok(travelTo(ch, 'ch3:ossuary').sceneId === 'ch4:choke' && ch4MapLocked(ch, 'ch4:toll'), 'mid-ambush the Map does not walk off')
  ok(interpret(ch, 'walk back to red maw').sceneId === 'ch4:choke', 'mid-ambush typed road does not leave')

  // Run the dust: Sap −1, maybe Health −1, this visit only.
  let cuts = 0
  let clean = 0
  for (let t = 0; t < 60; t++) {
    const s0 = { ...ch, ticks: t * 5 + 1 }
    const r = press(s0, 'ambush-run')
    const hurt = r.health === s0.health - 1
    ok(r.sap === s0.sap - 1 && (hurt || r.health === s0.health), 'run: Sap −1, Health −1 or 0')
    ok(r.flash === (hurt ? `${L.AMBUSH_RAN}\nSap −1.\nHealth −1.` : `${L.AMBUSH_RAN}\nSap −1.`), `run flash exact (${r.flash})`)
    ok(JSON.stringify(r.heat) === JSON.stringify(s0.heat) && !r.flags.chokeAmbushDone && r.flags.chokeRanVisit, 'run: no Heat, ambush not done, bypassed this visit')
    if (hurt) cuts++
    else clean++
  }
  ok(cuts > 0 && clean > 0, `run: both outcomes occur (${cuts} cut / ${clean} clean)`)
  const ran = calm(press({ ...ch, ticks: 3 }, 'ambush-run'))
  ok(ids(ran).join() === 'down-wash,toward-approach,back-cut', `after the run: ${ids(ran).join()}`)
  ok(sceneProse(ran) === L.CHOKE_BODY, 'after the run: plain Choke body')
  ok(row(ran, 'down-wash')?.label === 'Down the wash' && row(ran, 'down-wash')?.sub === 'Toward the toll.' && row(ran, 'toward-approach')?.label === 'Toward the Approach' && row(ran, 'toward-approach')?.sub === 'The old road to the Rim.' && row(ran, 'back-cut')?.label === 'Back to the Ossuary Cut' && !row(ran, 'back-cut')?.sub, 'Choke rows exact')
  const toll = calm(press(ran, 'down-wash'))
  const backAgain = calm(press(toll, 'back-choke'))
  ok(backAgain.sceneId === 'ch4:choke' && ids(backAgain).join() === 'ambush-fight,ambush-run' && !backAgain.flags.chokeRanVisit, 'a later visit: the ambush fires again')

  // The Knot: Walk through, no Heat, done for good.
  const knot = { ...ch, items: { ...ch.items, ossa_token: 1 }, equipped: { ...ch.equipped, head: 'ossa_token' } } as GameState
  ok(ids(knot).join() === 'ambush-fight,ambush-run,ambush-knot' && row(knot, 'ambush-knot')?.label === 'Walk through' && !row(knot, 'ambush-knot')?.sub, `Knot: Walk through is the only extra row (${ids(knot).join()})`)
  const kp = press(knot, 'ambush-knot')
  ok(L.AMBUSH_KNOT_NOTE === KNOT_STRAYS_NOTE && kp.flash === `${L.AMBUSH_KNOT}\n\n${KNOT_STRAYS_NOTE}` && kp.flags.chokeAmbushDone && JSON.stringify(kp.heat) === JSON.stringify(knot.heat) && kp.sceneId === 'ch4:choke', 'Knot pass: exact lines, no Heat, done')
  ok(ids(calm(kp)).join() === 'down-wash,toward-approach,back-cut', 'Knot pass: the choke opens')
  const kf = press(knot, 'ambush-fight')
  ok(kf.flags.encounterHere && kf.flags.encounterKind === 'packleader' && kf.flags.encounterHp === 4, 'Knot worn, strike anyway: same fight')

  // The fight: clean stat rows, Stray pack-leader 4 / 3 / 2.
  const f = press(ch, 'ambush-fight')
  const card = bodyOf(f)
  ok(f.flags.encounterHere && f.flags.encounterKind === 'packleader' && /^YOU ♥ \d+ ⚔ Strike \d+ 🛡 Shell \d+\n\nSTRAY PACK-LEADER ♥ 4 ⚔ Strike 3 🛡 Shell 2\n\n/.test(card), `fight card rows (${card.split('\n')[2]})`)
  const won = fightOut({ ...f, flags: { ...f.flags, encounterHp: 1 } })
  ok(won.flags.chokeAmbushDone && !won.flags.encounterHere && JSON.stringify(won.heat) === JSON.stringify(ch.heat) && (won.items.scrap ?? 0) === (ch.items.scrap ?? 0), 'win: done, no Heat, no forced loot')
  const winCard = (() => { let s = { ...f, flags: { ...f.flags, encounterHp: 1 } } as GameState; for (let i = 0; i < 10; i++) { s = applyEffect(s, (row(s, 'enc-fight') ?? visibleChoices(s)[0]).effects); if (typeof s.flags.encounterClash === 'string' && s.flags.encounterDone) return String(s.flags.encounterClash) } return '' })()
  ok(winCard.startsWith(L.AMBUSH_WIN) && !/Heat/.test(winCard), `win card: approved line, no Heat (${winCard.slice(0, 60)})`)
  ok(ids(calm(won)).join() === 'down-wash,toward-approach,back-cut', 'win: the choke opens')

  // Lose: the ambush takes exactly 1 Scrap if carried (replaces the generic Down loss; no Drop; never Scrap -0).
  const lost = fightOut({ ...f, health: 1, items: { ...f.items, scrap: 5, vial_drop: 1 } })
  ok(lost.flags.downed && lost.items.scrap === 4 && (lost.items.vial_drop ?? 0) === 1 && bodyOf(lost).includes('You wake lighter. Scrap -1.') && !bodyOf(lost).includes('A Drop is gone.') && bodyOf(lost).split('You wake lighter').length === 2, `lose with 5 Scrap and a Drop: exactly 1 Scrap, one line (${lost.items.scrap})`)
  const up = press(lost, 'wake')
  ok(up.sceneId === 'ch4:choke' && up.flags.chokeAmbushDone && String(up.flash).endsWith(L.AMBUSH_LOSE) && JSON.stringify(up.heat) === JSON.stringify(ch.heat) && up.hands === HANDS_MAX - 1, 'wake: the pack is gone, no Heat, a Hand spent')
  const lost1 = fightOut({ ...f, health: 1, items: { ...f.items, scrap: 1 } })
  ok(lost1.items.scrap === 0 && bodyOf(lost1).includes('You wake lighter. Scrap -1.') && !bodyOf(lost1).includes('Scrap -0'), 'lose with 1 Scrap: they take it')
  const lost0 = fightOut({ ...f, health: 1, items: { ...f.items, scrap: 0, vial_drop: 1 } })
  ok(lost0.flags.downed && (lost0.items.scrap ?? 0) === 0 && (lost0.items.vial_drop ?? 0) === 1 && !bodyOf(lost0).includes('Scrap -') && !bodyOf(lost0).includes('A Drop is gone.'), 'lose with no Scrap: nothing taken, Drop stays')
}

// ── 5. The Wash Toll ──
{
  const toll = calm(press(settled(), 'down-wash'))
  // No speaker tag: a speaker needs a fallback voice, and Harlan Craw has no approved fallback lines. He is named in the body.
  ok(toll.sceneId === 'ch4:toll' && sceneOf(toll).title === 'The Wash Toll' && !sceneOf(toll).speaker && L.TOLL_SAY.includes('Harlan Craw'), 'Toll: title; Harlan Craw named in his line')
  ok(sceneProse(toll) === `${L.TOLL_BODY}\n\n${L.TOLL_SAY}`, 'Toll body exact')
  ok(ids(toll).join() === 'toll-pay,toll-slip,back-choke', `toll rows: ${ids(toll).join()}`)
  ok(row(toll, 'toll-pay')?.label === 'Pay the toll' && row(toll, 'toll-pay')?.sub === 'Needs: 1 Scrap.' && row(toll, 'toll-slip')?.label === 'Slip past the toll' && row(toll, 'toll-slip')?.sub === 'Cartel Heat +1.' && row(toll, 'back-choke')?.label === 'Back to the choke', 'toll labels exact')
  ok(travelTo(toll, 'ch4:wren').sceneId === 'ch4:toll', 'unpaid: the Map does not walk past the bar')
  const paid = press(toll, 'toll-pay')
  ok(paid.flash === L.TOLL_PAID && paid.items.scrap === 2 && paid.sceneId === 'ch4:toll', 'pay: Scrap −1, exact line')
  ok(ids(paid).join() === 'walk-on,back-choke' && row(paid, 'walk-on')?.label === 'Walk on' && row(paid, 'walk-on')?.sub === 'Up the wash.', `paid rows: ${ids(paid).join()}`)
  const broke = { ...toll, items: { ...toll.items, scrap: 0 } }
  ok(!isChoiceOn(broke, row(broke, 'toll-pay')?.enable) && row(broke, 'toll-pay')?.locked === 'Needs: 1 Scrap.', 'no Scrap: Needs: 1 Scrap.')
  const slipped = press(toll, 'toll-slip')
  ok(slipped.sceneId === 'ch4:wren' && slipped.heat.cartel === 3 && slipped.flash === `${L.TOLL_SLIPPED} Cartel Heat +1.`, 'slip: to the Watch, Cartel +1, exact line')
  const hot = press({ ...toll, heat: { ...toll.heat, cartel: 8 } }, 'toll-slip')
  ok(hot.heat.cartel === 8 && hot.flash === L.TOLL_SLIPPED, `slip at Cartel 8: no +N line (${hot.flash})`)
  // Re-crossing on the way back: the same two rows.
  const far = calm(press(calm(slipped), 'back-toll'))
  ok(far.sceneId === 'ch4:toll' && far.flags.tollSide === 'far' && ids(far).join() === 'toll-pay,toll-slip-back,walk-on,back-choke', `far side rows: ${ids(far).join()}`)
  ok(row(far, 'toll-slip-back')?.label === 'Slip past the toll' && row(far, 'toll-slip-back')?.sub === 'Cartel Heat +1.' && row(far, 'back-choke')?.label === 'Back to the choke', 'far side: same slip row, Back to the choke is free')
  const hopped = press(far, 'back-choke')
  ok(hopped.sceneId === 'ch4:choke' && hopped.sap === far.sap, 'far side: Back to the choke hops free')
  const mapped = travelTo(far, 'ch4:choke')
  ok(mapped.sceneId === 'ch4:choke' || mapped.flags.encounterHere, 'far side: the Map walks back to the Choke (symmetric)')
  const farPaid = press(far, 'toll-pay')
  ok(farPaid.flash === L.TOLL_PAID && ids(farPaid).join() === 'walk-on,back-choke', 'far side pay: the bar lifts')
  const farSlip = press(far, 'toll-slip-back')
  ok(farSlip.sceneId === 'ch4:choke' && farSlip.heat.cartel === far.heat.cartel + 1 && farSlip.flash === `${L.TOLL_SLIPPED} Cartel Heat +1.`, 'far side slip: back to the Choke, Cartel +1')
}

// ── 6. Wren's Watch ──
{
  const wrenAt = (flags: GameState['flags'], extra: Partial<GameState> = {}) => {
    const t = press(calm(press(settled(flags, extra), 'down-wash')), 'toll-pay')
    return calm(press(calm(t), 'walk-on'))
  }
  const kept = wrenAt({ wrenPromise: true })
  ok(kept.sceneId === 'ch4:wren' && sceneOf(kept).title === "Wren's Watch", 'Watch: title')
  ok(sceneProse(kept) === `${L.WREN_NOPROMISE_BODY}\n\n${L.WREN_NOPROMISE_SAY}`, 'Deal held: same Watch body as everyone else (no free mark speech)')
  ok(!!row(kept, 'wren-word-scrap') && row(kept, 'wren-word-scrap')?.label === 'Buy the road word' && !!row(kept, 'wren-walk') && !row(kept, 'wren-walk-kept'), 'Deal held: Buy the road word is offered, no free-mark Walk on')
  const kv = press(kept, 'wren-walk')
  ok(kv.sceneId === 'ch4:vat' && !kv.flags.wrenMarkedRibs && !kv.flags.wrenRibHint, 'Deal held: Walk on does not mark the ribs')

  const none = wrenAt({})
  ok(sceneProse(none) === `${L.WREN_NOPROMISE_BODY}\n\n${L.WREN_NOPROMISE_SAY}`, 'no promise: body exact')
  ok(ids(none).join() === 'wren-word-scrap,wren-walk,back-toll', `no promise rows: ${ids(none).join()}`)
  ok(row(none, 'wren-word-scrap')?.label === 'Buy the road word' && row(none, 'wren-word-scrap')?.sub === 'Needs: 1 Scrap.' && row({ ...none, items: { ...none.items, scrap: 0 } }, 'wren-word-sap')?.sub === 'Needs: 1 Sap.' && !row(none, 'wren-mark') && row(none, 'wren-walk')?.sub === 'Nothing free.', 'no promise: only Buy the road word, no 2-Scrap mark row')
  const word = press(none, 'wren-word-scrap')
  ok(word.flash === L.WREN_ROAD_WORD_SAY && word.items.scrap === none.items.scrap - 1 && word.flags.wrenRibHint && !row(word, 'wren-word-sap') && !row(word, 'wren-word-scrap'), 'road word: 1 Scrap, once, grants the ribs hint')
  const noScrap = { ...none, items: { ...none.items, scrap: 0 } }
  ok(ids(noScrap).join() === 'wren-word-sap,wren-walk,back-toll', `no Scrap: the Sap row (${ids(noScrap).join()})`)
  const wordSap = press(noScrap, 'wren-word-sap')
  ok(wordSap.flash === L.WREN_ROAD_WORD_SAY && wordSap.sap === none.sap - 1 && (wordSap.items.scrap ?? 0) === 0 && wordSap.flags.wrenRibHint && !row(wordSap, 'wren-word-scrap') && !row(wordSap, 'wren-word-sap'), 'road word: or 1 Sap, once, grants the ribs hint')
  const empty = { ...none, sap: 0, items: { ...none.items, scrap: 0 } }
  ok(!isChoiceOn(empty, row(empty, 'wren-word-sap-dry')?.enable) && row(empty, 'wren-word-sap-dry')?.locked === 'Needs: 1 Sap.' && row(empty, 'wren-word-scrap') === undefined && !row(empty, 'wren-mark'), 'locks: Needs: 1 Sap. (no Scrap, no Sap)')
  ok(row(none, 'wren-word-scrap')?.locked === 'Needs: 1 Scrap.', 'Scrap row lock text: Needs: 1 Scrap.')
  const walk = press(none, 'wren-walk')
  ok(walk.sceneId === 'ch4:vat' && !walk.flags.wrenMarkedRibs && !walk.flags.wrenRibHint, 'Walk on, nothing bought: ribs stay blind')
  const broken = wrenAt({ wrenPromise: true, wrenPromiseBroken: true })
  ok(sceneProse(broken) === L.WREN_BROKEN_BODY && ids(broken).join() === 'wren-walk-broken,back-toll' && row(broken, 'wren-walk-broken')?.sub === 'The ribs are ahead, unmarked.', 'broken (drafted state): cold marker')
}

// ── 7. The Vat Post ──
{
  const vat = (flags: GameState['flags'] = {}, extra: Partial<GameState> = {}) => {
    const s = settled(flags, extra)
    return calm({ ...s, sceneId: 'ch4:vat' })
  }
  const v = calm(applyEffect(vat(), {}))
  ok(sceneOf(v).title === 'The Vat Post' && sceneProse(v) === L.VAT_BODY, 'Vat: title, body exact')
  ok(ids(v).join() === 'vat-slip,vat-around,back-wren', `vat rows: ${ids(v).join()}`)
  ok(row(v, 'vat-slip')?.label === 'Slip past the vat' && row(v, 'vat-slip')?.sub === 'Quiet. Seeker Heat if they see you.' && row(v, 'vat-around')?.label === 'Go around' && row(v, 'vat-around')?.sub === 'Longer. Costs 1 Sap.' && row(v, 'back-wren')?.label === "Back to Wren's Watch", 'vat labels exact')
  const around = press(v, 'vat-around')
  ok(around.sceneId === 'ch4:ribs' && around.sap === v.sap - 1 && around.flash === L.VAT_AROUND_DONE && JSON.stringify(around.heat) === JSON.stringify(v.heat), 'Go around: 1 Sap, zero Heat, exact line')
  ok(ch4MapLocked(v, 'ch4:ribs') && travelTo(v, 'ch4:ribs').sceneId === 'ch4:vat', 'the Map does not skip the vat')
  const seenAt = (seekers: number) => {
    let seen = 0
    for (let t = 0; t < 300; t++) {
      const s0 = { ...v, ticks: t * 3 + 1, heat: { ...v.heat, seekers } }
      const r = press(s0, 'vat-slip')
      ok(r.sceneId === 'ch4:ribs' && r.sap === s0.sap, 'slip: no Sap, on to the ribs')
      if (r.flash === L.VAT_CLEAN) ok(r.heat.seekers === seekers, 'clean: no Heat')
      else {
        seen++
        ok(seekers < 8 ? r.flash === `${L.VAT_SEEN}\n${L.VAT_SEEN_HEAT}` && r.heat.seekers === seekers + 1 : r.flash === L.VAT_SEEN && r.heat.seekers === 8, `seen at Seeker ${seekers}: exact (${r.flash})`)
      }
    }
    return seen
  }
  const low = seenAt(0)
  const high = seenAt(7)
  seenAt(8)
  ok(low > 0 && high > low && vatSeenOdds(7) > vatSeenOdds(0), `slip is harder with higher Seeker Heat (seen ${low}/300 at 0, ${high}/300 at 7)`)
}

// ── 8. The Deep Ribs ──
{
  const ribs = (flags: GameState['flags'] = {}, extra: Partial<GameState> = {}) => {
    const s = settled(flags, extra)
    return calm(applyEffect({ ...s, sceneId: 'ch4:ribs' }, {}))
  }
  const m = ribs({ wrenMarkedRibs: true })
  ok(sceneOf(m).title === 'The Deep Ribs' && sceneProse(m) === L.RIBS_MARKED && ids(m).join() === 'ribs-marked,back-vat', 'marked: body, only the marked gap')
  ok(row(m, 'ribs-marked')?.label === 'Take the marked gap' && row(m, 'ribs-marked')?.sub === 'The resin is still soft.' && row(m, 'back-vat')?.label === 'Back to the Vat Post', 'marked labels exact')
  for (let t = 0; t < 20; t++) {
    const r = press({ ...m, ticks: t }, 'ribs-marked')
    ok(r.flash === `${L.RIBS_THROUGH}\n\n${L.RIBS_END}` && r.health === m.health, 'marked: safe every time, exact lines')
  }
  const taken = press(m, 'ribs-marked')
  ok(!row(taken, 'ribs-marked') && ids(taken).join() === 'back-vat', 'after Not yet: Take the marked gap is hidden')
  const h = ribs({ wrenRibHint: true })
  ok(sceneProse(h) === L.RIBS_HINT && ids(h).join() === 'ribs-hint,back-vat' && row(h, 'ribs-hint')?.label === 'Take the clean lip' && row(h, 'ribs-hint')?.sub === 'The way she sold you.', 'hint: body, clean lip')
  ok(press(h, 'ribs-hint').flash === `${L.RIBS_THROUGH}\n\n${L.RIBS_END}` && press(h, 'ribs-hint').health === h.health, 'hint: safe, no roll')
  const b = ribs()
  ok(sceneProse(b) === L.RIBS_BLIND && ids(b).join() === 'ribs-try,back-vat' && row(b, 'ribs-try')?.label === 'Try a gap' && row(b, 'ribs-try')?.sub === 'If it is wrong, the bone takes a piece of you.', 'blind: body, Try a gap')
  let right = 0
  let wrong = 0
  let s = b
  for (let i = 0; i < 300; i++) {
    const r = press({ ...s, health: 8, flags: { ...s.flags, ribsThrough: undefined } }, 'ribs-try')
    if (r.flash === `${L.RIBS_THROUGH}\n\n${L.RIBS_END}`) { right++; ok(r.health === 8, 'right gap: no Health') }
    else { wrong++; ok(r.flash === `${L.RIBS_WRONG}\nHealth −2.` && r.health === 6 && row(r, 'ribs-try'), 'wrong gap: Health −2, try again') }
    s = calm(r)
  }
  ok(right > 60 && right < 140 && wrong > right, `blind: about 1 in 3 (${right} right / ${wrong} wrong in 300)`)
  let downs = 0
  for (let t = 0; t < 30; t++) {
    const r = press({ ...b, health: 2, ticks: t * 11 }, 'ribs-try')
    if (r.health <= 0) { downs++; ok(r.flags.downed, 'a wrong gap at Health 2 is a Down') }
  }
  ok(downs > 0, 'wrong gap at 2 Health: Down')
}

// ── 9. The quiet track: Turnoff, Haul Scar, Missing Tallies ──
{
  const t = calm(press(cut(), 'unmarked-track'))
  ok(sceneOf(t).title === 'The Blank Turnoff' && sceneProse(t) === L.TURNOFF_BODY && ids(t).join() === 'turnoff-ruts,back-cut', 'Turnoff: body, rows')
  ok(row(t, 'turnoff-ruts')?.label === 'Follow the ruts' && row(t, 'turnoff-ruts')?.sub === 'Off the books.' && row(t, 'back-cut')?.label === 'Back to the Ossuary Cut', 'Turnoff labels exact')
  ok(!roadToMaw(t) && interpret(t, 'walk back to red maw').sceneId === 'ch4:turnoff', 'no climb-out at the Turnoff')
  const h = calm(press(t, 'turnoff-ruts'))
  ok(h.sceneId === 'ch4:haul' && sceneOf(h).title === 'The Haul Scar' && sceneProse(h) === L.HAUL_LOOK && ids(h).join() === 'haul-ruts,back-turnoff', 'Haul Scar: body = approved look line')
  ok(row(h, 'haul-ruts')?.label === 'Follow the ruts' && row(h, 'haul-ruts')?.sub === 'They run on, deeper.' && row(h, 'back-turnoff')?.label === 'Back to the turnoff', 'Haul Scar labels exact')
  const sl = calm(press(h, 'haul-ruts'))
  ok(sceneOf(sl).title === 'The Missing Tallies' && sceneProse(sl) === `${L.SLIPS_BODY}\n\n${L.SLIPS_END}` && ids(sl).join() === 'slips-read,back-haul', 'Tallies: body before reading')
  ok(row(sl, 'slips-read')?.label === 'Read the slips' && row(sl, 'slips-read')?.sub === 'Torn from a tally book.' && row(sl, 'back-haul')?.label === 'Back to the Haul Scar', 'Tallies labels exact')
  const read = press(sl, 'slips-read')
  ok(read.flash === L.SLIPS_LOOK && read.flags.readMissingTallies && read.sceneId === 'ch4:slips' && read.sap === sl.sap, 'read: approved look, sets readMissingTallies')
  ok(sceneProse(read) === `${L.SLIPS_AFTER}\n\n${L.SLIPS_END}` && ids(read).join() === 'back-haul', 'after reading: body, no second read')
  ok(press(calm(press(calm(press(calm(read), 'back-haul')), 'back-turnoff')), 'back-cut').sceneId === 'ch3:ossuary', 'quiet track walks back to the Cut')
}

// ── 10. Every Chapter 4 scene has its own cover; no road fight on any ──
{
  const KEYS: Record<string, string> = { 'ch4:choke': 'choke', 'ch4:toll': 'toll', 'ch4:wren': 'wren', 'ch4:vat': 'vat', 'ch4:ribs': 'ribs', 'ch4:turnoff': 'turnoff', 'ch4:haul': 'haul', 'ch4:slips': 'slips', 'ch4:under': 'under', 'ch4:lip': 'lip' }
  const sw = readFileSync('public/sw.js', 'utf8')
  for (const [id, k] of Object.entries(KEYS)) {
    const s = { ...settled(), sceneId: id } as GameState
    const sc = sceneOf(s)
    const key = playCoverKey(s, sc)
    const f = `public/covers/ch4-${k}.jpg`
    ok(key === `ch4_${k}` && playCoverFile(key) === `ch4-${k}.jpg` && existsSync(f) && statSync(f).size > 20000, `${id}: own cover`)
    ok(sw.includes(`covers/ch4-${k}.jpg`), `${id}: cover cached offline`)
    ok(sc.kind === 'story' && sc.hubId === 'deepcuts', `${id}: story scene (no road fight)`)
    const [top, bot] = coverBand(key)
    ok(top === 0.05 && bot === (k === 'wren' ? 0.75 : 0.8), `${id}: locked band`)
  }
  const f = press(calm(press(cut(), 'toward-redmaw')), 'ambush-fight')
  ok(playCoverKey(f, sceneOf(f)) === 'ch4_choke', 'the ambush is fought on the Choke cover')
}

// ── 11. Climb-outs: only the Choke (Toward the Approach) and the Cut; the v262 road, unchanged, from the Choke ──
{
  // Ran the dust this visit (not fought out), so the way back down is a new visit.
  const ran = calm(press(calm(press(cut(), 'toward-redmaw')), 'ambush-run'))
  const base = { ...ran, sap: 8, health: 8 }
  for (const id of ['ch3:junction', 'ch3:rustvein', 'ch3:causeway']) {
    const s = calm(applyEffect({ ...base, sceneId: id, hubId: 'barrow' }, {}))
    ok(!roadToMaw(s) && !atCh3ClimbOut(s), `Chapter 4: no climb-out at ${id}`)
  }
  for (const id of ['ch4:toll', 'ch4:wren', 'ch4:vat', 'ch4:ribs', 'ch4:turnoff', 'ch4:haul', 'ch4:slips', 'ch4:under', 'ch4:lip']) {
    const s = calm(applyEffect({ ...base, sceneId: id }, {}))
    ok(!roadToMaw(s) && !visibleChoices(s).some((c) => c.effects.goto === 'ch2:approach' || c.effects.goto === 'maw:rim'), `Chapter 4: no climb-out at ${id}`)
  }
  const trek = row(base, 'toward-approach')!
  ok(trek.enable?.sapMin === ROAD_INTO_NEED && trek.locked === ROAD_INTO_LOCK && trek.effects.sap === -ROAD_SAP && trek.effects.homeRoad && trek.effects.keepChapter, 'Toward the Approach: 2 Sap, Needs 6, road fights on')
  const dry = { ...base, sap: 5 }
  ok(!isChoiceOn(dry, row(dry, 'toward-approach')?.enable) && row(dry, 'toward-approach')?.locked === 'Needs: 6 Sap', 'Needs: 6 Sap at 5')
  const clear = (st: GameState): GameState => {
    for (let i = 0; i < 40 && (st.flags.encounterHere || st.flags.downed || st.health <= 0 || st.flags.hunterHere || st.flags.strayHunterHere || st.flags.maskedHere); i++) {
      const r = visibleChoices(st)
      const c = r.find((x) => x.id === 'enc-fight') ?? r.find((x) => x.id === 'enc-continue') ?? r.find((x) => x.id === 'wake') ?? r.find((x) => /hold|hide|wait/.test(x.id)) ?? r[0]
      if (!c) break
      st = applyEffect(st, c.effects)
    }
    return { ...st, health: Math.max(st.health, 6), sap: Math.max(st.sap, 8), flash: undefined }
  }
  let s = applyEffect(base, trek.effects)
  ok(s.sceneId === 'ch2:approach' && s.sap === base.sap - ROAD_SAP && s.flags.returnAt === 'ch4:choke' && s.flags.returnHub === 'deepcuts' && s.chapterId === 'luminspire' && midChapterTrek(s), 'leg 1: the Approach, pinned to the Choke')
  s = clear(s)
  const up = roadToMaw(s)!
  s = clear(applyEffect(s, up.effects))
  ok(s.sceneId === 'maw:rim' && s.hubId === 'redmaw' && s.chapterId === 'luminspire' && s.flags.chapter3Done, 'leg 2: the Rim, still Chapter 4')
  const d1 = roadDown(s)!
  ok(d1 && d1.effects.homeRoad && d1.effects.sap === -ROAD_SAP, 'Rim: Walk back down, same road')
  s = clear(applyEffect(s, d1.effects))
  ok(climbOutOf(s) === 'ch4:choke', 'the way down finds the Choke')
  const d2 = roadDown(s)!
  s = clear(applyEffect(s, d2.effects))
  ok(s.sceneId === 'ch4:choke' && s.hubId === 'deepcuts' && s.chapterId === 'luminspire' && !s.flags.returnAt && s.flags.chapter3Done, `back down at the Choke (${s.sceneId}/${s.hubId})`)
  ok(ids(s).join() === 'ambush-fight,ambush-run', 'a new visit to the Choke: the ambush can fire again')
  const typed = interpret(base, 'walk back to red maw')
  ok(typed.sceneId === 'ch2:approach' && typed.flags.returnAt === 'ch4:choke', 'typed road at the Choke takes Toward the Approach')
  const atCut = calm(press(base, 'back-cut'))
  ok(!roadToMaw(atCut) && interpret(atCut, 'walk back to red maw').sceneId === 'ch4:choke', 'typed road at the Cut is the fork step to the Choke')
}

// ── 12. v262 return roads still work before Chapter 4 ──
{
  const j = { ...cut(), sceneId: 'ch3:junction' } as GameState
  const road = roadToMaw(j)!
  ok(road && road.label === 'Walk back to Red Maw' && atCh3ClimbOut(j), 'Chapter 3 Junction climb-out still there')
  const s = applyEffect(j, road.effects)
  ok(s.sceneId === 'ch2:approach' && s.flags.returnAt === 'ch3:junction' && s.flags.returnHub === 'barrow', 'Chapter 3 trek pins the Junction and the Barrow')
  const back = applyEffect({ ...s, flags: { ...s.flags, encounterHere: false }, flash: undefined }, roadDown({ ...s, flags: { ...s.flags, encounterHere: false } } as GameState)!.effects)
  ok(back.sceneId === 'ch3:junction' && back.hubId === 'barrow' && !back.flags.chapter3Done, 'Chapter 3 walk back down: the Junction')
}

// ── 13. Only the three Heats; no new Heat kinds ──
ok(!/heat:\s*\{[^}]*\b(?!cartel|seekers|strays)[a-z]+:/.test(readFileSync('src/game/content/deepCuts.ts', 'utf8')), 'only Cartel/Seekers/Strays Heat')
ok(!/strays/.test(readFileSync('src/game/content/deepCuts.ts', 'utf8')) && !/strays/.test(readFileSync('src/game/ch4.ts', 'utf8')), 'no Stray Heat anywhere in Chapter 4')

if (fails) { console.log(`v263: ${fails} FAIL of ${checks}`); process.exit(1) }
console.log(`v263 ok (${checks} checks)`)
