import {
  AMBUSH_LOSE, AMBUSH_RAN, CH4_HEALTH_1, CH4_HEALTH_2, CH4_SAP_1, RIBS_END, RIBS_THROUGH, RIBS_WRONG, VAT_CLEAN, VAT_SEEN, VAT_SEEN_HEAT,
} from './content/ch4Lines'
import { MARK_LINES } from './maskedBeatLines'
import { MASKED_BOOTS_LINE, MASKED_FLAKE_LINE } from './maskedLines'
import { CH4_HUB } from './content/deepCuts'
import { addFlash, vaultSneakOdds } from './ch3'
import { HANDS_MAX, snapshot } from './hands'
import type { Effect, GameState } from './types'

/**
 * v263: Chapter 4, The Deep Cuts. The first fork exit at the Ossuary Cut sets chapter3Done:
 * a fresh fogged sheet, Hands back to 3, and a checkpoint at the Cut with the fork open (earlier chapters kept).
 * The chapter keeps the luminspire chapter id so the v262 return road works unchanged; chapter3Done marks Chapter 4.
 */
export const CH4_CLIMB_OUT = 'ch4:choke'
/** Odds (in 3) that a blind rib gap is the true one. */
export const RIBS_TRUE_IN = 3
/** Odds (in 2) that Run the dust still cuts you. */
export const DUST_CUT_IN = 2
/** Lost the ambush: they take this much Scrap, if you still carry any, instead of the usual Down loss. Named on the Down screen's own Scrap line. */
export const AMBUSH_SCRAP = 1

export function inChapterFour(state: Pick<GameState, 'flags'>): boolean {
  return !!state.flags.chapter3Done
}

/** Seeded on the clock, the scene step, and a Chapter 4 roll counter, so every try is a fresh roll and a save replays it. */
export function ch4Roll(state: Pick<GameState, 'ticks' | 'flags'>, salt: string, n: number): number {
  let h = (state.ticks * 2654435761 + Number(state.flags.sceneSteps ?? 0) * 40503 + Number(state.flags.ch4Tries ?? 0) * 97 + 11) >>> 0
  for (const ch of salt) h = Math.imul(h ^ ch.charCodeAt(0), 2246822519) >>> 0
  return ((h ^ (h >>> 15)) >>> 0) % n
}

/** The Vat Post slip: seen on a roll under the vault sneak odds, which climb with Seeker Heat. */
export function vatSeenOdds(seekers: number): number {
  return vaultSneakOdds(seekers)
}

/** Turns a Chapter 4 roll button into its concrete effect. Runs in applyEffect before Health and Sap land. */
export function chapterFourResolve(state: GameState, fx: Effect): Effect {
  const { ch4: what, ...rest } = fx
  // v270: the look is not a roll. Do not spend a try.
  if (what === 'stoodLook') {
    const flash = state.flags.maskedMarkSeen
      ? MARK_LINES[state.door]
      : state.sceneId === 'ch4:slips'
        ? MASKED_BOOTS_LINE
        : MASKED_FLAKE_LINE
    return { ...rest, flag: { ...(rest.flag ?? {}), ch4StoodLooked: true }, flash }
  }
  const flag = { ...(rest.flag ?? {}), ch4Tries: Number(state.flags.ch4Tries ?? 0) + 1 }
  if (what === 'dust') {
    const cut = ch4Roll(state, 'dust', DUST_CUT_IN) === 0
    return {
      ...rest,
      sap: (rest.sap ?? 0) - 1,
      health: cut ? (rest.health ?? 0) - 1 : rest.health,
      flag: { ...flag, chokeRanVisit: true },
      flash: [AMBUSH_RAN, CH4_SAP_1, ...(cut ? [CH4_HEALTH_1] : [])].join('\n'),
    }
  }
  if (what === 'vatSlip') {
    const seen = ch4Roll(state, 'vat', 10) < vatSeenOdds(state.heat?.seekers ?? 0)
    return seen
      ? { ...rest, flag, heat: { ...(rest.heat ?? {}), seekers: (rest.heat?.seekers ?? 0) + 1 }, flash: `${VAT_SEEN}\n${VAT_SEEN_HEAT}` }
      : { ...rest, flag, flash: VAT_CLEAN }
  }
  if (what === 'gap') {
    const right = ch4Roll(state, 'gap', RIBS_TRUE_IN) === 0
    return right
      ? { ...rest, flag: { ...flag, ribsThrough: true }, flash: `${RIBS_THROUGH}\n\n${RIBS_END}` }
      : { ...rest, flag, health: (rest.health ?? 0) - 2, flash: `${RIBS_WRONG}\n${CH4_HEALTH_2}` }
  }
  return rest
}

/** A map walk the Chapter 4 story has not opened: past the bar unpaid, past the vat without a button, off the choke mid-ambush. */
export function ch4MapLocked(state: Pick<GameState, 'flags' | 'sceneId'>, sceneId: string): boolean {
  const f = state.flags
  if (state.sceneId === 'ch4:choke' && !f.chokeAmbushDone && !f.chokeRanVisit) return true
  if (state.sceneId === 'ch4:toll' && !f.tollOpen) {
    // The bar blocks the way on, not the way back. Choke stays a neighbor from either side.
    if (f.tollSide !== 'far' && sceneId === 'ch4:wren') return true
  }
  if (state.sceneId === 'ch4:vat' && sceneId === 'ch4:ribs') return true
  // v270: the bone road and the lip stay off the map until the Wait at the Ribs or the Tallies is done.
  if ((sceneId === 'ch4:under' || sceneId === 'ch4:lip') && (!f.maskedSet4 || f.maskedHere)) return true
  // v272: the cart ruts and where they end, the same.
  if ((sceneId === 'ch4:ruts' || sceneId === 'ch4:stack') && (!f.maskedSet4 || f.maskedHere)) return true
  return false
}

/** Runs after every applied effect. Only touches Chapter 4 state. */
export function chapterFourAfter(state: GameState, next: GameState, _fx?: Effect): GameState {
  const starting = !state.flags.chapter3Done && !!next.flags.chapter3Done
  const here = next.sceneId.startsWith('ch4:') || (next.sceneId === 'ch3:ossuary' && !!next.flags.chapter3Done)
  const touched = here || starting || state.sceneId.startsWith('ch4:') || state.flags.downedKind === 'packleader'
  if (!touched) return next
  next = { ...next, flags: { ...next.flags }, items: { ...next.items } }
  const f = next.flags
  if (starting) {
    // The chapter starts at the Cut, with the fork still open.
    next.hands = HANDS_MAX
    next.checkpoint = snapshot({ ...state, hubId: CH4_HUB, chapterId: 'luminspire', flags: { ...state.flags, chapter3Done: true }, flash: undefined })
  }
  if (here) {
    next.hubId = CH4_HUB
    next.chapterId = 'luminspire'
  }
  // A visit to the choke ends when you leave it. Run the dust only holds for the visit.
  if (next.sceneId !== 'ch4:choke') delete f.chokeRanVisit
  // Running from the pack-leader's card is the same as running the dust: this visit only.
  if (next.sceneId === 'ch4:choke' && f.encounterKind === 'packleader' && f.encounterFled) f.chokeRanVisit = true
  // Arriving at the toll: which side of the bar you are on, and the bar is down again.
  if (next.sceneId === 'ch4:toll' && state.sceneId !== 'ch4:toll') {
    f.tollSide = state.sceneId === 'ch4:wren' ? 'far' : 'near'
    delete f.tollOpen
  }
  // Lost the ambush: when you can stand, the pack is gone. (The Scrap they took is on the Down screen.)
  if (state.flags.downed && !f.downed && state.flags.downedKind === 'packleader' && !f.runOver) {
    f.chokeAmbushDone = true
    addFlash(next, AMBUSH_LOSE)
  }
  // v270: remember which end opened Under the Bone, including a map walk. Do not change it when coming back from the lip.
  if (next.sceneId === 'ch4:under') {
    if (state.sceneId === 'ch4:ribs') f.ch4BoneFrom = 'ribs'
    if (state.sceneId === 'ch4:slips') f.ch4BoneFrom = 'slips'
  }
  if (next.sceneId === 'ch4:lip') f.ch4LipSeen = true
  // v272: Outline A. The ruts open the cross-walk under the bone; the end of them is the haul followed (for the Spire lead-in).
  if (next.sceneId === 'ch4:ruts') f.ch4RutsSeen = true
  if (next.sceneId === 'ch4:stack') f.ch4HaulFollowed = true
  // v273: Outline B. Retriever Ground seen.
  if (next.sceneId === 'ch4:iron') f.ch4IronSeen = true
  return next
}
