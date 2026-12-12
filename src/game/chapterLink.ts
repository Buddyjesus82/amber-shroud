import { isPressureOverlay } from './hunter'
import type { Choice, Effect, GameState, HubMapNode } from './types'

/**
 * v271: chapter-link rows on the Map sheet (Jeramie, t1375u / t1376u).
 * Seam 1: Maw Rim (maw:rim) <-> Red Maw Approach (ch2:approach), once Chapter Two has been entered.
 * Seam 2: The Abyssal Ribs (ch2:ribs) <-> Supply Wagon (ch3:supply), once Chapter Two is done and the wagon escape is made.
 * 2 Sap each, Needs 3 (the home return road's last-Sap rule). Only seam 1 rolls a road fight, like the return road.
 * No paid Causeway <-> Cut row: the free authored buttons stay.
 */
export const CHAPTER_LINK_SAP = 2
export const CHAPTER_LINK_NEED = CHAPTER_LINK_SAP + 1
export const CHAPTER_LINK_LOCK = `Needs: ${CHAPTER_LINK_NEED} Sap.`

export const LINK_DOWN_APPROACH = 'Walk down to the Approach.'
export const LINK_BACK_RIM = 'Walk back to the Rim.'
export const LINK_ON_WAGON = 'Walk on to the Supply Wagon.'
export const LINK_BACK_RIBS = 'Walk back to the Abyssal Ribs.'
/** v272: the Map hint on the Abyssal Ribs, which has no pin on its sheet (Jeramie, pt1381u / pt1383u), word for word. */
export const ABYSSAL_RIBS_HINT = 'You are at the Abyssal Ribs. Tap a connected name.'
export const ABYSSAL_RIBS_SCENE = 'ch2:ribs'

function onFoot(state: GameState): boolean {
  const f = state.flags
  if (f.encounterHere || f.strayHunterHere || f.maskedHere || f.downed || f.hunterHere) return false
  if (state.health <= 0 || isPressureOverlay(state)) return false
  return true
}

function seamOneOpen(state: GameState): boolean {
  const f = state.flags
  return !!f.chapter1Done && !!f.chapter1EndSeen && !!f.ch2Started && !f.returnAt
}

function seamTwoOpen(state: GameState): boolean {
  const f = state.flags
  return !!f.chapter2Done && !!f.ch3Out
}

function link(id: string, label: string, effects: Effect): Choice {
  return {
    id,
    label,
    sub: CHAPTER_LINK_LOCK,
    tone: 'quiet',
    enable: { sapMin: CHAPTER_LINK_NEED },
    locked: CHAPTER_LINK_LOCK,
    effects,
  }
}

/** The one chapter-link row for this screen, or null. */
export function chapterLink(state: GameState): Choice | null {
  if (!onFoot(state)) return null
  if (state.flags.returnAt) return null
  const id = state.sceneId
  if (seamOneOpen(state)) {
    if (id === 'maw:rim') {
      return link('link-approach', LINK_DOWN_APPROACH, {
        goto: 'ch2:approach',
        leaveHub: true,
        keepChapter: true,
        sap: -CHAPTER_LINK_SAP,
        ticks: 1,
        pressure: 1,
        homeRoad: true,
        flag: { huntQuiet: 0 },
      })
    }
    if (id === 'ch2:approach') {
      return link('link-rim', LINK_BACK_RIM, {
        goto: 'maw:rim',
        enterHub: 'redmaw',
        keepChapter: true,
        sap: -CHAPTER_LINK_SAP,
        ticks: 1,
        pressure: 1,
        homeRoad: true,
        flag: { huntQuiet: 0 },
      })
    }
  }
  if (seamTwoOpen(state)) {
    if (id === 'ch2:ribs') {
      return link('link-wagon', LINK_ON_WAGON, {
        goto: 'ch3:supply',
        enterHub: 'barrow',
        keepChapter: true,
        sap: -CHAPTER_LINK_SAP,
        ticks: 1,
      })
    }
    if (id === 'ch3:supply') {
      return link('link-ribs', LINK_BACK_RIBS, {
        goto: 'ch2:ribs',
        leaveHub: true,
        keepChapter: true,
        sap: -CHAPTER_LINK_SAP,
        ticks: 1,
      })
    }
  }
  return null
}

/** v271: the Rim sheet is drawn during Chapter Two when the seam-1 row is there, so the footer is reachable. */
export function chapterLinkShowsRim(state: GameState): boolean {
  return state.sceneId === 'maw:rim' && chapterLink(state)?.id === 'link-approach'
}

/** The Map sheet's standing hint. Thin Sap wins, then the Abyssal Ribs (v272), then the node you stand on. */
export const SAP_THIN_HINT = 'Sap is thin. Walks still cost Drops — empty is a crisis.'
export function mapStandingHint(state: Pick<GameState, 'sap' | 'sceneId'>, here: Pick<HubMapNode, 'name'> | null | undefined): string {
  if (state.sap <= 2) return SAP_THIN_HINT
  if (state.sceneId === ABYSSAL_RIBS_SCENE) return ABYSSAL_RIBS_HINT
  return `You are at ${here?.name ?? 'an unnamed scrap of ground'}. Tap a connected name.`
}
