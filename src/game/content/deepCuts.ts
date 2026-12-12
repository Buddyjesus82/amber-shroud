import type { Cond, Scene } from '../types'
import {
  AMBUSH_FIGHT, AMBUSH_INTRO, AMBUSH_KNOT, AMBUSH_KNOT_BUTTON, AMBUSH_KNOT_NOTE, AMBUSH_RUN, CHOKE_APPROACH, CHOKE_BACK, CHOKE_BODY, CHOKE_DOWN, CH4_NODES,
  HAUL_BACK, HAUL_LOOK, HAUL_RUTS, LIP_BACK, LIP_BODY, LIP_LOOK, LIP_LOOK_FLASH, RIBS_BACK, RIBS_BLIND, RIBS_BLIND_BUTTON, RIBS_END, RIBS_HINT, RIBS_HINT_BUTTON, RIBS_MARKED, RIBS_MARKED_BUTTON, RIBS_ON, RIBS_THROUGH,
  SLIPS_AFTER, SLIPS_BACK, SLIPS_BODY, SLIPS_END, SLIPS_LOOK, SLIPS_ON, SLIPS_READ, STOOD_LOOK, TOLL_BACK, TOLL_BODY, TOLL_PAID, TOLL_PAY, TOLL_SAY, TOLL_SLIP, TOLL_SLIPPED,
  TOLL_WALK_ON, TURNOFF_BACK, TURNOFF_BODY, TURNOFF_RUTS, UNDER_BACK_RIBS, UNDER_BACK_SLIPS, UNDER_BODY, UNDER_ON, VAT_AROUND, VAT_AROUND_DONE, VAT_BACK, VAT_BODY, VAT_SLIP, WREN_BACK, WREN_BROKEN_BODY, WREN_BROKEN_BUTTON,
  WREN_NOPROMISE_BODY, WREN_NOPROMISE_SAY, WREN_ROAD_WORD, WREN_ROAD_WORD_SAY,
  WREN_WALK_ON_NOTHING,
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

const MARKED: Cond = { flag: 'wrenMarkedRibs' }
const HINT: Cond = { all: [{ flagUnset: 'wrenMarkedRibs' }, { flag: 'wrenRibHint' }] }
const BLIND: Cond = { all: [{ flagUnset: 'wrenMarkedRibs' }, { flagUnset: 'wrenRibHint' }] }

/** v270: after the Wait-only "Not yet." block. The look and the walk stay hidden during the block. */
const AFTER_WAIT: Cond = { all: [{ flag: 'maskedSet4' }, { flagUnset: 'maskedHere' }] }
const LOOK_OPEN: Cond = { all: [AFTER_WAIT, { flagUnset: 'ch4StoodLooked' }] }
const FROM_RIBS: Cond = { flagEq: ['ch4BoneFrom', 'ribs'] }
const FROM_SLIPS: Cond = { flagEq: ['ch4BoneFrom', 'slips'] }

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
    ],
    choices: [
      // Wren's Deal only unlocked the Chapter 3 trade road. Everyone buys the road word (and gets the ribs hint) or walks on blind.
      // v265: Buy the road word is the only shop row (the 2-Scrap "Buy a mark for the ribs" row is gone).
      // It grants the ribs hint. The Sap fallback uses the same last-Sap guard as wait/rest/sleep.
      { id: 'wren-word-scrap', label: WREN_ROAD_WORD.label, sub: WREN_ROAD_WORD.subScrap, tone: 'quiet', show: { all: [{ flagUnset: 'wrenPromiseBroken' }, { flagUnset: 'wrenRoadWord' }, { itemMin: ['scrap', 1] }] }, enable: { itemMin: ['scrap', 1] }, locked: WREN_ROAD_WORD.subScrap, effects: { still: true, remove: { scrap: 1 }, flag: { wrenRoadWord: true, wrenRibHint: true }, flash: WREN_ROAD_WORD_SAY } },
      { id: 'wren-word-sap', label: WREN_ROAD_WORD.label, sub: WREN_ROAD_WORD.subSap, tone: 'quiet', show: { all: [{ flagUnset: 'wrenPromiseBroken' }, { flagUnset: 'wrenRoadWord' }, { not: { itemMin: ['scrap', 1] } }, { sapMin: 1 }] }, enable: { sapMin: 2 }, locked: SPARE_SAP_LOCK, effects: { still: true, sap: -1, flag: { wrenRoadWord: true, wrenRibHint: true }, flash: WREN_ROAD_WORD_SAY } },
      { id: 'wren-word-sap-dry', label: WREN_ROAD_WORD.label, sub: WREN_ROAD_WORD.subSap, tone: 'quiet', show: { all: [{ flagUnset: 'wrenPromiseBroken' }, { flagUnset: 'wrenRoadWord' }, { not: { itemMin: ['scrap', 1] } }, { not: { sapMin: 1 } }] }, enable: { sapMin: 2 }, locked: WREN_ROAD_WORD.subSap, effects: { still: true, sap: -1, flag: { wrenRoadWord: true, wrenRibHint: true }, flash: WREN_ROAD_WORD_SAY } },
      { id: 'wren-walk', label: WREN_WALK_ON_NOTHING.label, sub: WREN_WALK_ON_NOTHING.sub, tone: 'quiet', show: { flagUnset: 'wrenPromiseBroken' }, effects: { goto: 'ch4:vat' } },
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
]
