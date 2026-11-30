import { isPressureOverlay } from './hunter'
import { currentNode, hubMapOf, seenOf } from './map'
import type { Choice, DoorId, Effect, GameState } from './types'

/**
 * v138: the road back and forth between a door's home ground and the Red Maw, once Chapter One is done.
 * v262: mid-Chapter 2 and Chapter 3 (after ch3Out) may walk a two-leg road through the Approach
 * to the Maw, and must walk it back. No free market hop. The Cache Run and the Lip stay shut.
 * Cost: 2 Sap each long leg (the same as a "long way round" walk on a map), and the arrival rolls
 * the normal road fight and hunt for that ground.
 */
export const ROAD_SAP = 2
export const ROAD_NEED_LOCK = `Needs: ${ROAD_SAP + 1} Sap`
export const ROAD_COST_SUB = `Costs ${ROAD_SAP} Sap. The road can find you.`

export const CLIMB_OUT: Record<DoorId, string> = {
  prisoner: 'ch2:p-jaws',
  outcast: 'ch2:o-wash',
  vessel: 'ch2:v-scar',
}

export const CH3_CLIMB_OUT = new Set(['ch3:junction', 'ch3:rustvein', 'ch3:causeway', 'ch3:ossuary'])

/** Mid-chapter Maw pins that stay open if already seen. The Lip is never among them. */
export const ALLOWED_MAW_SCENES = new Set(['maw:rim', 'maw:market', 'maw:stilt', 'maw:smoke', 'maw:tuner'])

export const LONG_CLIMBS = new Set([
  'ch2:o-hounds>ch2:o-root',
  'ch2:p-drillrun>ch2:p-shaft',
  'ch2:v-blown>ch2:v-stair',
  'ch2:v-ribs>ch2:v-stair',
])

export function isLongClimb(from: string, to: string): boolean {
  return LONG_CLIMBS.has(`${from}>${to}`)
}

type Home = { hubId: string; sceneId: string; label: string }

/** The home camp, and the edge scene you walk in on (the same node the map marks as the road to the Maw). */
const HOME: Record<DoorId, Home> = {
  prisoner: { hubId: 'camp04', sceneId: 'camp:wire', label: 'Walk back to Camp-04' },
  outcast: { hubId: 'spine', sceneId: 'spine:hound', label: 'Walk back to the Bleached Spine' },
  vessel: { hubId: 'threshold', sceneId: 'thresh:paddock', label: 'Walk back to the Threshold' },
}

const HOME_HUBS = new Set(['camp04', 'spine', 'threshold'])

export function homeOf(door: DoorId): Home {
  return HOME[door]
}

/** Not mid-fight, mid-hunt, down, or on a crisis card. */
function onFoot(state: GameState): boolean {
  const f = state.flags
  if (f.encounterHere || f.strayHunterHere || f.maskedHere || f.downed || f.hunterHere) return false
  if (state.health <= 0 || isPressureOverlay(state)) return false
  return true
}

/** Mid-Chapter 2, or Chapter 3 after the wagon lock opens. */
export function midChapterTrek(state: Pick<GameState, 'flags' | 'chapterId'>): boolean {
  if (!state.flags.chapter1Done) return false
  if (state.chapterId === 'cache-run') return false
  if (state.flags.ch2Started && !state.flags.chapter2Done) return true
  if (state.chapterId === 'luminspire' && !!state.flags.ch3Out) return true
  return false
}

/** Standing on Maw ground in the middle of a later chapter, having earned the road. */
export function midChapterOnMaw(state: Pick<GameState, 'flags' | 'chapterId' | 'sceneId' | 'hubId'>): boolean {
  return midChapterTrek(state) && !!state.flags.returnAt && (state.sceneId.startsWith('maw:') || state.hubId === 'redmaw')
}

/** The Map may show a Chapter 1 / Maw / Barrow sheet during a mid-chapter return. */
export function midChapterAwayMap(state: Pick<GameState, 'flags' | 'chapterId' | 'sceneId' | 'hubId'>): boolean {
  if (!midChapterTrek(state) || !state.flags.returnAt) return false
  const id = state.sceneId
  if (id.startsWith('maw:') || state.hubId === 'redmaw') return true
  if (id.startsWith('spine:') || id.startsWith('camp:') || id.startsWith('thresh:') || id.startsWith('roam:')) return true
  if (id.startsWith('ch3:') || state.hubId === 'barrow') return true
  return false
}

/** A mid-chapter walk to this Maw pin is allowed (already seen; never the Lip). */
export function mawPinOpen(state: GameState, sceneId: string): boolean {
  if (!ALLOWED_MAW_SCENES.has(sceneId)) return false
  if (state.flags.mawMap) return true
  const seen = seenOf(state, 'redmaw')
  const node = sceneId.split(':')[1]
  return seen.has(node)
}

export function climbOutOf(state: Pick<GameState, 'door' | 'flags' | 'chapterId' | 'sceneId'>): string {
  const stored = typeof state.flags.returnAt === 'string' && state.flags.returnAt ? state.flags.returnAt : ''
  if (CH3_CLIMB_OUT.has(stored)) return stored
  if (state.chapterId === 'luminspire' || state.flags.chapter2Done) {
    if (CH3_CLIMB_OUT.has(state.sceneId)) return state.sceneId
    return stored && CH3_CLIMB_OUT.has(stored) ? stored : 'ch3:junction'
  }
  return CLIMB_OUT[state.door]
}

export function atCh2ClimbOut(state: Pick<GameState, 'door' | 'sceneId' | 'flags' | 'chapterId'>): boolean {
  return !!state.flags.ch2Started && !state.flags.chapter2Done && state.sceneId === CLIMB_OUT[state.door]
}

export function atCh3ClimbOut(state: Pick<GameState, 'sceneId' | 'flags' | 'chapterId'>): boolean {
  return state.chapterId === 'luminspire' && !!state.flags.ch3Out && CH3_CLIMB_OUT.has(state.sceneId)
}

/** Chapter One is over and you are on a hub, not on the Cache Run. */
export function roadsOpen(state: GameState): boolean {
  return !!state.flags.chapter1Done && state.chapterId !== 'cache-run' && !!state.hubId && onFoot(state)
}

function roadFx(state: GameState, goto: string, extra?: { enterHub?: string; leaveHub?: boolean; flag?: Record<string, boolean | string | number>; unsetFlag?: string[] }): Effect {
  return {
    goto,
    enterHub: extra?.enterHub,
    leaveHub: extra?.leaveHub,
    keepChapter: true,
    sap: -ROAD_SAP,
    ticks: 1,
    pressure: 1,
    homeRoad: true,
    flag: { huntQuiet: 0, ...(extra?.flag ?? {}) },
    unsetFlag: [
      ...(state.flags.kaelenPassing ? ['kaelenPassing'] : []),
      ...(extra?.unsetFlag ?? []),
    ],
  }
}

function row(id: string, label: string, effects: Effect): Choice {
  return {
    id,
    label,
    sub: ROAD_COST_SUB,
    tone: 'quiet',
    enable: { sapMin: ROAD_SAP + 1 },
    locked: ROAD_NEED_LOCK,
    effects,
  }
}

function fx(home: Home | null, state: GameState): Effect {
  const toMaw = !home
  return roadFx(state, toMaw ? 'maw:rim' : home.sceneId, { enterHub: toMaw ? 'redmaw' : home.hubId })
}

/** First leg off a climb-out stop: to the Approach. Sets returnAt so the way down can find this stop. */
export function climbToApproachEffect(state: GameState): Effect {
  const chapter =
    state.chapterId === 'luminspire' || state.flags.chapter2Done ? 'luminspire' : 'into-the-maw'
  const hub = chapter === 'luminspire' ? 'barrow' : state.door === 'prisoner' ? 'ch2p' : state.door === 'vessel' ? 'ch2v' : 'ch2o'
  return roadFx(state, 'ch2:approach', {
    leaveHub: true,
    flag: { returnAt: state.sceneId, returnChapter: chapter, returnHub: hub },
  })
}

function approachToRimEffect(state: GameState): Effect {
  const chapter =
    state.chapterId === 'luminspire' || state.flags.chapter2Done ? 'luminspire' : 'into-the-maw'
  const storedAt = typeof state.flags.returnAt === 'string' && state.flags.returnAt ? state.flags.returnAt : climbOutOf(state)
  const storedHub =
    typeof state.flags.returnHub === 'string' && state.flags.returnHub
      ? state.flags.returnHub
      : chapter === 'luminspire'
        ? 'barrow'
        : state.door === 'prisoner'
          ? 'ch2p'
          : state.door === 'vessel'
            ? 'ch2v'
            : 'ch2o'
  return roadFx(state, 'maw:rim', {
    enterHub: 'redmaw',
    flag: { returnAt: storedAt, returnChapter: chapter, returnHub: storedHub },
  })
}

function rimToApproachEffect(state: GameState): Effect {
  return roadFx(state, 'ch2:approach', { leaveHub: true })
}

function approachToClimbEffect(state: GameState): Effect {
  const dest = climbOutOf(state)
  const ch3 = CH3_CLIMB_OUT.has(dest)
  return roadFx(state, dest, {
    enterHub: ch3 ? 'barrow' : undefined,
    leaveHub: ch3 ? undefined : true,
    unsetFlag: ['returnAt', 'returnChapter', 'returnHub'],
  })
}

/** At the road out of a home camp (the map's Maw-exit node): the way to the Maw. */
export function roadToMaw(state: GameState): Choice | null {
  // Mid-chapter: two-leg road, only from a climb-out stop or the Approach. Ossuary uses its own Toward row.
  if (midChapterTrek(state) && onFoot(state)) {
    if (state.sceneId === 'ch2:approach' && state.flags.returnAt) {
      return row('road-maw', 'Walk back to Red Maw', approachToRimEffect(state))
    }
    if (state.sceneId === 'ch3:ossuary') return null
    if (atCh2ClimbOut(state) || (atCh3ClimbOut(state) && state.sceneId !== 'ch3:ossuary')) {
      return row('road-maw', 'Walk back to Red Maw', climbToApproachEffect(state))
    }
  }
  if (!roadsOpen(state) || !state.hubId || !HOME_HUBS.has(state.hubId)) return null
  const map = hubMapOf(state)
  // Kaelen passing through the Hound Sign (or the gate, or the Paddock): the road is still the road you stand on.
  const from = state.sceneId === 'roam:kaelen' ? state.flags.kaelenFrom : null
  const here = typeof from === 'string' && from ? { ...state, sceneId: from } : state
  if (!map?.ready || !currentNode(here)?.mawExit) return null
  return row('road-maw', 'Walk back to Red Maw', fx(null, state))
}

/** Mid-chapter: Walk back down, at the Rim (to the Approach) or at the Approach (to the climb-out). */
export function roadDown(state: GameState): Choice | null {
  if (!midChapterTrek(state) || !onFoot(state) || !state.flags.returnAt) return null
  if (state.sceneId === 'maw:rim' && state.hubId === 'redmaw') {
    return row('road-down', 'Walk back down', rimToApproachEffect(state))
  }
  if (state.sceneId === 'ch2:approach') {
    return row('road-down', 'Walk back down', approachToClimbEffect(state))
  }
  return null
}

/** At the Maw Rim: the way home. */
export function roadHome(state: GameState): Choice | null {
  if (!roadsOpen(state) || state.hubId !== 'redmaw' || state.sceneId !== 'maw:rim') return null
  const home = HOME[state.door]
  return row('road-home', home.label, fx(home, state))
}

export function roadChoices(state: GameState): Choice[] {
  const out: Choice[] = []
  const toMaw = roadToMaw(state)
  const down = roadDown(state)
  const home = roadHome(state)
  if (toMaw) out.push(toMaw)
  if (down) out.push(down)
  if (home) out.push(home)
  return out
}

export function roadChoice(state: GameState): Choice | null {
  return roadChoices(state)[0] ?? null
}

/** Rewrite the Ossuary "Toward Red Maw" still into the first trek leg once Chapter 3 is on its feet. */
export function withOssuaryRoad(state: GameState, rows: Choice[]): Choice[] {
  if (state.sceneId !== 'ch3:ossuary' || !state.flags.ch3Out || !onFoot(state) || !state.flags.chapter1Done) return rows
  return rows.map((c) =>
    c.id === 'toward-redmaw'
      ? {
          ...c,
          sub: ROAD_COST_SUB,
          enable: { sapMin: ROAD_SAP + 1 },
          locked: ROAD_NEED_LOCK,
          effects: climbToApproachEffect(state),
        }
      : c,
  )
}

function norm(text: string): string {
  return text.toLowerCase().replace(/['’]/g, "'").replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim()
}

const GO = '(?:go|walk|head|travel|return|run|ride)'
const BACK = '(?:back )?(?:to |toward |towards )?(?:the )?'
const TO_MAW = new RegExp(`^${GO} ${BACK}(?:red )?maw$|^${GO} ${BACK}(?:red )?maw (?:rim|approach)$`)
const TO_DOWN = new RegExp(`^${GO} (?:back )?down(?:$|\\b)|^${GO} ${BACK}(?:descent|approach|climb)$`)
const HOME_WORDS: Record<DoorId, string> = {
  prisoner: '(?:camp|camp 04|ironwood|ironwood camp 04|the wire|home)',
  outcast: '(?:spine|bleached spine|silas|home|hound sign)',
  vessel: '(?:threshold|outer threshold|court|home)',
}

export type RoadPhrase = 'maw' | 'home' | 'down'

export const ROAD_NOT_NOW = 'Not now.'

/**
 * A typed travel phrase, whether or not the road is open right now. After Chapter One only:
 * "walk back to red maw" from a home camp, "go home" / "return to camp" / "head to the spine" from the Maw.
 * Mid-chapter also: "walk back down", and "walk back to red maw" from a climb-out or the Approach.
 * Read before any skip/run/ride guess so a travel line is never a fight verb.
 */
export function roadPhrase(state: GameState, text: string): RoadPhrase | null {
  if (!state.flags.chapter1Done) return null
  const hay = norm(text)
  if (!hay) return null
  if (midChapterTrek(state) && TO_DOWN.test(hay)) return 'down'
  const canMawPhrase = !!state.hubId || midChapterTrek(state) || state.sceneId === 'ch2:approach' || atCh2ClimbOut(state) || atCh3ClimbOut(state)
  if (canMawPhrase && TO_MAW.test(hay)) return 'maw'
  if (!state.hubId) return null
  if (state.hubId !== 'redmaw') return TO_MAW.test(hay) ? 'maw' : null
  const words = HOME_WORDS[state.door]
  if (new RegExp(`^${GO} ${BACK}${words}$`).test(hay) || /^(?:go|head|walk|return|travel) home$/.test(hay)) return 'home'
  return null
}

/** The road button a typed travel phrase means, when it is open. */
export function roadFromText(state: GameState, text: string): Choice | null {
  const phrase = roadPhrase(state, text)
  if (phrase === 'maw') {
    if (state.sceneId === 'ch3:ossuary' && state.flags.ch3Out) {
      return row('toward-redmaw', 'Toward Red Maw', climbToApproachEffect(state))
    }
    return roadToMaw(state)
  }
  if (phrase === 'home') return roadHome(state)
  if (phrase === 'down') return roadDown(state)
  return null
}

/** Any typed walk-home or walk-to-the-Maw line, after Chapter One, wherever you stand. Used only to answer "Not now." while locked. */
export function isTravelText(state: GameState, text: string): boolean {
  if (!state.flags.chapter1Done) return false
  const hay = norm(text)
  if (!hay) return false
  if (TO_MAW.test(hay) || /^(?:go|head|walk|return|travel) (?:back )?home$/.test(hay)) return true
  if (TO_DOWN.test(hay)) return true
  return Object.values(HOME_WORDS).some((w) => new RegExp(`^${GO} ${BACK}${w}$`).test(hay))
}
