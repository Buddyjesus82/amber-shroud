import { ITEMS } from './content/catalog'
import { applyDelta } from './logic'
import { bagCap, bagFits, bagLoad } from './kit'
import type { Faction, GameState, ItemId } from './types'

const SKIM_SCENES = new Set([
  'camp:vents',
  'camp:vats',
  'camp:yard',
  'spine:well',
  'thresh:paddock',
  'maw:lip',
])

function sceneOf(state: GameState) {
  return state.sceneId
}

function seed(state: GameState): number {
  let n = state.ticks * 13 + (state.sap + 3) * 7 + state.pressure * 3
  for (const ch of state.sceneId) n += ch.charCodeAt(0)
  n += (state.items.scrap ?? 0) * 5
  return Math.abs(n)
}

export function hubRoam(state: GameState): boolean {
  if (!state.hubId) return false
  if (state.chapterId === 'cache-run') return false
  return true
}

/** v196: Chapter Two Maw scenes (ch2:approach down) that can hold a scavenge spot. */
const MAW_SPOT_SKIP = new Set(['ch2:end', 'ch2:stub', 'ch2:trapped', 'ch2:heart'])
/** v196: 1 in 2 Maw scenes is a scavenge spot, picked fresh each run. */
export const MAW_SPOT_PCT = 50
export function mawSpot(state: GameState): boolean {
  const id = state.sceneId
  if (!id.startsWith('ch2:') || MAW_SPOT_SKIP.has(id)) return false
  if (state.flags.encounterHere || state.flags.hunterHere || state.flags.downed) return false
  let h = 2166136261
  for (const ch of `${state.startedAt ?? 0}:${id}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0
  h ^= h >>> 16
  h = Math.imul(h, 0x45d9f3b) >>> 0
  h ^= h >>> 16
  return (h >>> 0) % 100 < MAW_SPOT_PCT
}

/** v196/v198: Draw resin at a Maw spot. Resin +1 (Resin Salve, Kaelen's heal item), Scrap +1, no Sap. Once per spot.
 *  v198: the tuned Module's approved Sap Harvest +1 now lands on Resin instead: Resin +2. */
export function canDrawResin(state: GameState): boolean {
  if (!mawSpot(state) || state.flags[`resin:${state.sceneId}`]) return false
  const extractor = Object.values(state.equipped ?? {}).includes('seeker_extractor')
  return extractor || (state.items.memory_siphon ?? 0) > 0
}
export const DRAW_RESIN_FLASH = 'You draw resin from the seam. Resin +1. Scrap +1.'
export const DRAW_RESIN_FLASH_TUNED = 'You draw resin from the seam. Resin +2. Scrap +1.'
export const DRAW_RESIN_SUB = 'Resin +1. Scrap +1. Once per spot.'
export const DRAW_RESIN_SUB_TUNED = 'Resin +2. Scrap +1. Once per spot.'
export function applyDrawResin(state: GameState): GameState {
  if (!canDrawResin(state)) return state
  const resin = state.flags.siphonTuned ? 2 : 1
  const fits = bagFits(state, { salve: resin, scrap: 1 })
  const add: Partial<Record<ItemId, number>> = fits ? { salve: resin, scrap: 1 } : { scrap: 1 }
  const next = applyDelta(state, { add, ticks: 1, flag: { [`resin:${state.sceneId}`]: true } })
  next.flash = fits
    ? resin === 2 ? DRAW_RESIN_FLASH_TUNED : DRAW_RESIN_FLASH
    : `You draw resin from the seam. Scrap +1. Bag full (${bagLoad(state)}/${bagCap(state)} slots). Drop something to free a slot.`
  next.sceneId = state.sceneId
  next.hubId = state.hubId
  return next
}

/** Mid-return Approach, too dry to take either 2-Sap road, and no Drop in the bag. */
export function midReturnApproachDry(state: Pick<GameState, 'flags' | 'sceneId' | 'sap' | 'items'>): boolean {
  return !!state.flags.returnAt && state.sceneId === 'ch2:approach' && state.sap < 3 && (state.items.vial_drop ?? 0) <= 0
}

export function canScavenge(state: GameState): boolean {
  if (midReturnApproachDry(state)) return true
  if (mawSpot(state)) return true
  if (!hubRoam(state)) return false
  const id = sceneOf(state)
  // v157: no Scavenge on The Stairs, from the Court or the opening.
  if (id === 'thresh:stairs') return false
  // v259: none while Ossa says the name. "Give her the quiet" is the only way on.
  if (id === 'maw:ossa-name') return false
  if (id === 'ch3:trench' || id === 'ch3:relay') return true
  if (id.startsWith('crisis:') || id.startsWith('open:') || id.startsWith('ch1:') || id.startsWith('ch2:') || id.startsWith('ch3:') || id.startsWith('ch4:')) {
    return false
  }
  return true
}

const CH3_SCAVENGE_SCENES = new Set(['ch3:trench', 'ch3:relay'])

/** Chapter 3 trench and relay: one pick for the rest of the chapter. Elsewhere the patch refills after two ticks. */
export function scavengeCooldown(state: GameState): boolean {
  if (CH3_SCAVENGE_SCENES.has(state.sceneId) && state.flags[`ch3Scavenged:${state.sceneId}`]) return true
  const key = `scavenge:${state.sceneId}`
  const last = Number(state.flags[key] ?? -99)
  return last >= 0 && state.ticks - last < 2
}

/** The Scavenge row's lock: a patch you just worked is picked clean for a beat. */
export const PICKED_CLEAN = 'Picked clean'
export function scavengeLock(state: GameState): string | null {
  return scavengeCooldown(state) ? PICKED_CLEAN : null
}

export type ScavengeResult = {
  add: Partial<Record<ItemId, number>>
  flash: string
  drop: boolean
}

/** Percent chance a scavenge also turns up a Resin Salve, on every door. Rare; buying stays the usual way. */
export const SCAVENGE_SALVE_PCT = 6

/** Its own bucket off the same seed, so the main find does not shift. */
export function scavengeSalve(state: GameState): boolean {
  let h = (Math.imul(seed(state) + 0x9e3779b9, 2246822519) + 3266489917) >>> 0
  h ^= h >>> 15
  h = Math.imul(h, 2246822519) >>> 0
  h ^= h >>> 13
  h = Math.imul(h, 668265263) >>> 0
  h ^= h >>> 16
  return (h >>> 0) % 100 < scavengeSalvePct(state)
}

/** Past the Outcast outpost and at the bite, heat fights cost blood: more resin turns up in the grit. */
export const SCAVENGE_SALVE_PCT_FAR = 15
export function scavengeSalvePct(state: GameState): number {
  return state.hubId === 'spine' || state.hubId === 'redmaw' || state.sceneId.startsWith('ch2:') ? SCAVENGE_SALVE_PCT_FAR : SCAVENGE_SALVE_PCT
}

const SALVE_FIND = ' Under it, a thumb of Resin Salve in a twist of cloth.'

/** Its own bucket (0-99), so the main find and the salve do not shift. */
function extraBucket(state: GameState): number {
  let h = (Math.imul(seed(state) + 0x51ed27, 2654435761) + 0x7f4a7c15) >>> 0
  h ^= h >>> 16
  h = Math.imul(h, 0x45d9f3b) >>> 0
  h ^= h >>> 16
  return h % 100
}

/** New-slot pieces turn up 4 in 100, the first one you do not own yet. */
export const GEAR_FIND_PIECES: ItemId[] = ['hide_gloves', 'shin_wraps', 'head_wrap', 'scrap_buckler']
export const GEAR_FIND_PCT = 4
/** Sinew Cord, the craft material: 8 in 100. */
export const CORD_FIND_PCT = 8
/** Prisoner and Outcast: a Vessel Cloth, 2 in 100, once. */
export const CLOTH_FIND_PCT = 2
/** A Hauler Pack, 1 in 100, once. */
export const HAULER_FIND_PCT = 1

const EXTRA_LINES: Partial<Record<ItemId, string>> = {
  hide_gloves: ' A pair of stiff Hide Gloves, still shaped to somebody\'s hands.',
  shin_wraps: ' Hide strips wound into Shin Wraps, dropped by someone who ran.',
  head_wrap: ' A Head Wrap, sun-bleached, long enough to cover the mouth.',
  scrap_buckler: ' A riveted hubcap with a strap on the back. A Scrap Buckler.',
  sinew_cord: ' A coil of Sinew Cord. Good for stitching.',
  ceremonial_cloth: ' Folded under a stone: a Vessel Cloth, gold thread and all. Somebody walked as a cup out here and stopped.',
  hauler_pack: ' A Hauler Pack, a Cartel frame with the sack still lashed on. It has 20 bag slots.',
}

export function scavengeExtra(state: GameState): ItemId | null {
  const b = extraBucket(state)
  const has = (id: ItemId) => (state.items[id] ?? 0) > 0
  if (b < GEAR_FIND_PCT) return GEAR_FIND_PIECES.find((id) => !has(id)) ?? 'sinew_cord'
  if (b < GEAR_FIND_PCT + CORD_FIND_PCT) return 'sinew_cord'
  if (b >= 100 - HAULER_FIND_PCT) return has('hauler_pack') ? null : 'hauler_pack'
  if (b >= 100 - HAULER_FIND_PCT - CLOTH_FIND_PCT) {
    return state.door !== 'vessel' && !has('ceremonial_cloth') ? 'ceremonial_cloth' : null
  }
  return null
}

export function rollScavenge(state: GameState): ScavengeResult {
  let out = rollFind(state)
  if (scavengeSalve(state)) out = { ...out, add: { ...out.add, salve: (out.add.salve ?? 0) + 1 }, flash: out.flash + SALVE_FIND }
  const extra = scavengeExtra(state)
  if (extra) out = { ...out, add: { ...out.add, [extra]: (out.add[extra] ?? 0) + 1 }, flash: out.flash + (EXTRA_LINES[extra] ?? '') }
  return out
}

const DROP_FIND: ScavengeResult = {
  add: { vial_drop: 1 },
  drop: true,
  flash:
    'Under grit: a Drop of Oasis Sap, still warm. Not a rescue. A find. Glass kisses whatever throat you have left.',
}

function rollFind(state: GameState): ScavengeResult {
  if (midReturnApproachDry(state)) return DROP_FIND
  const roll = seed(state) % 10
  const place = state.sceneId.includes('vat') || state.sceneId.includes('vent') || state.sceneId.includes('well')
  if (roll === 0 || (place && roll === 7)) {
    return DROP_FIND
  }
  if (roll === 1) {
    return {
      add: { glints: 1 },
      drop: false,
      flash: 'A Glint wedged like a tooth. Spent amber. Traders take these.',
    }
  }
  if (roll === 2 || roll === 6) {
    return {
      add: { scrap: 2 },
      drop: false,
      flash: 'Two twists of scrap. Wire. Bent nail. Saleable. Tradeable.',
    }
  }
  if (state.hubId === 'camp04' && roll === 3) {
    return {
      add: { scrip: 1 },
      drop: false,
      flash: 'A scrap of Cartel Scrip somebody lost and the Yard has not counted. Paper Ironwood still loves.',
    }
  }
  return {
    add: { scrap: 1 },
    drop: false,
    flash: 'Scrap +1. Bent metal. Things that cut or trade. Traders swap Drops for scrap.',
  }
}

/** Loot only. Never goto, never applyEffect, never hunter/crisis relocate. */
export function applyScavenge(state: GameState): GameState {
  if (!canScavenge(state)) {
    return {
      ...state,
      sceneId: state.sceneId,
      hubId: state.hubId,
      flash: 'Nothing here to pick. The road has already been picked clean — or this is not a roam.',
    }
  }
  if (scavengeCooldown(state)) {
    return {
      ...state,
      sceneId: state.sceneId,
      hubId: state.hubId,
      flash: 'This patch is already in your hands. Walk, wait, or try another stretch.',
    }
  }
  const here = state.sceneId
  const hub = state.hubId
  const loot = rollScavenge(state)
  let next = applyDelta(state, {
    add: loot.add,
    ticks: 1,
    pressure: 1,
    flag: {
      [`scavenge:${here}`]: state.ticks + 1,
      scavenged: true,
      ...(CH3_SCAVENGE_SCENES.has(here) ? { [`ch3Scavenged:${here}`]: true } : {}),
    },
  })
  if (loot.add.vial_drop && (state.items.vial_empty ?? 0) > 0) {
    next = applyDelta(next, { remove: { vial_empty: 1 } })
  }
  next.flash = loot.flash
  next.sceneId = here
  next.hubId = hub
  return next
}

/** Skims that need gear. Same rule as the scene button: locked actions name the requirement. */
export const WELL_SKIM_LOCKED = 'Needs a weapon equipped'

export function skimLocked(state: GameState): string | null {
  if (state.sceneId === 'spine:well' && !state.equipped?.weapon) {
    return 'The resin in the well-throat is too hard to scrape by hand. It needs a weapon equipped.'
  }
  return null
}

export function canSkim(state: GameState): boolean {
  if (!canScavenge(state)) return false
  if (!SKIM_SCENES.has(state.sceneId)) return false
  if (skimLocked(state)) return false
  return !state.flags[`skim:${state.sceneId}`]
}

/** Heat only for a faction that can see or trace the skim. The Hollow Lip is empty. */
export function skimHeat(state: GameState): Partial<Record<Faction, number>> | undefined {
  if (state.sceneId === 'maw:lip') return undefined
  if (state.hubId === 'threshold' || state.sceneId.startsWith('thresh:')) return { seekers: 1 }
  if (state.hubId === 'spine' || state.sceneId.startsWith('spine:')) return { strays: 1 }
  if (state.hubId === 'redmaw' || state.sceneId.startsWith('maw:')) return { strays: 1 }
  if (state.hubId === 'camp04' || state.sceneId.startsWith('camp:')) return { cartel: 1 }
  return undefined
}

export function applySkim(state: GameState): GameState {
  if (!SKIM_SCENES.has(state.sceneId)) {
    return {
      ...state,
      flash: 'No drip here worth a hand. Find a vat, a vent, a well, a lip — or buy from a trader.',
    }
  }
  if (state.flags[`skim:${state.sceneId}`]) {
    return {
      ...state,
      flash: 'This throat is already dry. You took what it would give. Heat remembers the taking.',
    }
  }
  const locked = skimLocked(state)
  if (locked) return { ...state, flash: locked }
  const heat = skimHeat(state)
  let next = applyDelta(state, {
    add: { vial_drop: 1 },
    sap: -1,
    heat,
    pressure: 2,
    ticks: 1,
    flag: {
      [`skim:${state.sceneId}`]: true,
      skimmed: true,
      ...(heat?.strays && (state.hubId === 'spine' || state.sceneId.startsWith('spine:')) ? { strayNotice: true } : {}),
    },
  })
  if ((state.items.vial_empty ?? 0) > 0) next = applyDelta(next, { remove: { vial_empty: 1 } })
  next.flash = heat
    ? 'You skim a Drop the desert had not budgeted. Hands sticky. Someone here can trace it. Heat ticks. This is theft with a glass throat — not a crisis rescue.'
    : 'You skim a Drop off the Hollow Lip. Nobody from the Cartel, the Seekers, or the Strays is here to see it. No Heat.'
  return next
}

export function lootTag(id: ItemId): string {
  const item = ITEMS[id]
  if (!item) return id
  if (item.strike != null) return `${item.name} · Strike ${item.strike}`
  if (item.shell != null) return `${item.name} · Shell ${item.shell}`
  return item.name
}
