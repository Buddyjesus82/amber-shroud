import type { Choice, GameState } from './types'
import { getScene } from './content'
import { firstDropPending } from './firstDrop'
import { personAtScene } from './people'
import { isRumorCounter } from './rumors'
import { vendorFor } from './trade'
import { closingNow } from './closing'

/**
 * The masked figure: unnamed, no lore, recurring. He only walks the later maps (after Chapter One).
 * REVEAL HOOK (not built): `flags.maskedSeen` counts every sighting. The Spire ending can read it; nothing does yet.
 */
export * from './maskedLines'
import {
  MASKED_BLOCK_LINE, MASKED_BOOTS_LINE, MASKED_CHASE_LINE, MASKED_DROP_LINE, MASKED_FLAKE_LINE, MASKED_GAP, MASKED_GLIMPSE_LINE, MASKED_GLIMPSE_LINES_EXTRA,
  MASKED_CHAPTER_ODDS, MASKED_INTERRUPT_LINE, MASKED_INTERRUPT_ODDS, MASKED_ODDS, MASKED_STRIKE_LINE, MASKED_WALKS, MASKED_TAKE_DROP_LINE, MASKED_TOLL_LINE, MASKED_WAIT_LINE, MASKED_WALKS_OFF_LINE,
} from './maskedLines'
import { FACE_LINE, HAND_LINE, LIFT_LINE, MARK_LINES, MARK_ROW, NOT_YET, SET1_SCENES, SET2_BYPASS_SCENES, SET2_SCENES, SET3_SCENE, SET4_SCENES, SPIRE_SAID } from './maskedBeatLines'
export * from './maskedBeatLines'

const ALL_LINES = [
  MASKED_GLIMPSE_LINE,
  ...MASKED_GLIMPSE_LINES_EXTRA,
  MASKED_BOOTS_LINE,
  MASKED_FLAKE_LINE,
  MASKED_DROP_LINE,
  MASKED_BLOCK_LINE,
  MASKED_INTERRUPT_LINE,
  MASKED_TOLL_LINE,
  MASKED_STRIKE_LINE,
  MASKED_WALKS_OFF_LINE,
  MASKED_CHASE_LINE,
  MASKED_WAIT_LINE,
  // v266: the set-piece beats.
  HAND_LINE,
  LIFT_LINE,
  FACE_LINE,
  SPIRE_SAID,
  ...Object.values(MARK_LINES),
]

/** v164: the lines where he is only a small shape far off: those get the far-rise cover. Every other line of his (close, or a sign he left) keeps the portrait, and a close line wins if both are in the flash. */
const FAR_LINES = [MASKED_GLIMPSE_LINE, ...MASKED_GLIMPSE_LINES_EXTRA, MASKED_INTERRUPT_LINE]
export type MaskedCover = 'masked_far' | 'masked_figure' | 'masked_hand' | 'masked_reveal' | 'masked_mark_outcast' | 'masked_mark_prisoner' | 'masked_mark_vessel'
export function maskedCoverKey(flash: string | undefined | null): MaskedCover {
  if (!flash) return 'masked_figure'
  // v266: the beats carry their own covers. The lift wins over everything; then the hand; then the mark.
  if (flash.includes(LIFT_LINE) || flash.includes(SPIRE_SAID)) return 'masked_reveal'
  if (flash.includes(HAND_LINE)) return 'masked_hand'
  for (const door of ['outcast', 'prisoner', 'vessel'] as const) if (flash.includes(MARK_LINES[door])) return `masked_mark_${door}`
  const far = FAR_LINES.some((l) => flash.includes(l))
  const close = ALL_LINES.some((l) => !FAR_LINES.includes(l) && flash.includes(l))
  return far && !close ? 'masked_far' : 'masked_figure'
}

/** Is this result line his? The cover follows it. */
export function isMaskedFlash(flash: string | undefined | null): boolean {
  return !!flash && ALL_LINES.some((l) => flash.includes(l))
}

/**
 * Scenes he never touches, arriving or leaving: anyone speaking (a talk scene, a speaker, a person's scene), any shop or rumor
 * counter, any trader or Kaelen stop, and the job and offer screens that live in those scenes. The result of an action taken in one
 * of them (a held result on the scene you just left) counts too, so his art never swaps over a speaker card.
 */
const OFFER_IDS = new Set(['job', 'inside', 'station', 'sabotage', 'accept'])
/** Talk-like scenes that are not marked as talk in the data: the skiff bay's three crews and the two guard stops. */
const MASKED_QUIET_EXTRA = new Set(['camp:bay', 'thresh:guard', 'thresh:court-guard', 'camp:forced', 'spine:hunter', 'thresh:hunter', 'thresh:breach', 'thresh:oasis', 'camp:orla', 'spine:hester', 'spine:sable'])

/**
 * v264: Chapter 2-4 scenes where someone is talking, selling, or taking a toll, though the data does not mark them as talk:
 * Greg's horn tolls, his back-gate deal and his bounty fire, the Sifter Hermit, the survivor, the command tent (Wren's Deal),
 * Marta's toll hut, Harlan Craw's toll, and Wren's Watch.
 */
/** v267: the Vessel's Crucible escape, between "Get up" and the Court. No random sighting arriving at or leaving these. */
export const OPENING_SCENES = new Set(['thresh:crucible-rig', 'thresh:stairs', 'thresh:crucible-stairs', 'thresh:court-guard'])

const MASKED_QUIET_LATE = new Set(['ch2:p-jaws', 'ch2:v-scar', 'ch2:greg-toll', 'ch2:v-greg', 'ch2:o-bounty', 'ch2:o-hermit', 'ch2:survivor', 'ch3:tent', 'ch3:rustvein', 'ch4:toll', 'ch4:wren', 'ch4:under', 'ch4:lip', 'ch4:ruts', 'ch4:iron', 'ch4:stack'])
/** v264: flow cards he never lands on: the Chapter Two title card, the Bleached Heart lead-in to its end card, and the capture cut into Chapter Three. */
export const MASKED_FLOW_SCENES: ReadonlySet<string> = new Set(['ch2:gate', 'ch2:heart', 'ch3:capture', 'ch3:wagon'])

/** A choice that only walks you to another scene (it may spend a tick). Not an offer on this scene. */
function isHintButton(c: Choice): boolean {
  const fx = c.effects
  return !!fx.goto && Object.keys(fx).every((k) => k === 'goto' || k === 'ticks')
}

export function maskedQuietScene(id: string): boolean {
  if (id.includes('kaelen')) return true
  const sc = getScene(id)
  if (sc.kind === 'talk' || sc.speaker) return true
  if (MASKED_QUIET_EXTRA.has(id) || MASKED_QUIET_LATE.has(id)) return true
  // v159: a goto-only button ("go back to Jaxson") is a hint, not an offer. Only a real offer silences him.
  if (sc.choices?.some((c) => OFFER_IDS.has(c.id) && !isHintButton(c))) return true
  return !!personAtScene(id) || !!vendorFor(id) || isRumorCounter(id)
}

/** He walks the later maps: Chapter One finished, or the Maw. Never the road, never a chapter-end screen. */
export function maskedActive(state: GameState): boolean {
  // Test hook: older walkthroughs predate him.
  if (state.flags.noMasked) return false
  // v266: at the Spire the sightings stop. Only the reveal is left.
  if (state.flags.maskedSpire) return false
  if (maskedQuietScene(state.sceneId)) return false
  const later = !!(state.flags.chapter1Done || state.hubId === 'redmaw')
  if (MASKED_WALKS === 'later-maps' && !later) return false
  const id = state.sceneId
  if (id.startsWith('open:') || id.startsWith('crisis:')) return false
  // v264: Chapters 2-4 carry him too, except the cards that would break the flow.
  if (MASKED_FLOW_SCENES.has(id)) return false
  // The Choke's pack-leader card: the ambush owns the screen until it is fought, run, or walked through.
  if (id === 'ch4:choke' && !state.flags.chokeAmbushDone && !state.flags.chokeRanVisit) return false
  if (MASKED_WALKS === 'later-maps' ? id.startsWith('ch1:') : id === 'ch1:end') return false
  const kind = getScene(id).kind
  return kind !== 'crisis' && kind !== 'ending'
}

/**
 * v264: the chapter a sighting belongs to (1-4). Chapter Two starts at its gate (ch2Started); the Red Maw stretch after
 * Chapter One's end and before the gate still counts with Chapter One, as it always has.
 */
export function maskedChapter(state: Pick<GameState, 'flags'>): 1 | 2 | 3 | 4 {
  const f = state.flags
  if (f.chapter3Done) return 4
  if (f.chapter2Done || f.ch3Started) return 3
  if (f.ch2Started) return 2
  return 1
}

/** v264: 1 in this many eligible arrivals, by chapter, so the whole run sees him about 8 to 11 times, spread out. */
export function maskedOdds(state: Pick<GameState, 'flags'>): number {
  return MASKED_CHAPTER_ODDS[maskedChapter(state) - 1] ?? MASKED_ODDS
}

/** Seeded 0..n-1 for this arrival, the same pattern as the other rolls: ticks, scene, steps. */
function roll(state: GameState, salt: string, n: number): number {
  let h = (state.ticks * 2654435761 + Number(state.flags.sceneSteps ?? 0) * 40503 + state.pressure * 5 + 17) >>> 0
  for (const ch of `${salt}:${state.sceneId}`) h = Math.imul(h ^ ch.charCodeAt(0), 2246822519) >>> 0
  return ((h ^ (h >>> 15)) >>> 0) % n
}

const ENCOUNTER_KEYS = [
  'encounterHere',
  'encounterNoSkip',
  'encounterKind',
  'encounterHp',
  'encounterClash',
  'encounterDone',
  'encounterFlash',
  'encounterRound',
  'encounterStall',
  'encounterTerrain',
  'encounterOpen',
  'encounterPair',
  'encounterController',
]

function appendFlash(next: GameState, line: string): string {
  return next.flash ? `${next.flash}\n\n${line}` : line
}

/** His block screen (a threat on arrival). */
export function isMaskedBlock(state: Pick<GameState, 'flags'>): boolean {
  return !!state.flags.maskedHere && !state.flags.encounterHere && !state.flags.downed
}

export function maskedBody(): string {
  return MASKED_BLOCK_LINE
}

/** v266: which set-piece block is on screen, if any. */
export type MaskedBeat = 'mirror' | 'notyet' | 'spire'
export function maskedBeat(state: Pick<GameState, 'flags'>): MaskedBeat | null {
  const b = state.flags.maskedBeat
  return b === 'mirror' || b === 'notyet' || b === 'spire' ? b : null
}

export function maskedChoices(fightFx: Choice['effects'], state?: Pick<GameState, 'flags'>): Choice[] {
  const beat = state ? maskedBeat(state) : null
  const clear = ['maskedHere', 'maskedBeat']
  const wait: Choice = {
    id: 'masked-wait',
    label: 'Wait for him to move',
    sub: 'Costs nothing.',
    tone: 'quiet',
    effects: { still: true, unsetFlag: clear, flash: MASKED_WAIT_LINE },
  }
  // v266: the Spire. No fight, no chase: you wait, and the mask comes off.
  if (beat === 'spire') {
    return [{ ...wait, effects: { still: true, unsetFlag: clear, flag: { maskedRevealed: true }, flash: `${LIFT_LINE}\n\n${FACE_LINE}\n\n${SPIRE_SAID}` } }]
  }
  // v266: Chapter 4, "Not yet". Waiting, his hand goes to the mask's edge and stops.
  // v267: Wait-only, like the Spire, so every run gets the hand and "Not yet." (Jeramie, t1349u). Random blocks keep all three rows.
  if (beat === 'notyet') return [{ ...wait, effects: { ...wait.effects, flash: `${HAND_LINE}\n\n${NOT_YET}` } }]
  // v266: Chapter 2, "He fights like you". The fight copies your Strike and Shell.
  const mirror = beat === 'mirror' ? { flag: { ...(fightFx.flag ?? {}), maskedMirror: true } } : {}
  return [
    {
      id: 'masked-strike',
      label: 'Strike the masked figure',
      sub: 'Swing at him. Health takes the hits.',
      tone: 'danger',
      effects: { ...fightFx, ...mirror, unsetFlag: [...(fightFx.unsetFlag ?? []), ...clear] },
    },
    {
      id: 'masked-chase',
      label: 'Chase him',
      sub: 'Costs 1 Health.',
      enable: { healthMin: 2 },
      locked: 'Needs: 2 Health',
      effects: { health: -1, still: true, unsetFlag: clear, flash: MASKED_CHASE_LINE },
    },
    wait,
  ]
}

/** v266: the Causeway mark, once he has been seen on the ridge. */
export function maskedMarkRow(state: GameState): Choice[] {
  const f = state.flags
  if (state.sceneId !== SET3_SCENE || !f.maskedSet3 || f.maskedMarkSeen || f.encounterHere || f.maskedHere) return []
  return [{ id: 'masked-mark', label: MARK_ROW.label, tone: 'quiet', effects: { still: true, flag: { maskedMarkSeen: true }, flash: MARK_LINES[state.door] } }]
}

/** v266: the Spire reveal hook. The sealed-Spire scene (not built yet) starts it with `flag: { maskedSpire: true }`. */
export const SPIRE_REVEAL_FLAG = 'maskedSpire'

/** The Drop he leaves: a pick-up while you stand on that ground. */
export function maskedPickup(state: GameState): Choice[] {
  if (state.flags.maskedDrop !== state.sceneId || state.flags.encounterHere) return []
  return [
    {
      id: 'masked-drop',
      label: 'Take the Drop',
      effects: { add: { vial_drop: 1 }, still: true, unsetFlag: ['maskedDrop'], flash: MASKED_TAKE_DROP_LINE },
    },
  ]
}

export type MaskedSighting = 'glimpse' | 'sign' | 'drop' | 'threat' | 'toll' | 'interrupt' | 'beat'

function stamp(next: GameState, how: MaskedSighting): GameState {
  const steps = Number(next.flags.sceneSteps ?? 0)
  const log = typeof next.flags.maskedLog === 'string' ? next.flags.maskedLog : ''
  next.flags = {
    ...next.flags,
    maskedStep: steps,
    maskedSeen: Number(next.flags.maskedSeen ?? 0) + 1,
    maskedLog: `${log}${how[0]}`.slice(-40),
  }
  return next
}

const GLIMPSES = [MASKED_GLIMPSE_LINE, ...MASKED_GLIMPSE_LINES_EXTRA]
/** Where the Prisoner's guaranteed first glimpse can land: the three camp scenes the job walks through. */
export const FORCED_GLIMPSE_SCENES: readonly string[] = ['camp:vents', 'camp:yard', 'camp:guard']

function forcedCampGlimpse(state: GameState, next: GameState, fx: { homeRoad?: unknown }): boolean {
  const f = next.flags
  if (state.door !== 'prisoner' || f.noMasked || fx.homeRoad) return false
  if (!f.jaxsonInside || Number(f.maskedSeen ?? 0) > 0) return false
  if (!FORCED_GLIMPSE_SCENES.includes(next.sceneId)) return false
  return !f.encounterHere && !f.hunterHere && !f.strayHunterHere && !f.maskedHere && !f.downed
}

/**
 * Called once at the end of every effect. A new scene may carry a sighting; a hunt or ambush that just
 * fired may be stopped by him. Never on a fight, a hunt, a Down, or a crisis; never two scenes in a row.
 */
export function maskedPass(state: GameState, next: GameState, fx: { ambush?: unknown; sneak?: unknown; ruse?: unknown; resolveEncounter?: unknown; homeRoad?: unknown; mapWalk?: unknown; flag?: Record<string, unknown> }): GameState {
  // A block never follows you to the next scene.
  if (state.flags.maskedHere && next.sceneId !== state.sceneId && next.flags.maskedHere) {
    const flags = { ...next.flags }
    delete flags.maskedHere
    next.flags = flags
  }
  // v266: the mirror lasts one fight.
  if (next.flags.maskedMirror && !next.flags.encounterHere) {
    const flags = { ...next.flags }
    delete flags.maskedMirror
    next.flags = flags
  }
  // v266: the door's opening road has been walked; its glimpse is owed until it lands.
  if (next.sceneId === SET1_SCENES[next.door] && !next.flags.maskedSet1 && !next.flags.maskedRoadWalked) next.flags = { ...next.flags, maskedRoadWalked: true }
  const arrived = next.sceneId !== state.sceneId
  if (next.flags.downed || (next.health ?? 1) <= 0) return next
  // v268: in Chapter One nothing of his lands until the door's road beat has (Jeramie, t1354u): no random sighting, no
  // hunt interruption, no home-hub glimpse. The road beat is his first appearance on every door.
  // Chapter One proper only: once it is done (the Red Maw stretch, or a save from before the road beat existed), the owed
  // road beat lands on the next clean arrival (setPiece) and the walk goes on as before.
  const beforeRoad = maskedChapter(next) === 1 && !next.flags.maskedSet1 && !next.flags.chapter1Done
  // v159: the Prisoner's first sighting is guaranteed in the home camp, once Jaxson's job is taken. v268: only after the road beat.
  if (!beforeRoad && arrived && forcedCampGlimpse(state, next, fx)) {
    next.flash = appendFlash(next, GLIMPSES[roll(next, 'line', GLIMPSES.length)])
    return stamp(next, 'glimpse')
  }
  // v266: the Spire. Any effect that sets `maskedSpire` (the sealed-Spire scene, once it exists) starts the Wait-only reveal block.
  if (next.flags.maskedSpire && !state.flags.maskedSpire && !next.flags.maskedRevealed && !next.flags.noMasked) {
    next.flags = { ...next.flags, maskedHere: true, maskedBeat: 'spire' }
    return stamp(next, 'beat')
  }
  const beat = setPiece(state, next, fx)
  if (beat) return beat
  if (beforeRoad) return next
  if (!maskedActive(next) || maskedQuietScene(state.sceneId)) return next
  // v267: never on the first scene after the opening's "Get up" (Jeramie, t1349u), so his first look is not handed to
  // every run at the same spot. The Vessel's first scene is the Crucible escape (the rig, the stairs, Thalia at the top,
  // the dais guard): the whole run of it counts as one scene. Prisoner (Holding Pens) and Outcast (Noon Spine): the arrival.
  if (state.sceneId.startsWith('open:') || OPENING_SCENES.has(state.sceneId) || OPENING_SCENES.has(next.sceneId)) return next
  // The road between a home camp and the Maw is a transition: he stays out of it.
  if (fx.homeRoad) return next
  const steps = Number(next.flags.sceneSteps ?? 0)
  if (steps - Number(next.flags.maskedStep ?? -99) < MASKED_GAP) return next

  // A hunt or ambush just fired on this arrival: one in four, he steps in and it ends.
  const hunted =
    (!state.flags.hunterHere && !!next.flags.hunterHere) ||
    (!state.flags.strayHunterHere && !!next.flags.strayHunterHere) ||
    (!state.flags.encounterHere &&
      !!next.flags.encounterHere &&
      !!next.flags.encounterNoSkip &&
      next.flags.encounterKind !== 'masked' &&
      !fx.ambush &&
      !fx.flag?.strayCut &&
      !fx.sneak &&
      !fx.ruse &&
      !fx.resolveEncounter)
  if (hunted) {
    // The home camp closing in (pressure 10+): nobody steps in to save you from that hunt.
    if (closingNow(next)) return next
    if (roll(next, 'interrupt', MASKED_INTERRUPT_ODDS) !== 0) return next
    const flags = { ...next.flags }
    for (const k of ['hunterHere', 'hunterFrom', 'strayHunterHere', 'strayHunterHound', ...ENCOUNTER_KEYS]) delete flags[k]
    flags.fightQuiet = 0
    flags.huntQuiet = 0
    flags.encounterAt = next.ticks
    next.flags = flags
    next.flash = MASKED_INTERRUPT_LINE
    return stamp(next, 'interrupt')
  }
  if (!arrived || next.flags.encounterHere || next.flags.hunterHere || next.flags.strayHunterHere) return next
  // v264: never on the screen a fight card or a Down hands you: that result stays its own.
  if (state.flags.encounterHere || state.flags.downed) return next

  if (roll(next, 'sight', maskedOdds(next)) !== 0) return next
  // v159: the first sighting after the opening is always a glimpse (it used to be a fixed block for the Outcast). The block stays a normal roll later.
  const r = state.sceneId.startsWith('open:') ? 0 : roll(next, 'kind', 20)
  // 0-8 glimpse, 9-14 sign, 15-19 threat.
  if (r < 9) {
    const lines = [MASKED_GLIMPSE_LINE, ...MASKED_GLIMPSE_LINES_EXTRA]
    next.flash = appendFlash(next, lines[roll(next, 'line', lines.length)])
    return stamp(next, 'glimpse')
  }
  if (r < 15) {
    const v = roll(next, 'sign', 3)
    // The Outcast's first Drop is his own first goal: nothing the masked figure leaves may hand it over.
    if (v === 2 && !firstDropPending(next)) {
      next.flags = { ...next.flags, maskedDrop: next.sceneId }
      next.flash = appendFlash(next, MASKED_DROP_LINE)
      return stamp(next, 'drop')
    }
    next.flash = appendFlash(next, v === 1 ? MASKED_FLAKE_LINE : MASKED_BOOTS_LINE)
    return stamp(next, 'sign')
  }
  // A walk on the map never lands the Strike / Chase / Wait block: a threat roll on foot is only a glimpse.
  if (fx.mapWalk) {
    const lines = [MASKED_GLIMPSE_LINE, ...MASKED_GLIMPSE_LINES_EXTRA]
    next.flash = appendFlash(next, lines[roll(next, 'line', lines.length)])
    return stamp(next, 'glimpse')
  }
  // Threat: he takes a scrap and leaves a Drop, or he blocks the way for one scene.
  const scrap = next.items.scrap ?? 0
  // v209: the scrap-for-Drop swap happens once a run.
  if (scrap > 0 && !next.flags.maskedTolled && roll(next, 'threat', 2) === 0 && !firstDropPending(next)) {
    next.items = { ...next.items, scrap: scrap - 1, vial_drop: (next.items.vial_drop ?? 0) + 1 }
    next.flags = { ...next.flags, maskedTolled: true }
    next.flash = appendFlash(next, MASKED_TOLL_LINE)
    return stamp(next, 'toll')
  }
  next.flags = { ...next.flags, maskedHere: true }
  return stamp(next, 'threat')
}

/**
 * v266: the four set-piece beats (Jeramie, t1340u), one per chapter, each once a run. They are guaranteed, so they skip the
 * roll and the gap; they still wait out a fight, a hunt, a Down, or another block on that ground, and land on the next clean
 * moment there. Never on the road home, never once the Spire has started.
 */
function setPiece(state: GameState, next: GameState, fx: { homeRoad?: unknown }): GameState | null {
  const f = next.flags
  if (f.noMasked || f.maskedSpire || fx.homeRoad) return null
  if (f.encounterHere || f.hunterHere || f.strayHunterHere || f.maskedHere || f.downed) return null
  if (state.flags.downed || state.flags.maskedHere) return null
  const id = next.sceneId
  const door = next.door
  // Ch1: on the road. When the road's first-walk fight takes the arrival, the glimpse waits for that fight to close and lands
  // on the road behind it (he watched it). If you leave the road without that (a run, a sneak), it lands on the next clean
  // arrival in Chapter One.
  const road = SET1_SCENES[door]
  const onRoad = id === road && (!state.flags.encounterHere || state.sceneId === road)
  const owed = !!f.maskedRoadWalked && !state.flags.encounterHere && next.sceneId !== state.sceneId && maskedActive(next) && maskedChapter(next) === 1
  if (!f.maskedSet1 && (onRoad || owed)) {
    next.flags = { ...f, maskedSet1: true }
    next.flash = appendFlash(next, GLIMPSES[roll(next, 'line', GLIMPSES.length)])
    return stamp(next, 'beat')
  }
  if (state.flags.encounterHere) return null
  // v268: the Thalia drain/clearance road (Mill Line) uses the same once-a-run mirror, in Chapter 2 only.
  const onSet2 = id === SET2_SCENES[door] || (SET2_BYPASS_SCENES.includes(id) && maskedChapter(next) === 2)
  if (!f.maskedSet2 && onSet2) {
    next.flags = { ...f, maskedSet2: true, maskedHere: true, maskedBeat: 'mirror' }
    return stamp(next, 'beat')
  }
  if (!f.maskedSet3 && id === SET3_SCENE) {
    next.flags = { ...f, maskedSet3: true }
    next.flash = appendFlash(next, MASKED_GLIMPSE_LINE)
    return stamp(next, 'beat')
  }
  // The Choke-side pending ambush never reaches here: the Ribs and the Tallies are past it.
  if (!f.maskedSet4 && SET4_SCENES.includes(id)) {
    next.flags = { ...f, maskedSet4: true, maskedHere: true, maskedBeat: 'notyet' }
    return stamp(next, 'beat')
  }
  return null
}
