import { ITEMS } from './content/catalog'
import { moneyLabel } from './trade'
import type { Choice, Effect, EquipSlot, GameState, ItemDef, ItemId } from './types'

/** Body layout order: head to feet, then hands. */
export const EQUIP_SLOTS: EquipSlot[] = ['head', 'cloak', 'armor', 'garment', 'hands', 'legs', 'weapon', 'offhand']

export const SLOT_LABEL: Record<EquipSlot, string> = {
  head: 'Head',
  armor: 'Body',
  legs: 'Legs',
  hands: 'Hands',
  cloak: 'Cloak',
  garment: 'Garment',
  weapon: 'Main hand',
  offhand: 'Off hand',
}

export const SLOT_EMPTY: Record<EquipSlot, string> = {
  head: 'Bare head',
  armor: 'Bare shoulders',
  legs: 'Bare legs',
  hands: 'Bare hands',
  cloak: 'No cloak',
  garment: 'Unworn',
  weapon: 'Empty hand (Strike 1)',
  offhand: 'Empty hand',
}

/** Shell pieces stack up to this. */
export const SHELL_CAP = 5
/** A short blade or club in the Off hand adds this to Strike. */
export const OFFHAND_STRIKE = 1
/** The bag you start with. Bigger bags are items (catalog `bag`). */
export const BASE_BAG = 10

export type KitChip = {
  id: ItemId
  name: string
  n: number
  kind: 'gear' | 'currency' | 'key' | 'weapon' | 'armor' | 'garment'
  desc: string
  slot?: EquipSlot
  strike?: number
  shell?: number
}

/** v214: Ossa's Knot tag. */
export const KNOT_TAG = 'Relic: Ancient Ward'
export function gearStat(item: (Pick<ItemDef, 'strike' | 'shell'> & { id?: ItemId }) | null | undefined): string | null {
  if (!item) return null
  // v213: Ossa's Knot is a relic. No Shell readout; it shows a Relic tag and its perk instead.
  if (item.id === 'ossa_token') return KNOT_TAG
  if (item.strike != null) return `Strike ${item.strike}`
  if (item.shell != null) return `Shell ${item.shell}`
  return null
}

export function isWorn(state: GameState, id: ItemId): boolean {
  return EQUIP_SLOTS.some((slot) => state.equipped?.[slot] === id)
}

/** How many of this item are on the body. */
export function wornCount(state: GameState, id: ItemId): number {
  return EQUIP_SLOTS.filter((slot) => state.equipped?.[slot] === id).length
}

/** Slots an item can go in. Weapons with an off-hand kind can go in either hand; a shield only the Off hand. */
export function slotsFor(id: ItemId): EquipSlot[] {
  const def = ITEMS[id]
  if (!def?.slot) return []
  if (def.offhand === 'shield') return ['offhand']
  if (def.slot === 'weapon' && def.offhand) return ['weapon', 'offhand']
  return [def.slot]
}

/** Main hand Strike (bare hand is 1), plus 1 for a short blade or club in the Off hand. A two-handed weapon leaves the Off hand empty, so it adds nothing. The fight adds its own 0-2 swing. */
export function equippedStrike(state: GameState): number {
  const id = state.equipped?.weapon
  const main = id && ITEMS[id]?.strike != null ? (ITEMS[id].strike as number) : 1
  if (id && ITEMS[id]?.twoHanded) return main
  const off = state.equipped?.offhand
  const offDef = off ? ITEMS[off] : null
  const bonus = offDef && (offDef.offhand === 'blade' || offDef.offhand === 'club') ? OFFHAND_STRIKE : 0
  return main + bonus
}

/** Oversized Wrench vs a mechanical target. +1 Strike, no Sap cost. A hull cap can still hold the hit. */
export function machineryBonus(state: Pick<GameState, 'equipped'>, mechanical: boolean): number {
  return mechanical && state.equipped?.weapon === 'wrench' ? 1 : 0
}

/** Shock Baton in the main hand. One swing in three stuns a runner. */
export function shockBatonHeld(state: Pick<GameState, 'equipped'>): boolean {
  return state.equipped?.weapon === 'ironwood_baton'
}

/** Seeker Extractor ignores this much Shell, and the skiff hull cap. */
export const PIERCE_SHELL = 2
export function extractorHeld(state: Pick<GameState, 'equipped'>): boolean {
  return state.equipped?.weapon === 'seeker_extractor'
}
export function piercedShell(state: Pick<GameState, 'equipped'>, shell: number): number {
  if (!extractorHeld(state)) return shell
  return Math.max(0, shell - PIERCE_SHELL)
}

/** Body, cloak, head, legs, hands, and a shield add up, to SHELL_CAP. A garment adds nothing. Bare is 0. */
export function equippedShell(state: GameState): number {
  let total = 0
  for (const slot of ['armor', 'cloak', 'head', 'legs', 'hands', 'offhand'] as EquipSlot[]) {
    const id = state.equipped?.[slot]
    const def = id ? ITEMS[id] : null
    if (!def || def.shell == null) continue
    if (slot === 'offhand' && def.offhand !== 'shield') continue
    total += def.shell
  }
  return Math.min(shellCap(state), total)
}

/** Shell 5 opens past the Maw. Before it, Shell tops out at 4. */
export const SHELL_CAP_EARLY = 4
export function shellCap(state: Pick<GameState, 'flags' | 'hubId'>): number {
  return state.flags.chapter1Done || state.flags.chapter1EndSeen || state.hubId === 'redmaw' ? SHELL_CAP : SHELL_CAP_EARLY
}

// ── Bag ──

/** Key items, bags, and the empty vial ride free. So do coins (Glints, Scrip). */
export function bagFree(id: ItemId): boolean {
  const def = ITEMS[id]
  if (!def) return true
  return def.kind === 'key' || def.kind === 'currency' || id === 'vial_empty' || id === 'ossa_token' || id === 'knotted_wrap' || def.bag != null
}

/**
 * Small goods stack: a whole stack takes ONE bag slot, however many are in it (Drops, salves, scrap,
 * sinew, and any other small consumable). Weapons, armor, garments, and anything else you can wear
 * never stack: one slot each.
 */
export function bagStacks(id: ItemId): boolean {
  const def = ITEMS[id]
  if (!def || bagFree(id)) return false
  return def.kind === 'gear' && !def.slot
}

export function bagCap(state: Pick<GameState, 'items'>): number {
  let cap = BASE_BAG
  for (const id of Object.keys(state.items) as ItemId[]) {
    const b = ITEMS[id]?.bag
    if (b && (state.items[id] ?? 0) > 0) cap = Math.max(cap, b)
  }
  return cap
}

/** Pieces of this item in the bag: everything carried that is not free and not worn. Worn gear rides free. */
export function bagCount(state: Pick<GameState, 'items' | 'equipped'>, id: ItemId): number {
  if (bagFree(id)) return 0
  const n = state.items[id] ?? 0
  const worn = EQUIP_SLOTS.filter((slot) => state.equipped?.[slot] === id).length
  return Math.max(0, n - worn)
}

/** Bag slots this item takes: a stack is one slot; each spare weapon or wearable is one slot. */
export function bagUnits(state: Pick<GameState, 'items' | 'equipped'>, id: ItemId): number {
  const n = bagCount(state, id)
  if (!n) return 0
  return bagStacks(id) ? 1 : n
}

/** Slots used. */
export function bagLoad(state: Pick<GameState, 'items' | 'equipped'>): number {
  let n = 0
  for (const id of Object.keys(state.items) as ItemId[]) n += bagUnits(state, id)
  return n
}

export function bagLine(state: Pick<GameState, 'items' | 'equipped'>): string {
  return `Bag ${bagLoad(state)}/${bagCap(state)} slots`
}

/**
 * Would the bag take `add` (after `remove`)? More of a stack you already carry always fits.
 * A bag already over its cap (an old save) takes nothing that needs a new slot until slots free up.
 */
export function bagFits(
  state: Pick<GameState, 'items' | 'equipped'>,
  add: Partial<Record<ItemId, number>>,
  remove: Partial<Record<ItemId, number>> = {},
): boolean {
  const items = { ...state.items }
  for (const id of Object.keys(remove) as ItemId[]) {
    const left = (items[id] ?? 0) - (remove[id] ?? 0)
    if (left > 0) items[id] = left
    else delete items[id]
  }
  for (const id of Object.keys(add) as ItemId[]) items[id] = (items[id] ?? 0) + (add[id] ?? 0)
  const next = { ...state, items }
  const cap = bagCap(next)
  const after = bagLoad(next)
  return after <= cap || after <= bagLoad(state)
}

/** Held finds while the bag is full, as `id:n|id:n`. */
export function heldOf(flags: GameState['flags']): Partial<Record<ItemId, number>> {
  const raw = flags.bagHeld
  const out: Partial<Record<ItemId, number>> = {}
  if (typeof raw !== 'string' || !raw) return out
  for (const part of raw.split('|')) {
    const [id, n] = part.split(':')
    if (id && ITEMS[id as ItemId] && Number(n) > 0) out[id as ItemId] = Number(n)
  }
  return out
}

export function heldString(held: Partial<Record<ItemId, number>>): string {
  return (Object.keys(held) as ItemId[])
    .filter((id) => (held[id] ?? 0) > 0)
    .map((id) => `${id}:${held[id]}`)
    .join('|')
}

export function heldNames(held: Partial<Record<ItemId, number>>): string {
  return (Object.keys(held) as ItemId[])
    .map((id) => ((held[id] ?? 0) > 1 ? `${ITEMS[id].name} ×${held[id]}` : ITEMS[id].name))
    .join(', ')
}

/**
 * After a find: anything that needs a slot the bag does not have is set aside (flag bagHeld) instead
 * of carried. More of a stack you already carry always fits. Only new slots are held; a bag that was
 * already over (an old save) keeps everything it had, but takes no new slots until some free up.
 */
export function fitBag(prev: GameState, next: GameState): GameState {
  const cap = bagCap(next)
  const before = bagLoad(prev)
  const after = bagLoad(next)
  if (after <= cap || after <= before) return next
  let excess = after - Math.max(cap, before)
  const items = { ...next.items }
  const held = heldOf(next.flags)
  const grown = (Object.keys(items) as ItemId[]).filter((id) => bagUnits(next, id) > bagUnits(prev, id)).reverse()
  for (const id of grown) {
    if (excess <= 0) break
    const slots = bagUnits(next, id) - bagUnits(prev, id)
    // A new stack goes down whole (it is one slot); spare wearables go down one slot at a time.
    const take = bagStacks(id) ? bagCount(next, id) - bagCount(prev, id) : Math.min(excess, slots)
    items[id] = (items[id] ?? 0) - take
    if (!items[id]) delete items[id]
    held[id] = (held[id] ?? 0) + take
    excess -= bagStacks(id) ? slots : take
  }
  const note = `Your bag is full (${bagLoad({ ...next, items })}/${cap} slots). The ${heldNames(held)} stays on the ground. Drop something to free a slot, or leave it.`
  return {
    ...next,
    items,
    flags: { ...next.flags, bagHeld: heldString(held) },
    flash: next.flash ? `${next.flash} ${note}` : note,
  }
}

/** Put held finds into the bag, as many as fit. A stack needs one free slot, or none if you carry some already. */
export function takeHeld(state: GameState): GameState {
  const held = heldOf(state.flags)
  const items = { ...state.items }
  let room = bagCap(state) - bagLoad(state)
  for (const id of Object.keys(held) as ItemId[]) {
    const n = held[id] ?? 0
    let take = 0
    if (bagFree(id)) take = n
    else if (bagStacks(id)) {
      if (bagCount({ ...state, items }, id) > 0) take = n
      else if (room > 0) {
        take = n
        room -= 1
      }
    } else {
      take = Math.max(0, Math.min(room, n))
      room -= take
    }
    if (!take) continue
    items[id] = (items[id] ?? 0) + take
    held[id] = n - take
  }
  const left = heldString(held)
  const flags = { ...state.flags }
  if (left) flags.bagHeld = left
  else delete flags.bagHeld
  return { ...state, items, flags }
}

// ── Gear tabs ──

export type GearTab = 'worn' | 'use' | 'trade' | 'key'

/** Which Gear tab lists the item. Wearable pieces live on the Worn tab (on the body, or spare). */
export function gearTab(id: ItemId): GearTab {
  const def = ITEMS[id]
  if (!def) return 'key'
  // Ossa's Knot is a keepsake first: Key items, with its own Wear button there.
  if (id === 'ossa_token') return 'key'
  if (def.slot) return 'worn'
  if (id === 'vial_drop' || id === 'salve') return 'use'
  if (def.kind === 'key' || id === 'vial_empty' || def.bag != null) return 'key'
  return 'trade'
}

// ── Vessel disguise ──

/** v172: the ceremonial cloth is worn (any door). The hymn-moth's lull is halved by it. */
export function wearsCloth(state: Pick<GameState, 'equipped'>): boolean {
  return state.equipped?.garment === 'ceremonial_cloth'
}

/** Prisoner and Outcast doors: the Vessel Cloth worn reads as a cup to Cartel eyes, until someone sees through it. */
export function disguiseActive(state: Pick<GameState, 'door' | 'equipped' | 'flags'>): boolean {
  return state.door !== 'vessel' && state.equipped?.garment === 'ceremonial_cloth' && !state.flags.disguiseBlown
}

// ── Look ──

/** "look at my gear": what is worn, the numbers, and the bag. */
export function gearLookLine(state: GameState): string {
  const worn = EQUIP_SLOTS.filter((slot) => state.equipped?.[slot]).map((slot) => {
    const def = ITEMS[state.equipped[slot] as ItemId]
    // v187: an off-hand blade or club adds Strike +1, not its own Strike.
    return `${SLOT_LABEL[slot]}: ${def.name}${slot === 'offhand' && def.offhand !== 'shield' ? ' (Strike +1)' : ''}`
  })
  const parts = [
    worn.length ? `You wear ${worn.join(', ')}.` : 'You wear nothing that counts in a fight.',
    `Strike ${equippedStrike(state)}, Shell ${equippedShell(state)}.`,
    `Bag ${bagLoad(state)}/${bagCap(state)} slots.`,
  ]
  if (state.door !== 'vessel' && state.equipped?.garment === 'ceremonial_cloth') {
    parts.push(state.flags.disguiseBlown ? 'The Vessel Cloth has been seen through. It fools nobody now.' : 'The Vessel Cloth reads as a cup to Cartel eyes.')
  }
  const mainId = state.equipped?.weapon
  if (mainId && ITEMS[mainId]?.twoHanded) parts.push(`${ITEMS[mainId].name} takes both hands.`)
  return parts.join(' ')
}

// ── Craft ──

export const SCAV_PACK_RECIPE = { scrap: 3, sinew_cord: 1 } as const
export const SCAV_PACK_LOCKED = 'Needs 3 scrap and 1 Sinew Cord'

/** v162: the Maw Plate names Varro as its crafter only after he has said so himself (plateHinted). */
export const MAW_PLATE_VARRO = ' Varro the Bone-Stitcher works it.'
/** v168: pending Jeramie's approval. */
export const MAW_PLATE_DESC_HINTED = 'Maw Plate: calcified rib-worm hide. Varro at the Bone Market can work this into your gear.'
export function itemDesc(id: ItemId, state: Pick<GameState, 'flags'>): string {
  const d = ITEMS[id].desc
  return id === 'maw_plate' && state.flags.plateHinted ? MAW_PLATE_DESC_HINTED : d
}

export function listedKit(items: Partial<Record<ItemId, number>>, hinted = false): KitChip[] {
  return (Object.keys(items) as ItemId[])
    .filter((id) => (items[id] ?? 0) > 0 && ITEMS[id])
    .map((id) => ({
      id,
      name: ITEMS[id].name,
      n: items[id] ?? 0,
      kind: ITEMS[id].kind,
      desc: id === 'maw_plate' && hinted ? MAW_PLATE_DESC_HINTED : ITEMS[id].desc,
      slot: ITEMS[id].slot,
      strike: ITEMS[id].strike,
      shell: ITEMS[id].shell,
    }))
}

export function kitLine(items: Partial<Record<ItemId, number>>): string {
  const chips = listedKit(items)
  if (!chips.length) return 'Empty pockets'
  return chips
    .map((c) => {
      const name = c.n > 1 ? `${c.name} ×${c.n}` : c.name
      const stat = gearStat(c)
      return stat ? `${name} (${stat})` : name
    })
    .join(' · ')
}

export type CostPill = { kind: 'sap' | 'item' | 'heat'; text: string }

/** Same spend order as spendValued (the sand keeps the first of these you carry). */
const HOLLOW_BURY_ORDER: ItemId[] = ['vial_drop', 'glints', 'kallik_mark', 'strider_bit', 'ceremonial_cloth', 'rusted_dagger', 'wrench', 'silas_tip', 'shiv']

export function effectPills(fx: Effect, heat?: Partial<Record<'cartel' | 'seekers' | 'strays', number>>, items?: Partial<Record<ItemId, number>>): CostPill[] {
  const pills: CostPill[] = []
  if (fx.sap && fx.sap < 0) pills.push({ kind: 'sap', text: `Sap ${fx.sap}` })
  if (fx.health && fx.health < 0) pills.push({ kind: 'sap', text: `Health ${fx.health}` })
  if (fx.add) {
    for (const id of Object.keys(fx.add) as ItemId[]) {
      const n = fx.add[id] ?? 0
      if (n <= 0 || !ITEMS[id]) continue
      if (id === 'glints' || id === 'scrap') {
        pills.push({ kind: 'item', text: `+ ${moneyLabel({ [id]: n })}` })
        continue
      }
      const stat = gearStat(ITEMS[id])
      const name = n > 1 ? `${ITEMS[id].name} ×${n}` : ITEMS[id].name
      pills.push({ kind: 'item', text: stat ? `${name} · ${stat}` : name })
    }
  }
  if (fx.pay) {
    const label = moneyLabel(fx.pay)
    if (label) pills.push({ kind: 'item', text: `− ${label}` })
  }
  if (fx.remove) {
    for (const id of Object.keys(fx.remove) as ItemId[]) {
      const n = fx.remove[id] ?? 0
      if (n <= 0 || !ITEMS[id]) continue
      pills.push({ kind: 'item', text: id === 'glints' || id === 'scrap' ? `− ${moneyLabel({ [id]: n })}` : `− ${n > 1 ? `${ITEMS[id].name} ×${n}` : ITEMS[id].name}` })
    }
  }
  if (fx.heat) {
    for (const f of ['cartel', 'seekers', 'strays'] as const) {
      const n = fx.heat[f]
      // v179: no cooling pill when that Heat is already 0.
      if (n && !(n < 0 && heat && (heat[f] ?? 0) <= 0)) {
        const label = f === 'cartel' ? 'Cartel' : f === 'seekers' ? 'Seekers' : 'Strays'
        pills.push({ kind: 'heat', text: n > 0 ? `${label} +${n}` : `${label} Heat ${n}` })
      }
    }
  }
  // Sybella's "Bait the Hollows": the spend lands on the next card, but the tag should show what the sand keeps.
  if (fx.goto === 'ch1:hollow' && items) {
    const id = HOLLOW_BURY_ORDER.find((k) => (items[k] ?? 0) > 0)
    if (id && ITEMS[id]) pills.push({ kind: 'item', text: id === 'glints' || id === 'scrap' ? `− ${moneyLabel({ [id]: 1 })}` : `− ${ITEMS[id].name}` })
  }
  return pills
}

/** v269: the capture Fight row also shows the same Strike and Shell readouts a fight card uses. */
export function choicePills(state: GameState, c: Choice): CostPill[] {
  const pills = effectPills(c.effects, state.heat, state.items)
  if (state.sceneId === 'ch3:capture' && c.id === 'fight') {
    pills.push({ kind: 'sap', text: `Strike ${equippedStrike(state)}` }, { kind: 'sap', text: `Shell ${equippedShell(state)}` })
  }
  return pills
}

// ── Ossa's Knot ──
/** Worn on the head, alone or tied into the Head Wrap. */
export function knotWorn(state: Pick<GameState, 'equipped'>): boolean {
  const head = state.equipped?.head
  return head === 'ossa_token' || head === 'knotted_wrap'
}
/** In hand or on the head. */
export function knotCarried(state: Pick<GameState, 'items'>): boolean {
  return (state.items.ossa_token ?? 0) > 0 || (state.items.knotted_wrap ?? 0) > 0
}
export const KNOT_TIE_LOCKED = "Needs Ossa's Knot and a Head Wrap"
export const KNOT_STRAYS_NOTE = 'The Knot at your brow. Strays who know Ossa ease off.'

// ── v160: Maw Plate work (Varro, Red Maw only) ──

/** Base piece -> its plated piece. Hound Hide and Hide Gloves are left out on purpose. */
export const PLATING: Partial<Record<ItemId, ItemId>> = {
  scrap_buckler: 'plated_buckler',
  scav_wrap: 'plated_scav_wrap',
}
/** v168: Varro's two recipes. Maw Plate Shield (Scrap Buckler) and Maw Plate Armor (the Body-slot piece). */
export const PLATE_RECIPE_NAMES: Partial<Record<ItemId, string>> = { scrap_buckler: 'Maw Plate Shield', scav_wrap: 'Maw Plate Armor' }
export const PLATE_BASES = Object.keys(PLATING) as ItemId[]
/** One Maw Plate, the piece, 3 scrap, 1 Sinew Cord and 3 Drops. */
export const PLATE_RECIPE = { maw_plate: 1, scrap: 3, sinew_cord: 1, vial_drop: 3 } as const
export const PLATE_LOCKED = 'Needs a Maw Plate, the piece, 3 scrap, 1 Sinew Cord and 3 Drops.'
