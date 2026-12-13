import { capHeatSub, honestHeat } from './heatLines'
import { SPARE_SAP_LOCK } from './sapLock'
import { COMPANIONS, companionOf, confirmPending, keltStep, LINES as PARTY_LINES, recruitFx, recruitPendingOf, sneakOdds, type RecruitPending } from './companions'
export { confirmPending, recruitPendingOf } from './companions'
import { STAIRS, STAIRS_CLEARED, STAIRS_TO } from './content/crucible'
import { hash as hashRoll } from './fightTricks'
import { BARROW_CARTEL_1, BARROW_EMPTY, barrowCache, barrowLooted, barrowRows, barrowScene, heatReliefRows, passageCheck } from './heatRelief'
import { isMaskedBlock, MASKED_BLOCK_LINE, maskedBody, maskedChoices, maskedMarkRow, maskedPass, maskedPickup } from './masked'
import { boneWashTrade, isStrayHunt, STRAY_ARRIVAL_LINE, STRAY_CUT_LINE, STRAY_HOUND_HEAT, STRAY_HOUND_LINE, STRAY_KILL_LINE, strayHuntBody, strayHuntChoices, strayHunterArrives } from './strayHunter'
import { HUB_MAPS } from './content/maps'
import { DOORS, HUBS, ITEMS, getScene, hasScene, resolveBody } from './content'
import { applyDelta, check, clamp } from './logic'
import {
  aimlessRunReply,
  hungerCommandEffect,
  HUNGER_BLOCKED,
  hungerBlockedFor,
  isHungerCommand,
  isRimDepartBeat,
  isRimDepartCommand,
  RIM_HUNGER_OPEN,
  RIM_NOWHERE,
} from './hunger'
import { brandReply } from './brand'
import { GLOBAL_INTENTS, matchChoiceText, matchIntent, scoreChoiceText, STRONG_BUTTON } from './intent'
import { consumeAsk, NONE_TO_USE } from './consume'
import { helpText } from './help'
import { helpRoute, HELP_HINT, HELP_TOPICS, topicText } from './helpTopics'
import { isBayScene } from './content/bayHands'
import { classifyLook, directedLookFlash, pressureLookFlash, roomLookEffect } from './look'
import { ch2MapLocked, ch3MapLocked, chapterTwoHub, fogged, hubMapOf, markCampSeen, matchCompass, travelGate } from './map'
import { isChapterReleased } from './chapters'
import { chapterThreeAfter } from './ch3'
import { AMBUSH_SCRAP, chapterFourAfter, chapterFourResolve, ch4MapLocked } from './ch4'
import { kaelenAsk } from './kaelenAsks'
import { RUBBLE_SAP, rubbleLoot, rubbleResolve } from './rubble'
import { chapterTwoAfter, chapterTwoUnlock, isChapterTwoCode, isChapterTwoGround } from './ch2'
import { CH2_ENTRY, chapterTwoSummary } from './content/intoTheMaw'
import { CH3_END } from './content/ch3EndLines'
import { chapterThreeSummary, COURTYARD_CLEARED, COURTYARD_PULLS, COURTYARD_RIP, COURTYARD_SLOW, CROSSHAVEN_CRANK_SLIPS, CROSSHAVEN_GATE_OPENS, MARTA_SPEAKER } from './content/luminspire'
import { ROAD_NOT_NOW, WAGON_WALK_LOCK, roadChoice, roadFromText, isTravelText, roadPhrase, midChapterOnMaw, midChapterTrek, mawPinOpen, isLongClimb, withOssuaryRoad } from './returnRoad'
import { CLOSING_PRESSURE, FORCED_PRESSURE, closingNow, homeFaction, restCoolLine, restCools } from './closing'
import {
  atGuardStation,
  atKaelenInvoice,
  atTheWire,
  campJobOpen,
  FENCE_HOLE_BACK,
  wantsFenceHoleBack,
  TAKE_INSIDE_JOB,
  bayLookout,
  HEAR_PLAN,
  planHeard,
  campHeard,
  ventPatrolInPlace,
  wantsCampSabotage,
  wantsDoSabotage,
} from './campJob'
import { jaxsonAway, markMetOnLeave, matchPersonQuery, personAtScene } from './people'
import { downedNote, knotRescue, wakeEffect } from './downed'
import { campHuntIsValerius, valeriusNodeCooling, valeriusResting } from './valeriusRest'
import { HANDS_LEFT_SUB, KNOT_FREE_SUB, RUN_OVER_LABEL, RUN_OVER_NOTE, RUN_OVER_SAP_NOTE, RUN_OVER_SUB, handsLeft, restoreCheckpoint, snapshot, withCheckpoint } from './hands'
import { markFirstDrop } from './firstDrop'
import { amberFindSign, downedSign, lowHealthSign, sandTouchReply } from './sandSign'
import { campFightVerb, isPressureOverlay, isSybellaOverlay, pressureAppend, pressureChoices, pressureVerb, spineGround, spineHunterKindAt, straysHeard } from './hunter'
import { bareFightIsRoad, offButton } from './verbs'
import { ch2SkiffHunt, roadHunterKind, secondStopRunner } from './roadHunt'
import { noticeFaction, noticeGround, noticeLine, SCAVENGE_NOTICE_MAX, SCAVENGE_NOTICE_STEP } from './noticeHeat'
import {
  canEncounter,
  dismissEncounter,
  encounterCard,
  encounterChoices,
  encounterGround,
  hubDanger,
  FIGHT_RESET,
  fightStartFlags,
  ENCOUNTER_FLAGS,
  HEALTH_MAX,
  isEncounterResult,
  pickEncounterKind,
  resolveEncounter,
  wantsEncounterDeal,
  wantsEncounterFeint,
  wantsEncounterFight,
  wantsEncounterGuard,
  wantsEncounterPull,
  wantsEncounterRun,
  wantsEncounterTrick,
  wantsEncounterHide,
  wantsEncounterSkip,
  foeWho,
  sneakSpotted,
  beginEncounter,
  ruseSeen,
  RUSE_FIGHT_LINE,
  RUSE_HEAT_LINE,
  type EncounterKind,
  PACK_HOUND_LINE,
  RIG_GUARDS_LINE,
  OVERTIME_LINE,
} from './encounter'
import { talkFallback, talkIntentsFor } from './talk'
import { answerAsk, answerLate, hintLine, readAsk, readLateAsk, sceneVoice, voiceOnScreen } from './politeAsk'
import { pickLine } from './voices'
import { applyDrawResin, applyScavenge, canScavenge, canSkim, skimHeat, skimLocked } from './scavenge'
import { writeSave } from './save'
import { bagCap, bagCount, EQUIP_SLOTS, PLATE_LOCKED, PLATE_RECIPE, PLATING, bagFree, bagLoad, bagStacks, bagUnits, disguiseActive, fitBag, gearLookLine, heldNames, heldOf, KNOT_STRAYS_NOTE, KNOT_TIE_LOCKED, knotWorn, SCAV_PACK_LOCKED, SCAV_PACK_RECIPE, SLOT_LABEL, slotsFor, takeHeld, wornCount } from './kit'
import { DISGUISE_SOFTEN_NOTE, disguiseArrival, softenCartel } from './disguise'
import { repairSceneId } from './repair'
import { isRumorCounter, matchRumorText, rumorChoices } from './rumors'
import { isRumorSpot, jobWalkRows } from './rumorJobs'
import { coilsHeard, isSideQuestSpot, sideQuestGiverRows, sideQuestWalkRows } from './sideQuests'
import { matchShopText, moneyLabel, pickPay, saleableCount, shopChoices, vendorFor } from './trade'
import type { Choice, DoorId, Effect, EquipSlot, FlagMap, GameState, ItemId, Scene } from './types'

/**
 * How often Kaelen's pack stops on a hub.
 * A pass-frequency decision is pending — change this constant, not the check below.
 * quietScenes: quiet scenes since the last hunt before he may appear.
 * tickMod: he only stops when the scene clock divides cleanly by this.
 */
/**
 * Kaelen walks every door's roads once you are out of the opening.
 * He stops after `gap` unhurried actions (not mid-hunt, not mid-fight), counted, not tick-gated,
 * so a walk that skips ticks cannot skip him.
 */
export const KAELEN_APPEARANCE = { quietScenes: 2, gap: 7 } as const

/**
 * Opening cells and pens. His pack does not stop in these, on any door.
 * Naming him in dialogue is still allowed. Once the player is out, the usual pass applies.
 */
export const KAELEN_HELD_SCENES = [
  'open:prisoner',
  'camp:cages',
  'camp:shiv',
  'camp:jaxson',
  'camp:jaxson-cache',
  'camp:jaxson-drop',
  'open:outcast',
  'open:vessel',
  'thresh:crucible-rig',
  'thresh:stairs',
  'thresh:crucible-stairs',
  'thresh:court-guard',
  'thresh:cell',
  'thresh:shrine',
  'crisis:camp',
] as const

/** His road rumor (the same line as his Maw ask in his pack). */
const KAELEN_ROAD_RUMOR =
  '"Kallik. Long dead. Buried a haul in the Red Maw and carved a nine-tooth gear on the second rib from the jaw. Blind picks waste you. The mark, the scratch, and this rumor narrow it."'
/** The short end-of-chapter screen on the first arrival at the Maw Rim. */
export const CHAPTER_ONE_END = 'ch1:end'

/** Once you have heard Kallik's rumor, he does not repeat it. */
export const KAELEN_NO_NEW_RUMOR = '"Nothing new on the road. You already have Kallik. The rib is where I said."'

/** Trade screens: no rolls while you are in one (Kaelen, Jodi, Korvan, Jaxson's stall, every shop and rumor counter). */
const TRADE_SCENES = new Set(['roam:kaelen', 'camp:kaelen', 'camp:kaelen-rumors', 'camp:relic', 'thresh:kaelen', 'thresh:kaelen-rumors', 'spine:jodi', 'spine:korvan', 'camp:lean'])
export function isVendorScene(sceneId: string): boolean {
  return TRADE_SCENES.has(sceneId) || isRumorSpot(sceneId) || isSideQuestSpot(sceneId) || !!vendorFor(sceneId) || isRumorCounter(sceneId)
}

/** v172: an ambush, hunt, patrol, masked figure or crisis is on screen. Kaelen never appears then. */
export function interruptActive(state: GameState): boolean {
  const f = state.flags
  if (f.encounterHere || f.hunterHere || f.strayHunterHere || f.maskedHere) return true
  return state.sceneId.startsWith('crisis:') || getScene(state.sceneId).kind === 'crisis'
}

export function kaelenHeld(sceneId: string): boolean {
  return (KAELEN_HELD_SCENES as readonly string[]).includes(sceneId)
}

export function newGame(door: DoorId): GameState {
  return persist(openingState(door))
}

/** v172: the Chapter Two code typed on the title screen. A fresh run of that door, Chapter One marked done, at the unlock card. */
export function chapterTwoFromCode(door: DoorId): GameState {
  const base = openingState(door)
  const next = applyEffect({ ...base, sceneId: CHAPTER_ONE_END }, chapterTwoUnlock())
  // v209: a code start skipped every Siphon spot in Chapter One, so it starts with one.
  const items = { ...next.items, memory_siphon: Math.max(1, next.items.memory_siphon ?? 0) }
  return persist({ ...next, items, flash: undefined, flags: { ...next.flags, ch2FromCode: true, siphonGot: true } })
}

function openingState(door: DoorId): GameState {
  const d = DOORS[door]
  const state: GameState = {
    version: 1,
    door: d.id,
    epithet: d.epithet,
    sap: d.sap,
    sapMax: 8,
    health: HEALTH_MAX,
    healthMax: HEALTH_MAX,
    heat: { ...d.heat },
    items: { ...d.items },
    flags: { ...d.flags },
    equipped: d.id === 'vessel' ? { weapon: 'rusted_dagger', garment: 'ceremonial_cloth' } : {},
    recentVerbs: [],
    sceneId: d.sceneId,
    hubId: null,
    chapterId: null,
    ticks: 0,
    pressure: 0,
    startedAt: Date.now(),
    updatedAt: Date.now(),
  }
  return state
}

export function persist(state: GameState): GameState {
  const next = withCheckpoint(markFirstDrop(markCampSeen(state)), () => openingState(state.door))
  writeSave(next)
  return next
}

export const VALERIUS_GONE = 'The lamp still burns. Valerius has moved on.'

export function sceneOf(state: GameState): Scene {
  const scene = getScene(state.sceneId, state.door)
  // v146: Jaxson has left Camp-04 after Chapter One; his stall has no voice.
  if (scene.speaker === 'Jaxson Vance' && jaxsonAway(state, scene.id)) return { ...scene, speaker: undefined }
  // v249: Marta speaks only once you have knocked.
  if (scene.id === 'ch3:rustvein' && state.flags.martaMet) return { ...scene, speaker: MARTA_SPEAKER }
  // v179: after the lost test fight Valerius has moved on. The test chamber has no voice and no Valerius.
  // v185: only once the test is behind you. While a Drop can still pass it, he is still at the lamp.
  if (scene.id === 'ch2:v-blown' && !state.flags.coverBlown) return { ...scene, title: 'The Drill Line' }
  if (scene.id === 'ch2:v-test' && state.flags.valeriusMoved && state.flags.cupPassed) return { ...scene, speaker: undefined, body: VALERIUS_GONE }
  return scene
}

export function sceneProse(state: GameState): string {
  const scene = sceneOf(state)
  const person = personAtScene(scene.id, state)
  const base = person && state.flags[person.metFlag] && person.later[scene.id] ? person.later[scene.id] : scene.body
  return resolveBody(scene, (c) => check(c, state), base)
}

export function bodyOf(state: GameState): string {
  if (state.sceneId === 'ch2:end' && !state.flags.encounterHere) return chapterTwoSummary(state.flags, state.items)
  if (state.sceneId === CH3_END && !state.flags.encounterHere) return chapterThreeSummary(state.flags, state.items)
  if (state.flags.downed || (state.health ?? 1) <= 0) {
    const note = state.flags.downedNote
    return typeof note === 'string' && note ? note : downedNote(state)
  }
  if (state.flags.encounterHere) {
    return encounterCard(state)
  }
  if (isMaskedBlock(state)) return maskedBody()
  if (isStrayHunt(state)) return strayHuntBody(state)
  if (state.flags.kaelenIntroNow && state.sceneId.includes('kaelen')) return `${sceneProse(state)}\n\n${KAELEN_INTRO}`
  const knock = pressureAppend(state)
  if (knock) return knock
  return sceneProse(state)
}

/** The first time you meet him, he says his name. Until then every line calls him "the trader". */
export { KAELEN_INTRO } from './roads'
import { KAELEN_INTRO, kaelenNamed, ROADS } from './roads'

/** A last-Sap rescue in Chapter 2 stays in this chapter, near the Approach. */
function chapterTwoRescue(state: GameState): boolean {
  if (!state.flags.ch2Started || state.flags.chapter2Done) return false
  // Mid-chapter return already standing on a Chapter 1 hub keeps that hub's rescue.
  if (state.flags.returnAt && (state.hubId === 'camp04' || state.hubId === 'spine' || state.hubId === 'threshold' || state.hubId === 'redmaw')) return false
  return state.chapterId === 'into-the-maw' || isChapterTwoGround(state.sceneId) || state.sceneId === 'maw:tunnels' || !!state.flags.tunnelsFromCh2
}

function stayOnChapterTwoApproach(state: GameState): boolean {
  if (!chapterTwoRescue(state) || state.flags.returnAt) return false
  const from = state.flags.crisisFrom
  return typeof from === 'string' && (isChapterTwoGround(from) || from === 'maw:tunnels')
}

function pickCrisis(state: GameState): string {
  if (state.chapterId === 'cache-run') return 'crisis:dunes'
  if (chapterTwoRescue(state)) return 'crisis:maw'
  if (state.hubId === 'camp04') return state.flags.chapter1Done ? 'crisis:camp-alone' : 'crisis:camp'
  if (state.hubId === 'spine') return state.flags.outcastRescued || state.flags.crisisSpine ? 'crisis:spine-again' : 'crisis:spine'
  if (state.hubId === 'threshold') return 'crisis:thresh'
  if (state.hubId === 'redmaw') return 'crisis:maw'
  if (state.door === 'prisoner') return state.flags.chapter1Done ? 'crisis:camp-alone' : 'crisis:camp'
  if (state.door === 'outcast') return state.flags.outcastRescued || state.flags.crisisSpine ? 'crisis:spine-again' : 'crisis:spine'
  return 'crisis:thresh'
}

function spendFirst(state: GameState, order: ItemId[], flagKey: string): GameState {
  // v143: a piece on your body goes last, only if nothing spare is left to take.
  const spare = order.filter((id) => saleableCount(state, id) > 0)
  for (const id of [...spare, ...order.filter((x) => !spare.includes(x))]) {
    if ((state.items[id] ?? 0) > 0) {
      let next = applyDelta(state, { remove: { [id]: 1 } })
      if (id === 'vial_drop') next = applyDelta(next, { add: { vial_empty: 1 } })
      next.flags = { ...next.flags, [flagKey]: id }
      return next
    }
  }
  return state
}

function spendValued(state: GameState): GameState {
  return spendFirst(
    state,
    ['vial_drop', 'glints', 'kallik_mark', 'strider_bit', 'ceremonial_cloth', 'rusted_dagger', 'wrench', 'silas_tip', 'shiv'],
    'buriedItem',
  )
}

function spendFalse(state: GameState): GameState {
  return spendFirst(state, ['scrap', 'wrench', 'cache_map', 'oram_map'], 'falseSpent')
}

function seekerHuntGround(state: GameState): boolean {
  // The Vessel's own ground: the Outer Threshold. Sybella at the Maw keeps her own pace.
  return state.door === 'vessel' && (state.hubId === 'threshold' || state.sceneId.startsWith('thresh:'))
}

function huntHeat(state: GameState): number {
  // Spine hub and the Outcast road: the Strays are the ones looking.
  if (spineGround(state)) return state.heat.strays
  const seekersGround =
    state.hubId === 'redmaw' ||
    state.hubId === 'threshold' ||
    state.sceneId.startsWith('maw:') ||
    state.sceneId.startsWith('thresh:')
  // v199: owing Thalia a favor marks you. Seeker hunt checks count Seeker Heat 2 higher.
  return seekersGround ? state.heat.seekers + (state.flags.thaliaFavor ? 2 : 0) : state.heat.cartel
}

/**
 * Quiet scenes that must pass before the same hunter interrupts again.
 * Heat 0 never interrupts. One table for every faction hunter.
 */
export const HUNTER_QUIET_GAPS = [
  { heatMin: 0, heatMax: 0, quiet: null },
  { heatMin: 1, heatMax: 3, quiet: 6 },
  { heatMin: 4, heatMax: 5, quiet: 6 },
  { heatMin: 6, heatMax: 7, quiet: 4 },
  { heatMin: 8, heatMax: 8, quiet: 2 },
] as const

/** Scenes that must pass before the same hunter can hit again. Null means that Heat does not interrupt. */
/** v236: quiet scenes between Spine hunts at Stray Heat 8 (Jeramie: "Slow the Heat 8 hunt to every 4 scenes"). */
export const SPINE_TOP_HEAT_GAP = 4

export function huntGap(heat: number): number | null {
  const h = Math.max(0, Math.min(8, Math.floor(heat)))
  const row = HUNTER_QUIET_GAPS.find((r) => h >= r.heatMin && h <= r.heatMax)
  return row ? row.quiet : null
}

/** Scenes that are the confrontation. Leaving one restarts the heat gap. */
const HUNT_GROUND = new Set([
  'maw:smoke',
  'maw:sybella',
  'maw:sybella-shadow',
  'camp:hunter',
  'spine:hunter',
  'thresh:hunter',
])

function facingSybella(sceneId: string): boolean {
  return sceneId === 'maw:sybella' || sceneId === 'maw:sybella-shadow'
}

/** One talk-scene exit in two can roll a road fight. Seeded on the turn and the scene you leave. */
function talkExitRoll(state: GameState): boolean {
  // Test hook: older walkthroughs step out of talk scenes without a fight.
  if (state.flags.noTalkExitFight) return false
  let h = (state.ticks * 2654435761 + 31) >>> 0
  for (const ch of state.sceneId) h = Math.imul(h ^ ch.charCodeAt(0), 2246822519) >>> 0
  return ((h ^ (h >>> 15)) >>> 0) % 2 === 0
}

/** Sybella's Maw intercept: at most once per this many scenes walked. */
export const SYBELLA_GAP = 3

function hunterScene(state: GameState, walked = true): string | null {
  if (state.flags.hunterHere || state.flags.encounterHere || state.flags.downed) return null
  if (
    state.sceneId === 'camp:sabotage' ||
    state.sceneId === 'camp:gate' ||
    state.sceneId === 'camp:shiv' ||
    state.sceneId === 'camp:cages' ||
    state.sceneId === 'camp:lean' ||
    state.sceneId === 'camp:jaxson' ||
    state.sceneId === 'camp:jaxson-cache' ||
    state.sceneId === 'camp:jaxson-drop'
  ) {
    return null
  }
  if (isBayScene(state.sceneId) && bayLookout(state)) return null
  if ((state.health ?? 1) <= 0) return null
  if (state.sceneId.startsWith('open:') || state.sceneId.startsWith('crisis:') || state.sceneId.startsWith('ch1:')) return null
  if (state.chapterId && state.hubId !== 'redmaw') return null
  const quiet = Number(state.flags.huntQuiet ?? 0)
  // Pressure 10+ at a home camp: the home hunter can find you at any Heat (a floor of 1), notice or not.
  const closing = closingNow(state)
  const heat = closing ? Math.max(1, huntHeat(state)) : huntHeat(state)
  let gap = huntGap(heat)
  // Vessel ground answers sooner: from Seeker Heat 2 the Threshold hunts at the 4-5 Heat pace.
  if (gap != null && heat >= 2 && seekerHuntGround(state)) gap = Math.min(gap, 6)
  // v236: on the Spine, Stray Heat 8 brings Nim every SPINE_TOP_HEAT_GAP scenes, not every 2.
  if (gap != null && heat >= 8 && spineGround(state)) gap = Math.max(gap, SPINE_TOP_HEAT_GAP)
  if (gap == null || quiet < gap) return null
  if (state.hubId === 'redmaw' || state.sceneId.startsWith('maw:')) {
    if (state.sceneId === 'maw:sybella' || state.sceneId === 'maw:sybella-shadow' || state.sceneId === 'maw:smoke') {
      return null
    }
    // At most once every SYBELLA_GAP scenes walked.
    if (Number(state.flags.sceneSteps ?? 0) - Number(state.flags.sybellaShadowStep ?? -99) < SYBELLA_GAP) return null
    // At top Heat her shadow comes on a walk, never on a look, a bench, or a wait: one walk in two (seeded).
    if (heat >= 8) {
      if (!walked) return null
      let h = (state.ticks * 2654435761 + 97) >>> 0
      for (const ch of state.sceneId) h = Math.imul(h ^ ch.charCodeAt(0), 2246822519) >>> 0
      if (((h ^ (h >>> 15)) >>> 0) % 2 === 1) return null
    }
    return 'maw:sybella-shadow'
  }
  if (state.chapterId) return null
  const map: Record<string, string> = {
    camp04: 'camp:hunter',
    spine: 'spine:hunter',
    threshold: 'thresh:hunter',
  }
  const id = state.hubId ? map[state.hubId] : null
  if (!id || state.sceneId === id) return null
  if (id === 'camp:hunter' && !campHeard(state) && !closing) return null
  // v145: beating Valerius buys VALERIUS_COOLDOWN quiet scenes with no Camp-04 hunt, at any Heat.
  if (id === 'camp:hunter' && valeriusCooling(state)) return null
  if (id === 'thresh:hunter' && guardCooling(state)) return null
  // Spine wakes when the Strays have a reason to look (theft, debt, a run past Drennick), or a long linger.
  if (id === 'spine:hunter' && !straysHeard(state) && state.pressure < 6) return null
  return id
}

/**
 * Strays noticed you. Mirrors markCartelNotice: any Stray-raising act on Spine ground
 * (well skim, Silas's mercy or tab, a theft, a run past Drennick) gives the Spine hunt a reason.
 */
function markStrayNotice(prev: GameState, next: GameState, fx: Effect): GameState {
  if (next.flags.strayNotice) return next
  if (!spineGround(prev) && !spineGround(next)) return next
  const raised = (fx.heat?.strays ?? 0) > 0 || !!fx.flag?.skimmed || !!fx.flag?.strayNotice
  if (!raised) return next
  return { ...next, flags: { ...next.flags, strayNotice: true } }
}

function markCartelNotice(prev: GameState, next: GameState, fx: Effect): GameState {
  if (next.flags.cartelNotice) return next
  const camp =
    prev.hubId === 'camp04' ||
    next.hubId === 'camp04' ||
    prev.sceneId.startsWith('camp:') ||
    next.sceneId.startsWith('camp:')
  if (!camp || prev.chapterId || next.chapterId) return next
  const stole =
    !!fx.flag?.bayPikeTook ||
    !!fx.flag?.baySarnTook ||
    !!fx.flag?.bayVetchTook ||
    !!fx.flag?.skimmed ||
    !!fx.flag?.relicTaken ||
    !!(fx.flag?.vatDripTaken && fx.heat?.cartel) ||
    !!fx.flag?.cartelNotice
  const job = !!fx.flag?.jaxsonInside && !prev.flags.jaxsonInside
  const offLimits = next.sceneId === 'camp:guard' && prev.sceneId !== 'camp:guard' && !next.flags.jaxsonInside && !disguiseActive(next)
  if (!stole && !job && !offLimits) return next
  return { ...next, flags: { ...next.flags, cartelNotice: true } }
}

function hunterReturnFallback(state: GameState, dest: string | undefined): string {
  if (dest) return dest
  if (state.hubId === 'redmaw') return 'maw:rim'
  if (state.hubId === 'spine') return 'spine:ridge'
  if (state.hubId === 'threshold') return 'thresh:court'
  if (state.chapterId === 'cache-run') return state.sceneId
  return 'camp:yard'
}

function resolveDest(state: GameState, fx: Effect): string | undefined {
  let dest = fx.goto
  if (fx.returnHunterFrom) {
    const from = state.flags.hunterFrom
    dest =
      typeof from === 'string' && from && getScene(from, state.door).id !== 'missing'
        ? from
        : hunterReturnFallback(state, dest)
  }
  if (fx.returnCrisisFrom) {
    const from = state.flags.crisisFrom
    if (typeof from === 'string' && from && !from.startsWith('crisis:') && getScene(from, state.door).id !== 'missing') {
      dest = from
    }
  }
  if (dest && !hasScene(dest)) {
    dest = repairSceneId({ ...state, sceneId: dest })
  }
  return dest
}

/** Road and Rim rescues: they only come for an empty bag, and they are not free. */
const RESCUE_CRISES = new Set(['crisis:dunes', 'crisis:maw', 'crisis:camp', 'crisis:camp-alone', 'crisis:thresh'])
export const AUTO_DRINK_LINE = 'The glass runs dry. Your hand finds a Drop before your knees go. Sap +3.'
export const RESCUE_GLINT_LINE = 'The rescue is not free. A Glint is gone.'
export const RESCUE_SCRAP_LINE = 'The rescue is not free. Scrap -1.'
export const HAND_UP_LINE = 'A hand goes to getting up.'

function inChapterThree(state: Pick<GameState, 'sceneId' | 'chapterId' | 'flags'>): boolean {
  return state.sceneId.startsWith('ch3:') || state.chapterId === 'luminspire' || !!state.flags.ch3Started
}

/** Wagon after the strip, when a Chapter 3 run has no chapter checkpoint yet. Ash keeps a key he already took. */
function ch3StartSnapshot(state: GameState): GameState {
  const keep = ['chapter1Done', 'chapter2Done', 'chapter2Unlocked', 'ch3Stripped', 'ch3Started', 'ch3KeyTaken', 'ch3Helper', 'ch3GearStash', 'ch3ConsStash', 'ch3SapStash', 'origin', 'barrowMap']
  const flags: GameState['flags'] = { ch3Stripped: true, ch3Started: true }
  for (const k of keep) if (state.flags[k] !== undefined) flags[k] = state.flags[k]
  const items = { ...state.items }
  if (flags.ch3KeyTaken) delete items.spire_key
  return snapshot({
    ...state,
    sceneId: 'ch3:wagon',
    hubId: 'barrow',
    chapterId: 'luminspire',
    sap: 0,
    health: state.healthMax || 6,
    items,
    equipped: {},
    flags,
    flash: undefined,
  })
}

function withCh3Checkpoint(state: GameState): GameState {
  if (!inChapterThree(state)) return state
  if (state.checkpoint?.sceneId?.startsWith('ch3:')) return state
  return { ...state, checkpoint: ch3StartSnapshot(state) }
}

/** Chapter 3 Sap-zero rescue, after the capture strip has already taken the bag. Stays on the wagon. */
function rescueChapterThreeSap(next: GameState): GameState {
  next = withCh3Checkpoint(next)
  if (handsLeft(next) <= 0) {
    next.sap = 0
    next.health = 0
    next.flash = undefined
    next.flags = { ...next.flags, downed: true, runOver: true, downedNote: RUN_OVER_SAP_NOTE }
    return next
  }
  next.hands = handsLeft(next) - 1
  const pay = (next.items.glints ?? 0) > 0 ? 'glints' : (next.items.scrap ?? 0) > 0 ? 'scrap' : null
  if (pay) {
    const left = (next.items[pay] ?? 0) - 1
    const items = { ...next.items }
    if (left <= 0) delete items[pay]
    else items[pay] = left
    next.items = items
  }
  next.sap = 3
  const paid = pay === 'glints' ? RESCUE_GLINT_LINE : pay === 'scrap' ? RESCUE_SCRAP_LINE : ''
  const hand = [HAND_UP_LINE, paid].filter(Boolean).join('\n\n')
  next.flash = [next.flash, hand].filter(Boolean).join('\n\n')
  return next
}

/** The dry-out card and a spent chapter: the Do box has nothing to answer. */
export function hideDoBox(state: Pick<GameState, 'sap' | 'sceneId' | 'flags'>): boolean {
  return state.sap <= 0 && (getScene(state.sceneId).kind === 'crisis' || !!state.flags.runOver)
}

/** Flags that only last while you stay on one screen. */
const VISIT_FLAGS = ['restedHere', 'kaelenDropsHere', 'maskedDrop']

export const DOWN_SCRAP_LINE = (n: number) => `You wake lighter. Scrap -${n}.`
export const DOWN_DROP_LINE = 'You wake lighter. A Drop is gone.'

/**
 * v265 cap (flagged for Jeramie): generic Down still computes half the scrap pile, rounded down,
 * or a Drop when that would be nothing. The Command Tent "Scrap -14" was that half rule on a 28-Scrap
 * pile — not a tent-specific wipe, and not a full wipe. Other regular Scrap losses (rescue, the Choke
 * ambush) take 1. This constant is a separate, reversible cap: raise it (or drop the Math.min) to
 * restore the uncapped half.
 */
export const DOWN_SCRAP_CAP = 1
function downLoss(state: GameState): { item: ItemId; n: number; line: string } | null {
  const half = Math.floor((state.items.scrap ?? 0) / 2)
  if (half > 0) {
    const n = Math.min(DOWN_SCRAP_CAP, half)
    return { item: 'scrap', n, line: DOWN_SCRAP_LINE(n) }
  }
  if ((state.items.vial_drop ?? 0) > 0) return { item: 'vial_drop', n: 1, line: DOWN_DROP_LINE }
  return null
}

/**
 * v139: lingering at a home camp. Pressure 10, once: the home faction's Heat +1 (cap 8).
 * Pressure 12, Camp-04 only, once: The Camp Closes card, on the next ordinary place screen.
 */
function closingBeats(next: GameState, fx: Effect, moved: boolean): GameState {
  if (fx.startChapter || fx.enterHub || next.flags.downed || (next.health ?? 1) <= 0) return next
  if (!closingNow(next)) return next
  const f = homeFaction(next.hubId)
  if (f && next.pressure >= CLOSING_PRESSURE && !next.flags.closingHeat) {
    next.heat = { ...next.heat, [f]: Math.min(8, (next.heat[f] ?? 0) + 1) }
    next.flags = { ...next.flags, closingHeat: true }
  }
  if (
    next.hubId === 'camp04' &&
    next.pressure >= FORCED_PRESSURE &&
    !next.flags.campForcedSeen &&
    (moved || (fx.ticks ?? 0) > 0 || (fx.pressure ?? 0) > 0) &&
    !next.flags.encounterHere &&
    !next.flags.hunterHere &&
    !next.flags.strayHunterHere &&
    !next.flags.maskedHere &&
    !fx.still &&
    !next.flags.shopShelf &&
    !next.flags.rumorShelf &&
    !next.sceneId.includes('kaelen') &&
    getScene(next.sceneId).kind === 'place'
  ) {
    next.flags = { ...next.flags, campForcedSeen: true }
    next.sceneId = 'camp:forced'
    next.flash = undefined
  }
  return next
}

/** v188: where 'forward' from the Sealed Way, the gear-marked rib, and Under the Jaw lands. */
function stubForward(state: GameState, fx: Effect): Effect {
  const { startChapter: _s, ...rest } = fx
  if (state.flags.chapter2Unlocked) return { ...rest, goto: 'ch2:gate' }
  if (state.flags.chapter1Done) {
    const un = chapterTwoUnlock()
    return { ...rest, ...un, flag: { ...fx.flag, ...un.flag } }
  }
  return { ...fx, goto: CHAPTER_ONE_END }
}

/** v192: Continue on the End of Chapter One card. */
function endCardContinue(state: GameState): Effect {
  // v209: no free Siphon at the card. It comes from the door's own spot (the Prisoner's cairn stash).
  void state
  return { goto: CH2_ENTRY, flag: { chapter2Unlocked: true, chapter1Done: true } }
}

export const WIRE_BLOCKED =
  "The Overseer's tower is still live—searchlights cut the sand to ribbons. You can't break the wire until that station is dropped."

export const CACHE_CONFIRM = "Once you take this road, there's no walking back until you reach the Maw."
export const CACHE_TAKE = 'Take the road'
export const CACHE_STAY = 'Stay'
export const TURN_BACK = 'Turn back'
export const TURN_BACK_SUB = 'Back the way you came.'
export const TURN_BACK_FLASH = 'You turn your back on the road before the storm can close it behind you.'

/** v239: Jeramie's swap confirm (t1243u). One party slot, so a recruit that replaces a helper asks first. */
export const SWAP_CONFIRM = (current: string, next: string) => `${current} will leave the party. Take ${next} instead?`
export const SWAP_TAKE = 'Swap'
export const SWAP_KEEP = (current: string) => `Keep ${current.includes("'") ? current : current.split(' ')[0]}`

function swapConfirmText(state: GameState, p: RecruitPending): string {
  return SWAP_CONFIRM(companionOf(state)!.name, COMPANIONS[p.fx.recruit!].name)
}

function needsSwapConfirm(state: GameState, fx: Effect): boolean {
  if (!fx.recruit || fx.recruitSwap) return false
  const mate = companionOf(state)
  return !!mate && mate.id !== fx.recruit
}

function cacheSnapOf(state: GameState): string {
  const { checkpoint: _c, flash: _f, updatedAt: _u, ...rest } = state
  const flags = { ...rest.flags }
  delete flags.cachePending
  delete flags.recruitPending
  return JSON.stringify({ ...rest, flags })
}

function opensCacheRun(state: GameState, fx: Effect): boolean {
  if (fx.cacheCommit || fx.cacheTurn || fx.flag?.cacheStay) return false
  if (state.chapterId === 'cache-run' || state.flags.chapter1Done) return false
  // v255: a Prisoner wire exit with the guard station still standing is blocked outright (WIRE_BLOCKED), with no point-of-no-return ask first.
  if (fx.wireExit && state.door === 'prisoner' && !state.flags.guardDown) return false
  if (fx.startChapter === 'cache-run') return true
  return !!fx.goto && getScene(fx.goto, state.door).chapterId === 'cache-run'
}

function showCacheConfirm(state: GameState, fx: Effect): GameState {
  const pending = { ...fx }
  delete pending.cacheCommit
  delete pending.cacheTurn
  return persist({
    ...state,
    flash: CACHE_CONFIRM,
    flags: { ...state.flags, cachePending: JSON.stringify(pending) },
  })
}

function turnBackFromCache(state: GameState): GameState {
  const raw = state.flags.cacheSnap
  if (typeof raw !== 'string') return state
  let snap: GameState
  try {
    snap = JSON.parse(raw) as GameState
  } catch {
    return state
  }
  const flags = { ...(snap.flags ?? {}) }
  delete flags.cacheSnap
  delete flags.cacheFirst
  delete flags.cachePending
  delete flags.cacheStay
  const home: GameState = {
    ...state,
    ...snap,
    checkpoint: state.checkpoint,
    flash: TURN_BACK_FLASH,
    flags,
    updatedAt: Date.now(),
  }
  const kind = pickEncounterKind(home)
  home.flags = { ...home.flags, ...fightStartFlags(home, kind), roadFightSeen: true }
  return persist(home)
}

/** v240: does this pull free the drum? Seeded on the pull count, so every press is a fresh 50/50. */
export function winchOpens(state: GameState, pulls = Number(state.flags.crosshavenPulls ?? 0)): boolean {
  return hashRoll(state, `winch${pulls}`) % 2 === 0
}

/** v242: the Rubble Pick's Scrap / Resin / Drop roll, salted with the Courtyard pull number so each pull rolls fresh. */
export function courtyardLoot(state: GameState, pulls = Number(state.flags.courtyardPulls ?? 0)) {
  return rubbleLoot({ ...state, sceneId: `${state.sceneId}#pull${pulls}` })
}

/** v244: every exported step goes through honestHeat, so a printed Heat gain never claims more than the meter rose. */
function honest(before: GameState, after: GameState): GameState {
  const out = honestHeat(before, after)
  if (out !== after) writeSave(out)
  return out
}

export function applyEffect(state: GameState, fx: Effect): GameState {
  // v245: K3's flavor line lands on the first arrival at Kaelen after the coils are cut.
  const next = coilsHeard(state, applyEffectRaw(state, fx))
  return honest(state, next)
}

function applyEffectRaw(state: GameState, fx: Effect): GameState {
  // v239: the helper swap confirm. Keep clears it; Swap runs the original recruit choice in full.
  if (typeof state.flags.recruitPending === 'string') {
    const pending = recruitPendingOf(state)
    const flags = { ...state.flags }
    delete flags.recruitPending
    if (fx.recruitKeep) return persist({ ...state, flags, flash: undefined })
    if (fx.recruitSwap && pending) return applyEffect({ ...state, flags, flash: undefined }, { ...pending.fx, recruitSwap: true })
    state = { ...state, flags }
  }
  if (fx.recruitKeep || (fx.recruitSwap && !fx.recruit)) return persist(state)
  if (needsSwapConfirm(state, fx)) {
    const p: RecruitPending = { scene: state.sceneId, fx: { ...fx } }
    return persist({ ...state, flash: swapConfirmText(state, p), flags: { ...state.flags, recruitPending: JSON.stringify(p) } })
  }
  if (fx.recruitSwap) {
    const { recruitSwap: _s, ...rest } = fx
    fx = rest
  }
  if (fx.cacheTurn) return turnBackFromCache(state)
  if (fx.flag?.cacheStay) {
    const flags = { ...state.flags }
    delete flags.cachePending
    delete flags.cacheStay
    return persist({ ...state, flags, flash: undefined })
  }
  if (fx.cacheCommit && typeof state.flags.cachePending === 'string') {
    let pending: Effect
    try {
      pending = JSON.parse(state.flags.cachePending) as Effect
    } catch {
      return state
    }
    const flags = { ...state.flags }
    delete flags.cachePending
    return applyEffect({ ...state, flags, flash: undefined }, { ...pending, cacheCommit: true })
  }
  if (opensCacheRun(state, fx)) return showCacheConfirm(state, fx)
  // v265: Wren's "Buy the road word" cannot spend the last Sap (same guard as wait/rest/sleep).
  if (fx.flag?.wrenRoadWord && (fx.sap ?? 0) < 0 && state.sap < 2) {
    return persist({ ...state, flash: SPARE_SAP_LOCK })
  }
  // v218: Clean Passage. Leaving a trader stays roll-free (v89).
  if (!isVendorScene(state.sceneId)) fx = passageCheck(state, fx)
  // v271: after Chapter Two is done, walking back to the Heart and its end card must not start Chapter Three again.
  if (state.sceneId === 'ch2:end' && state.flags.chapter2Done && fx.goto === 'ch3:capture') return persist(state)
  // v186: Chapter Two released, the End card's Continue opens it in place (same as the code on that card).
  // v192: always, on any save (chapter2Unlocked set or not), straight onto the Approach. The Siphon comes with it if not had yet.
  if (state.sceneId === CHAPTER_ONE_END && fx.goto === CH2_ENTRY && !fx.flag?.chapter2Unlocked) return applyEffect(state, endCardContinue(state))
  // v188: nothing lands on the old 'Under the Jaw' stub once Chapter Two is out. The way forward is the real road.
  if (fx.goto === 'ch2:stub' && isChapterReleased('two')) return applyEffect(state, stubForward(state, fx))
  if (fx.wireExit) {
    const { wireExit: _w, ...rest } = fx
    if (state.door !== 'prisoner') return applyEffect(state, rest)
    if (!state.flags.guardDown) return applyEffect(state, { flash: WIRE_BLOCKED })
    if (!state.flags.striderHot) {
      const after = applyEffect(state, { ...rest, health: (rest.health ?? 0) - 3, sap: (rest.sap ?? 0) - 1 })
      return { ...after, flash: [after.flash, 'Health -3. Sap -1.'].filter(Boolean).join('\n\n') }
    }
    return applyEffect(state, rest)
  }
  if (fx.plate) return platePiece(state, fx.plate)
  if (fx.restoreCheckpoint) {
    const back = restoreCheckpoint(state)
    if (back) return persist(back)
  }
  // Chapter One is done: no escape route (and no storm) can start the Cache Run again.
  if (fx.startChapter && state.flags.chapter1Done) {
    return persist({ ...state, flash: HUNGER_BLOCKED })
  }
  if (fx.pay) {
    const spent = pickPay(state, fx.pay)
    if (!spent) {
      return { ...state, flash: `Need ${moneyLabel(fx.pay)}.`, updatedAt: Date.now() }
    }
    const remove: Partial<Record<ItemId, number>> = {
      ...spent,
      ...(spent.glints ? fx.payGlintRemove : undefined),
      ...fx.remove,
    }
    const rest = { ...fx }
    delete rest.pay
    delete rest.payGlintRemove
    fx = { ...rest, remove }
  }
  // v205: a recruit folds the join (and any swap) into the choice's own effect.
  if (fx.recruit) {
    const { recruit, recruitHp, ...rest } = fx
    fx = recruitFx(state, recruit, rest, recruitHp)
  }
  // v155: once the rubble stair is cleared, the way goes straight to Thalia.
  if (fx.goto === STAIRS && state.flags[STAIRS_CLEARED]) fx = { ...fx, goto: 'thresh:crucible-stairs' }
  // v156: the Court's 'Climb the dais' takes the same rubble stair first, then her dais scene.
  if (state.sceneId === 'thresh:court' && fx.goto === 'thresh:thalia' && !state.flags[STAIRS_CLEARED]) {
    fx = { ...fx, goto: STAIRS, flag: { ...fx.flag, [STAIRS_TO]: 'thresh:thalia' } }
  }
  // After the Stairs, go to whichever Thalia the player was headed to (opening by default).
  if (state.sceneId === STAIRS && fx.goto === 'thresh:crucible-stairs') {
    const to = state.flags[STAIRS_TO]
    fx = { ...fx, goto: typeof to === 'string' && to ? to : fx.goto, unsetFlag: [...(fx.unsetFlag ?? []), STAIRS_TO] }
  }
  // v240: the Crosshaven winch. Each pull is its own seeded 50/50 (the pull count is in the salt), no cap on retries.
  if (fx.crankWinch) {
    const { crankWinch: _c, ...rest } = fx
    if (state.flags.crosshavenGateOpen || !state.flags.crosshavenCablesCut) return persist(state)
    const pulls = Number(state.flags.crosshavenPulls ?? 0)
    const opens = winchOpens(state, pulls)
    fx = opens
      ? { ...rest, flag: { ...rest.flag, crosshavenGateOpen: true, crosshavenPulls: pulls + 1 }, flash: CROSSHAVEN_GATE_OPENS }
      : { ...rest, health: (rest.health ?? 0) - 1, flag: { ...rest.flag, crosshavenPulls: pulls + 1 }, flash: CROSSHAVEN_CRANK_SLIPS }
  }
  // v242: the Courtyard scavenge. Three pulls shared by both buttons; each pull rolls the Rubble Pick loot, seeded on the pull count.
  if (fx.courtyardPull) {
    const { courtyardPull: how, ...rest } = fx
    const pulls = Number(state.flags.courtyardPulls ?? 0)
    if (pulls >= COURTYARD_PULLS) return persist({ ...state, flash: COURTYARD_CLEARED, updatedAt: Date.now() })
    const loot = courtyardLoot(state, pulls)
    const done = pulls + 1 >= COURTYARD_PULLS
    fx = {
      ...rest,
      add: { ...rest.add, [loot.item]: (rest.add?.[loot.item] ?? 0) + 1 },
      flag: { ...rest.flag, courtyardPulls: pulls + 1, ...(done ? { courtyardCleared: true } : {}) },
      // v243: at Cartel Heat 8 the meter can't climb, so the rip prints no Heat line (Jeramie, t1258u).
      flash: (how === 'slow' ? [COURTYARD_SLOW, RUBBLE_SAP, loot.line] : [COURTYARD_RIP, ...((state.heat.cartel ?? 0) >= 8 ? [] : [BARROW_CARTEL_1]), loot.line]).join('\n'),
    }
  }
  // v263: Chapter 4 rolls.
  if (fx.ch4) fx = chapterFourResolve(state, fx)
  if (fx.risk) {
    const { risk, ...rest } = fx
    const hit = hashRoll(state, 'risk') % risk.oneIn === 0
    fx = hit ? { ...rest, health: (rest.health ?? 0) - risk.health, flash: `${rest.flash ?? ''}\n\nHealth -${risk.health}.`.trimStart() } : rest
  }
  if (fx.bonusScrap) {
    const { bonusScrap, ...rest } = fx
    const hit = hashRoll(state, 'bonusScrap') % bonusScrap.oneIn === 0
    fx = hit ? { ...rest, add: { ...rest.add, scrap: (rest.add?.scrap ?? 0) + bonusScrap.scrap }, flash: `${rest.flash ?? ''}\n\n${bonusScrap.line}`.trimStart() } : rest
  }
  if (fx.travel) {
    const rest = { ...fx }
    delete rest.travel
    delete rest.goto
    const paid = applyEffect(state, rest)
    return travelTo(paid, fx.travel)
  }
  // Ossa's Knot worn: Strays who know her go easier. Every Stray Heat rise is one lighter.
  if (knotWorn(state) && (fx.heat?.strays ?? 0) > 0) {
    fx = {
      ...fx,
      heat: { ...fx.heat, strays: (fx.heat?.strays ?? 0) - 1 },
      flash: typeof fx.flash === 'string' ? `${fx.flash} ${KNOT_STRAYS_NOTE}` : fx.flash,
    }
  }
  if (fx.flag?.chipGamble && (state.items.overseer_chip ?? 0) > 0 && !state.flags.chipBluff) {
    const rare = (state.ticks * 17 + state.heat.cartel * 3 + 1) % 8 === 0
    const flag = { ...(fx.flag ?? {}) }
    delete flag.chipGamble
    const rest = { ...fx, flag }
    if (rare) {
      fx = {
        ...rest,
        heat: { cartel: -1 },
        flag: { ...(rest.flag ?? {}), chipBluff: true },
        flash:
          'The chip catches the light and, for once, the math believes you. He lets the moment pass. You are still in the tower. It will not work twice.',
      }
    } else {
      fx = {
        ...rest,
        remove: { ...(rest.remove ?? {}), overseer_chip: 1 },
        heat: { cartel: 3 },
        flag: { ...(rest.flag ?? {}), chipCaught: true },
        flash:
          'Caught. He takes the chip off you like it was never yours. Cartel Heat spikes. You are still standing in his tower, poorer and known.',
      }
    }
  }
  // Trading is roll-free: opening a vendor and every buy, sell, ask, or leave inside one adds no pressure,
  // and starts no hunt, fight, or Kaelen tick (like self-care). Authored Heat (a theft) still lands.
  const vendorBeat = isVendorScene(state.sceneId) || (!!fx.goto && isVendorScene(fx.goto))
  if (vendorBeat && fx.pressure) {
    fx = { ...fx }
    delete fx.pressure
  }
  // A second Approach rescue still pours the Drop, but the Heat only rose the first time.
  if (state.sceneId === 'crisis:maw' && state.flags.mawRescued && fx.heat) {
    fx = { ...fx, heat: undefined, flash: fx.flash?.replace(/ (Cartel|Seeker|Stray) Heat rises\./, '') }
  }
  const softened = softenCartel(state, fx)
  if (softened !== fx) fx = { ...softened, flash: fx.flash ? `${fx.flash} ${DISGUISE_SOFTEN_NOTE}` : DISGUISE_SOFTEN_NOTE }
  let dest = resolveDest(state, fx)
  // v268: getting up from Approach Dry after a Chapter 2 fall stays at the Approach, not the Rim hub.
  if (dest === 'maw:rim' && state.sceneId === 'crisis:maw' && stayOnChapterTwoApproach(state)) dest = CH2_ENTRY
  // v224: Jodi's tarp is once, on the shade-well leg, before she is the trader in the shade.
  const jodiOpen =
    state.door === 'outcast' &&
    !state.flags.jodi_removed &&
    !state.flags.jodiSap &&
    !state.flags.jodiStash &&
    !state.flags.jodiLeft &&
    !state.flags.jodiTurned
  if (jodiOpen && ((state.sceneId === 'spine:shade' && dest === 'spine:well') || (state.sceneId === 'spine:well' && dest === 'spine:shade'))) {
    fx = { ...fx, flag: { ...(fx.flag ?? {}), jodiLegTo: dest } }
    dest = 'spine:jodi-tarp'
  }
  // v222: a map hop cannot open a Chapter 3 beat the story has not opened.
  const mapHop = !!fx.mapWalk || (typeof fx.sap === 'number' && fx.sap < 0 && !fx.flag)
  if (dest && mapHop && ch3MapLocked(state, dest)) return persist({ ...state, flash: ROAD_NOT_NOW })
  let next = applyDelta(state, fx)
  next.flash = fx.flash
  if (state.sceneId === 'spine:jodi-tarp' && dest && state.flags.jodiLegTo) {
    dest = String(state.flags.jodiLegTo)
    const flags = { ...next.flags }
    delete flags.jodiLegTo
    next.flags = flags
  }
  // Every escape out of Camp-04 plays the storm beat first; the route's own line waits for the Hunger.
  const campEscape =
    !!fx.startChapter && dest === 'ch1:leave' && (state.hubId === 'camp04' || state.sceneId.startsWith('camp:'))
  // v195: out through Kaelen's grate, Jaxson catches you on the road before the leave.
  if (state.sceneId === 'ch1:storm' && dest === 'ch1:leave' && next.flags.kaelenEscape && !next.flags.jaxsonReunion) dest = 'ch1:p-reunion'
  if (campEscape) {
    dest = 'ch1:storm'
    next.flags = { ...next.flags, stormFlash: fx.flash ?? '' }
    next.flash = undefined
  } else if ((state.sceneId === 'ch1:storm' || state.sceneId === 'ch1:p-reunion') && dest === 'ch1:leave') {
    const held = state.flags.stormFlash
    const flags = { ...next.flags }
    delete flags.stormFlash
    next.flags = flags
    if (typeof held === 'string' && held) next.flash = [held, next.flash].filter(Boolean).join(' ')
  }
  if (fx.bagRetry) next = takeHeld(next)
  if (fx.bagLeave) {
    const flags = { ...next.flags }
    delete flags.bagHeld
    next.flags = flags
  }
  if (fx.resolveEncounter) {
    const result = resolveEncounter(state, fx.resolveEncounter, { cloak: fx.resolveEncounter === 'skip' && typeof fx.flag?.cloakSkipArea === 'string' })
    next = applyDelta(next, softenCartel(state, result.fx))
    if (result.fx.flag?.encounterGrip && !state.flags.encounterGrip) {
      next.flags = { ...next.flags, sandGripSeen: true, sandSignAt: next.ticks }
    }
    if (result.fx.flag?.ventLoot) next = applyDelta(next, { add: { ironwood_baton: 1 } })
    next.flash = result.flash
    if (result.fx.add?.vial_drop && (state.items.vial_empty ?? 0) > 0) {
      next = applyDelta(next, { remove: { vial_empty: 1 } })
    }
  }

  if (fx.startChapter) {
    next.chapterId = fx.startChapter
    next.hubId = null
    const leavingCamp = state.hubId === 'camp04' || state.sceneId.startsWith('camp:')
    next.flags = {
      ...next.flags,
      hungerLocked: true,
      hungerKnown: true,
      ...(leavingCamp
        ? {
            leftCamp: true,
            campLockdown: !!state.flags.guardDown,
            quietFence: !!state.flags.wireCut && !state.flags.guardDown,
            oilResentful: !state.flags.guardDown && !state.flags.jaxsonInside ? true : next.flags.oilResentful,
          }
        : {}),
    }
    if (next.items.oram_map || next.items.silas_tip || next.items.cache_map) {
      delete next.flags.cacheBlind
    }
    // A Strider readied at the paddock carries the first stretch of the Hunger.
    if (fx.startChapter === 'cache-run' && state.flags.striderReady && !state.flags.striderSpent) {
      next = applyDelta(next, { sap: STRIDER_READY_SAP, flag: { striderSpent: true } })
      next.flash = [next.flash, STRIDER_READY_FLASH].filter(Boolean).join(' ')
    }
  }
  if (fx.leaveHub) next.hubId = null
  if (fx.enterHub) {
    const hub = HUBS[fx.enterHub]
    if (hub) {
      next.hubId = hub.id
      const keep = !!fx.keepChapter || next.chapterId === 'into-the-maw' || next.chapterId === 'luminspire'
      if (!fx.startChapter && dest !== 'ch2:stub' && !keep) next.chapterId = null
    }
  }

  const arrivingLand =
    dest === 'ch1:land' ||
    dest === 'ch1:bargain' ||
    dest === 'ch1:flee' ||
    dest === 'ch1:false' ||
    dest === 'ch1:hollow'
  const destScene = dest ? getScene(dest) : null
  const recovering = sceneOf(state).kind === 'crisis' && next.sap > 0
  const sapCollapsed = next.sap <= 0
  const sapTravel = !!dest && dest !== state.sceneId
  const sapSpent = (fx.sap ?? 0) < 0
  const traderVisit = dest === 'roam:kaelen' || !!dest?.includes('kaelen')
  // The capture lands on the wagon, and Slip the Wagon is the stripped walk off it. Both are Sap 0 on purpose.
  const ch3Opening =
    (dest === 'ch3:wagon' && (!!fx.flag?.ch3Strip || state.sceneId === 'ch3:capture')) ||
    (state.sceneId === 'ch3:wagon' && dest === 'ch3:supply' && state.sap <= 0 && !state.flags.ch3TookSap)
  // Run's own Sap −2 can empty the vial. The strip still lands on the wagon; the hand rescue follows it.
  const captureSapOut = dest === 'ch3:wagon' && !!fx.flag?.ch3Strip && (fx.sap ?? 0) < 0 && next.sap <= 0
  const skipCrisis =
    // A button that does not travel and does not spend Sap (Buy, Sell, a look) never opens a rescue.
    (!sapTravel && !sapSpent) ||
    traderVisit ||
    !!fx.enterHub ||
    !!fx.startChapter ||
    arrivingLand ||
    destScene?.kind === 'crisis' ||
    // Last Fence: a 1-Sap walk on your last Sap arrives at 0; the rescue waits for the next step.
    state.sceneId === 'ch1:p-pipe' ||
    ch3Opening ||
    recovering

  if (dest) {
    next.flags = markMetOnLeave(state.sceneId, dest, next.flags)
    if (state.sceneId === 'maw:rim' && dest !== 'maw:rim') next.flags = { ...next.flags, rimRoadSeen: true }
    next.sceneId = dest
    if (dest !== state.sceneId && (next.flags.shopShelf || next.flags.rumorShelf)) {
      const flags = { ...next.flags }
      delete flags.shopShelf
      delete flags.rumorShelf
      next.flags = flags
    }
    if (dest !== state.sceneId && next.flags.hunterHere) {
      const flags = { ...next.flags }
      delete flags.hunterHere
      if (!facingSybella(dest)) delete flags.hunterFrom
      next.flags = flags
    }
    if (dest !== state.sceneId) {
      const flags = { ...next.flags }
      if (flags.encounterHere) {
        for (const k of ENCOUNTER_FLAGS) delete flags[k]
      }
      delete flags.encounterDone
      delete flags.encounterClash
      delete flags.encounterFlash
      next.flags = flags
    }
    if (
      dest.startsWith('camp:') &&
      dest !== 'camp:gate' &&
      // Already inside the wire (you forced the gate or were dragged in): walking the camp is not the gate again.
      !state.sceneId.startsWith('camp:') &&
      state.hubId !== 'camp04' &&
      state.flags.leftCamp &&
      state.flags.campLockdown &&
      !state.flags.quietFence
    ) {
      next.sceneId = 'camp:gate'
      next.flags = {
        ...next.flags,
        gateFrom: state.sceneId,
        // What the walk to the gate cost, and the scene's clock, so staying outside can put both back.
        gatePaid: Math.max(0, state.sap - next.sap),
        gateTicks: state.ticks,
        gateSteps: Number(state.flags.sceneSteps ?? 0),
        gateRested: !!state.flags.restedHere,
      }
      next.flash =
        'Lockdown. The gates are counted and the sabotage is still in their teeth. Walking in is a fight or a collar.'
      // v152: the gate can zap you on the way in: 1 in 3, and always at Health 3 or less. A Down, plus Cartel Heat +1.
      if (gateZaps(next)) {
        next.health = 0
        next.heat = { ...next.heat, cartel: Math.min(8, (next.heat.cartel ?? 0) + 1) }
        next.flags = { ...next.flags, gateZap: true }
      }
    }
  }

  if (next.flags.leaveGate) {
    const from = state.flags.gateFrom
    if (typeof from === 'string' && from && !from.startsWith('camp:') && hasScene(from)) {
      next.sceneId = from
      const back = getScene(from)
      if (back.hubId) next.hubId = back.hubId
    } else if (state.flags.chapter1Done || state.hubId === 'redmaw') {
      next.sceneId = 'maw:rim'
      next.hubId = 'redmaw'
    }
    // Stay outside: you get back only what the walk cost, and nothing here counts as a new visit.
    next.sap = next.sap + Number(state.flags.gatePaid ?? 0)
    const flags = { ...next.flags }
    delete flags.leaveGate
    next.flags = flags
  }

  if (next.flags.returnPass) {
    const from = state.flags.kaelenFrom
    if (typeof from === 'string' && from && from !== 'roam:kaelen' && hasScene(from)) {
      next.sceneId = from
      const back = getScene(from)
      if (back.hubId) next.hubId = back.hubId
      if (back.chapterId) next.chapterId = back.chapterId
    }
    const flags = { ...next.flags }
    delete flags.returnPass
    next.flags = flags
  }

  if (next.sceneId === 'ch1:hollow' && state.sceneId !== 'ch1:hollow') {
    next = spendValued(next)
  }
  if (next.flags.climax === 'false' && state.flags.climax !== 'false') {
    next = spendFalse(next)
  }
  if (next.flags.decoyNow && !state.flags.decoyNow) {
    next = spendFalse(next)
    const flags = { ...next.flags }
    delete flags.decoyNow
    next.flags = flags
  }

  // First time at the Maw Rim, in any door: Chapter One ends here. Saves already past the Rim skip it.
  if (
    next.sceneId === 'maw:rim' &&
    state.sceneId !== 'maw:rim' &&
    !next.flags.chapter1EndSeen &&
    !next.flags.rimRoadSeen &&
    !sapCollapsed
  ) {
    next.sceneId = CHAPTER_ONE_END
    next.flags = { ...next.flags, chapter1EndSeen: true }
  }

  const arrived = getScene(next.sceneId)
  if (arrived.hubId) next.hubId = arrived.hubId
  if (arrived.chapterId) {
    // Mid-chapter return walks through the Approach, a Chapter 2 scene. Chapter 3 must stay Chapter 3.
    const keepLumin = (state.chapterId === 'luminspire' || next.chapterId === 'luminspire') && (fx.keepChapter || !!state.flags.returnAt || !!next.flags.returnAt)
    if (!keepLumin) next.chapterId = arrived.chapterId
  }
  if (state.chapterId !== 'cache-run' && next.chapterId === 'cache-run' && !next.flags.cacheSnap) {
    next.flags = { ...next.flags, cacheSnap: cacheSnapOf(state), cacheFirst: next.sceneId }
  }

  const rescueAt = sapCollapsed && !skipCrisis && arrived.kind !== 'crisis' ? pickCrisis(next) : null
  const selfDrink = !!rescueAt && RESCUE_CRISES.has(rescueAt) && (next.items.vial_drop ?? 0) > 0
  const chapterThreeRescue = sapCollapsed && !skipCrisis && arrived.kind !== 'crisis' && (inChapterThree(next) || inChapterThree(state))
  if (selfDrink) {
    // Carrying a Drop: you drink it yourself before anyone has to find you.
    next.items = { ...next.items, vial_drop: (next.items.vial_drop ?? 0) - 1, vial_empty: (next.items.vial_empty ?? 0) + 1 }
    next.sap = 3
    next.flash = AUTO_DRINK_LINE
  } else if (chapterThreeRescue) {
    // Chapter 3 stays on the node. The hand comes off the live count. Ash's key flag is not rewritten.
    next = withCh3Checkpoint(next)
    if (handsLeft(next) <= 0) {
      next.sap = 0
      next.health = 0
      next.flash = undefined
      next.flags = { ...next.flags, downed: true, runOver: true, downedNote: RUN_OVER_SAP_NOTE }
    } else {
      const handsNow = handsLeft(next)
      next.hands = handsNow - 1
      const pay = (next.items.glints ?? 0) > 0 ? 'glints' : (next.items.scrap ?? 0) > 0 ? 'scrap' : null
      if (pay) {
        const left = (next.items[pay] ?? 0) - 1
        const items = { ...next.items }
        if (left <= 0) delete items[pay]
        else items[pay] = left
        next.items = items
      }
      next.sap = 3
      const paid = pay === 'glints' ? RESCUE_GLINT_LINE : pay === 'scrap' ? RESCUE_SCRAP_LINE : ''
      next.flash = [HAND_UP_LINE, paid].filter(Boolean).join('\n\n')
    }
  } else if (sapCollapsed && !skipCrisis && arrived.kind !== 'crisis' && handsLeft(next) <= 0) {
    // v148: no hand left for a rescue. The attempt ends here, at once (v176: three hands, three rescues).
    next.sap = 0
    next.health = 0
    next.flash = undefined
    next.flags = { ...next.flags, downed: true, runOver: true, downedNote: RUN_OVER_SAP_NOTE }
  } else if (sapCollapsed && !skipCrisis && arrived.kind !== 'crisis') {
    next.hands = handsLeft(next) - 1
    next.sap = 0
    next.flags = { ...next.flags, crisisFrom: state.sceneId }
    // The rescue tells it now. A result line from the act that emptied you (a skim, a walk) does not ride along.
    next.flash = undefined
    next.sceneId = pickCrisis(next)
    const c = getScene(next.sceneId)
    if (c.hubId) next.hubId = c.hubId
    // The Spine's first rescue is the free First Drop. Every later one costs a Glint or a scrap, like the other rescues.
    // v171: the later Spine rescue and a later Outcast Rim rescue are paid on their own rows.
    const ownCost = next.sceneId === 'crisis:spine-again' || (next.sceneId === 'crisis:maw' && next.door === 'outcast' && !!next.flags.outcastRescued)
    if (RESCUE_CRISES.has(next.sceneId) && !ownCost) {
      const pay = (next.items.glints ?? 0) > 0 ? 'glints' : (next.items.scrap ?? 0) > 0 ? 'scrap' : null
      if (pay) {
        next.items = { ...next.items, [pay]: (next.items[pay] ?? 0) - 1 }
        next.flash = pay === 'glints' ? RESCUE_GLINT_LINE : RESCUE_SCRAP_LINE
      }
    }
  }

  if (getScene(next.sceneId).kind === 'crisis' && next.flags.encounterHere) {
    const flags = { ...next.flags }
    const short = typeof flags.encounterFlash === 'string' ? flags.encounterFlash : next.flash
    for (const k of ENCOUNTER_FLAGS) delete flags[k]
    next.flags = flags
    if (short) next.flash = short
  }

  // A failed sneak or a road ambush opens a real fight on the ground you reached.
  if ((fx.sneak || fx.ambush) && getScene(next.sceneId).kind !== 'crisis' && !next.flags.encounterHere && !next.flags.downed && (next.health ?? 1) > 0) {
    if (fx.ambush) {
      next.flags = { ...next.flags, ...fightStartFlags(next, fx.ambush.kind as EncounterKind), encounterNoSkip: true }
      next.flash = fx.ambush.line
      // v203: Rig Guards after the Foreman: Overtime, on its own line.
      if (fx.ambush.kind === 'rigguard' && next.flags.foremanFought) next.flash = `${next.flash}\n\n${OVERTIME_LINE}`
    } else if (fx.sneak && sneakSpotted(next, sneakOdds(state, fx.sneak))) {
      next.flags = { ...next.flags, ...fightStartFlags(next, fx.sneak.kind as EncounterKind) }
      next.flash = fx.sneak.spotted
      // v205: Sable Varn's Heat Affinity. A spotted sneak draws more eyes.
      if (companionOf(state)?.id === 'sable') {
        next.heat = { ...next.heat, strays: Math.min(8, next.heat.strays + 1), seekers: Math.min(8, next.heat.seekers + 1) }
        next.flash = `${next.flash}\n\n${PARTY_LINES.sableHeat}`
      }
      // v200: a spotted sneak keeps nothing it would have taken.
      if (fx.sneak.forfeit) {
        const items = { ...next.items }
        for (const k of Object.keys(fx.add ?? {}) as (keyof typeof items)[]) {
          if (state.items[k] === undefined) delete items[k]
          else items[k] = state.items[k]
        }
        next.items = items
        for (const k of Object.keys(fx.flag ?? {})) {
          if (k in state.flags) next.flags[k] = state.flags[k]
          else delete next.flags[k]
        }
      }
    }
  }
  // Threshold lies at high Seeker Heat: seen through.
  if (fx.ruse && !next.flags.encounterHere && !next.flags.downed && (next.health ?? 1) > 0 && getScene(next.sceneId).kind !== 'crisis' && ruseSeen(state)) {
    // A seen-through dais lie fooled nobody: no 'wrong corridor' line later.
    if (next.flags.crucibleGuardFooled && fx.flag?.crucibleGuardFooled) {
      next.flags = { ...next.flags }
      delete next.flags.crucibleGuardFooled
    }
    if ((state.heat.seekers ?? 0) >= 8) {
      next.flags = { ...next.flags, ...fightStartFlags(next, 'courtguard'), encounterHp: 3 }
      next.flash = RUSE_FIGHT_LINE
    } else {
      next.heat = { ...next.heat, seekers: Math.min(8, (next.heat.seekers ?? 0) + 1) }
      next.flash = next.flash ? `${next.flash}\n\n${RUSE_HEAT_LINE}` : RUSE_HEAT_LINE
    }
  }
  next = markCartelNotice(state, next, fx)
  next = markStrayNotice(state, next, fx)
  if (next.sceneId === 'camp:sabotage' && state.sceneId !== 'camp:sabotage' && !next.flags.guardDown) {
    next.flags = { ...next.flags, ventPatrol: ventPatrolInPlace(next) }
  }

  // The Crucible wake and rig are one beat before the Court: they do not count toward the first hunt.
  const crucibleBeat = (state.sceneId === 'open:vessel' && next.sceneId === 'thresh:crucible-rig') || (state.sceneId === 'thresh:crucible-rig' && (next.sceneId === 'thresh:crucible-stairs' || next.sceneId === STAIRS)) || (state.sceneId === STAIRS && next.sceneId === 'thresh:crucible-stairs') || (state.sceneId === 'thresh:court-guard' && next.sceneId === 'thresh:court')
  const lingered = !fx.still && !vendorBeat && !crucibleBeat && ((fx.ticks ?? 0) > 0 || (fx.pressure ?? 0) > 0 || !!dest)
  const clearingHunt = !!state.flags.hunterHere && (!next.flags.hunterHere || !!fx.unsetFlag?.includes('hunterHere'))
  // v171: Valerius's node cooldown counts major node (hub) changes.
  if (next.hubId !== state.hubId && typeof next.flags.valeriusNodes === 'number') next.flags = { ...next.flags, valeriusNodes: next.flags.valeriusNodes + 1 }
  // Sybella's intercept scenes are their own beat: they never count toward a hunt or Heat coming due.
  const interceptBeat = facingSybella(state.sceneId) || facingSybella(next.sceneId)
  if (clearingHunt) {
    const keepFrom = facingSybella(next.sceneId)
    next.flags = { ...next.flags, huntQuiet: 0 }
    delete next.flags.hunterHere
    if (!keepFrom) delete next.flags.hunterFrom
  } else if (lingered && !next.flags.hunterHere && !next.flags.encounterHere && !interceptBeat) {
    const restart = HUNT_GROUND.has(state.sceneId) && next.sceneId !== state.sceneId
    const carried = restart ? 0 : Number(next.flags.huntQuiet ?? 0)
    next.flags = { ...next.flags, huntQuiet: carried + 1 }
    if (next.flags.valeriusRest) next.flags = { ...next.flags, valeriusQuiet: Number(next.flags.valeriusQuiet ?? 0) + 1 }
  }
  // A word or a deal with the person in front of you resolves before anything hunts you: a talk beat never
  // opens an interrupting hunt or road fight. The next beat on the new ground can.
  // Stepping off the End of Chapter One screen counts the same: nothing jumps you on the way back to the Rim.
  const talkBeat = getScene(state.sceneId).kind === 'talk' || state.sceneId === CHAPTER_ONE_END
  // Walking out of a talk scene to a place may roll a road fight, one exit in two (seeded). Hunts never fire on a talk beat.
  const talkWalkOut = getScene(state.sceneId).kind === 'talk' && !!dest && dest !== state.sceneId && getScene(next.sceneId).kind !== 'talk' && talkExitRoll(state)
  const interrupt = lingered && !clearingHunt && !talkBeat ? hunterScene(next, !!dest && dest !== state.sceneId) : null
  const fightBeat = !!fx.resolveEncounter || !!next.flags.encounterHere || !!fx.unsetFlag?.includes('encounterHere')
  const arrivedKind = getScene(next.sceneId).kind
  if (interrupt && !fightBeat && arrivedKind !== 'crisis' && arrivedKind !== 'talk' && arrivedKind !== 'ending') {
    const from = next.sceneId
    next.flash = undefined
    next.flags = {
      ...next.flags,
      hunterFrom: from,
      hunterAt: next.ticks,
      hunterHere: true,
      huntQuiet: 0,
      sybellaShadowed: from.startsWith('maw:') || next.hubId === 'redmaw' ? true : next.flags.sybellaShadowed,
      sybellaShadowStep: interrupt === 'maw:sybella-shadow' ? Number(next.flags.sceneSteps ?? 0) + (next.sceneId !== state.sceneId ? 1 : 0) : next.flags.sybellaShadowStep,
      metHandler: interrupt === 'camp:hunter' ? true : next.flags.metHandler,
      huntNoValerius: interrupt === 'camp:hunter' ? valeriusResting(next) || valeriusNodeCooling(next) : next.flags.huntNoValerius,
      valeriusNodes: interrupt === 'camp:hunter' && campHuntIsValerius({ ...next, flags: { ...next.flags, hunterHere: false } }) ? 0 : next.flags.valeriusNodes,
      valeriusCool: interrupt === 'camp:hunter' ? false : next.flags.valeriusCool,
      ...(interrupt === 'spine:hunter'
        ? {
            spineHunterKind: spineHunterKindAt(next.heat.strays),
            metCarapace: spineHunterKindAt(next.heat.strays) === 'carapace' ? true : next.flags.metCarapace,
          }
        : {}),
    }
  }

  const kindHere = getScene(next.sceneId).kind
  const place = kindHere === 'place' || kindHere === 'talk' || kindHere === 'story'
  if (next.sceneId === 'camp:kaelen' || next.sceneId === 'thresh:kaelen') {
    const hub = next.sceneId.startsWith('camp') ? 'camp04' : 'threshold'
    next.flags = { ...next.flags, kaelenHub: hub }
  }
  // You hear his name when you meet him. Before that he is "the trader".
  if (next.flags.kaelenIntroNow && state.flags.kaelenIntroNow) {
    const flags = { ...next.flags }
    delete flags.kaelenIntroNow
    next.flags = flags
  }
  // First meeting on any door: he says his name, even when the step that brought you set kaelenKnown.
  if ((next.sceneId === 'camp:kaelen' || next.sceneId === 'thresh:kaelen' || next.sceneId === 'roam:kaelen') && !state.flags.kaelenIntroSeen) {
    next.flags = { ...next.flags, kaelenKnown: true, kaelenIntroNow: true, kaelenIntroSeen: true }
  }
  // He stops at one roadside spot. Walk on without visiting and he is gone; he does not follow you scene to scene.
  // A new chapter (the Cache Run) leaves his stop behind too.
  if (next.flags.kaelenPassing && ((next.sceneId !== state.sceneId && next.sceneId !== 'roam:kaelen' && state.flags.kaelenPassing) || next.chapterId !== state.chapterId || next.chapterId === 'cache-run')) {
    const flags = { ...next.flags }
    delete flags.kaelenPassing
    next.flags = flags
  }
  if (
    lingered &&
    place &&
    next.chapterId !== 'cache-run' &&
    !kaelenHeld(next.sceneId) &&
    !next.flags.kaelenPassing &&
    !interruptActive(next) &&
    !next.sceneId.includes('kaelen') &&
    !next.flags.downed &&
    (next.health ?? 1) > 0
  ) {
    const gap = Number(next.flags.kaelenGap ?? 0) + 1
    if (gap >= KAELEN_APPEARANCE.gap && Number(next.flags.huntQuiet ?? 0) >= KAELEN_APPEARANCE.quietScenes) {
      next.flags = { ...next.flags, kaelenPassing: true, kaelenGap: 0, kaelenHub: next.hubId ?? next.flags.kaelenHub }
    } else {
      next.flags = { ...next.flags, kaelenGap: gap }
    }
  }
  if (next.flags.sybellaHunting && next.heat.cartel >= 6 && !next.flags.opposedHook) {
    next.flags = { ...next.flags, opposedHook: true, heardOpposed: true }
  }

  const traveled = !!dest && dest !== state.sceneId
  const firstWalk =
    !next.flags.roadFightSeen &&
    (next.chapterId === 'cache-run' || !!state.chapterId) &&
    (next.sceneId === 'ch1:p-pipe' || next.sceneId === 'ch1:o-noon' || next.sceneId === 'ch1:v-hymn')
  const keepBayLine = isBayScene(state.sceneId) && typeof fx.flash === 'string'
  const roamBeat = lingered && (next.sceneId === state.sceneId || traveled || !!fx.travel)
  if (
    roamBeat &&
    (!talkBeat || talkWalkOut) &&
    !keepBayLine &&
    !fightBeat &&
    !next.flags.hunterHere &&
    !clearingHunt &&
    // v187: the Sealed Way climb-back draws a road fight once, not every trip (no loot loop).
    !(state.sceneId === 'maw:hold' && state.flags.holdClimbed) &&
    (encounterGround(next) || !!fx.homeRoad) &&
    canEncounter(next, { traveled, firstWalk, homeRoad: !!fx.homeRoad })
  ) {
    const kind = pickEncounterKind(next)
    next.flash = undefined
    const fresh = { ...next.flags }
    for (const k of FIGHT_RESET) delete fresh[k]
    next.flags = { ...fresh, ...fightStartFlags(next, kind), roadFightSeen: true }
  } else if (firstWalk) {
    next.flags = { ...next.flags, roadFightSeen: true }
  }
  if (state.sceneId === 'maw:hold' && next.sceneId !== 'maw:hold' && !next.flags.holdClimbed) next.flags = { ...next.flags, holdClimbed: true }
  // Road hunters: the faction behind you sends someone down the road. One per run; ambushes ignore Health.
  const roadHunt = roadHunterKind(state, next)
  if (roadHunt) {
    next.flags = { ...next.flags, ...fightStartFlags(next, roadHunt.kind), encounterNoSkip: true, roadHuntDone: true, roadFightSeen: true }
    const carried = (state.sceneId === 'ch1:storm' || state.sceneId === 'ch1:p-reunion') && next.sceneId === 'ch1:leave' ? next.flash : undefined
    next.flash = [carried, roadHunt.line].filter(Boolean).join(' ')
  }
  // v203: the Turreted Skiff hunts Chapter Two Cartel ground at Cartel Heat 6+.
  const skiffHunt = !roadHunt ? ch2SkiffHunt(state, next) : null
  if (skiffHunt) {
    next.flags = { ...next.flags, ...fightStartFlags(next, skiffHunt.kind), encounterNoSkip: true, ch2SkiffDone: true }
    next.flash = skiffHunt.line
  }
  // Vessel's second road stop: one fixed runner, once per run, whatever came before. Ignores Health.
  const secondStop = !roadHunt ? secondStopRunner(state, next) : null
  if (secondStop) {
    next.flags = { ...next.flags, ...fightStartFlags(next, secondStop.kind), encounterNoSkip: true, secondStopDone: true, roadFightSeen: true }
    next.flash = secondStop.line
  } else if (roadHunt && next.sceneId === 'ch1:v-runners') {
    next.flags = { ...next.flags, secondStopDone: true }
  }
  // Stray Hunters: any door, Stray Heat 3+, a road arrival; once every few scenes, and there are always more.
  if (!roadHunt && strayHunterArrives(state, next)) {
    const hound = (next.heat.strays ?? 0) >= STRAY_HOUND_HEAT
    next.flags = { ...next.flags, strayHunterHere: true, strayHunterHound: hound, strayHuntStep: Number(next.flags.sceneSteps ?? 0) + (next.sceneId !== state.sceneId ? 1 : 0), fightQuiet: 0 }
    next.flash = undefined
  } else if (!roadHunt && !next.flags.strayHunterHere && boneWashTrade(state, next)) {
    next.flags = { ...next.flags, strayHunterHere: true, strayWashTrade: true, fightQuiet: 0 }
    next.flash = undefined
  }
  // Cutting your trail: a seeded roll loses them, or the fight opens here.
  if (fx.flag?.strayCut) {
    const flags = { ...next.flags }
    delete flags.strayCut
    next.flags = flags
    // v207: cutting your trail loses them. The Sap is the price.
    next.flash = STRAY_CUT_LINE
  }
  // Heat comes due: count fight-free danger scenes; any fight or hunt clears the count.
  if (next.flags.encounterHere || next.flags.hunterHere) {
    if (next.flags.fightQuiet) next.flags = { ...next.flags, fightQuiet: 0 }
  } else if (roamBeat && (!talkBeat || talkWalkOut) && !interceptBeat && !clearingHunt && encounterGround(next) && hubDanger(next) >= 1) {
    next.flags = { ...next.flags, fightQuiet: Number(next.flags.fightQuiet ?? 0) + 1 }
  }

  if (arrived.onEnter && next.sceneId === arrived.id && state.sceneId !== arrived.id && !next.flags.encounterHere && !next.flags.hunterHere) {
    next = applyDelta(next, arrived.onEnter)
  }

  // Outcast: the sand moves when he is hurt. Once, during a fight that leaves him at Health 1.
  const low = lowHealthSign(state, next)
  if (low && typeof next.flags.encounterClash === 'string' && next.flags.encounterClash) {
    next.flags = { ...next.flags, encounterClash: `${next.flags.encounterClash}\n\n${low}`, sandLowSeen: true, sandSignAt: next.ticks }
  }

  if ((state.health ?? 1) > 0 && (next.health ?? 1) <= 0 && !state.flags.downed) {
    let note = downedNote({ ...state, sceneId: next.sceneId, flags: next.flags, hubId: next.hubId })
    const kind = next.flags.encounterKind
    const sign = downedSign({ ...next, health: 0 })
    if (sign) note = `${note}\n\n${sign}`
    // Going down costs: half your scrap, rounded down and capped at DOWN_SCRAP_CAP, or a Drop when that would be nothing.
    // v264: a Choke pack-leader loss replaces that rule (exactly 1 Scrap if carried, nothing if not;
    // never a Drop, never "Scrap -0"), folded into the single existing Down line.
    {
      if (kind === 'packleader') {
        const had = next.items.scrap ?? 0
        if (had > 0) {
          const take = Math.min(AMBUSH_SCRAP, had)
          const left = had - take
          next = { ...next, items: { ...next.items, scrap: left } }
          const line = DOWN_SCRAP_LINE(take)
          note = `${note}\n\n${line}`
          next.flags = { ...next.flags, downLost: line }
        }
      } else {
        const loss = downLoss(next)
        if (loss) {
          const had = next.items[loss.item] ?? 0
          const left = Math.max(0, had - loss.n)
          next = { ...next, items: { ...next.items, [loss.item]: left } }
          const line = loss.item === 'scrap' ? DOWN_SCRAP_LINE(had - left) : loss.line
          note = `${note}\n\n${line}`
          next.flags = { ...next.flags, downLost: line }
        }
      }
    }
    const flags: FlagMap = { ...next.flags, downed: true, downedNote: note, ...(sign ? { sandDownSeen: true, sandSignAt: next.ticks } : {}) }
    // The fight card is cleared below; the wake still needs to know who put you down.
    if (typeof kind === 'string' && kind) flags.downedKind = kind
    for (const k of ENCOUNTER_FLAGS) delete flags[k]
    // v148: the hand is spent when you fall, so the save already counts it. Ossa's Knot is free.
    if (flags.runOver && typeof next.flags.downedNote === 'string') flags.downedNote = next.flags.downedNote
    if (!flags.runOver && !knotRescue({ ...next, flags })) {
      // v176: three hands, three rescues. A fall at 0 hands ends the attempt at once.
      if (handsLeft(next) > 0) next.hands = handsLeft(next) - 1
      else {
        flags.runOver = true
        flags.downedNote = RUN_OVER_NOTE
      }
    }
    next.flags = flags
    next.health = 0
    next.flash = undefined
  }

  next = disguiseArrival(state, next)
  // The Heard: footer is about this ground only. A new scene starts it empty.
  if (next.sceneId !== state.sceneId && next.recentVerbs?.length) next.recentVerbs = []
  // Walking off leaves anything the full bag could not take.
  if (next.sceneId !== state.sceneId && next.flags.bagHeld && !fx.bagRetry) {
    const flags = { ...next.flags }
    delete flags.bagHeld
    next.flags = flags
  }
  // The toll fight settles the toll only when it ends without running or going down.
  if (state.flags.mawTollFight && state.flags.encounterHere && !next.flags.encounterHere) {
    const flags = { ...next.flags }
    if (!state.flags.encounterFled && !next.flags.downed && (next.health ?? 1) > 0) {
      flags.mawTollDone = true
      // The diggers report it.
      next.heat = { ...next.heat, cartel: Math.min(8, (next.heat.cartel ?? 0) + 2) }
      next.flash = next.flash ? `${next.flash}\n\n${MAW_TOLL_WIN_HEAT}` : MAW_TOLL_WIN_HEAT
    }
    delete flags.mawTollFight
    next.flags = flags
  }
  // v166: Chapter Two upkeep (chapter, checkpoint, fights, drill clock).
  next = chapterTwoAfter(state, next, fx)
  next = chapterThreeAfter(state, next, fx)
  next = chapterFourAfter(state, next, fx)
  next = rubbleResolve(state, next, fx)
  if (fx.flag?.kaelenAsk) {
    const ask = kaelenAsk(state.flags)
    const flags = { ...next.flags }
    delete flags.kaelenAsk
    flags.kaelenRumorAt = ask.next
    next.flags = flags
    next.flash = ask.line
  }
  if (captureSapOut && next.sceneId === 'ch3:wagon' && !next.flags.downed && !next.flags.runOver) {
    next = rescueChapterThreeSap(next)
  }
  // v179: the Memory Siphon comes with Chapter Two (Continue at the End of Chapter One card, or the code), every door.
  // v187: keyed on chapter2Unlocked, not chapter1Done, so finishing Chapter One alone does not grant it.
  // v209: new weapons and armor land in an empty slot, so nobody walks into a fight barehanded.
  next = autoEquip(state, next)
  // v209: the Siphon is no longer handed out when Chapter Two opens; a chapter-code start still gets it (chapterTwoFromCode).
  // v203: chained fights. A Seeker Hound-Handler who called his pack, and the Foreman's escort, fight you as he falls.
  next = chainedFight(state, next)
  if (next.flags.encounterFled && !next.flags.encounterHere) {
    const flags = { ...next.flags }
    delete flags.encounterFled
    next.flags = flags
  }
  // Any Court Guard fight ends the Court payoffs (called off, sent down the wrong corridor).
  if (next.flags.encounterHere && next.flags.encounterKind === 'courtguard' && !next.flags.courtGuardFought) {
    next.flags = { ...next.flags, courtGuardFought: true }
  }
  // v175: a Court Guard fight on Threshold ground buys the same quiet as beating Valerius. He does not come straight back.
  if (next.flags.encounterHere && next.flags.encounterKind === 'courtguard' && !state.flags.encounterHere) {
    next.flags = { ...next.flags, guardCool: true }
  }
  // Killing a Stray Hunter: Stray Heat +1, on its own line. Running or going down does not count.
  if (state.flags.strayHuntFight && state.flags.encounterHere && !next.flags.encounterHere) {
    const flags = { ...next.flags }
    delete flags.strayHuntFight
    next.flags = flags
    if (!state.flags.encounterFled && !next.flags.downed && (next.health ?? 1) > 0) {
      next.heat = { ...next.heat, strays: Math.min(8, (next.heat.strays ?? 0) + 1) }
      // v224: the Bone Wash win already printed Heat and Scrap on the fight card.
      if (!state.flags.boneWashFight) next.flash = next.flash ? `${next.flash}\n\n${STRAY_KILL_LINE}` : STRAY_KILL_LINE
      delete next.flags.boneWashFight
      // v211: a beaten Stray Hunter stays beaten. Backing out of Murch's camp does not raise him again.
      if (next.chapterId === 'into-the-maw') next.flags = { ...next.flags, strayHunterBeaten: true }
    }
  }
  // The Maw toll is once a visit: leaving the Maw resets it.
  if (next.flags.mawTollDone && next.hubId !== 'redmaw') {
    const flags = { ...next.flags }
    delete flags.mawTollDone
    next.flags = flags
  }
  if (next.sceneId === 'spine:ridge' && state.sceneId !== 'spine:ridge') next.flags = { ...next.flags, ridgeVisits: Number(state.flags.ridgeVisits ?? 0) + 1 }
  // Scene steps: a walking count for cooldowns (Haul parts).
  if (next.sceneId !== state.sceneId) next.flags = { ...next.flags, sceneSteps: Number(next.flags.sceneSteps ?? 0) + 1 }
  // Once-a-visit flags clear when you walk off.
  if (next.sceneId !== state.sceneId && VISIT_FLAGS.some((k) => k in next.flags)) {
    const flags = { ...next.flags }
    for (const k of VISIT_FLAGS) delete flags[k]
    next.flags = flags
  }
  // Walking off the Lockdown Gate to where you came from is not a new scene: rest, search, and the scene count stay as they were.
  if (state.sceneId === 'camp:gate' && 'gateTicks' in state.flags && next.sceneId !== 'camp:gate') {
    const flags = { ...next.flags }
    if (next.sceneId === state.flags.gateFrom) {
      flags.sceneSteps = Number(state.flags.gateSteps ?? flags.sceneSteps ?? 0)
      if (state.flags.gateRested) flags.restedHere = true
      next.ticks = Number(state.flags.gateTicks)
    }
    for (const k of ['gatePaid', 'gateTicks', 'gateSteps', 'gateRested']) delete flags[k]
    next.flags = flags
  }
  // v205: Kelt's Runner's timer ticks on every scene change.
  next = keltStep(state, next)
  next = closingBeats(next, fx, !!dest)
  // The masked figure: a sighting on a new scene, or a hunt he stops.
  next = maskedPass(state, next, fx)
  next = fitBag(state, next)
  next = stripCellCloth(state, next)

  next.updatedAt = Date.now()
  return persist(next)
}

/** v144: Gear asks once before a discard. */
export const DISCARD_KEEP = 'Keep it'
export function discardAsk(state: GameState, id: ItemId, all = false): string {
  const def = ITEMS[id]
  const n = bagCount(state, id)
  return all && n > 1 ? `Discard the ${def?.name ?? id} ×${n}? They are gone for good.` : `Discard the ${def?.name ?? id}? It is gone for good.`
}

/** Drop one of something from the bag. Worn pieces come off in Gear first. */
export function dropItem(state: GameState, id: ItemId): GameState {
  const def = ITEMS[id]
  if (!def || !(state.items[id] ?? 0)) return persist({ ...state, flash: 'You do not have that to drop.' })
  if ((state.items[id] ?? 0) <= wornCount(state, id)) {
    return persist({ ...state, flash: `${def.name} is on your body. Unequip it before you drop it.` })
  }
  // v144: a discarded wrench is a choice, not the old bug: no free one back on the next load.
  const mark = id === 'wrench' && (state.items.wrench ?? 0) <= 1 ? { flag: { wrenchDiscarded: true } } : {}
  return applyEffect(state, { remove: { [id]: 1 }, ...mark, bagRetry: !!state.flags.bagHeld, flash: `You drop the ${def.name}.` })
}

/** Drop a whole stack (it frees its one bag slot). Worn pieces never stack. */
export function dropStack(state: GameState, id: ItemId): GameState {
  const def = ITEMS[id]
  const n = bagCount(state, id)
  if (!def || !n) return persist({ ...state, flash: 'You do not have that to drop.' })
  if (!bagStacks(id) || n === 1) return dropItem(state, id)
  return applyEffect(state, { remove: { [id]: n }, bagRetry: !!state.flags.bagHeld, flash: `You drop the ${def.name} ×${n}. One bag slot frees up.` })
}

/** Craft: stitch a Scav Pack from 3 scrap and 1 Sinew Cord. Carries 14. */
export function craftScavPack(state: GameState): GameState {
  if ((state.items.scav_pack ?? 0) > 0) return persist({ ...state, flash: 'You already have a Scav Pack.' })
  if (!canCraftScavPack(state)) return persist({ ...state, flash: `${SCAV_PACK_LOCKED}.` })
  return applyEffect(state, {
    remove: { scrap: SCAV_PACK_RECIPE.scrap, sinew_cord: SCAV_PACK_RECIPE.sinew_cord },
    add: { scav_pack: 1 },
    ticks: 1,
    flash: 'You bend the scrap into a frame and stitch canvas over it with the cord. Scav Pack: your bag now has 14 slots.',
  })
}

/** Tie Ossa's Knot through a Head Wrap: one head piece with both. Worn stays worn. */
export function canTieKnot(state: GameState): boolean {
  return (state.items.ossa_token ?? 0) > 0 && (state.items.head_wrap ?? 0) > 0
}

export function tieKnot(state: GameState): GameState {
  if (!canTieKnot(state)) return persist({ ...state, flash: `${KNOT_TIE_LOCKED}.` })
  const head = state.equipped?.head
  const wasWorn = head === 'ossa_token' || head === 'head_wrap'
  const equipped = { ...state.equipped }
  if (wasWorn) delete equipped.head
  const next = applyEffect(
    { ...state, equipped },
    {
      remove: { ossa_token: 1, head_wrap: 1 },
      add: { knotted_wrap: 1 },
      ticks: 1,
      flash: `You tie Ossa's Knot through the Head Wrap. Knotted Head Wrap: Shell 1, and everything the Knot does.${wasWorn ? ' You keep it on.' : ' Wear it in Gear.'}`,
    },
  )
  if (!wasWorn) return next
  return persist({ ...next, equipped: { ...next.equipped, head: 'knotted_wrap' } })
}

/** v160: can Varro plate this piece right now? Needs the piece, a Maw Plate, 3 scrap, 1 Sinew Cord and 3 Drops. */
export function canPlate(state: GameState, base: ItemId): boolean {
  if (!PLATING[base] || (state.items[base] ?? 0) < 1) return false
  return (Object.keys(PLATE_RECIPE) as (keyof typeof PLATE_RECIPE)[]).every((id) => (state.items[id] ?? 0) >= PLATE_RECIPE[id])
}

export const PLATE_DONE =
  '"Hold still. Hold the plate." Varro rivets it with a bone punch and the cord. "That is bone doing a job. Not a rude one."'

/** v160: one-to-one. The plate, the piece and the materials are spent; a worn piece stays worn as its plated self. */
export function platePiece(state: GameState, base: ItemId): GameState {
  const plated = PLATING[base]
  if (!plated || !canPlate(state, base)) return persist({ ...state, flash: PLATE_LOCKED })
  const slot = EQUIP_SLOTS.find((s) => state.equipped?.[s] === base)
  const equipped = { ...state.equipped }
  if (slot) delete equipped[slot]
  const next = applyEffect(
    { ...state, equipped },
    { remove: { ...PLATE_RECIPE, [base]: 1 }, add: { [plated]: 1 }, ticks: 1, flash: PLATE_DONE },
  )
  if (!slot) return next
  return persist({ ...next, equipped: { ...next.equipped, [slot]: plated } })
}

export function canCraftScavPack(state: GameState): boolean {
  return !(state.items.scav_pack ?? 0) && (state.items.scrap ?? 0) >= SCAV_PACK_RECIPE.scrap && (state.items.sinew_cord ?? 0) >= SCAV_PACK_RECIPE.sinew_cord
}

export const TOO_DRY_TO_WALK = 'You are too dry to walk that far. Drink a Drop, rest, or scavenge first.'

/** v140: in a fight, a hunt, a masked block or a Down you cannot walk, change gear, or read Rumors. The backpack and Help stay open. */
export function fightLocked(state: GameState): boolean {
  const f = state.flags
  return !!(f.encounterHere || f.hunterHere || f.strayHunterHere || f.maskedHere || f.downed || (state.health ?? 1) <= 0 || isPressureOverlay(state))
}

/** v184: in Chapter Two the Map never walks back to Chapter One ground. */
export const CH2_BACKTRACK = 'The upper wash is behind you. The descent only goes deeper.'
export function chapterTwoLocked(state: Pick<GameState, 'flags'>): boolean {
  return !!state.flags.ch2Started && !state.flags.chapter2Done
}

/** v270/v272: map walks that may spend the last Sap, like their scene buttons. */
export const BONE_WALK: ReadonlySet<string> = new Set(['ch4:under', 'ch4:lip', 'ch4:ruts', 'ch4:stack'])

export function travelTo(state: GameState, sceneId: string): GameState {
  return honest(state, travelToRaw(state, sceneId))
}

function travelToRaw(state: GameState, sceneId: string): GameState {
  if (state.sceneId === sceneId) return state
  // Early Chapter 3: the strip must stand. The upper wash stays behind you.
  if (state.chapterId === 'luminspire' && !state.flags.ch3Out && sceneId.startsWith('maw:')) {
    return persist({ ...state, flash: CH2_BACKTRACK })
  }
  if (ch3MapLocked(state, sceneId) || ch2MapLocked(state, sceneId) || ch4MapLocked(state, sceneId)) return persist({ ...state, flash: ROAD_NOT_NOW })
  // Mid-chapter at the Maw: the Lip and any unlisted pin stay shut. Reuse "Not now."
  // From a chapter sheet, a skip to Maw ground is still the upper-wash line.
  if ((chapterTwoLocked(state) || state.chapterId === 'luminspire') && sceneId.startsWith('maw:') && !mawPinOpen(state, sceneId)) {
    const row = visibleChoices(state).find((c) => c.effects?.goto === sceneId && isChoiceOn(state, c.enable))
    if (row) return applyEffect(state, row.effects)
    return persist({ ...state, flash: midChapterOnMaw(state) ? ROAD_NOT_NOW : CH2_BACKTRACK })
  }
  if ((chapterTwoLocked(state) || (state.chapterId === 'luminspire' && !!state.flags.ch3Out)) && !sceneId.startsWith('ch2:') && !sceneId.startsWith('ch3:') && !sceneId.startsWith('ch4:')) {
    // Mid-chapter at the Maw: walk only the allowed, already-seen pins.
    if (midChapterOnMaw(state) && mawPinOpen(state, sceneId)) {
      // fall through to the ordinary Maw walk
    } else {
      // A button on this screen that goes there (the two-leg road, a Back) still works.
      const row = visibleChoices(state).find((c) => c.effects?.goto === sceneId && isChoiceOn(state, c.enable))
      if (row) return applyEffect(state, row.effects)
      return persist({ ...state, flash: CH2_BACKTRACK })
    }
  }
  if (fightLocked(state)) return persist({ ...state, flash: ROAD_NOT_NOW })
  // The Bone Wash node on the Spine map is the road out: same as typing the road.
  if (sceneId === 'ch1:leave' && state.hubId && !state.chapterId && state.flags.chapter1Done) {
    // Chapter One is done: the Wash is the road back to the Maw, from the Hound Sign only.
    const road = roadChoice(state)
    if (road && isChoiceOn(state, road.enable)) return applyEffect(state, road.effects)
    return persist({ ...state, flash: road?.locked ?? HUNGER_BLOCKED })
  }
  if (sceneId === 'ch1:leave' && state.hubId && !state.chapterId) {
    const enabled = visibleChoices(state).filter((c) => isChoiceOn(state, c.enable))
    const fx = hungerCommandEffect(state, enabled)
    if (fx) return applyEffect(state, fx)
    return persist({ ...state, flash: hungerBlockedFor(ROADS[state.door].name) })
  }
  const gate = travelGate(state, sceneId)
  if (!gate.ok) {
    return persist({ ...state, flash: gate.reason })
  }
  if (gate.sap <= 0) {
    return applyEffect(state, { goto: sceneId, mapWalk: true })
  }
  // After one rescue on the Approach, a walk will not drain you into another.
  if (state.hubId === 'redmaw' && state.flags.mawRescued && state.sap <= gate.sap) {
    return persist({ ...state, flash: TOO_DRY_TO_WALK })
  }
  // v262: a climb never spends the last Sap.
  // v270: the bone road and the lip may be walked on the last Sap (Jeramie, t1374u).
  // v272: the cart ruts and where they end too (Jeramie, pt1383u).
  const boneWalk = BONE_WALK.has(state.sceneId) || BONE_WALK.has(sceneId)
  const climbTax = midChapterTrek(state) || !!chapterTwoHub(state)
  if (boneWalk && state.sap < gate.sap) {
    return persist({ ...state, flash: TOO_DRY_TO_WALK })
  }
  if (climbTax && !boneWalk && state.sap < gate.sap + 1) {
    return persist({ ...state, flash: TOO_DRY_TO_WALK })
  }
  const longClimb = isLongClimb(state.sceneId, sceneId)
  return applyEffect(state, {
    goto: sceneId,
    mapWalk: true,
    homeRoad: longClimb || undefined,
    sap: -gate.sap,
    ticks: 1,
    pressure: 1,
    flag: longClimb ? { huntQuiet: 0 } : undefined,
    flash:
      state.sap <= 2 || state.sap <= gate.sap
        ? 'The walk takes a Drop you do not have to spare.'
        : gate.sap >= 2
          ? 'The long way around. The ground charges you in Drops.'
          : undefined,
  })
}

/** Sap the readied runner saves on the first stretch of the Hunger. */
export const STRIDER_READY_SAP = 2
export const STRIDER_READY_FLASH = 'The readied runner takes the first stretch. Two Sap you did not spend.'

/** v228: a typed pour with no Pour button on this screen. The vial stays. */
export const POUR_NOWHERE = 'There is nothing here to pour into.'

function pourButton(state: GameState, said: string): Choice | null {
  const rows = visibleChoices(state).filter((c) => c.id === 'pour' || /^pour\b/i.test(c.label))
  if (!rows.length) return null
  if (rows.length === 1) return rows[0]
  return scoreChoiceText(said, rows)?.choice ?? rows[0]
}

/** Entering the False Vessel Cell takes the Vessel Cloth off the body and out of the bag. */
function stripCellCloth(state: GameState, next: GameState): GameState {
  if (next.sceneId !== 'thresh:cell' || state.sceneId === 'thresh:cell') return next
  const items = { ...next.items }
  const equipped = { ...(next.equipped ?? {}) }
  let changed = false
  if ((items.ceremonial_cloth ?? 0) > 0) {
    delete items.ceremonial_cloth
    changed = true
  }
  for (const slot of Object.keys(equipped) as (keyof typeof equipped)[]) {
    if (equipped[slot] === 'ceremonial_cloth') {
      delete equipped[slot]
      changed = true
    }
  }
  return changed ? { ...next, items, equipped } : next
}

export function drinkDrop(state: GameState): GameState {
  if (!(state.items.vial_drop ?? 0)) {
    return persist({ ...state, flash: NONE_TO_USE.vial_drop })
  }
  return applyEffect(state, {
    sap: 3,
    remove: { vial_drop: 1 },
    add: { vial_empty: 1 },
    ticks: 1,
    still: true,
    flash: 'The Drop hits like a nail of honey and heat. The vial is a dry throat again.',
  })
}

export const SALVE_FULL_HEALTH = 'You are not hurt. The salve stays in the tin.'
/** v265: approved label for the heal button, placed like Drink a Drop. */
export const BIND_SALVE_BUTTON = 'Bind a Resin Salve · +3 Health'

/** Same effect as the Gear sheet's Bind button. */
export const BIND_SALVE: Effect = {
  remove: { salve: 1 },
  health: 3,
  ticks: 1,
  still: true,
  flash: 'Resin salve on the cut. Health comes back a few pips. The tin is lighter.',
}

export function bindSalve(state: GameState): GameState {
  if (!(state.items.salve ?? 0)) {
    return persist({ ...state, flash: NONE_TO_USE.salve })
  }
  if ((state.health ?? HEALTH_MAX) >= (state.healthMax ?? HEALTH_MAX)) {
    return persist({ ...state, flash: SALVE_FULL_HEALTH })
  }
  return applyEffect(state, BIND_SALVE)
}

function withVerb(state: GameState, verb: string): GameState {
  const prev = state.recentVerbs ?? []
  const recentVerbs = [verb, ...prev.filter((v) => v !== verb)].slice(0, 4)
  return persist({ ...state, recentVerbs, updatedAt: Date.now() })
}

function verbLabel(tag: string): string {
  const t = tag.toLowerCase()
  if (t.includes('who')) return 'who is'
  if (t.includes('scaven')) return 'scavenge'
  if (t === 'look around' || t === 'look' || t === 'search') return 'look'
  return t
}

const NOTICE_OPTS = { vendor: (id: string) => isVendorScene(id), kind: (id: string) => getScene(id).kind as string }

export function noticeOn(state: GameState): boolean {
  return noticeGround(state, NOTICE_OPTS)
}

/** Searching the same area again and again: a growing chance the ground's faction notices. Resets when you leave. */
function scavengeNotice(before: GameState, next: GameState): GameState {
  const count = before.flags.scavArea === before.sceneId ? Number(before.flags.scavCount ?? 0) + 1 : 1
  next = { ...next, flags: { ...next.flags, scavArea: before.sceneId, scavCount: count } }
  if (!noticeOn(before)) return next
  const chance = Math.min(SCAVENGE_NOTICE_MAX, SCAVENGE_NOTICE_STEP * count)
  let h = (before.ticks * 2654435761 + count * 40503 + 977) >>> 0
  for (const ch of before.sceneId) h = Math.imul(h ^ ch.charCodeAt(0), 2246822519) >>> 0
  h ^= h >>> 15
  if (h % 100 >= chance) return next
  const f = noticeFaction(before)
  const line = noticeLine(before, 'scavenge')
  const out = { ...next, heat: { ...next.heat, [f]: Math.min(8, (next.heat[f] ?? 0) + 1) }, flash: next.flash ? `${next.flash}\n\n${line}` : line }
  return (before.heat[f] ?? 0) >= 8 ? noticeHunt(out) : out
}

/** Noticed with that faction's Heat already at 8: this ground's hunt comes now, talk scene or not. Ignores Health. */
/** v145: after you beat Valerius, the Camp-04 hunt waits this many quiet scenes, whatever the Heat. */
/** v152: the Lockdown Gate's shock-rail. Seeded like the road fights: 1 in 3, sure at Health 3 or less. */
export const GATE_ZAP_HEALTH = 3
export function gateZaps(state: Pick<GameState, 'health' | 'ticks' | 'sap' | 'pressure'>): boolean {
  if ((state.health ?? 0) <= GATE_ZAP_HEALTH) return true
  return Math.abs(state.ticks * 7 + state.sap * 3 + state.pressure * 5) % 3 === 0
}

export const VALERIUS_COOLDOWN = 10
export function valeriusCooling(state: Pick<GameState, 'flags'>): boolean {
  return !!state.flags.valeriusCool && Number(state.flags.huntQuiet ?? 0) < VALERIUS_COOLDOWN
}

/** v175: after a Court Guard fight, VALERIUS_COOLDOWN quiet scenes with no Threshold hunt. */
export function guardCooling(state: Pick<GameState, 'flags'>): boolean {
  return !!state.flags.guardCool && Number(state.flags.huntQuiet ?? 0) < VALERIUS_COOLDOWN
}

export function noticeHunt(state: GameState): GameState {
  if (state.flags.encounterHere || state.flags.hunterHere || state.flags.downed) return state
  if (getScene(state.sceneId).kind === 'crisis') return state
  // The Lockdown Gate is its own checkpoint scene: the Heat lands, but no hunt screen replaces it.
  if (state.sceneId === 'camp:gate') return state
  const maw = state.hubId === 'redmaw' || state.sceneId.startsWith('maw:')
  if (maw && Number(state.flags.sceneSteps ?? 0) - Number(state.flags.sybellaShadowStep ?? -99) < SYBELLA_GAP) return state
  if ((state.hubId === 'camp04' || state.sceneId.startsWith('camp:')) && valeriusCooling(state)) return state
  if ((state.hubId === 'threshold' || state.sceneId.startsWith('thresh:')) && guardCooling(state)) return state
  // v236: a notice at Stray Heat 8 on the Spine still waits out the 4-scene gap.
  if (spineGround(state) && Number(state.flags.huntQuiet ?? 0) < SPINE_TOP_HEAT_GAP) return state
  const flags = {
    ...state.flags,
    hunterHere: true,
    hunterFrom: state.sceneId,
    hunterAt: state.ticks,
    huntQuiet: 0,
    fightQuiet: 0,
    ...(maw ? { sybellaShadowed: true, sybellaShadowStep: Number(state.flags.sceneSteps ?? 0) } : {}),
    ...(state.hubId === 'camp04' ? { metHandler: true, huntNoValerius: valeriusResting(state) || valeriusNodeCooling(state), ...(campHuntIsValerius({ ...state, flags: { ...state.flags, hunterHere: false } }) ? { valeriusNodes: 0 } : {}) } : {}),
    ...(state.hubId === 'spine' ? { spineHunterKind: spineHunterKindAt(state.heat.strays), metCarapace: spineHunterKindAt(state.heat.strays) === 'carapace' ? true : state.flags.metCarapace } : {}),
  }
  const hunted = { ...state, flags }
  // Only grounds that have a hunt screen: never strand a screen with a hunt it cannot show.
  return isPressureOverlay(hunted) ? hunted : state
}

/**
 * Rushing or stalling, timed by the Play screen (visible, online time only) and rolled there.
 * At most +1 per scene from timing; never off danger ground.
 */
export function timingNotice(state: GameState, kind: 'rush' | 'stall'): GameState {
  return honest(state, timingNoticeRaw(state, kind))
}

function timingNoticeRaw(state: GameState, kind: 'rush' | 'stall'): GameState {
  if (!noticeOn(state) || state.flags.timingNoticeAt === state.sceneId) return state
  const f = noticeFaction(state)
  const line = noticeLine(state, kind)
  const out: GameState = {
    ...state,
    heat: { ...state.heat, [f]: Math.min(8, (state.heat[f] ?? 0) + 1) },
    flags: { ...state.flags, timingNoticeAt: state.sceneId },
    flash: state.flash ? `${state.flash}\n\n${line}` : line,
    updatedAt: Date.now(),
  }
  return persist((state.heat[f] ?? 0) >= 8 ? noticeHunt(out) : out)
}

export function scavenge(state: GameState): GameState {
  return honest(state, scavengeRaw(state))
}

function scavengeRaw(state: GameState): GameState {
  // v221: the Barrow cache replaces Scavenge. A typed scavenge does not loot or cool Heat.
  if (barrowScene(state)) {
    if (!barrowLooted(state)) return state
    return withVerb(persist({ ...state, flash: BARROW_EMPTY, updatedAt: Date.now() }), 'scavenge')
  }
  // applyDelta only — never applyEffect, never goto, never hunter/crisis relocate.
  const pinned = { sceneId: state.sceneId, hubId: state.hubId, chapterId: state.chapterId }
  // A hunt that cuts the search short: the search did not resolve. No loot, and the patch is not marked picked clean.
  const noticed = scavengeNotice(state, state)
  if (noticed.flags.hunterHere && !state.flags.hunterHere) {
    return withVerb(persist({ ...noticed, ...pinned, updatedAt: Date.now() }), 'scavenge')
  }
  let next = fitBag(state, applyScavenge(state))
  const warm = amberFindSign(state, (next.items.glints ?? 0) > (state.items.glints ?? 0))
  if (warm) next = { ...next, flash: `${next.flash ?? ''} ${warm}`.trim(), flags: { ...next.flags, amberWarmSeen: true, sandSignAt: next.ticks } }
  next = scavengeNotice(state, next)
  next = barrowCache(state, next)
  // v211: Hide Gloves, Shin Wraps and other road finds go on when their slot is empty.
  next = autoEquip(state, next)
  return withVerb(
    persist({
      ...next,
      ...pinned,
      updatedAt: Date.now(),
    }),
    'scavenge',
  )
}

export function drawResin(state: GameState): GameState {
  return persist({ ...applyDrawResin(state), updatedAt: Date.now() })
}

export function skim(state: GameState): GameState {
  if (state.flags[`skim:${state.sceneId}`]) {
    return persist({
      ...state,
      flash: 'This throat is already dry. You took what it would give. Heat remembers the taking.',
      updatedAt: Date.now(),
    })
  }
  const locked = skimLocked(state)
  if (locked) {
    return persist({ ...state, flash: locked, updatedAt: Date.now() })
  }
  if (!canSkim(state)) {
    return persist({
      ...state,
      flash: 'No drip here worth a hand. Find a vat, a vent, a well, a lip — or buy from Kaelen.',
      updatedAt: Date.now(),
    })
  }
  const heat = skimHeat(state)
  return withVerb(
    applyEffect(state, {
      add: { vial_drop: 1 },
      remove: (state.items.vial_empty ?? 0) > 0 ? { vial_empty: 1 } : undefined,
      sap: -1,
      heat,
      pressure: 2,
      ticks: 1,
      flag: { [`skim:${state.sceneId}`]: true, skimmed: true },
      flash: heat
        ? 'You skim a Drop the desert had not budgeted. Hands sticky. Someone here can trace it. Heat ticks. This is theft with a glass throat — not a crisis rescue.'
        : 'You skim a Drop off the Hollow Lip. Nobody from the Cartel, the Seekers, or the Strays is here to see it. No Heat.',
    }),
    'skim',
  )
}

/** A visible, enabled button the typed line clearly names (exact label/id or label substring). */
function strongButton(state: GameState, text: string): Choice | null {
  const enabledNow = visibleChoices(state).filter((c) => isChoiceOn(state, c.enable))
  const named = scoreChoiceText(text, enabledNow)
  return named && named.score >= STRONG_BUTTON ? named.choice : null
}

function tryCampSabotageJob(state: GameState, text: string): GameState | null {
  if (!campJobOpen(state) || !wantsCampSabotage(text)) return null
  if (sceneOf(state).kind === 'crisis') return null
  // A visible button that names this line wins (e.g. "Jaxson's inside job is still open" walks to him).
  const named = strongButton(state, text)
  if (named) return withVerb(applyEffect(state, named.effects), named.id)
  const stayWithKaelen = atKaelenInvoice(state)
  const atStation = atGuardStation(state)
  const going = wantsDoSabotage(text)
  if (state.flags.guardDown) {
    return withVerb(
      persist({
        ...state,
        flash: 'The station is already coughing. Bay. Hull. That was the job.',
        updatedAt: Date.now(),
      }),
      'sabotage',
    )
  }
  if (!state.flags.jaxsonInside && !planHeard(state)) {
    // You cannot take (or run) a plan you have not heard. With Jaxson, he explains it; elsewhere, a nudge.
    const withJaxson = ['camp:cages', 'camp:lean', 'camp:jaxson', 'camp:jaxson-drop'].includes(state.sceneId)
    if (withJaxson) {
      return withVerb(
        applyEffect(state, { ...HEAR_PLAN, flash: '"Easy," Jaxson says. "You have not heard the plan yet. Here it is."' }),
        'plan',
      )
    }
    return withVerb(
      persist({
        ...state,
        flash: 'You have no plan for the guard station yet. Jaxson, in the bunk next to yours in the pens, says he has one.',
        updatedAt: Date.now(),
      }),
      'plan',
    )
  }
  if (!state.flags.jaxsonInside) {
    let goto: string | undefined
    if (stayWithKaelen) goto = undefined
    else if (atStation && going) goto = 'camp:sabotage'
    else if (going) goto = 'camp:guard'
    else if (state.sceneId === 'camp:jaxson') goto = 'camp:lean'
    return withVerb(applyEffect(state, { ...TAKE_INSIDE_JOB, goto }), 'sabotage')
  }
  if (stayWithKaelen && !going) {
    return withVerb(
      persist({
        ...state,
        flash: 'The wrench is already yours. West steam-vent. Guard station. Map when you want the bolt.',
        updatedAt: Date.now(),
      }),
      'sabotage',
    )
  }
  const dest = atStation ? 'camp:sabotage' : 'camp:guard'
  return withVerb(
    applyEffect(state, {
      goto: dest,
      ticks: 1,
      flash:
        dest === 'camp:sabotage'
          ? 'West steam-vent. The wrench knows the bolt.'
          : 'The job is the west steam-vent on the guard station. You walk it.',
    }),
    'sabotage',
  )
}

const REST_SCENES = new Set(['camp:bay', 'camp:lean', 'camp:cages', 'maw:tuner', 'maw:stilt', 'spine:shade', 'thresh:cell'])

/** Phone keyboards: smart quotes, ellipsis, wrapping quotes, stray spaces. Read them as plain text. */
export function phoneText(text: string): string {
  return text
    .replace(/[’‘ʼ`´]/g, "'")
    .replace(/[“”„«»]/g, '"')
    .replace(/…/g, '...')
    .replace(/\u00a0/g, ' ')
    .replace(/^\s*["']+|["']+\s*$/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

const BARE_FIGHT = /^(?:i\s+)?(?:attack|fight|kill|stab|hit|punch|strike)(?:\s+(?:something|someone|anyone|anything|now|back))?$/
export const NOTHING_TO_FIGHT = 'Nothing here to fight.'
export const SHADOW_NO_FIGHT = 'She is a shadow, not a body. If you mean it, swing at the shadow.'

/** v240: 'cut the cables' / 'crank the drum' / 'open the gate' at the Fringe, while that button is up. */
function winchButton(state: GameState, said: string): Choice | null {
  if (state.sceneId === 'ch3:courtyard') {
    // v242: typed scavenge and walk lines at the Courtyard (the greyed rows answer with the cleared line).
    const rows = visibleChoices(state)
    const slow = rows.find((c) => c.id === 'clear-debris' || c.id === 'clear-debris-done')
    const rip = rows.find((c) => c.id === 'rip-wreckage' || c.id === 'rip-wreckage-done')
    if (rip && /\b(?:rip|tear|smash|wreck|bash)\b.*\b(?:wreckage|wreck|frames?|junk|debris|scaffolding)\b/.test(said)) return rip
    if (slow && /\b(?:clear|search|scavenge|sift|dig)\b.*\b(?:debris|wreckage|junk|yard|silt|frames?)\b/.test(said)) return slow
    return null
  }
  if (state.sceneId === 'ch3:junction') {
    // v242: 'follow the road' at the Junction.
    const road = visibleChoices(state).find((c) => c.id === 'follow-road' || c.id === 'follow-road-map')
    if (road && /\b(?:follow|take|walk|go|push)\b.*\b(?:old trade road|trade road|road|deeper)\b/.test(said) && !/\bback\b/.test(said)) return road
    return null
  }
  if (state.sceneId === 'ch3:gatehouse') {
    // v241: 'pry/open the footlocker' and 'search the guard/body' at the Gatehouse, while those buttons are up.
    const rows = visibleChoices(state)
    const pry = rows.find((c) => c.id === 'pry-footlocker')
    const guard = rows.find((c) => c.id === 'search-guard')
    if (pry && /\b(?:pry|open|force|break|crack)\b.*\b(?:footlocker|locker|chest|box|padlock|lock)\b/.test(said)) return pry
    if (guard && /\b(?:search|loot|check|frisk|rob)\b.*\b(?:guard|body|corpse|skeleton|pockets?|coat)\b/.test(said)) return guard
    return null
  }
  if (state.sceneId !== 'ch3:crosshaven') return null
  const rows = visibleChoices(state)
  const cut = rows.find((c) => c.id === 'cut-cables' || c.id === 'cut-cables-rough')
  const crank = rows.find((c) => c.id === 'crank-drum')
  if (cut && /\b(?:cut|slice|saw)\b.*\b(?:cables?|bindings?|ropes?|winch)\b/.test(said)) return cut
  const gate = /\b(?:crank|winch|drum)\b/.test(said) || /\b(?:open|lift|raise)\b.*\b(?:gates?|portcullis)\b/.test(said)
  if (gate) return crank ?? cut ?? null
  return null
}

export function interpret(state: GameState, raw: string): GameState {
  return honest(state, interpretRaw(state, raw))
}

function interpretRaw(state: GameState, raw: string): GameState {
  const text = phoneText(raw)
  const swap = recruitPendingOf(state)
  if (swap) {
    const hay = text.trim().toLowerCase()
    const keep = SWAP_KEEP(companionOf(state)!.name).toLowerCase()
    if (hay === 'swap' || hay === 'yes' || hay === 'take') return withVerb(applyEffect(state, { recruitSwap: true }), 'swap')
    if (hay === keep || hay === 'keep' || hay === 'no' || hay === 'stay') return withVerb(applyEffect(state, { recruitKeep: true }), 'keep')
    return withVerb(persist({ ...state, flash: swapConfirmText(state, swap) }), 'swap')
  }
  if (typeof state.flags.cachePending === 'string') {
    const hay = text.trim().toLowerCase()
    if (hay === 'stay' || hay === 'wait') return withVerb(applyEffect(state, { flag: { cacheStay: true } }), 'stay')
    if (hay === 'take the road' || hay === 'take' || hay === 'go') return withVerb(applyEffect(state, { cacheCommit: true }), 'road')
    return withVerb(persist({ ...state, flash: CACHE_CONFIRM }), 'road')
  }
  const scene = sceneOf(state)
  const bare = text.trim().toLowerCase()
  const said = bare === 'l' || /^l\s/.test(bare) ? bare.replace(/^l\b/, 'look') : bare
  // v240: typed winch lines at the Crosshaven Fringe are the Cut / Crank buttons (or their locked line).
  {
    const winch = winchButton(state, said)
    if (winch) {
      if (isChoiceOn(state, winch.enable)) return withVerb(applyEffect(state, winch.effects), winch.id)
      return withVerb(persist({ ...state, flash: winch.locked, updatedAt: Date.now() }), winch.id)
    }
  }
  // v166: the Chapter Two vault code. Only at the Chapter One end card or the Legacy box; anywhere else it does nothing.
  if (isChapterTwoCode(raw)) {
    if (state.sceneId === 'ch1:end') return applyEffect(state, chapterTwoUnlock())
    // v179: typed anywhere else, the code does what the title box does: a fresh run of this door at Chapter Two.
    return chapterTwoFromCode(state.door)
  }
  // v140: a typed travel phrase is read first, before any skip / run / ride guess. Locked (fight, hunt, Down, crisis, dry): it only answers.
  {
    const phrase = roadPhrase(state, text)
    if (phrase) {
      const road = roadFromText(state, text)
      if (!road) {
        const skip = phrase === 'maw' && midChapterTrek(state) && !state.sceneId.startsWith('maw:') && state.sceneId !== 'ch2:approach'
        return withVerb(persist({ ...state, flash: skip ? CH2_BACKTRACK : ROAD_NOT_NOW, updatedAt: Date.now() }), 'road')
      }
      if (!isChoiceOn(state, road.enable)) return withVerb(persist({ ...state, flash: road.locked, updatedAt: Date.now() }), 'road')
      return withVerb(applyEffect(state, road.effects), 'road')
    }
  }
  if (fightLocked(state) && isTravelText(state, text)) return withVerb(persist({ ...state, flash: ROAD_NOT_NOW, updatedAt: Date.now() }), 'road')
  // Sybella's shadow is not a body: a bare typed fight does not swing at it. The button does.
  if (isSybellaOverlay(state) && BARE_FIGHT.test(said)) {
    return withVerb(persist({ ...state, flash: SHADOW_NO_FIGHT, updatedAt: Date.now() }), 'fight')
  }
  // A bare typed 'fight' names no target: no hunt, no threat to whoever stands here.
  if (
    !state.flags.encounterHere &&
    !isPressureOverlay(state) &&
    BARE_FIGHT.test(said) &&
    !bareFightIsRoad(scene) &&
    !visibleChoices(state).some((c) => /\b(fight|attack|scrap)\b/i.test(c.label) && isChoiceOn(state, c.enable))
  ) {
    return withVerb(persist({ ...state, flash: NOTHING_TO_FIGHT, updatedAt: Date.now() }), 'fight')
  }
  // Typed rest is the Rest row (or the Wreck bench), with its cost and its once-a-scene lock.
  if (/^(?:rest|sit|sleep)(?:\s+(?:again|here|a while|on the bench))?$/.test(said) && !state.flags.encounterHere && !isPressureOverlay(state)) {
    const row = visibleChoices(state).find((c) => c.id === 'rest' || c.id === 'bench')
    if (row) {
      if (isChoiceOn(state, row.enable)) return withVerb(applyEffect(state, row.effects), 'rest')
      return withVerb(persist({ ...state, flash: row.locked ?? REST_DONE_LOCK, updatedAt: Date.now() }), 'rest')
    }
  }
  // Typed "go to X" walks to a named place on this sheet (hubMapOf, so Chapter 2 still works when hubId is empty); never the aimless run.
  const goTo = /^(?:go|walk|head|travel|move|run|return)\s+(?:back\s+)?(?:to|toward|towards|into)\s+(?:the\s+)?(.+)$/.exec(said)
  const sheet = hubMapOf(state)
  if (goTo && sheet && !state.flags.encounterHere && !isPressureOverlay(state) && !(atTheWire(state) && wantsFenceHoleBack(text)) && !visibleChoices(state).some((c) => c.label.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim() === said.replace(/[^a-z0-9 ]/g, '').trim())) {
    const want = goTo[1].replace(/[^a-z0-9' ]/g, '').trim()
    const nodes = sheet.nodes
    const exact = nodes.find((n) => [n.name, n.short, n.id].some((k) => k && k.toLowerCase() === want))
    const fuzzy = nodes
      .flatMap((n) =>
        [n.name, n.short]
          .filter((k): k is string => !!k && k.length >= 3 && want.length >= 3 && (want.includes(k.toLowerCase()) || k.toLowerCase().includes(want)))
          .map((k) => ({ n, len: k.length })),
      )
      .sort((a, b) => b.len - a.len)
    const node = exact ?? fuzzy[0]?.n
    if (node) {
      if (node.sceneId === state.sceneId) return persist({ ...state, flash: `You are already at ${node.name}.`, updatedAt: Date.now() })
      return travelTo(state, node.sceneId)
    }
  }
  // Kaelen passing: typed rumor or trade asks open his pack, roll-free, like the buttons.
  if (/\b(rumou?rs?|news|kaelen|trader|sifter|merchant)\b/.test(said)) {
    const row = visibleChoices(state).find((c) => c.id === (/\b(rumou?rs?|news|heard)\b/.test(said) ? 'kaelen-rumors' : 'kaelen-pass'))
    if (row) return applyEffect(state, row.effects)
  }
  if (bare === 'help' || bare === '?') {
    const labels = visibleChoices(state).map((c) => c.label)
    const face = isPressureOverlay(state)
      ? 'This interrupt is the whole ground. '
      : state.flags.encounterHere
        ? 'The fight is the whole ground. '
        : ''
    return withVerb(
      persist({
        ...state,
        flash: `${face}${helpText(state, labels)}\n\n${HELP_HINT}. Topics: ${HELP_TOPICS.map((t) => t.id).join(', ')}.`,
        updatedAt: Date.now(),
      }),
      'help',
    )
  }
  // help <topic> opens a card in the app; typed here it answers with the card text or the topic list.
  const asked = helpRoute(text)
  if (asked && asked.kind !== 'list') {
    const flash = asked.kind === 'topic' ? topicText(asked.topic) : asked.reply
    return withVerb(persist({ ...state, flash, updatedAt: Date.now() }), 'help')
  }
  if ((state.flags.downed || (state.health ?? 1) <= 0) && !/^(wake|up|stand|rise)$/.test(bare)) {
    return withVerb(
      persist({
        ...state,
        flash: 'You are down. Too hurt to fight. Take the hand that is offered.',
        updatedAt: Date.now(),
      }),
      'down',
    )
  }
  // v148: a typed get-up takes the same row as the button (a run over restores the chapter, never a free wake).
  if (state.flags.downed || (state.health ?? 1) <= 0) {
    const row = visibleChoices(state).find((c) => c.id === 'wake')
    if (row) return withVerb(applyEffect(state, row.effects), 'wake')
  }
  // Polite asks and plain questions: read the meaning before any verb guess can drink, buy, or steal.
  if (!state.flags.encounterHere && !isPressureOverlay(state)) {
    const ask = readAsk(text)
    if (ask?.kind === 'rewrite') return interpret(state, ask.text)
    if (ask) {
      const shown = visibleChoices(state)
      const ans = answerAsk(state, scene, ask, shown, (c) => isChoiceOn(state, c.enable), text)
      if (ans?.lookInstead) return interpret(state, 'look around')
      if (ans?.run) return withVerb(applyEffect(state, ans.run.effects), ans.verb)
      if (ans) return withVerb(persist({ ...state, flash: ans.flash, updatedAt: Date.now() }), ans.verb)
    }
  }

  // v228: "pour ..." is the Pour button, or a refusal. It runs before the global drink/drop rule,
  // so the word Drop cannot drink the vial, and "runners" cannot bolt.
  if (/^pour\b/.test(said)) {
    const pour = pourButton(state, said)
    if (pour) {
      if (isChoiceOn(state, pour.enable)) return withVerb(applyEffect(state, pour.effects), 'pour')
      return withVerb(persist({ ...state, flash: pour.locked ?? POUR_NOWHERE, updatedAt: Date.now() }), 'pour')
    }
    return withVerb(persist({ ...state, flash: POUR_NOWHERE, updatedAt: Date.now() }), 'pour')
  }

  // Using something you carry is inventory, not a shelf or a scene guess. Same result as the
  // on-screen Drink a Drop row and the Gear sheet's Drink / Bind buttons, on every screen.
  const consume = consumeAsk(text)
  if (consume) {
    const next = consume.item === 'salve' ? bindSalve(state) : drinkDrop(state)
    return withVerb(next, consume.verb)
  }

  // Outcast: the brand. Looking at it describes it; asking about it never gets the answer.
  const branded = brandReply(state, text)
  if (branded) return withVerb(persist({ ...state, flash: branded, updatedAt: Date.now() }), 'brand')

  // Outcast: hands, sand, amber. Plain sensory lines; the first of each is a sign, saved once.
  const touched = sandTouchReply(state, text)
  if (touched) {
    const flags = touched.flag ? { ...state.flags, ...touched.flag } : state.flags
    return withVerb(persist({ ...state, flags, flash: touched.flash, updatedAt: Date.now() }), 'look')
  }

  const who = matchPersonQuery(text, state)
  if (who === 'unknown') {
    return withVerb(
      persist({
        ...state,
        flash: 'You have not met them. The dunes can keep that name until you do.',
        updatedAt: Date.now(),
      }),
      'who is',
    )
  }
  if (who === 'ask') {
    return withVerb(
      persist({
        ...state,
        flash: 'Name someone in front of you, or someone you have already met.',
        updatedAt: Date.now(),
      }),
      'who is',
    )
  }
  if (who && isPressureOverlay(state)) {
    return withVerb(
      persist({
        ...state,
        flash: 'The one in front of you is the conversation. Talk, fight, bribe, or run.',
        updatedAt: Date.now(),
      }),
      'who is',
    )
  }
  if (who) {
    return withVerb(
      applyEffect(state, { flash: who.card, flag: { [who.metFlag]: true, [`asked:${who.id}`]: true } }),
      'who is',
    )
  }

  const job = tryCampSabotageJob(state, text)
  if (job) return job

  // The Wire's way home is the fence-hole to the Pens. Same row on the Wire and the rumor counter.
  if (atTheWire(state) && !state.flags.encounterHere && !isPressureOverlay(state) && wantsFenceHoleBack(text)) {
    if (!isChoiceOn(state, FENCE_HOLE_BACK.enable)) {
      return withVerb(persist({ ...state, flash: `${FENCE_HOLE_BACK.locked}.`, updatedAt: Date.now() }), 'pens')
    }
    return withVerb(applyEffect(state, FENCE_HOLE_BACK.effects), 'pens')
  }

  if (state.flags.encounterHere) {
    if ((state.health ?? 1) <= 0 && wantsEncounterFight(text)) {
      return withVerb(persist({ ...state, flash: 'Too hurt to fight.', updatedAt: Date.now() }), 'fight')
    }
    if (isEncounterResult(state)) {
      return withVerb(applyEffect(state, dismissEncounter(state)), 'on')
    }
    // Typed moves pick the same row as the buttons, so locks and reasons match.
    const typedMove = wantsEncounterPull(text)
      ? 'enc-pull'
      : wantsEncounterDeal(text)
        ? 'enc-deal'
        : wantsEncounterGuard(text)
          ? 'enc-guard'
          : wantsEncounterFeint(text)
            ? 'enc-feint'
            : wantsEncounterTrick(text)
              ? 'enc-trick'
              : wantsEncounterRun(text) && state.flags.encounterRound
                ? 'enc-run'
                : null
    if (typedMove) {
      const row = visibleChoices(state).find((c) => c.id === typedMove)
      if (row) {
        if (!isChoiceOn(state, row.enable)) {
          return withVerb(persist({ ...state, flash: `${row.locked ?? 'Not now'}.`.replace(/\.\.$/, '.'), updatedAt: Date.now() }), 'fight')
        }
        return withVerb(applyEffect(state, row.effects), typedMove.replace('enc-', ''))
      }
    }
    if (wantsEncounterFight(text)) {
      return withVerb(applyEffect(state, { resolveEncounter: 'fight', ticks: 1 }), 'fight')
    }
    if (state.flags.encounterRound && (wantsEncounterHide(text) || wantsEncounterSkip(text))) {
      return withVerb(
        persist({ ...state, flash: 'The fight has started. Run, or keep fighting.', updatedAt: Date.now() }),
        'fight',
      )
    }
    if (wantsEncounterHide(text) || wantsEncounterSkip(text)) {
      // Typed skips pay the same as the buttons.
      const rows = visibleChoices(state)
      const order = wantsEncounterHide(text) ? ['enc-cloak', 'enc-skip'] : ['enc-skip', 'enc-cloak']
      const row = order.map((id) => rows.find((c) => c.id === id)).find((c) => c && isChoiceOn(state, c.enable))
      const verb = wantsEncounterHide(text) ? 'hide' : 'skip'
      if (row) return withVerb(applyEffect(state, row.effects), verb)
      const shut = order.map((id) => rows.find((c) => c.id === id)).find(Boolean)
      return withVerb(persist({ ...state, flash: shut?.locked ?? 'No way past this one. Fight, or run.', updatedAt: Date.now() }), verb)
    }
    return withVerb(
      persist({ ...state, flash: 'The fight is the ground. Fight, or give the road.', updatedAt: Date.now() }),
      'fight',
    )
  }

  if (isPressureOverlay(state)) {
    const shown = visibleChoices(state).filter((c) => isChoiceOn(state, c.enable))
    // v158: a typed fight names the hunter who is actually here, before any fuzzy button match.
    const fightRow = campFightVerb(state, text)
    if (fightRow && isChoiceOn(state, fightRow.enable)) return withVerb(applyEffect(state, fightRow.effects), fightRow.id)
    const button = matchChoiceText(text, shown)
    if (button) return withVerb(applyEffect(state, button.effects), button.id)
    const pressed = pressureVerb(state, text)
    if (pressed && isChoiceOn(state, pressed.enable)) {
      return withVerb(applyEffect(state, pressed.effects), pressed.id)
    }
    const knockLook = classifyLook(said)
    if (knockLook?.kind === 'room') {
      return withVerb(persist({ ...state, flash: pressureLookFlash(state), updatedAt: Date.now() }), 'look')
    }
    if (knockLook?.kind === 'dir') {
      return withVerb(persist({ ...state, flash: directedLookFlash(state, knockLook.dir), updatedAt: Date.now() }), 'look')
    }
    if (knockLook) {
      return withVerb(
        persist({
          ...state,
          flash: 'The one in front of you is the conversation. The ground under them can wait.',
          updatedAt: Date.now(),
        }),
        'look',
      )
    }
    return withVerb(
      persist({
        ...state,
        flash: 'This interrupt is the ground. Talk, fight, bribe, run, or a card. The scene underneath can wait.',
        updatedAt: Date.now(),
      }),
      'try',
    )
  }

  if (/^(?:rest|sleep|lie low)$/.test(bare) && restCools(state)) {
    const row = visibleChoices(state).find((c) => c.id === 'rest')
    if (row) {
      if (!isChoiceOn(state, row.enable)) return withVerb(persist({ ...state, flash: row.locked, updatedAt: Date.now() }), 'rest')
      return withVerb(applyEffect(state, row.effects), 'rest')
    }
  }
  // v200 DRAFT: a scene's own Rest row (Dust-Eye's rest_dugout) answers its typed label.
  {
    const norm = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
    const own = visibleChoices(state).find((c) => (c.id === 'rest' || c.id === 'rest_dugout') && norm(c.label) === norm(bare))
    if (own && (state.sceneId === 'spine:dusteye' || state.sceneId === 'deep:shanty')) {
      if (!isChoiceOn(state, own.enable)) return withVerb(persist({ ...state, flash: own.locked, updatedAt: Date.now() }), 'rest')
      return withVerb(applyEffect(state, own.effects), 'rest')
    }
  }
  if (!/sinew.?bind/.test(bare) && /\b(rest|sleep|bind|bandage|heal)\b/.test(bare) && (REST_SCENES.has(state.sceneId) || (state.items.salve ?? 0) > 0)) {
    if ((state.items.salve ?? 0) > 0 && /\b(bind|bandage|salve|heal)\b/.test(bare)) {
      return withVerb(bindSalve(state), 'heal')
    }
    if (REST_SCENES.has(state.sceneId) && state.health < state.healthMax && state.sap > 0) {
      return withVerb(
        applyEffect(state, {
          health: 2,
          sap: -1,
          ticks: 1,
          flash: 'You sit until the cut stops arguing. Health returns a little. Sap pays for the hour.',
        }),
        'rest',
      )
    }
  }

  const aimed = classifyLook(said)
  if (aimed?.kind === 'room') {
    const labels = visibleChoices(state).map((c) => c.label)
    return withVerb(applyEffect(state, roomLookEffect(state, labels)), 'look')
  }
  if (aimed?.kind === 'dir') {
    return withVerb(persist({ ...state, flash: directedLookFlash(state, aimed.dir), updatedAt: Date.now() }), 'look')
  }
  if (aimed?.kind === 'target' && /^(?:my |your )?(?:gear|bag|pack|kit|self|myself|inventory|clothes|clothing)$/.test(aimed.target)) {
    return withVerb(persist({ ...state, flash: gearLookLine(state), updatedAt: Date.now() }), 'look')
  }
  if (/^tie (?:the |ossa'?s? )?knot\b/.test(said)) {
    return withVerb(tieKnot(state), 'craft')
  }
  if (/^(?:craft|stitch|make)(?: a)?(?: scav)? (?:pack|bag)$|^craft$/.test(said)) {
    return withVerb(craftScavPack(state), 'craft')
  }

  // A line that names a visible, enabled button is that button. Shelf and rumor guesses come after.
  {
    const named = strongButton(state, text)
    if (named) return withVerb(applyEffect(state, named.effects), named.id)
  }

  if (!isPressureOverlay(state)) {
    const shopHit = matchShopText(state, text)
    if (shopHit) {
      return withVerb(applyEffect(state, shopHit.effects), shopHit.verb)
    }

    const rumorHit = matchRumorText(state, text)
    if (rumorHit) {
      return withVerb(applyEffect(state, rumorHit.effects), rumorHit.verb)
    }
  }

  const shown = visibleChoices(state)
  const enabled = shown.filter((c) => isChoiceOn(state, c.enable))

  if (isHungerCommand(text, state.door, !!state.flags.chapter1Done)) {
    const fx = hungerCommandEffect(state, enabled)
    if (fx) return withVerb(applyEffect(state, fx), 'hunger')
    const named = enabled.filter((c) => /\b(?:hunger|gullet)\b/i.test(`${c.label} ${c.sub ?? ''}`))
    const namedHit = matchChoiceText(text, named)
    if (namedHit) return withVerb(applyEffect(state, namedHit.effects), namedHit.id)
    if (!state.flags.encounterHere && !isPressureOverlay(state)) {
      return withVerb(persist({ ...state, flash: state.flags.chapter1Done || state.hubId === 'redmaw' || state.chapterId ? HUNGER_BLOCKED : hungerBlockedFor(ROADS[state.door].name), updatedAt: Date.now() }), 'hunger')
    }
  }

  const button = matchChoiceText(text, enabled)
  if (button) {
    return withVerb(applyEffect(state, button.effects), button.id)
  }

  const compass = matchCompass(state, text)
  if (compass) {
    return withVerb(travelTo(state, compass.sceneId), `go ${compass.dir.toLowerCase()}`)
  }

  const pressed = pressureVerb(state, text)
  if (pressed) {
    return withVerb(applyEffect(state, pressed.effects), pressed.id)
  }

  if (/^(?:look(?: around)?|search|examine|inspect)\s+\S/.test(said)) {
    const look = offButton(state, text, scene, shown.map((c) => c.label))
    if (look) return withVerb(applyEffect(state, look.effects), look.verb)
  }

  const local = matchIntent(text, [...(scene.intents ?? []), ...talkIntentsFor(scene.id, state)], state)
  if (local) {
    return withVerb(applyEffect(state, { ...local.effects, flash: local.reply }), verbLabel(local.tags[0]))
  }

  const labels = shown.map((c) => c.label)
  const off = offButton(state, text, scene, labels)
  if (off) {
    return withVerb(applyEffect(state, off.effects), off.verb)
  }

  {
    const late = readLateAsk(text)
    const ans = late ? answerLate(state, scene, late, text) : null
    if (ans) return withVerb(persist({ ...state, flash: ans.flash, updatedAt: Date.now() }), ans.verb)
  }

  const hay = text.toLowerCase()
  const wantsScavenge = /\b(scavenge|forage|rummage|scrounge)\b/.test(hay)
  const wantsSkim = /\b(skim|tap|siphon)\b/.test(hay)
  const wantsMap = /\bmap\b/.test(hay)

  if (wantsScavenge) return scavenge(state)
  if (wantsSkim) return skim(state)
  if (wantsMap) {
    return withVerb(
      persist({
        ...state,
        flash: 'Map is the charcoal scrap beside Heat. Connected roads only. Each hop costs Sap.',
        updatedAt: Date.now(),
      }),
      'map',
    )
  }

  const global = matchIntent(text, GLOBAL_INTENTS, state)
  if (global) {
    const waitTags = new Set(['wait', 'rest', 'sleep', 'sit', 'pause'])
    if ((global.effects.sap ?? 0) < 0 && state.sap < 2 && global.tags.some((tag) => waitTags.has(tag))) {
      return withVerb(persist({ ...state, flash: SPARE_SAP_LOCK, updatedAt: Date.now() }), 'wait')
    }
    const escape = global.tags.includes('escape') && global.tags.includes('walk')
    if (escape && isRimDepartBeat(state)) {
      const fx = hungerCommandEffect(state, enabled)
      if (fx && isRimDepartCommand(text)) {
        return withVerb(applyEffect(state, fx), 'hunger')
      }
      const reply = fx ? RIM_HUNGER_OPEN : RIM_NOWHERE
      return withVerb(applyEffect(state, { ...global.effects, flash: reply }), verbLabel(global.tags[0]))
    }
    const reply = escape ? aimlessRunReply(hungerCommandEffect(state, enabled) != null) : global.reply
    return withVerb(applyEffect(state, { ...global.effects, flash: reply }), verbLabel(global.tags[0]))
  }
  const voiced = !scene.intentFallback && (scene.kind === 'talk' || !!scene.speaker)
  const fallback = scene.intentFallback ?? (voiced ? talkFallback(scene.id, scene.speaker, state.ticks, text) : null)
  if (fallback) {
    return withVerb(
      applyEffect(state, {
        ...(fallback.effects ?? {}),
        flash: voiced ? `${fallback.reply} ${hintLine(shown, (c) => isChoiceOn(state, c.enable))}` : fallback.reply,
        ticks: fallback.effects?.ticks ?? 1,
      }),
      'try',
    )
  }
  // No person, no match: the place answers, with a pointer at what works here.
  const voice = voiceOnScreen(state, scene)
  const ground = voice ? pickLine(voice.lines, state, text) : sceneVoice(scene, state, text)
  return withVerb(
    persist({
      ...state,
      ticks: state.ticks + 1,
      flash: `${ground} ${hintLine(shown, (c) => isChoiceOn(state, c.enable))}`,
      updatedAt: Date.now(),
    }),
    'try',
  )
}

function scopeDecoy(state: GameState, choices: ReturnType<typeof sceneOf>['choices']) {
  return choices.map((c) => {
    if (c.id !== 'false') return c
    const bits: string[] = []
    if ((state.items.scrap ?? 0) > 0) bits.push('scrap')
    if ((state.items.wrench ?? 0) > 0) bits.push('the wrench')
    if ((state.items.cache_map ?? 0) > 0 || (state.items.oram_map ?? 0) > 0) bits.push('a map')
    if (!bits.length) return c
    return { ...c, sub: `Throw ${bits.join(' or ')}. She still follows.` }
  })
}

export const DAIS_CLEAR = 'The dais is clear. You go up the steps into the Court.'

/** Waking after a fight closes that fight: you lost it, and the foe has gone. */
function fightLostWake(state: GameState): Effect {
  let fx = wakeEffect(state)
  // The Court Guard gone from the dais (beaten or moved on): you wake with the steps clear.
  if (state.sceneId === 'thresh:court-guard' && (state.flags.downedKind === 'courtguard' || state.flags.crucibleGuardBeaten) && !fx.goto) {
    fx = { ...fx, goto: 'thresh:court', flag: { ...(fx.flag ?? {}), courtGuardGone: true }, flash: fx.flash ? `${fx.flash} ${DAIS_CLEAR}` : DAIS_CLEAR }
  }
  const who = foeWho(state.flags.downedKind)
  if (!who || state.flags.downedWon) return { ...fx, unsetFlag: [...(fx.unsetFlag ?? []), 'downLost'] }
  const lost = `Fight lost. ${who} has moved on.`
  // v144: the Down screen already named what left the bag. Waking does not repeat it (it read as a second loss).
  return { ...fx, unsetFlag: [...(fx.unsetFlag ?? []), 'downLost'], flash: fx.flash ? `${lost} ${fx.flash}` : lost }
}

/** After Chapter One the escape routes are closed: nothing at home can start the Cache Run or its storm again. */
function noEscapeAfterChapterOne(state: GameState, rows: Choice[]): Choice[] {
  if (!state.flags.chapter1Done) return rows
  const kept = rows.filter((c) => !c.effects.startChapter)
  return kept.length ? kept : rows
}

/** v251: button subs drop a Heat line the meter can no longer take (at 8). Locked/needs text is untouched. */
export function visibleChoices(state: GameState): Choice[] {
  const rows = visibleChoicesUncapped(state)
  if (!['cartel', 'seekers', 'strays'].some((f) => (state.heat?.[f as 'cartel'] ?? 0) >= 8)) return rows
  return rows.map((c) => {
    if (!c.sub) return c
    const sub = capHeatSub(c.sub, state.heat)
    return sub === c.sub ? c : { ...c, sub }
  })
}

function visibleChoicesUncapped(state: GameState): Choice[] {
  const rows = partySwap(state, noEscapeAfterChapterOne(state, visibleChoicesRaw(state)))
  if (confirmPending(state) || state.flags.encounterHere || state.flags.downed) return rows
  if (state.chapterId === 'cache-run' && state.flags.cacheFirst === state.sceneId) {
    return [
      ...rows,
      { id: 'turn-back', label: TURN_BACK, sub: TURN_BACK_SUB, tone: 'quiet', effects: { cacheTurn: true } },
    ]
  }
  return rows
}

/** v205: one party slot. A recruit row says who it swaps out. */
function partySwap(state: GameState, rows: Choice[]): Choice[] {
  const mate = companionOf(state)
  if (!mate) return rows
  return rows.map((c) => (c.effects.recruit && c.effects.recruit !== mate.id ? { ...c, sub: [c.sub, PARTY_LINES.swaps(mate.name)].filter(Boolean).join(' ') } : c))
}

function visibleChoicesRaw(state: GameState): Choice[] {
  const swap = recruitPendingOf(state)
  if (swap) {
    return [
      { id: 'swap-take', label: SWAP_TAKE, tone: 'default', effects: { recruitSwap: true } },
      { id: 'swap-keep', label: SWAP_KEEP(companionOf(state)!.name), tone: 'quiet', effects: { recruitKeep: true } },
    ]
  }
  if (typeof state.flags.cachePending === 'string') {
    return [
      { id: 'cache-take', label: CACHE_TAKE, tone: 'hunger', effects: { cacheCommit: true } },
      { id: 'cache-stay', label: CACHE_STAY, tone: 'quiet', effects: { flag: { cacheStay: true } } },
    ]
  }
  if (state.flags.runOver) {
    return [{ id: 'wake', label: RUN_OVER_LABEL, sub: RUN_OVER_SUB, tone: 'quiet', effects: { restoreCheckpoint: true } }]
  }
  if (state.flags.downed || (state.health ?? 1) <= 0) {
    return [
      {
        id: 'wake',
        label: 'Take the hand. Get up.',
        sub: knotRescue(state) ? KNOT_FREE_SUB : HANDS_LEFT_SUB(handsLeft(state)),
        tone: 'quiet',
        effects: fightLostWake(state),
      },
      {
        id: 'too-hurt',
        label: 'Fight',
        locked: 'Too hurt to fight.',
        enable: { flag: '__no__' },
        tone: 'danger',
        effects: {},
      },
    ]
  }
  if (state.flags.encounterHere) {
    return encounterChoices(state)
  }
  if (isMaskedBlock(state)) return maskedChoices({ ambush: { kind: 'masked', line: MASKED_BLOCK_LINE }, still: true, ticks: 1 }, state)
  if (isStrayHunt(state)) {
    const kind: EncounterKind = state.flags.strayHunterHound ? 'strayhound' : 'strayhunter'
    return strayHuntChoices(state, { ambush: { kind, line: state.flags.strayHunterHound ? STRAY_HOUND_LINE : STRAY_ARRIVAL_LINE }, still: true, ticks: 1 })
  }
  const knock = pressureChoices(state)
  if (knock.length) return knock
  const bag = bagChoices(state)
  const authored = scopeDecoy(state, sceneOf(state).choices.filter((c) => check(c.show, state)))
  const rows = vendorFor(state.sceneId)
    ? shopChoices(state, authored).filter((c) => check(c.show, state))
    : isRumorCounter(state.sceneId)
      ? rumorChoices(state, authored).filter((c) => check(c.show, state))
      : authored
  // v245: Kaelen's and Varro's errands sit above the stall's own leave row.
  const giver = sideQuestGiverRows(state)
  // Only on the stall's root view (Buy / Sell showing), never inside a shelf.
  if (giver.length && rows.some((c) => c.id === 'shop-buy')) {
    const back = rows.findIndex((c) => c.id === 'back')
    rows.splice(back < 0 ? rows.length : back, 0, ...giver)
  }
  return withOssuaryRoad(state, [...barrowRows(state), ...bag, ...maskedPickup(state), ...maskedMarkRow(state), ...withRest(state, withKaelenPass(state, [...hymnSapLocks(state, mawToll(state, rows)), ...jobWalkRows(state), ...sideQuestWalkRows(state), ...heatReliefRows(state), ...campWalkRows(state, rows)]))])
}

/** v265/v267: Barrow scenes that keep their adjacent Walk rows after the trail-runner's map unfogs the sheet. */
export const RELAY_STRETCH = ['ch3:capture', 'ch3:trench', 'ch3:relay', 'ch3:siphon', 'ch3:wagon', 'ch3:supply', 'ch3:tent', 'ch3:crosshaven']

/** Camp-04 before the Overlook map: every map road is also a button, so the blank scrap never gates movement.
 * v219: the Spine and the Threshold too (their scraps stay blank until walked). Roads out of the hub stay on their own buttons. */
function campWalkRows(state: GameState, rows: Choice[]): Choice[] {
  if (getScene(state.sceneId, state.door).kind === 'ending') return []
  // v254: Chapter Two never walks back to Chapter One ground (v184). The v233 Red Maw fog must not add those rows.
  // v262: mid-chapter at the Maw, the allowed pins may still appear as walk rows.
  if (chapterTwoLocked(state) && !(midChapterOnMaw(state) && state.hubId === 'redmaw')) return []
  // v263: the Deep Cuts walk only by their own approved buttons (and the Map).
  if (state.hubId === 'deepcuts') return []
  const map = state.hubId ? HUB_MAPS[state.hubId] : undefined
  // v265: taking the trail-runner's map unfogs the Barrow sheet and used to drop every auto Walk row
  // in the Relay stretch (Capture / Trench / Relay / Siphon). Adjacent walks stay, same as while the
  // scrap is still drawing. Later Barrow ground keeps its authored buttons only (Causeway, Ossuary).
  // v267: the whole Relay stretch, down to Crosshaven: the Citadel Approach, the Supply Wagon, the Command Tent and the Fringe
  // lost their Walk rows the same way (the Approach was left with only Look around).
  const trailAfterMap = state.hubId === 'barrow' && RELAY_STRETCH.includes(state.sceneId)
  if (!map || (!fogged(state) && !trailAfterMap)) return []
  const here = map.sceneNode[state.sceneId] ?? map.nodes.find((n) => n.sceneId === state.sceneId)?.id
  if (!here) return []
  const has = new Set(rows.map((c) => c.effects?.goto ?? c.effects?.travel).filter(Boolean))
  const out: Choice[] = []
  for (const e of map.edges) {
    const other = e.a === here ? e.b : !e.oneWay && e.b === here ? e.a : null
    const to = other ? map.nodes.find((n) => n.id === other) : null
    if (!to || to.sceneId === state.sceneId || getScene(to.sceneId, state.door).hubId !== state.hubId) continue
    if (midChapterOnMaw(state) && !mawPinOpen(state, to.sceneId)) continue
    // An authored choice already walks there. A second Walk row would only repeat it.
    if (has.has(to.sceneId)) continue
    // v241: the Gatehouse has its own approved buttons ('Walk into the Gatehouse' / 'Back to the Fringe'); no auto Walk row.
    if (to.sceneId === 'ch3:gatehouse' || to.sceneId === 'ch3:courtyard' || to.sceneId === 'ch3:junction' || to.sceneId === 'ch3:rustvein' || to.sceneId === 'ch3:causeway' || to.sceneId === 'ch3:ossuary') continue
    const sap = e.sap ?? 1
    const locked = ch3MapLocked(state, to.sceneId)
    out.push({
      id: `walk-${to.id}`,
      label: `Walk to ${to.name}`,
      sub: sap ? `${sap} Sap.` : undefined,
      tone: 'quiet',
      ...(locked ? { enable: { flag: '__no__' }, locked: to.sceneId === 'ch3:wagon' ? WAGON_WALK_LOCK : ROAD_NOT_NOW } : {}),
      effects: { sap: -sap, goto: to.sceneId },
    })
  }
  return out
}

/** The Maw toll: diggers hold the rope down to the Fossil Ribs. Pay (more at higher Cartel Heat), slip past, or fight. Once a Maw visit. */
export const MAW_TOLL_WIN_HEAT = 'Cartel Heat +2.'
export const MAW_TOLL_LOCK = 'Needs: the diggers\' toll settled.'
export function mawTollPrice(state: GameState): number {
  return 2 + Math.floor((state.heat.cartel ?? 0) / 3)
}
function mawToll(state: GameState, rows: Choice[]): Choice[] {
  if (state.sceneId !== 'maw:ribs' || state.flags.mawTollDone || state.flags.ribOpen) return rows
  const price = mawTollPrice(state)
  const gated = rows.map((c) => (c.effects.goto && !c.effects.flag?.ribOpen ? c : { ...c, enable: { flag: '__toll__' }, locked: MAW_TOLL_LOCK }))
  return [
    {
      id: 'toll-pay',
      label: "Pay the diggers' toll",
      sub: `Scrap -${price}. They let you down to the ribs.`,
      enable: { itemMin: ['scrap', price] },
      locked: `Needs: ${price} scrap`,
      effects: { remove: { scrap: price }, flag: { mawTollDone: true }, ticks: 1, flash: `Scrap -${price}. A digger pockets it and steps off the rope. The ribs are yours to pick.` },
    },
    {
      id: 'toll-sneak',
      label: 'Slip down past the rope',
      sub: 'Costs 1 Sap. They may see you.',
      enable: { sapMin: 1 },
      locked: 'Needs: 1 Sap',
      effects: { sap: -1, ticks: 1, flag: { mawTollDone: true }, flash: 'You go down the far side of the rib, where the rope does not reach.', sneak: { odds: 4, kind: 'scavenger', spotted: 'A digger sees you on the rib. He wants his toll another way.' } },
    },
    {
      id: 'toll-fight',
      label: 'Fight past the toll',
      sub: 'A real fight. Health takes the hits.',
      tone: 'danger',
      enable: { healthMin: 1 },
      locked: 'Too hurt to fight.',
      effects: { ...beginEncounter(state, 'scavenger', 'The digger lets go of the rope and picks up a pick.'), flag: { ...beginEncounter(state, 'scavenger').flag, mawTollFight: true }, ticks: 1 },
    },
    ...gated,
  ]
}

/** Road beats whose 2-Sap walks lock under 2 Sap (hymn-road, Last Fence). */
const SAP_LOCK_ROADS = new Set(['ch1:v-hymn'])
export const HYMN_STAGGER_LABEL = 'Stagger on with what you have'
export const HYMN_STAGGER_SUB = 'Costs your last Sap.'

/** Hymn-road: the 2-Sap walks lock under 2 Sap. A last-Sap stagger keeps the road open (it empties you into the rescue). */
function hymnSapLocks(state: GameState, rows: Choice[]): Choice[] {
  if (!SAP_LOCK_ROADS.has(state.sceneId)) return rows
  const out = rows.map((c) => ((c.effects.sap ?? 0) <= -2 && !c.enable ? { ...c, enable: { sapMin: -(c.effects.sap ?? 0) }, locked: `Needs: ${-(c.effects.sap ?? 0)} Sap` } : c))
  if (state.sap >= 2) return out
  const lead = rows.find((c) => c.id === 'hymn') ?? rows.find((c) => (c.effects.sap ?? 0) <= -2 && c.effects.goto) ?? rows.find((c) => c.effects.goto)
  if (!lead?.effects.goto) return out
  return [...out, { id: 'stagger', label: HYMN_STAGGER_LABEL, sub: HYMN_STAGGER_SUB, tone: 'quiet', effects: { goto: lead.effects.goto, ticks: 1, sap: -1 } }]
}

/** Bag full: drop something to free a slot and take what is on the ground, or leave it. */
function bagChoices(state: GameState): Choice[] {
  const held = heldOf(state.flags)
  if (!Object.keys(held).length) return []
  const names = heldNames(held)
  const slots = `Bag ${bagLoad(state)}/${bagCap(state)} slots.`
  const rows: Choice[] = (Object.keys(state.items) as ItemId[])
    .filter((id) => bagUnits(state, id) > 0 && !bagFree(id))
    .map((id) => {
      // A stack frees its slot only when the whole stack goes.
      const n = bagStacks(id) ? bagCount(state, id) : 1
      const what = n > 1 ? `all ${n} ${ITEMS[id].name}` : `1 ${ITEMS[id].name}`
      return {
        id: `bag-drop-${id}`,
        label: `Drop ${what} to take the ${names}`,
        sub: `${slots} ${n > 1 ? 'The stack stays here.' : `The ${ITEMS[id].name} stays here.`}`,
        tone: 'quiet' as const,
        effects: { remove: { [id]: n }, bagRetry: true, flash: `You drop ${n > 1 ? `the ${ITEMS[id].name} ×${n}` : `the ${ITEMS[id].name}`} and pick up what fits.` },
      }
    })
  rows.push({
    id: 'bag-leave',
    label: `Leave the ${names}`,
    sub: 'It stays on the ground.',
    tone: 'quiet',
    effects: { bagLeave: true, flash: `You leave the ${names} where it lies.` },
  })
  return rows
}

export const REST_LINE = 'You sit in what shade there is and let the cut close a little. Health returns. Sap pays for it.'

/** Road and hub ground only: no fight, no trade, no Kaelen, not facing a hunter. */
/** v207: where Valerius waits. Rest is allowed here until he is beaten or the ribs come down. */
export const VALERIUS_FOOT = ['ch2:p-abyss', 'ch2:v-ribs', 'ch2:o-abyss']

export function restAllowed(state: GameState): boolean {
  const id = state.sceneId
  const sc = getScene(id)
  // v207: the Valerius foot of each route. Rest before the fight, so a 1-Health runner is not stuck going down.
  if (VALERIUS_FOOT.includes(id) && !state.flags.ch2Won_valerius && !state.flags.ribsCollapsed) {
    return !(state.flags.encounterHere || state.flags.hunterHere || state.flags.downed || Object.keys(heldOf(state.flags)).length)
  }
  // Hubs: place screens. The road (Cache Run): every walking beat, including the people met on it.
  if (sc.kind !== 'place' && !((sc.kind === 'story' || sc.kind === 'talk') && sc.chapterId === 'cache-run')) return false
  if (id.startsWith('open:') || id.startsWith('roam:') || id.startsWith('ch2:') || id.startsWith('ch3:') || id.startsWith('ch4:') || id === CHAPTER_ONE_END || id === 'ch1:sybella' || id === 'ch1:storm') return false
  if (id.includes('kaelen') || id === 'thresh:sift' || isVendorScene(id)) return false
  if (state.flags.encounterHere || state.flags.hunterHere || state.flags.downed || state.flags.kaelenIntroNow) return false
  if (state.flags.shopShelf || state.flags.rumorShelf) return false
  if (Object.keys(heldOf(state.flags)).length) return false
  return true
}

/** Rest: 1 Health for 1 Sap, as often as you can pay. Hidden at full Health; locked with no Sap. */
/** Haul parts: once, then not again until you have walked 4 scenes. */
export const HAUL_GAP = 4
export const HAUL_LOCK = 'He has nothing to haul yet. Come back after a few stops.'
export const HAULER_JOB_SUB = 'Costs sap. You get 3 scrap: the Hauler Pack carries more. The rig gets one bolt closer to finished.'
export const HAULER_JOB_LINE = 'Scrap +3. The Hauler Pack takes a second coil. A cut on your palm. The rig is one bolt less imaginary.'
export const REST_DONE_LOCK = 'Rested here already. Move on first.'

function withRest(state: GameState, rows: Choice[]): Choice[] {
  // The Wreck has its own bench: that is the rest there, once a scene, and nothing stacks on it.
  if (state.sceneId === 'maw:tuner') {
    const hauledAgo = Number(state.flags.sceneSteps ?? 0) - Number(state.flags.oilJobStep ?? -99)
    return rows.map((c) => {
      if (c.id === 'bench' && state.flags.restedHere) return { ...c, enable: { flag: '__never__' }, locked: REST_DONE_LOCK }
      if (c.id === 'job') {
        const packed = (state.items.hauler_pack ?? 0) > 0
        if (hauledAgo < HAUL_GAP) return { ...c, sub: packed ? HAULER_JOB_SUB : c.sub, enable: { flag: '__never__' }, locked: HAUL_LOCK }
        const fx = { ...c.effects, flag: { ...(c.effects.flag ?? {}), oilJobStep: Number(state.flags.sceneSteps ?? 0) } }
        // The Hauler Pack carries more parts: +1 scrap on each haul.
        if (packed) {
          return { ...c, sub: HAULER_JOB_SUB, effects: { ...fx, add: { ...(fx.add ?? {}), scrap: (fx.add?.scrap ?? 0) + 1 }, flash: HAULER_JOB_LINE } }
        }
        return { ...c, effects: fx }
      }
      return c
    })
  }
  // v223: a Prisoner rests only on the nodes that already allow it, including the Valerius foot. The stall is one of them, even though it also sells.
  const prisonerSafe =
    REST_SCENES.has(state.sceneId) ||
    (VALERIUS_FOOT.includes(state.sceneId) && !state.flags.ch2Won_valerius && !state.flags.ribsCollapsed)
  if (state.door === 'prisoner' && !prisonerSafe) return rows
  if (!restAllowed(state) && !(state.door === 'prisoner' && REST_SCENES.has(state.sceneId) && isVendorScene(state.sceneId))) return rows
  const hurt = (state.health ?? HEALTH_MAX) < (state.healthMax ?? HEALTH_MAX)
  // v139: at a home camp, resting also lowers the home faction's Heat by 1, once every few scenes.
  const cool = restCools(state)
  if (!hurt && !cool) return rows
  if (cool) {
    const line = restCoolLine(state, cool)
    return [
      ...rows,
      {
        id: 'rest',
        label: 'Rest',
        sub: hurt ? '+2 Health, Heat -1. Costs 1 Sap. Heat drops once every 4 scenes.' : 'Heat -1. Costs 1 Sap. Heat drops once every 4 scenes.',
        tone: 'quiet',
        enable: state.flags.restedHere ? { flag: '__never__' } : { sapMin: 2 },
        locked: state.flags.restedHere ? REST_DONE_LOCK : SPARE_SAP_LOCK,
        effects: {
          health: hurt ? 2 : undefined,
          sap: -1,
          still: true,
          pressure: 1,
          heat: { [cool]: -1 },
          flag: { restedHere: true, restHeatStep: Number(state.flags.sceneSteps ?? 0) },
          flash: hurt ? `${REST_LINE}\n\n${line}` : line,
        },
      },
    ]
  }
  return [
    ...rows,
    {
      id: 'rest',
      label: 'Rest',
      sub: '+2 Health. Costs 1 Sap. Once a scene.',
      tone: 'quiet',
      // Resting on your last Sap would empty you into the collapse, so it takes 2.
      enable: state.flags.restedHere ? { flag: '__never__' } : { sapMin: 2 },
      locked: state.flags.restedHere ? REST_DONE_LOCK : SPARE_SAP_LOCK,
      effects: { health: 2, sap: -1, still: true, flag: { restedHere: true }, flash: REST_LINE },
    },
  ]
}

function withKaelenPass(state: GameState, rows: Choice[]): Choice[] {
  if (!state.flags.kaelenPassing || state.sceneId === 'roam:kaelen' || state.sceneId === 'ch1:storm' || kaelenHeld(state.sceneId)) return rows
  if (interruptActive(state)) return rows
  const k = getScene(state.sceneId).kind
  if (k === 'crisis' || k === 'ending') return rows
  const known = kaelenNamed(state.flags)
  const visit = {
    goto: 'roam:kaelen',
    unsetFlag: ['kaelenPassing'],
    flag: { kaelenFrom: state.sceneId, kaelenKnown: true, metKaelen: true },
    ticks: 1,
  }
  return [
    ...rows,
    {
      id: 'kaelen-pass',
      label: known ? 'Kaelen the Sifter has stopped' : 'A trader has stopped',
      sub: 'His pack. A rumor from the last road. He will not stay.',
      effects: visit,
    },
    {
      id: 'kaelen-rumors',
      label: known ? 'Ask Kaelen about rumors' : 'Ask the trader about rumors',
      sub: 'What he heard on the last road.',
      effects: { ...visit, flag: { ...visit.flag, heardKallik: true }, flash: state.flags.heardKallik ? KAELEN_NO_NEW_RUMOR : KAELEN_ROAD_RUMOR },
    },
  ]
}

export function isChoiceOn(state: GameState, cond: import('./types').Cond | undefined) {
  return check(cond, state)
}

export function heatTone(n: number): 'cool' | 'warm' | 'hot' {
  if (n >= 5) return 'hot'
  if (n >= 3) return 'warm'
  return 'cool'
}

export function sapLabel(n: number): string {
  if (n <= 0) return 'Empty'
  if (n <= 2) return 'Thin'
  if (n <= 4) return 'Holding'
  if (n <= 6) return 'Warm'
  return 'Full'
}

export { healthLabel } from './encounter'

const SLOT_ON: Record<EquipSlot, string> = {
  head: 'on your head',
  armor: 'on the body',
  legs: 'on your legs',
  hands: 'on your hands',
  cloak: 'over your shoulders',
  garment: 'worn',
  weapon: 'in the main hand',
  offhand: 'in the off hand',
}

const SLOT_OFF: Record<EquipSlot, string> = {
  head: 'The head is bare.',
  armor: 'Bare shoulders.',
  legs: 'Bare legs.',
  hands: 'Bare hands.',
  cloak: 'The cloak comes off.',
  garment: 'The garment comes off.',
  weapon: 'Empty hand.',
  offhand: 'The off hand is empty.',
}

/** Why a piece cannot go in a slot right now, or null if it can. */
export function equipBlock(state: GameState, id: ItemId, slot: EquipSlot): string | null {
  if (fightLocked(state)) return ROAD_NOT_NOW
  const def = ITEMS[id]
  if (!def?.slot) return 'That does not wear. Carry it.'
  if (!(state.items[id] ?? 0)) return 'You do not have it to equip.'
  const held = state.equipped?.weapon
  if (slot === 'offhand' && held && ITEMS[held]?.twoHanded) return `${ITEMS[held].name} takes both hands.`
  if (!slotsFor(id).includes(slot)) {
    if (def.twoHanded && slot === 'offhand') return `${def.name} takes both hands.`
    if (slot === 'weapon' && def.offhand === 'shield') return 'A shield goes in the Off hand.'
    if (slot === 'offhand') return 'The Off hand takes a short blade, a club, or a shield.'
    return `${def.name} goes in the ${SLOT_LABEL[def.slot]} slot.`
  }
  // v214: your only one in the other hand is moved across by equipItem, not blocked.
  return null
}

export function equipItem(state: GameState, id: ItemId, slot?: EquipSlot): GameState {
  const def = ITEMS[id]
  const to = slot ?? slotsFor(id)[0]
  const block = to ? equipBlock(state, id, to) : 'That does not wear. Carry it.'
  if (block || !to || !def) return persist({ ...state, flash: block ?? 'That does not wear. Carry it.' })
  const equipped = { ...(state.equipped ?? {}), [to]: id }
  // v214: your only one already in the other hand moves across (Shock Baton from Off hand to Main hand).
  const other: EquipSlot | null = to === 'weapon' ? 'offhand' : to === 'offhand' ? 'weapon' : null
  if (other && equipped[other] === id && (state.items[id] ?? 0) < 2) delete equipped[other]
  let flash = `${def.name} ${SLOT_ON[to]}.`
  if (to === 'weapon' && def.twoHanded) {
    const cleared = !!equipped.offhand
    if (equipped.offhand) delete equipped.offhand
    flash = cleared
      ? `${def.name} in the main hand. Two-handed. The off hand comes clear.`
      : `${def.name} in the main hand. Two-handed.`
  }
  return persist({
    ...state,
    equipped,
    flash,
    updatedAt: Date.now(),
  })
}

const AUTO_SLOTS: readonly EquipSlot[] = ['weapon', 'armor', 'head', 'legs', 'hands', 'cloak', 'garment', 'offhand']
/** v209, v210 all slots: a piece just gained goes on if its slot is empty. Bonus lines and the Strike/Shell rows are untouched. */
function autoEquip(state: GameState, next: GameState): GameState {
  let equipped = next.equipped ?? {}
  let changed = false
  for (const [id, n] of Object.entries(next.items) as [ItemId, number | undefined][]) {
    if ((n ?? 0) <= (state.items[id] ?? 0)) continue
    // v211: a piece with two slots (Blood Shiv: Main hand or Off hand) takes the first empty one.
    const to = slotsFor(id).find((sl) => AUTO_SLOTS.includes(sl) && !equipped[sl])
    if (!to) continue
    if (Object.values(equipped).includes(id) && (n ?? 0) < 2) continue
    equipped = { ...equipped, [to]: id }
    if (to === 'weapon' && ITEMS[id]?.twoHanded && equipped.offhand) {
      const cleared = { ...equipped }
      delete cleared.offhand
      equipped = cleared
    }
    changed = true
  }
  return changed ? { ...next, equipped } : next
}

export function unequipSlot(state: GameState, slot: EquipSlot): GameState {
  if (fightLocked(state)) return persist({ ...state, flash: ROAD_NOT_NOW })
  const equipped = { ...(state.equipped ?? {}) }
  delete equipped[slot]
  return persist({
    ...state,
    equipped,
    flash: SLOT_OFF[slot],
    updatedAt: Date.now(),
  })
}

export { HUBS, DOORS, check, clamp, travelGate, canScavenge, canSkim }

/** v203: the next fight in a chain opens when a won card closes. Running or going down ends the chain. */
function chainedFight(state: GameState, next: GameState): GameState {
  if (!state.flags.encounterHere || next.flags.encounterHere) return next
  if (state.flags.encounterFled || next.flags.downed || (next.health ?? 1) <= 0) return next
  const kind = state.flags.encounterKind
  const chain: { kind: EncounterKind; line: string } | null =
    (kind === 'seekerhandler' || kind === 'handler') && state.flags.packCalled
      ? { kind: 'packhound', line: PACK_HOUND_LINE }
      : kind === 'foreman'
        ? { kind: 'rigguard', line: `${RIG_GUARDS_LINE}\n\n${OVERTIME_LINE}` }
        : null
  if (!chain) return next
  const flags = { ...next.flags, ...fightStartFlags(next, chain.kind), encounterNoSkip: true, packCartel: kind === 'handler' }
  return { ...next, flags, flash: next.flash ? `${next.flash}\n\n${chain.line}` : chain.line }
}
