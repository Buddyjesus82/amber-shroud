import type { Cond, Scene } from '../types'
import {
  AMBUSH_FIGHT, AMBUSH_INTRO, AMBUSH_KNOT, AMBUSH_KNOT_BUTTON, AMBUSH_KNOT_NOTE, AMBUSH_RUN, CHOKE_APPROACH, CHOKE_BACK, CHOKE_BODY, CHOKE_DOWN, CH4_NODES,
  HAUL_BACK, HAUL_LOOK, HAUL_RUTS, LIP_BACK, LIP_BODY, LIP_LOOK, LIP_LOOK_FLASH, RIBS_BACK, RIBS_BLIND, RIBS_BLIND_BUTTON, RIBS_END, RIBS_HINT, RIBS_HINT_BUTTON, RIBS_MARKED, RIBS_MARKED_BUTTON, RIBS_ON, RIBS_THROUGH,
  SLIPS_AFTER, SLIPS_BACK, SLIPS_BODY, SLIPS_END, SLIPS_LOOK, SLIPS_ON, SLIPS_READ, STOOD_LOOK, TOLL_BACK, TOLL_BODY, TOLL_PAID, TOLL_PAY, TOLL_SAY, TOLL_SLIP, TOLL_SLIPPED,
  TOLL_WALK_ON, TURNOFF_BACK, TURNOFF_BODY, TURNOFF_RUTS, UNDER_BACK_RIBS, UNDER_BACK_SLIPS, UNDER_BODY, UNDER_ON, VAT_AROUND, VAT_AROUND_DONE, VAT_BACK, VAT_BODY, VAT_SLIP, WREN_BACK, WREN_BROKEN_BODY, WREN_BROKEN_BUTTON,
  WREN_KEPT_AFTER, WREN_KEPT_BODY, WREN_KEPT_BUTTON, WREN_KEPT_SAY, WREN_NOPROMISE_BODY, WREN_NOPROMISE_SAY, WREN_ROAD_WORD, WREN_ROAD_WORD_SAY,
  IRON_BODY, IRON_LOOK, IRON_LOOK_FLASH, IRON_NAME, IRON_TELL, IRON_TOLD, STACK_EAST, WREN_WORD_ECHO,
  WREN_WALK_ON_NOTHING,
  KEY_HUMS, RUTS_BODY, RUTS_ON, RUTS_TALLIES, STACK_BACK, STACK_BODY, STACK_CASK, STACK_CASK_FLASH, STACK_LOOK, STACK_LOOK_FLASH, STACK_TAKE, STACK_TAKEN,
  UNDER_RUTS, UNDER_TO_RIBS, UNDER_TO_SLIPS,
} from './ch4Lines'
import { SPARE_SAP_LOCK } from '../sapLock'

/**
 * v263: Chapter 4, The Deep Cuts. Every player-facing line is Jeramie's, word for word (content/ch4Lines.ts).
 * The fork at the Ossuary Cut starts the chapter. Loud road: Choke, Toll, Wren's Watch, Vat Post, Deep Ribs.
 * Quiet road: Blank Turnoff, Haul Scar, Missing Tallies. All story scenes: no road fight on arrival.
 */
export const CH4_HUB = 'deepcuts'
export const CH4_START = 'ch3:ossuary'

/** The pack-leader is waiting: not fought out, not passed by the Knot, not run this visit. */
export const AMBUSH_PENDING: Cond = { all: [{ flagUnset: 'chokeAmbushDone' }, { flagUnset: 'chokeRanVisit' }] }
const AMBUSH_CLEAR: Cond = { not: AMBUSH_PENDING }
const KNOT: Cond = { any: [{ equipped: 'ossa_token' }, { equipped: 'knotted_wrap' }] }

const FAR: Cond = { flagEq: ['tollSide', 'far'] }
const NEAR: Cond = { not: FAR }
const OPEN: Cond = { flag: 'tollOpen' }

const BROKEN: Cond = { flag: 'wrenPromiseBroken' }

// v273: once the promise is broken she is gone. Her mark and her road word are off the ribs too (lockout, no Heat).
const MARKED: Cond = { all: [{ flag: 'wrenMarkedRibs' }, { not: BROKEN }] }
const HINT: Cond = { all: [{ flagUnset: 'wrenMarkedRibs' }, { flag: 'wrenRibHint' }, { not: BROKEN }] }
const BLIND: Cond = { any: [BROKEN, { all: [{ flagUnset: 'wrenMarkedRibs' }, { flagUnset: 'wrenRibHint' }] }] }

/** v270: after the Wait-only "Not yet." block. The look and the walk stay hidden during the block. */
const AFTER_WAIT: Cond = { all: [{ flag: 'maskedSet4' }, { flagUnset: 'maskedHere' }] }
const LOOK_OPEN: Cond = { all: [AFTER_WAIT, { flagUnset: 'ch4StoodLooked' }] }
const FROM_RIBS: Cond = { flagEq: ['ch4BoneFrom', 'ribs'] }
/** v273: the Deal held and not broken. */
const PROMISE_HELD: Cond = { all: [{ flag: 'wrenPromise' }, { not: BROKEN }] }
/** v273: Wren's kept Watch, after the Wait only (the first pass stays as v263/v264 pin it). */
const KEPT: Cond = { all: [PROMISE_HELD, AFTER_WAIT] }
const NOT_KEPT: Cond = { not: KEPT }
const FROM_SLIPS: Cond = { flagEq: ['ch4BoneFrom', 'slips'] }
/** v272: the cross-walk under the bone opens once the cart ruts have been walked. */
const RUTS_SEEN: Cond = { flag: 'ch4RutsSeen' }

const base = { kind: 'story' as const, hubId: CH4_HUB, chapterId: 'luminspire' }

export const deepCutsScenes: Scene[] = [
  {
    ...base,
    id: 'ch4:choke',
    title: CH4_NODES.choke.name,
    body: CHOKE_BODY,
    variants: [{ if: AMBUSH_PENDING, body: AMBUSH_INTRO, mode: 'append' }],
    choices: [
      { id: 'ambush-fight', label: AMBUSH_FIGHT.label, sub: AMBUSH_FIGHT.sub, tone: 'danger', show: AMBUSH_PENDING, effects: { ambush: { kind: 'packleader', line: AMBUSH_INTRO } } },
      { id: 'ambush-run', label: AMBUSH_RUN.label, tone: 'quiet', show: AMBUSH_PENDING, enable: { sapMin: 1 }, locked: 'Needs: 1 Sap.', effects: { ch4: 'dust', still: true } },
      { id: 'ambush-knot', label: AMBUSH_KNOT_BUTTON.label, tone: 'quiet', show: { all: [AMBUSH_PENDING, KNOT] }, effects: { still: true, flag: { chokeAmbushDone: true }, flash: `${AMBUSH_KNOT}\n\n${AMBUSH_KNOT_NOTE}` } },
      { id: 'down-wash', label: CHOKE_DOWN.label, sub: CHOKE_DOWN.sub, tone: 'quiet', show: AMBUSH_CLEAR, effects: { goto: 'ch4:toll' } },
      // Rewritten at runtime into the v262 two-leg road (returnRoad.withChapterFourRoads).
      { id: 'toward-approach', label: CHOKE_APPROACH.label, sub: CHOKE_APPROACH.sub, tone: 'quiet', show: AMBUSH_CLEAR, enable: { flag: '__no__' }, locked: 'Not now.', effects: {} },
      { id: 'back-cut', label: CHOKE_BACK, tone: 'quiet', show: AMBUSH_CLEAR, effects: { goto: 'ch3:ossuary' } },
    ],
  },
  {
    ...base,
    id: 'ch4:toll',
    title: CH4_NODES.toll.name,
    body: `${TOLL_BODY}\n\n${TOLL_SAY}`,
    choices: [
      { id: 'toll-pay', label: TOLL_PAY.label, sub: TOLL_PAY.sub, tone: 'quiet', show: { not: OPEN }, enable: { itemMin: ['scrap', 1] }, locked: 'Needs: 1 Scrap.', effects: { still: true, remove: { scrap: 1 }, flag: { tollOpen: true }, flash: TOLL_PAID } },
      { id: 'toll-slip', label: TOLL_SLIP.label, sub: TOLL_SLIP.sub, tone: 'danger', show: { all: [{ not: OPEN }, NEAR] }, effects: { goto: 'ch4:wren', heat: { cartel: 1 }, flash: `${TOLL_SLIPPED} Cartel Heat +1.` } },
      { id: 'toll-slip-back', label: TOLL_SLIP.label, sub: TOLL_SLIP.sub, tone: 'danger', show: { all: [{ not: OPEN }, FAR] }, effects: { goto: 'ch4:choke', heat: { cartel: 1 }, flash: `${TOLL_SLIPPED} Cartel Heat +1.` } },
      { id: 'walk-on', label: TOLL_WALK_ON.label, sub: TOLL_WALK_ON.sub, tone: 'quiet', show: { any: [FAR, OPEN] }, effects: { goto: 'ch4:wren' } },
      { id: 'back-choke', label: TOLL_BACK, tone: 'quiet', effects: { goto: 'ch4:choke' } },
    ],
  },
  {
    ...base,
    id: 'ch4:wren',
    title: CH4_NODES.wren.name,
    body: `${WREN_NOPROMISE_BODY}\n\n${WREN_NOPROMISE_SAY}`,
    variants: [
      { if: BROKEN, body: WREN_BROKEN_BODY },
      { if: KEPT, body: `${WREN_KEPT_BODY}\n\n${WREN_KEPT_SAY}\n\n${WREN_KEPT_AFTER}` },
    ],
    choices: [
      // Wren's Deal only unlocked the Chapter 3 trade road. Everyone buys the road word (and gets the ribs hint) or walks on blind.
      // v265: Buy the road word is the only shop row (the 2-Scrap "Buy a mark for the ribs" row is gone).
      // It grants the ribs hint. The Sap fallback uses the same last-Sap guard as wait/rest/sleep.
      { id: 'wren-word-scrap', label: WREN_ROAD_WORD.label, sub: WREN_ROAD_WORD.subScrap, tone: 'quiet', show: { all: [{ flagUnset: 'wrenPromiseBroken' }, NOT_KEPT, { flagUnset: 'wrenRoadWord' }, { itemMin: ['scrap', 1] }] }, enable: { itemMin: ['scrap', 1] }, locked: WREN_ROAD_WORD.subScrap, effects: { still: true, remove: { scrap: 1 }, flag: { wrenRoadWord: true, wrenRibHint: true }, flash: WREN_ROAD_WORD_SAY } },
      { id: 'wren-word-sap', label: WREN_ROAD_WORD.label, sub: WREN_ROAD_WORD.subSap, tone: 'quiet', show: { all: [{ flagUnset: 'wrenPromiseBroken' }, NOT_KEPT, { flagUnset: 'wrenRoadWord' }, { not: { itemMin: ['scrap', 1] } }, { sapMin: 1 }] }, enable: { sapMin: 2 }, locked: SPARE_SAP_LOCK, effects: { still: true, sap: -1, flag: { wrenRoadWord: true, wrenRibHint: true }, flash: WREN_ROAD_WORD_SAY } },
      { id: 'wren-word-sap-dry', label: WREN_ROAD_WORD.label, sub: WREN_ROAD_WORD.subSap, tone: 'quiet', show: { all: [{ flagUnset: 'wrenPromiseBroken' }, NOT_KEPT, { flagUnset: 'wrenRoadWord' }, { not: { itemMin: ['scrap', 1] } }, { not: { sapMin: 1 } }] }, enable: { sapMin: 2 }, locked: WREN_ROAD_WORD.subSap, effects: { still: true, sap: -1, flag: { wrenRoadWord: true, wrenRibHint: true }, flash: WREN_ROAD_WORD_SAY } },
      { id: 'wren-walk', label: WREN_WALK_ON_NOTHING.label, sub: WREN_WALK_ON_NOTHING.sub, tone: 'quiet', show: { all: [{ flagUnset: 'wrenPromiseBroken' }, NOT_KEPT] }, effects: { goto: 'ch4:vat' } },
      { id: 'wren-walk-kept', label: WREN_KEPT_BUTTON.label, sub: WREN_KEPT_BUTTON.sub, tone: 'quiet', show: KEPT, effects: { goto: 'ch4:vat', flag: { wrenMarkedRibs: true } } },
      { id: 'wren-walk-broken', label: WREN_BROKEN_BUTTON.label, sub: WREN_BROKEN_BUTTON.sub, tone: 'quiet', show: BROKEN, effects: { goto: 'ch4:vat' } },
      { id: 'back-toll', label: WREN_BACK, tone: 'quiet', effects: { goto: 'ch4:toll' } },
    ],
  },
  {
    ...base,
    id: 'ch4:vat',
    title: CH4_NODES.vat.name,
    body: VAT_BODY,
    choices: [
      { id: 'vat-slip', label: VAT_SLIP.label, sub: VAT_SLIP.sub, tone: 'danger', effects: { ch4: 'vatSlip', goto: 'ch4:ribs' } },
      { id: 'vat-around', label: VAT_AROUND.label, sub: VAT_AROUND.sub, tone: 'quiet', enable: { sapMin: 1 }, locked: 'Needs: 1 Sap.', effects: { goto: 'ch4:ribs', sap: -1, flash: VAT_AROUND_DONE } },
      { id: 'back-wren', label: VAT_BACK, tone: 'quiet', effects: { goto: 'ch4:wren' } },
    ],
  },
  {
    ...base,
    id: 'ch4:ribs',
    title: CH4_NODES.ribs.name,
    body: RIBS_BLIND,
    variants: [
      { if: HINT, body: RIBS_HINT },
      { if: MARKED, body: RIBS_MARKED },
    ],
    choices: [
      { id: 'ribs-marked', label: RIBS_MARKED_BUTTON.label, sub: RIBS_MARKED_BUTTON.sub, tone: 'quiet', show: { all: [MARKED, { flagUnset: 'ribsThrough' }] }, effects: { still: true, flag: { ribsThrough: true }, flash: `${RIBS_THROUGH}\n\n${RIBS_END}` } },
      { id: 'ribs-hint', label: RIBS_HINT_BUTTON.label, sub: RIBS_HINT_BUTTON.sub, tone: 'quiet', show: { all: [HINT, { flagUnset: 'ribsThrough' }] }, effects: { still: true, flag: { ribsThrough: true }, flash: `${RIBS_THROUGH}\n\n${RIBS_END}` } },
      { id: 'ribs-try', label: RIBS_BLIND_BUTTON.label, sub: RIBS_BLIND_BUTTON.sub, tone: 'danger', show: { all: [BLIND, { flagUnset: 'ribsThrough' }] }, effects: { still: true, ch4: 'gap' } },
      { id: 'ribs-look', label: STOOD_LOOK.label, sub: STOOD_LOOK.sub, tone: 'quiet', show: LOOK_OPEN, effects: { still: true, ch4: 'stoodLook' } },
      { id: 'ribs-on', label: RIBS_ON.label, sub: RIBS_ON.sub, tone: 'quiet', show: AFTER_WAIT, enable: { sapMin: 1 }, locked: RIBS_ON.sub, effects: { goto: 'ch4:under', sap: -1 } },
      { id: 'back-vat', label: RIBS_BACK, tone: 'quiet', effects: { goto: 'ch4:vat' } },
    ],
  },
  {
    ...base,
    id: 'ch4:turnoff',
    title: CH4_NODES.turnoff.name,
    body: TURNOFF_BODY,
    choices: [
      { id: 'turnoff-ruts', label: TURNOFF_RUTS.label, sub: TURNOFF_RUTS.sub, tone: 'quiet', effects: { goto: 'ch4:haul' } },
      { id: 'back-cut', label: TURNOFF_BACK, tone: 'quiet', effects: { goto: 'ch3:ossuary' } },
    ],
  },
  {
    ...base,
    id: 'ch4:haul',
    title: CH4_NODES.haul.name,
    body: HAUL_LOOK,
    choices: [
      { id: 'haul-ruts', label: HAUL_RUTS.label, sub: HAUL_RUTS.sub, tone: 'quiet', effects: { goto: 'ch4:slips' } },
      { id: 'back-turnoff', label: HAUL_BACK, tone: 'quiet', effects: { goto: 'ch4:turnoff' } },
    ],
  },
  {
    ...base,
    id: 'ch4:slips',
    title: CH4_NODES.slips.name,
    body: `${SLIPS_BODY}\n\n${SLIPS_END}`,
    variants: [{ if: { flag: 'readMissingTallies' }, body: `${SLIPS_AFTER}\n\n${SLIPS_END}` }],
    choices: [
      { id: 'slips-read', label: SLIPS_READ.label, sub: SLIPS_READ.sub, tone: 'quiet', show: { flagUnset: 'readMissingTallies' }, effects: { still: true, flag: { readMissingTallies: true }, flash: SLIPS_LOOK } },
      { id: 'slips-look', label: STOOD_LOOK.label, sub: STOOD_LOOK.sub, tone: 'quiet', show: LOOK_OPEN, effects: { still: true, ch4: 'stoodLook' } },
      { id: 'slips-on', label: SLIPS_ON.label, sub: SLIPS_ON.sub, tone: 'quiet', show: AFTER_WAIT, enable: { sapMin: 1 }, locked: SLIPS_ON.sub, effects: { goto: 'ch4:under', sap: -1 } },
      { id: 'back-haul', label: SLIPS_BACK, tone: 'quiet', effects: { goto: 'ch4:haul' } },
    ],
  },
  {
    ...base,
    id: 'ch4:under',
    title: CH4_NODES.under.name,
    body: UNDER_BODY,
    choices: [
      { id: 'under-lip', label: UNDER_ON.label, sub: UNDER_ON.sub, tone: 'quiet', enable: { sapMin: 1 }, locked: UNDER_ON.sub, effects: { goto: 'ch4:lip', sap: -1 } },
      { id: 'back-ribs', label: UNDER_BACK_RIBS, tone: 'quiet', show: FROM_RIBS, effects: { goto: 'ch4:ribs' } },
      { id: 'back-slips', label: UNDER_BACK_SLIPS, tone: 'quiet', show: FROM_SLIPS, effects: { goto: 'ch4:slips' } },
      // v272: Outline A. The ruts go on from here, and once walked, the two ends meet under the bone.
      { id: 'under-ruts', label: UNDER_RUTS.label, sub: UNDER_RUTS.sub, tone: 'quiet', enable: { sapMin: 1 }, locked: UNDER_RUTS.sub, effects: { goto: 'ch4:ruts', sap: -1 } },
      { id: 'under-to-ribs', label: UNDER_TO_RIBS.label, sub: UNDER_TO_RIBS.sub, tone: 'quiet', show: { all: [RUTS_SEEN, FROM_SLIPS] }, enable: { sapMin: 1 }, locked: UNDER_TO_RIBS.sub, effects: { goto: 'ch4:ribs', sap: -1 } },
      { id: 'under-to-slips', label: UNDER_TO_SLIPS.label, sub: UNDER_TO_SLIPS.sub, tone: 'quiet', show: { all: [RUTS_SEEN, FROM_RIBS] }, enable: { sapMin: 1 }, locked: UNDER_TO_SLIPS.sub, effects: { goto: 'ch4:slips', sap: -1 } },
    ],
  },
  {
    ...base,
    id: 'ch4:lip',
    title: CH4_NODES.lip.name,
    body: LIP_BODY,
    choices: [
      { id: 'lip-look', label: LIP_LOOK.label, sub: LIP_LOOK.sub, tone: 'quiet', effects: { still: true, flash: LIP_LOOK_FLASH } },
      { id: 'back-under', label: LIP_BACK, tone: 'quiet', effects: { goto: 'ch4:under' } },
    ],
  },
  // v272: Outline A, The haul goes on (Jeramie, pt1383u). Quiet ground: no fight, no sighting.
  {
    ...base,
    id: 'ch4:ruts',
    title: CH4_NODES.ruts.name,
    body: RUTS_BODY,
    variants: [{ if: { flag: 'readMissingTallies' }, mode: 'append', body: RUTS_TALLIES }],
    choices: [
      { id: 'ruts-on', label: RUTS_ON.label, sub: RUTS_ON.sub, tone: 'quiet', enable: { sapMin: 1 }, locked: RUTS_ON.sub, effects: { goto: 'ch4:stack', sap: -1 } },
      { id: 'ruts-back', label: LIP_BACK, tone: 'quiet', effects: { goto: 'ch4:under' } },
    ],
  },
  {
    ...base,
    id: 'ch4:stack',
    title: CH4_NODES.stack.name,
    body: STACK_BODY,
    variants: [{ if: { item: 'spire_key' }, mode: 'append', body: KEY_HUMS }],
    choices: [
      { id: 'stack-take', label: STACK_TAKE.label, sub: STACK_TAKE.sub, tone: 'quiet', show: { flagUnset: 'ch4StackTaken' }, effects: { still: true, add: { scrap: 2, salve: 1 }, flag: { ch4StackTaken: true }, flash: STACK_TAKEN } },
      { id: 'stack-cask-look', label: STACK_CASK.label, sub: STACK_CASK.sub, tone: 'quiet', show: { flagUnset: 'ch4CaskLooked' }, effects: { still: true, flag: { ch4CaskLooked: true }, flash: STACK_CASK_FLASH } },
      { id: 'stack-look', label: STACK_LOOK.label, sub: STACK_LOOK.sub, tone: 'quiet', show: { flagUnset: 'ch4StackLooked' }, effects: { still: true, flag: { ch4StackLooked: true }, flash: STACK_LOOK_FLASH } },
      { id: 'stack-east', label: STACK_EAST.label, sub: STACK_EAST.sub, tone: 'quiet', show: { all: [{ flag: 'ch4StackLooked' }, { flag: 'ch4LipSeen' }] }, enable: { sapMin: 1 }, locked: STACK_EAST.sub, effects: { goto: 'ch4:iron', sap: -1 } },
      { id: 'stack-back', label: STACK_BACK, tone: 'quiet', effects: { goto: 'ch4:ruts' } },
    ],
  },
  // v273: Outline B, Wren's word, paid (Jeramie, pt1388u). Retriever Ground: off the sheet, quiet, no fight, no Heat.
  {
    ...base,
    id: 'ch4:iron',
    title: IRON_NAME.name,
    body: IRON_BODY,
    variants: [{ if: PROMISE_HELD, mode: 'append', body: WREN_WORD_ECHO }],
    choices: [
      { id: 'iron-look', label: IRON_LOOK.label, sub: IRON_LOOK.sub, tone: 'quiet', show: { flagUnset: 'ch4IronLooked' }, effects: { still: true, flag: { ch4IronLooked: true }, flash: IRON_LOOK_FLASH } },
      { id: 'iron-tell', label: IRON_TELL.label, sub: IRON_TELL.sub, tone: 'danger', show: PROMISE_HELD, effects: { still: true, flag: { wrenPromiseBroken: true }, flash: IRON_TOLD } },
      { id: 'iron-back', label: STACK_BACK, tone: 'quiet', effects: { goto: 'ch4:stack' } },
    ],
  },
]
