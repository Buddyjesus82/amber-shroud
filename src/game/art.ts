import { campHuntIsValerius } from './valeriusRest'
import { isMaskedFlash, maskedCoverKey } from './masked'
import { STRAY_HUNTER_COVER } from './strayHunter'
import { bayLookout } from './campJob'
import { isCampHunt, isSpineHunt, isSybellaOverlay, isThreshHunt } from './hunter'
import { CARAPACE_HUNTER, SPINE_HUNTER, spineHunterFor } from './content/spineHunter'
import { personAtScene, type PersonId } from './people'
import type { GameState, Scene } from './types'

export type CoverKey =
  | 'ch2_fight_dragoon'
  | 'heavy_seeker'
  | 'patrol_squad'
  | 'drill_crew'
  | 'seeker_hound_handler'
  | 'turret_skiff'
  | 'foreman_rig_guards'
  | 'rig_vent_patrol'
  | 'ch2_o_hermit'
  | 'ch2_fight_drill_lead'
  | 'ch2_fight_patrol'
  | 'ch2_o_abyss'
  | 'ch2_o_bounty'
  | 'ch2_o_cage'
  | 'ch2_o_hounds'
  | 'ch2_o_root'
  | 'ch2_o_stakes'
  | 'ch2_o_stilts'
  | 'ch2_o_strays'
  | 'ch2_o_wash'
  | 'ch2_p_abyss'
  | 'ch2_p_bays'
  | 'ch2_p_bilge'
  | 'ch2_p_haul'
  | 'ch2_p_jaws'
  | 'ch2_p_shaft'
  | 'ch2_p_sift'
  | 'ch2_v_bleed'
  | 'ch2_v_blown'
  | 'ch2_v_garden'
  | 'ch2_v_greg'
  | 'ch2_v_murch'
  | 'ch2_v_outpost'
  | 'ch2_v_ribs'
  | 'ch2_v_scar'
  | 'ch2_v_stair'
  | 'ch2_v_test'
  | 'world'
  | 'hunger'
  | 'spine'
  | 'threshold'
  | 'stairs'
  | 'ch2_dark'
  | 'ch2_s_p_supply'
  | 'ch2_s_p_drillrun'
  | 'ch2_s_survivor'
  | 'ch2_s_approach'
  | 'ch2_s_ditch'
  | 'ch2_s_gully'
  | 'ch2_s_irongut'
  | 'ch2_s_ribs'
  | 'ch2_s_ribs_lift'
  | 'ch2_s_ribs_lift_solo'
  | 'ch2_s_vein'
  | 'ch2_s_cache'
  | 'ch2_s_heart'
  | 'ch2_s_trapped'
  | 'ch2_s_end'
  | 'ch2_s_gate'
  | 'valerius'
  | 'greg'
  | 'greg_empty'
  | 'murch'
  | 'vex'
  | 'hound'
  | 'sybella'
  | 'thalia'
  | 'rim_cutter'
  | 'waste_scavenger'
  | 'amber_husk'
  | 'dust_jackal'
  | 'rib_worm'
  | 'vat_leech'
  | 'hymn_moth'
  | 'amber_tick'
  | 'shard_pup'
  | 'zafir'
  | 'zafir_pc'
  | 'ossa'
  | 'kaelen'
  | 'oiltooth'
  | 'silas'
  | 'drennick'
  | 'oram'
  | 'brin'
  | 'rell'
  | 'handler'
  | 'skiffbay'
  | 'skiff_bay_docks'
  | 'stray_collector'
  | 'bay_pike'
  | 'corvin'
  | 'guard'
  | 'yard'
  | 'vents'
  | 'mira'
  | 'korvan'
  | 'storm'
  | 'jaxson_reunion'
  | 'bootprints'
  | 'camp_shiv'
  | 'bay_sarn'
  | 'bay_vetch'
  | 'hotwire'
  | 'carapace'
  | 'jodi'
  | 'hoard'
  | 'stall_empty'
  | 'rim_gullet'
  | 'rim_bonewash'
  | 'maw_lip'
  | 'maw_ribs'
  | 'maw_hold'
  | 'maw_wreck'
  | 'last_fence'
  | 'noon_country'
  | 'hymn_road'
  | 'cache_run'
  | 'lash_holds'
  | 'valued_thing'
  | 'ch1_end'
  | 'under_jaw'
  | 'masked_figure'
  | 'masked_far'
  | 'masked_hand'
  | 'masked_reveal'
  | 'masked_mark_outcast'
  | 'masked_mark_prisoner'
  | 'masked_mark_vessel'
  | 'south_wind'
  | 'holding_cells'
  | 'prisoner_opening'
  | 'rim_pilgrims_scar'
  | 'courtguard'
  | 'p1_sift_gate'
  | 'p1_log_vents'
  | 'p1_log_deck'
  | 'p1_dugouts'
  | 'p1_sable_tent'
  | 'p1_skimmer'
  | 'p1_dusteye'
  | 'p1_echo_gate'
  | 'p1_conduits'
  | 'p1_parade'
  | 'v205_breach'
  | 'ch3_capture'
  | 'ch3_wagon'
  | 'ch3_supply'
  | 'ch3_tent'
  | 'ch3_crosshaven'
  | 'ch3_gatehouse'
  | 'sq_sluice_spine'
  | 'sq_sluice_camp'
  | 'sq_sluice_thresh'
  | 'sq_chute'
  | 'sq_beacon'
  | 'sq_culvert'
  | 'sq_seam'
  | 'sq_drywell'
  | 'ch3_courtyard'
  | 'ch3_junction'
  | 'ch3_rustvein'
  | 'ch3_causeway'
  | 'ch3_ossuary'
  | 'ch3_trench'
  | 'ch3_relay'
  | 'ch3_siphon'
  | 'ch4_choke'
  | 'ch4_toll'
  | 'ch4_wren'
  | 'ch4_vat'
  | 'ch4_ribs'
  | 'ch4_turnoff'
  | 'ch4_haul'
  | 'ch4_slips'
  | 'ch4_under'
  | 'ch4_lip'
  | 'ch4_ruts'
  | 'ch4_stack'
  | 'ch4_iron'
  | 'ch4_wren_gone'
  | 'bone_wash_hunter'
  | 'jodi_tarp'
  | 'beat_escaped'
  | 'beat_kin'
  | 'beat_ugly'
  | 'beat_ossa_road'
  | 'beat_stilts'
  | 'beat_the_day'
  | 'beat_sybella_road'
  | 'beat_skiff_smoke'
  | 'beat_her_shadow'
  | 'beat_bone_cairn'
  | 'beat_bone_market'
  | 'beat_hymn_scar'
  | 'beat_south_gullet'
  | 'beat_south_vessel'
  | 'beat_land_gullet'
  | 'beat_land_wash'
  | 'beat_land_scar'
  | 'beat_rim_wash'
  | 'beat_rim_scar'
  | 'beat_false_cell'
  | 'beat_guard_post'
  | 'beat_the_wire'
  | 'beat_dry_well'
  | 'ch3_vault_fight'
  | 'ch3_vex_fight'
  | 'ch3_ash_fight'
  | 'ch3_wagon_wren'
  | 'ch3_wren_deal'
  | 'v205_subdrain'
  | 'v205_oasis'
  | 'p2_rubble'
  | 'p2_shanty'
  | 'p2_anvil'
  | 'p2_drill_deck'
  | 'p2_vents'
  | 'p2_vein_approach'
  | 'p2_crucible'
  | 'p2_lock'
  | 'np_canyon'
  | 'np_gate'
  | 'np_command'
  | 'np_overlook'
  | 'np_siftline'
  | 'np_ration'
  | 'np_genpop'
  | 'np_shattered'
  | 'np_ossuary'
  | 'np_tunnels'
  | 'np_gullet'
  | 'np_bargain'
  | 'np_hidden'
  | 'np_mill'
  | 'np_shim'
  | 'down'
  | 'resin_vault'
  | 'extraction_rig'

const FILES: Record<CoverKey, string> = {
  ch2_fight_dragoon: 'ch2-fight-dragoon.jpg',
  // v203: Jeramie's Red Maw roster art.
  heavy_seeker: 'heavy-seeker.jpg',
  patrol_squad: 'patrol-squad.jpg',
  drill_crew: 'drill-crew.jpg',
  seeker_hound_handler: 'seeker-hound-handler.jpg',
  turret_skiff: 'turret-skiff.jpg',
  foreman_rig_guards: 'foreman-rig-guards.jpg',
  rig_vent_patrol: 'rig-vent-patrol.jpg',
  ch2_o_hermit: 'ch2-o-hermit.jpg',
  ch2_fight_drill_lead: 'ch2-fight-drill-lead.jpg',
  ch2_fight_patrol: 'ch2-fight-patrol.jpg',
  ch2_o_abyss: 'ch2-o-abyss.jpg',
  ch2_o_bounty: 'ch2-o-bounty.jpg',
  ch2_o_cage: 'ch2-o-cage.jpg',
  ch2_o_hounds: 'ch2-o-hounds.jpg',
  ch2_o_root: 'ch2-o-root.jpg',
  ch2_o_stakes: 'ch2-o-stakes.jpg',
  ch2_o_stilts: 'ch2-o-stilts.jpg',
  ch2_o_strays: 'ch2-o-strays.jpg',
  ch2_o_wash: 'ch2-o-wash.jpg',
  ch2_p_abyss: 'ch2-p-abyss.jpg',
  ch2_p_bays: 'ch2-p-bays.jpg',
  ch2_p_bilge: 'ch2-p-bilge.jpg',
  ch2_p_haul: 'ch2-p-haul.jpg',
  ch2_p_jaws: 'ch2-p-jaws.jpg',
  ch2_p_shaft: 'ch2-p-shaft.jpg',
  ch2_p_sift: 'ch2-p-sift.jpg',
  ch2_v_bleed: 'ch2-v-bleed.jpg',
  ch2_v_blown: 'ch2-v-blown.jpg',
  ch2_v_garden: 'ch2-v-garden.jpg',
  ch2_v_greg: 'ch2-v-greg.jpg',
  ch2_v_murch: 'ch2-v-murch.jpg',
  ch2_v_outpost: 'ch2-v-outpost.jpg',
  ch2_v_ribs: 'ch2-v-ribs.jpg',
  ch2_v_scar: 'ch2-v-scar.jpg',
  ch2_v_stair: 'ch2-v-stair.jpg',
  ch2_v_test: 'ch2-v-test.jpg',
  world: 'world.jpg',
  hunger: 'hunger.png',
  greg: 'greg.jpg',
  greg_empty: 'greg-empty.jpg',
  murch: 'murch.jpg',
  vex: 'vex.jpg',
  spine: 'spine.jpg',
  threshold: 'threshold.jpg',
  valerius: 'valerius.jpg',
  hound: 'hound.jpg',
  sybella: 'sybella.jpg',
  thalia: 'thalia.jpg',
  zafir: 'bonewright.jpg',
  // v256: the player character's own card cover (Varro keeps `zafir`).
  zafir_pc: 'zafir-pc.jpg',
  ossa: 'ossa.jpg',
  kaelen: 'kaelen.jpg',
  oiltooth: 'oiltooth.jpg',
  silas: 'silas.jpg',
  drennick: 'drennick.jpg',
  oram: 'oram.jpg',
  brin: 'brin.jpg',
  rell: 'rell.jpg',
  handler: 'handler.jpg',
  skiffbay: 'skiffbay.jpg',
  // v150: Jaxson's Stall after he has gone. Iron lean-to, wrench cut-out, cold sap.
  stall_empty: 'stall-empty.jpg',
  skiff_bay_docks: 'skiff-bay-docks.jpg',
  // v169: the Threshold stair (its own art), and the dark placeholder for Chapter Two scenes still without art.
  stairs: 'stairs.jpg',
  ch2_dark: 'ch2-dark.jpg',
  ch2_s_p_supply: 'ch2-p-supply.jpg',
  ch2_s_p_drillrun: 'ch2-p-drillrun.jpg',
  ch2_s_survivor: 'ch2-survivor.jpg',
  ch2_s_approach: 'ch2-approach.jpg',
  ch2_s_ditch: 'ch2-ditch.jpg',
  ch2_s_gully: 'ch2-gully.jpg',
  ch2_s_irongut: 'ch2-irongut.jpg',
  ch2_s_ribs: 'ch2-ribs.jpg',
  ch2_s_ribs_lift: 'ch2-ribs-lift.jpg',
  ch2_s_ribs_lift_solo: 'ch2-ribs-lift-solo.jpg',
  ch2_s_vein: 'ch2-vein.jpg',
  ch2_s_cache: 'ch2-cache.jpg',
  ch2_s_heart: 'ch2-heart.jpg',
  ch2_s_trapped: 'ch2-trapped.jpg',
  ch2_s_end: 'ch2-end.jpg',
  ch2_s_gate: 'ch2-gate.jpg',
  stray_collector: 'stray-collector.jpg',
  bay_pike: 'bay_pike.jpg',
  corvin: 'corvin.jpg',
  guard: 'guard.jpg',
  yard: 'yard.jpg',
  vents: 'steam-vents.jpg',
  mira: 'mira.jpg',
  korvan: 'korvan.jpg',
  storm: 'camp-storm.jpg',
  jaxson_reunion: 'jaxson-reunion.jpg',
  bootprints: 'bootprints.jpg',
  camp_shiv: 'camp-shiv.jpg',
  bay_sarn: 'bay_sarn.jpg',
  bay_vetch: 'bay_vetch.jpg',
  hotwire: 'hotwire.jpg',
  carapace: 'carapace.jpg',
  jodi: 'jodi.jpg',
  hoard: 'hoard.jpg',
  rim_gullet: 'rim-gullet.jpg',
  rim_bonewash: 'rim-bonewash.jpg',
  maw_lip: 'maw-lip.jpg',
  maw_ribs: 'maw-ribs.jpg',
  maw_hold: 'maw-hold.jpg',
  maw_wreck: 'maw-wreck.jpg',
  last_fence: 'last-fence.jpg',
  noon_country: 'noon-country.jpg',
  hymn_road: 'hymn-road.jpg',
  cache_run: 'cache-run.jpg',
  lash_holds: 'lash-holds.jpg',
  valued_thing: 'valued-thing.jpg',
  ch1_end: 'ch1-end.jpg',
  under_jaw: 'under-jaw.jpg',
  masked_figure: 'masked-figure.jpg',
  masked_far: 'masked-far.jpg',
  // v266: the set-piece beats.
  masked_hand: 'masked-hand.jpg',
  masked_reveal: 'masked-reveal.jpg',
  masked_mark_outcast: 'masked-mark-outcast.jpg',
  masked_mark_prisoner: 'masked-mark-prisoner.jpg',
  masked_mark_vessel: 'masked-mark-vessel.jpg',
  south_wind: 'south-wind.jpg',
  holding_cells: 'holding-cells.jpg',
  prisoner_opening: 'prisoner-opening.jpg',
  rim_pilgrims_scar: 'rim-pilgrims-scar.jpg',
  courtguard: 'courtguard.jpg',
  p1_sift_gate: 'p1-sift-gate.jpg',
  p1_log_vents: 'p1-log-vents.jpg',
  p1_log_deck: 'p1-log-deck.jpg',
  p1_dugouts: 'p1-dugouts.jpg',
  // v219: Sable Varn's tent on the Spine, her own scene art (not the well).
  p1_sable_tent: 'p1-sable-tent.jpg',
  p1_skimmer: 'p1-skimmer.jpg',
  p1_dusteye: 'p1-dusteye.jpg',
  p1_echo_gate: 'p1-echo-gate.jpg',
  p1_conduits: 'p1-conduits.jpg',
  p1_parade: 'p1-parade.jpg',
  v205_breach: 'conduit-breach.jpg',
  ch3_capture: 'ch3-capture.jpg',
  ch3_wagon: 'ch3-wagon.jpg',
  ch3_supply: 'ch3-supply.jpg',
  ch3_tent: 'ch3-tent.jpg',
  ch3_crosshaven: 'ch3-crosshaven.jpg',
  ch3_gatehouse: 'ch3-gatehouse.jpg',
  sq_sluice_spine: 'sq-sluice-spine.jpg',
  sq_sluice_camp: 'sq-sluice-camp.jpg',
  sq_sluice_thresh: 'sq-sluice-thresh.jpg',
  sq_chute: 'sq-chute.jpg',
  sq_beacon: 'sq-beacon.jpg',
  sq_culvert: 'sq-culvert.jpg',
  sq_seam: 'sq-seam.jpg',
  sq_drywell: 'sq-drywell.jpg',
  ch3_courtyard: 'ch3-courtyard.jpg',
  ch3_junction: 'ch3-junction.jpg',
  ch3_rustvein: 'ch3-rustvein.jpg',
  ch3_causeway: 'ch3-causeway.jpg',
  ch3_ossuary: 'ch3-ossuary.jpg',
  ch3_trench: 'ch3-trench.jpg',
  ch3_relay: 'ch3-relay.jpg',
  ch3_siphon: 'ch3-siphon.jpg',
  ch4_choke: 'ch4-choke.jpg',
  ch4_toll: 'ch4-toll.jpg',
  ch4_wren: 'ch4-wren.jpg',
  ch4_vat: 'ch4-vat.jpg',
  ch4_ribs: 'ch4-ribs.jpg',
  ch4_turnoff: 'ch4-turnoff.jpg',
  ch4_haul: 'ch4-haul.jpg',
  ch4_slips: 'ch4-slips.jpg',
  ch4_under: 'ch4-under.jpg',
  ch4_lip: 'ch4-lip.jpg',
  ch4_ruts: 'ch4-ruts.jpg',
  ch4_stack: 'ch4-stack.jpg',
  ch4_iron: 'ch4-iron.jpg',
  ch4_wren_gone: 'ch4-wren-gone.jpg',
  bone_wash_hunter: 'bone-wash-hunter.jpg',
  jodi_tarp: 'jodi-tarp.jpg',
  beat_escaped: 'beat-escaped.jpg',
  beat_kin: 'beat-kin.jpg',
  beat_ugly: 'beat-ugly.jpg',
  beat_ossa_road: 'beat-ossa-road.jpg',
  beat_stilts: 'beat-stilts.jpg',
  beat_the_day: 'beat-the-day.jpg',
  beat_sybella_road: 'beat-sybella-road.jpg',
  beat_skiff_smoke: 'beat-skiff-smoke.jpg',
  beat_her_shadow: 'beat-her-shadow.jpg',
  beat_bone_cairn: 'beat-bone-cairn.jpg',
  beat_bone_market: 'beat-bone-market.jpg',
  beat_hymn_scar: 'beat-hymn-scar.jpg',
  beat_south_gullet: 'beat-south-gullet.jpg',
  beat_south_vessel: 'beat-south-vessel.jpg',
  beat_land_gullet: 'beat-land-gullet.jpg',
  beat_land_wash: 'beat-land-wash.jpg',
  beat_land_scar: 'beat-land-scar.jpg',
  beat_rim_wash: 'beat-rim-wash.jpg',
  beat_rim_scar: 'beat-rim-scar.jpg',
  beat_false_cell: 'beat-false-cell.jpg',
  beat_guard_post: 'beat-guard-post.jpg',
  beat_the_wire: 'beat-the-wire.jpg',
  beat_dry_well: 'beat-dry-well.jpg',
  ch3_vault_fight: 'ch3-vault-fight.jpg',
  ch3_vex_fight: 'ch3-vex-fight.jpg',
  ch3_ash_fight: 'ch3-ash-fight.jpg',
  ch3_wagon_wren: 'ch3-wagon-wren.jpg',
  ch3_wren_deal: 'ch3-wren-deal.jpg',
  v205_subdrain: 'sub-drain.jpg',
  v205_oasis: 'oasis-reserve.jpg',
  p2_rubble: 'p2-rubble.jpg',
  p2_shanty: 'p2-shanty.jpg',
  p2_anvil: 'p2-anvil.jpg',
  p2_drill_deck: 'p2-drill-deck.jpg',
  p2_vents: 'p2-vents.jpg',
  p2_vein_approach: 'p2-vein-approach.jpg',
  p2_crucible: 'p2-crucible.jpg',
  p2_lock: 'p2-lock.jpg',
  np_canyon: 'np-approach-canyon.jpg',
  np_gate: 'np-threshold-gate.jpg',
  np_command: 'np-seeker-command.jpg',
  np_overlook: 'np-wardens-overlook.jpg',
  np_siftline: 'np-resin-sift-line.jpg',
  np_ration: 'np-ration-line.jpg',
  np_genpop: 'np-general-population.jpg',
  np_shattered: 'np-shattered-spine.jpg',
  np_ossuary: 'np-ossuary.jpg',
  np_tunnels: 'np-tunnels-below.jpg',
  np_gullet: 'np-gullet-descent.jpg',
  np_bargain: 'np-thalias-bargain.jpg',
  np_hidden: 'np-thalias-hidden-exit.jpg',
  np_mill: 'np-mill-line.jpg',
  np_shim: 'np-kaelens-shim.jpg',
  down: 'down.jpg',
  resin_vault: 'resin-vault.jpg',
  extraction_rig: 'extraction-rig.jpg',
  rim_cutter: 'rim-cutter.jpg',
  waste_scavenger: 'waste-scavenger.jpg',
  amber_husk: 'amber-husk.jpg',
  dust_jackal: 'dust-jackal.jpg',
  rib_worm: 'rib-worm.jpg',
  vat_leech: 'vat-leech.jpg',
  hymn_moth: 'hymn-moth.jpg',
  amber_tick: 'amber-tick.jpg',
  shard_pup: 'shard-pup.jpg',
}

/**
 * The band of each cover that must stay visible above the story panel, as [top, bottom] fractions
 * of the image height. People, skiff legs, and the glowing things you can take live in this band.
 * When the band is taller than the clear window over the story, the cover scales down (blurred fill
 * at the sides) instead of hiding the band behind text. See `.scene-img` in index.css.
 */
export const COVER_BAND: Record<CoverKey, [number, number]> = {
  // v168: Chapter Two door art. Faces sit high; wide shots keep the middle band.
  ch2_fight_dragoon: [0.08, 0.72],
  heavy_seeker: [0.05, 0.85],
  patrol_squad: [0.05, 0.85],
  drill_crew: [0.05, 0.85],
  seeker_hound_handler: [0.05, 0.85],
  turret_skiff: [0.1, 0.85],
  foreman_rig_guards: [0.05, 0.85],
  rig_vent_patrol: [0.05, 0.85],
  ch2_o_hermit: [0.05, 0.85],
  ch2_fight_drill_lead: [0.08, 0.72],
  ch2_fight_patrol: [0.08, 0.72],
  ch2_o_abyss: [0.08, 0.72],
  ch2_o_bounty: [0.18, 0.86],
  ch2_o_cage: [0.08, 0.72],
  ch2_o_hounds: [0.18, 0.86],
  ch2_o_root: [0.18, 0.86],
  ch2_o_stakes: [0.08, 0.72],
  ch2_o_stilts: [0.18, 0.86],
  ch2_o_strays: [0.18, 0.86],
  ch2_o_wash: [0.18, 0.86],
  ch2_p_abyss: [0.08, 0.72],
  ch2_p_bays: [0.18, 0.86],
  ch2_p_bilge: [0.18, 0.86],
  ch2_p_haul: [0.18, 0.86],
  ch2_p_jaws: [0.08, 0.72],
  ch2_p_shaft: [0.18, 0.86],
  ch2_p_sift: [0.18, 0.86],
  ch2_v_bleed: [0.08, 0.72],
  ch2_v_blown: [0.18, 0.86],
  ch2_v_garden: [0.18, 0.86],
  ch2_v_greg: [0.08, 0.72],
  ch2_v_murch: [0.08, 0.72],
  ch2_v_outpost: [0.18, 0.86],
  ch2_v_ribs: [0.08, 0.72],
  ch2_v_scar: [0.18, 0.86],
  ch2_v_stair: [0.18, 0.86],
  ch2_v_test: [0.08, 0.72],
  world: [0.05, 0.75],
  hunger: [0.05, 0.75],
  greg: [0.0, 0.6],
  greg_empty: [0.08, 0.62],
  murch: [0.0, 0.65],
  vex: [0.02, 0.8],
  spine: [0.15, 0.85],
  threshold: [0.1, 0.85],
  stairs: [0.1, 0.85],
  ch2_dark: [0.1, 0.85],
  // v170: Chapter Two scene art. Bands keep the people and the subject above the story panel on phones.
  ch2_s_p_supply: [0.15, 0.75],
  ch2_s_p_drillrun: [0.1, 0.9],
  ch2_s_survivor: [0.15, 0.95],
  ch2_s_approach: [0.2, 0.8],
  ch2_s_ditch: [0.05, 0.9],
  ch2_s_gully: [0.05, 0.75],
  ch2_s_irongut: [0.05, 0.7],
  ch2_s_ribs: [0.2, 0.95],
  ch2_s_ribs_lift: [0.05, 0.65],
  ch2_s_ribs_lift_solo: [0.05, 0.65],
  ch2_s_vein: [0.15, 0.9],
  ch2_s_cache: [0.15, 0.85],
  ch2_s_heart: [0.5, 0.95],
  ch2_s_trapped: [0.1, 0.9],
  ch2_s_end: [0.1, 0.75],
  ch2_s_gate: [0.3, 0.85],
  valerius: [0.05, 0.7],
  hound: [0.05, 0.8],
  sybella: [0.0, 0.6],
  thalia: [0.05, 0.88],
  zafir: [0.08, 0.78],
  zafir_pc: [0.0, 0.9],
  ossa: [0.15, 0.95],
  kaelen: [0.05, 0.72],
  oiltooth: [0.05, 0.78],
  silas: [0.0, 0.6],
  // Drennick's face and glasses are in the top 60%.
  drennick: [0.0, 0.62],
  oram: [0.1, 0.9],
  brin: [0.05, 0.72],
  rell: [0.1, 0.85],
  // The handler's face and chains sit up top; keep the hound's head too (lower right), so the hound fight card still shows it.
  handler: [0, 0.88],
  // Skiff Bay: the four bays, the people, and Vetch's torch.
  skiffbay: [0.2, 0.84],
  // The Cartel barge, the tarp Strider, and the white skiff's amber crane.
  skiff_bay_docks: [0.15, 0.85],
  // The hooded collector, hood to boots, with the spine bones at his feet.
  stray_collector: [0.02, 0.85],
  // Pike's bolt glows in the rear knee joint; the skiff legs reach the cradle.
  bay_pike: [0.12, 0.82],
  // Corvin's face sits high; keep his head and hands.
  corvin: [0.0, 0.75],
  // Guardhouse vents and the Strider walker both sit in the middle band.
  guard: [0.15, 0.85],
  // Vat mouths and the bent prisoners fill the lower two-thirds.
  yard: [0.25, 0.95],
  // The far grate and the side jets of steam sit across the middle.
  vents: [0.15, 0.8],
  // Mira's face and the brass pendant sit in the upper band.
  mira: [0.0, 0.75],
  // Korvan's amber-scarred face is center-left in the upper half.
  korvan: [0.0, 0.7],
  // The storm wall over the camp sits across the middle.
  storm: [0.15, 0.85],
  // v195: dark placeholder until the reunion art lands.
  jaxson_reunion: [0.2, 0.8],
  // The prints run up the lower half toward the tent.
  bootprints: [0.3, 1.0],
  // Both hands on the bar and the sparks sit in the middle band.
  camp_shiv: [0.25, 0.85],
  // Sarn's bolts and scrap pile are on the crate in front.
  bay_sarn: [0.12, 0.96],
  // Vetch's vial sits under the skiff; the copper wire and the torch are low.
  bay_vetch: [0.15, 0.9],
  // Jaxson on his back under the hull, the spark, the toolbox.
  hotwire: [0.2, 0.9],
  carapace: [0.0, 0.75],
  // Jodi's face, the python, both vultures and her torso sit in the top 60%; the jar, skull and rats are below.
  jodi: [0.02, 0.62],
  // Kaelen's crate lead: the open crate with its tally marks sits lower left-center.
  hoard: [0.42, 1.0],
  // Maw arrivals, one per door: the walker and the ribs / bone road / cairn ridge.
  rim_gullet: [0.1, 0.85],
  rim_bonewash: [0.2, 0.95],
  // Maw places: the trail and the bone arches; the rib tunnel; the sealed amber between tusks; the wreck and the bench.
  maw_lip: [0.25, 0.95],
  maw_ribs: [0.2, 0.9],
  maw_hold: [0.1, 0.9],
  maw_wreck: [0.3, 0.95],
  last_fence: [0.2, 0.9],
  noon_country: [0.2, 0.9],
  hymn_road: [0.2, 0.9],
  cache_run: [0.2, 0.9],
  lash_holds: [0.2, 0.9],
  valued_thing: [0.2, 0.9],
  ch1_end: [0.2, 0.9],
  under_jaw: [0.2, 0.9],
  // The masked figure: hood, both eyeholes and the whole mask down to the beard stay in frame (hood at the top edge, chin near 0.88).
  masked_figure: [0.0, 0.88],
  // v164: the far-rise glimpse. The small hooded figure on the ridge and the crest under him (figure at 0.36-0.46 of the height, ridge to about 0.6).
  masked_far: [0.15, 0.62],
  masked_hand: [0.05, 0.8],
  masked_reveal: [0.05, 0.8],
  masked_mark_outcast: [0.05, 0.8],
  masked_mark_prisoner: [0.05, 0.8],
  masked_mark_vessel: [0.05, 0.8],
  // v165: Sybella's skiff on the Bone Wash: crane top near 0.09, the blindfold, the hull, and the runners near 0.72.
  south_wind: [0.08, 0.74],
  // The prisoner's face and both hands on the bar, the amber gap, and the wrench on the floor all sit between these two lines.
  holding_cells: [0.1, 0.92],
  // v191: razor-wire, vents, harvesters and the tower along the top; the prisoner face-down in the muck.
  prisoner_opening: [0.08, 0.95],
  rim_pilgrims_scar: [0.15, 0.9],
  // Court Guard: face, coat, and the curved blade.
  courtguard: [0.05, 0.85],
  p1_sift_gate: [0.08, 0.72],
  p1_log_vents: [0.08, 0.72],
  p1_log_deck: [0.08, 0.72],
  p1_dugouts: [0.08, 0.72],
  // Her face to the blade and the ember.
  // v248: her hair starts ~5% down; a 0.12 top let short stages clip her head on phones.
  p1_sable_tent: [0.02, 0.92],
  p1_skimmer: [0.08, 0.72],
  p1_dusteye: [0.08, 0.72],
  p1_echo_gate: [0.08, 0.72],
  p1_conduits: [0.08, 0.72],
  p1_parade: [0.08, 0.72],
  v205_breach: [0.08, 0.72],
  ch3_capture: [0.15, 0.9],
  ch3_wagon: [0.1, 0.8],
  ch3_supply: [0.1, 0.8],
  ch3_tent: [0.1, 0.8],
  ch3_crosshaven: [0.1, 0.8],
  // v241: the guard's skull down to the padlocked footlocker at his boots.
  ch3_gatehouse: [0.12, 0.88],
  // v245: side-quest spots. The crate, sack, box, pouch, seam and slate stay above the story panel.
  sq_sluice_spine: [0.1, 0.88],
  sq_sluice_camp: [0.05, 0.7],
  sq_sluice_thresh: [0.1, 0.9],
  sq_chute: [0.05, 0.85],
  sq_beacon: [0.05, 0.85],
  sq_culvert: [0.1, 0.85],
  sq_seam: [0.15, 0.8],
  sq_drywell: [0.05, 0.9],
  // v242: the look-out on the wall down to the sunk frames; the road and both channels at the Junction.
  ch3_courtyard: [0.12, 0.85],
  ch3_junction: [0.2, 0.8],
  // v249: gate spikes to its footing, and Marta in the hut window.
  ch3_rustvein: [0.05, 0.85],
  // v250: the mound line on the ridge down to the flagstones and the drainage ribs.
  ch3_causeway: [0.2, 0.85],
  // v253: canyon gap and marker top down to the broken flagstones and the boot prints by the chunk.
  ch3_ossuary: [0.08, 0.8],
  ch3_trench: [0.08, 0.72],
  ch3_relay: [0.08, 0.72],
  ch3_siphon: [0.08, 0.78],
  // v263 (branch): Chapter 4 covers, locked by Jeramie 2026-11-29; phone-checked at these bands.
  ch4_choke: [0.05, 0.8],
  ch4_toll: [0.05, 0.8],
  ch4_wren: [0.05, 0.75],
  ch4_vat: [0.05, 0.8],
  ch4_ribs: [0.05, 0.8],
  ch4_turnoff: [0.05, 0.8],
  ch4_haul: [0.05, 0.8],
  ch4_slips: [0.05, 0.8],
  ch4_under: [0.05, 0.8],
  ch4_lip: [0.05, 0.8],
  ch4_ruts: [0.05, 0.8],
  ch4_stack: [0.05, 0.8],
  ch4_iron: [0.05, 0.8],
  ch4_wren_gone: [0.3, 0.95],
  bone_wash_hunter: [0.05, 0.72],
  jodi_tarp: [0.08, 0.72],
  beat_escaped: [0.06, 0.62],
  beat_kin: [0.06, 0.62],
  beat_ugly: [0.06, 0.62],
  beat_ossa_road: [0.06, 0.62],
  beat_stilts: [0.06, 0.62],
  beat_the_day: [0.06, 0.62],
  beat_sybella_road: [0.06, 0.62],
  beat_skiff_smoke: [0.06, 0.62],
  beat_her_shadow: [0.06, 0.62],
  beat_bone_cairn: [0.06, 0.62],
  beat_bone_market: [0.06, 0.62],
  beat_hymn_scar: [0.06, 0.62],
  beat_south_gullet: [0.06, 0.62],
  beat_south_vessel: [0.06, 0.62],
  beat_land_gullet: [0.06, 0.62],
  beat_land_wash: [0.06, 0.62],
  beat_land_scar: [0.06, 0.62],
  beat_rim_wash: [0.06, 0.62],
  beat_rim_scar: [0.06, 0.62],
  beat_false_cell: [0.06, 0.62],
  beat_guard_post: [0.06, 0.62],
  beat_the_wire: [0.06, 0.62],
  beat_dry_well: [0.06, 0.62],
  ch3_vault_fight: [0.1, 0.8],
  ch3_vex_fight: [0.05, 0.85],
  ch3_ash_fight: [0.05, 0.85],
  ch3_wagon_wren: [0.05, 0.75],
  ch3_wren_deal: [0.05, 0.85],
  v205_subdrain: [0.08, 0.72],
  v205_oasis: [0.08, 0.72],
  p2_rubble: [0.08, 0.72],
  p2_shanty: [0.08, 0.72],
  p2_anvil: [0.08, 0.72],
  p2_drill_deck: [0.08, 0.72],
  p2_vents: [0.08, 0.72],
  p2_vein_approach: [0.08, 0.72],
  p2_crucible: [0.08, 0.72],
  p2_lock: [0.08, 0.72],
  np_canyon: [0.08, 0.72],
  np_gate: [0.08, 0.72],
  np_command: [0.08, 0.72],
  np_overlook: [0.08, 0.72],
  np_siftline: [0.08, 0.72],
  np_ration: [0.08, 0.72],
  np_genpop: [0.08, 0.72],
  np_shattered: [0.08, 0.72],
  np_ossuary: [0.08, 0.72],
  np_tunnels: [0.08, 0.72],
  np_gullet: [0.08, 0.72],
  np_bargain: [0.08, 0.72],
  np_hidden: [0.08, 0.72],
  np_mill: [0.08, 0.72],
  np_shim: [0.08, 0.72],
  // Approach Dry: the fallen figure and the empty glass, center-lower.
  down: [0.35, 0.95],
  // The newest amber figure in the light, the Seeker chalking below it.
  resin_vault: [0.2, 0.95],
  // The scavenger's face, the tubes, and the ledger-drum.
  extraction_rig: [0.1, 0.85],
  // The crouched cutter and the blade on the ledge.
  rim_cutter: [0.05, 0.65],
  // Club over the shoulder down to the boots.
  waste_scavenger: [0.0, 0.65],
  // The whole husk, head to feet, core in the chest.
  amber_husk: [0.05, 0.95],
  // Ears to paws.
  dust_jackal: [0.1, 0.65],
  // The breaching worm and its ringed maw, above the footprints.
  rib_worm: [0.1, 0.9],
  vat_leech: [0.1, 0.9],
  hymn_moth: [0.1, 0.9],
  // Legs, glowing sac, and the rock it clings to.
  amber_tick: [0.05, 0.75],
  // Crystal spines to paws.
  shard_pup: [0.0, 0.65],
  // Pegs, the wrench cut-out, and the bench.
  stall_empty: [0.05, 0.65],
}

export function coverBand(key: CoverKey): [number, number] {
  return COVER_BAND[key] ?? [0, 0.5]
}

const PERSON_COVER: Record<PersonId, CoverKey> = {
  oiltooth: 'oiltooth',
  kaelen: 'kaelen',
  valerius: 'valerius',
  rell: 'rell',
  silas: 'silas',
  drennick: 'drennick',
  thalia: 'thalia',
  oram: 'oram',
  brin: 'brin',
  zafir: 'zafir',
  ossa: 'ossa',
  sybella: 'sybella',
  handler: 'handler',
  // The Stray collector hunt has its own cover (stray_collector); the named Strays use their portraits.
  korvan: 'korvan',
  mira: 'mira',
  corvin: 'corvin',
  jodi: 'jodi',
  carapace: 'carapace',
}

function npcCover(sceneId: string, state?: GameState): CoverKey | null {
  // v146: personAtScene drops Jaxson from Camp-04 once Chapter One is done.
  const p = personAtScene(sceneId, state)
  return p ? PERSON_COVER[p.id] : null
}

export function playCoverFile(key: CoverKey): string {
  // v147: never an empty src. v151: an unknown key gets the Blood Yard, not the old fence cover.
  return FILES[key] ?? FILES.yard
}

/** Neutral fight cover: the hub's land, or the door's road on the Cache Run and at the Maw. */
function fightGround(state: GameState, scene: Pick<Scene, 'id' | 'chapterId' | 'hubId'>): CoverKey {
  const hub = scene.chapterId === 'cache-run' || state.chapterId === 'cache-run' ? undefined : (scene.hubId ?? state.hubId)
  if (hub === 'camp04') return 'yard'
  if (hub === 'spine') return 'spine'
  if (hub === 'threshold') return 'threshold'
  if (state.door === 'outcast') return 'rim_bonewash'
  if (state.door === 'vessel') return 'rim_pilgrims_scar'
  return 'rim_gullet'
}

/** v225: one painting per Hunger, Maw, or reused map beat. The shared portrait stays on the beat that owns the person. */
function hungerBeatCover(id: string, door: GameState['door']): CoverKey | null {
  if (id === 'ch1:v-hymn' && door === 'vessel') return 'beat_hymn_scar'
  if (id === 'ch1:south-wind' && door === 'prisoner') return 'beat_south_gullet'
  if (id === 'ch1:south-wind' && door === 'vessel') return 'beat_south_vessel'
  if (id === 'ch1:land' && door === 'prisoner') return 'beat_land_gullet'
  if (id === 'ch1:land' && door === 'outcast') return 'beat_land_wash'
  if (id === 'ch1:land' && door === 'vessel') return 'beat_land_scar'
  if (id === 'maw:rim' && door === 'outcast') return 'beat_rim_wash'
  if (id === 'maw:rim' && door === 'vessel') return 'beat_rim_scar'
  const fixed: Record<string, CoverKey> = {
    'ch1:p-ossa': 'beat_escaped',
    'ch1:o-ossa': 'beat_kin',
    'ch1:ossa-rob': 'beat_ugly',
    'ch1:ossa-talk': 'beat_ossa_road',
    'maw:stilt': 'beat_stilts',
    'maw:ossa-day': 'beat_the_day',
    // v258: the name is said in the same shade, under the same painting.
    'maw:ossa-name': 'beat_the_day',
    'ch1:sybella': 'beat_sybella_road',
    'maw:smoke': 'beat_skiff_smoke',
    'maw:sybella-shadow': 'beat_her_shadow',
    'ch1:v-zafir': 'beat_bone_cairn',
    'maw:market': 'beat_bone_market',
    'thresh:cell': 'beat_false_cell',
    'thresh:guard': 'beat_guard_post',
    'camp:wire': 'beat_the_wire',
    'spine:well': 'beat_dry_well',
  }
  return fixed[id] ?? null
}

/** Interrupt faces first, then the door's land, then Hunger / world. */
export function playCoverKey(state: GameState, scene: Pick<Scene, 'id' | 'art' | 'chapterId' | 'hubId'>): CoverKey {
  const id = scene.id
  // Down, on every door: the collapse art, never the scene you fell in.
  if (state.flags.downed || (state.health ?? 1) <= 0) return 'down'
  if (state.flags.encounterHere) {
    const kind = state.flags.encounterKind
    if (kind === 'masked') return 'masked_figure'
    // The pup has no handler, so it gets the ground you are on (like jackals and ticks), not the handler portrait.
    if (kind === 'handler') return 'handler'
    // v142: the hound fight shows the Hound-handler portrait (his hound is in it), not the old hound art.
    if (kind === 'hound') return 'handler'
    if (kind === 'overseer') return 'valerius'
    if (kind === 'greg') return 'greg'
    // v168: Chapter Two fight art.
    if (id.startsWith('ch2:')) {
      if (kind === 'dragoon') return 'ch2_fight_dragoon'
      if (kind === 'drilllead') return 'ch2_fight_drill_lead'
      if (kind === 'seekerpatrol') return 'ch2_fight_patrol'
    }
    if ((kind === 'strayhunter' || kind === 'strayhound') && state.sceneId === 'ch1:leave' && state.door === 'outcast') return 'bone_wash_hunter'
    if (kind === 'strayhunter' || kind === 'strayhound') return STRAY_HUNTER_COVER as CoverKey
    // v203: roster art. Seeker Patrol and Drill Lead fights off Into the Maw get their own covers.
    if (kind === 'vex') return 'ch3_vex_fight'
    if (kind === 'ash') return 'ch3_ash_fight'
    // v263: the Choke ambush is fought in the Choke.
    if (kind === 'packleader') return 'ch4_choke'
    if (kind === 'lockboss') return 'heavy_seeker'
    if (kind === 'seekerpatrol') return 'patrol_squad'
    if (kind === 'drilllead') return 'drill_crew'
    if (kind === 'packhound' && state.flags.packCartel) return 'handler'
    if (kind === 'seekerhandler' || kind === 'packhound') return 'seeker_hound_handler'
    if (kind === 'skiff') return 'turret_skiff'
    if (kind === 'foreman' || kind === 'rigguard') return 'foreman_rig_guards'
    if (kind === 'rigpatrol') return 'rig_vent_patrol'
    if (kind === 'dragoon') return 'courtguard'
    if (kind === 'patrol') return 'rell'
    if (kind === 'courtguard' || kind === 'thaliaguard') return 'courtguard'
    if (kind === 'collector' || kind === 'sablewave') return SPINE_HUNTER.art
    if (kind === 'carapace') return CARAPACE_HUNTER.art
    if (kind === 'runner') return 'brin'
    if (kind === 'cutter') return 'rim_cutter'
    if (kind === 'scavenger') return 'waste_scavenger'
    if (kind === 'husk') return 'amber_husk'
    if (kind === 'jackal') return 'dust_jackal'
    if (kind === 'ribworm') return 'rib_worm'
    if (kind === 'leech') return 'vat_leech'
    if (kind === 'moth') return 'hymn_moth'
    if (kind === 'tick') return 'amber_tick'
    if (kind === 'pup') return 'shard_pup'
    // No enemy art yet (husk, scavenger, cutter, jackal, tick, pup): the neutral ground cover, never a face from the scene.
    return fightGround(state, scene)
  }
  // The masked figure: his block screen, and any result line that is his.
  if (state.flags.maskedHere) return 'masked_figure'
  if (isMaskedFlash(state.flash)) return maskedCoverKey(state.flash)
  // Stray Hunter: its cover slot, neutral fight ground until the art lands.
  if (state.flags.strayHunterHere && state.sceneId === 'ch1:leave' && state.door === 'outcast') return 'bone_wash_hunter'
  if (state.flags.strayHunterHere) return (STRAY_HUNTER_COVER as CoverKey | null) ?? fightGround(state, scene)
  if (id === 'spine:jodi-tarp') return 'jodi_tarp'
  const beat = hungerBeatCover(id, state.door)
  if (beat) return beat
  if (isSybellaOverlay(state) || id.startsWith('maw:sybella')) return 'sybella'
  if (isCampHunt(state)) return campHuntIsValerius(state) ? 'valerius' : 'handler'
  if (id === 'camp:hunter' || id === 'camp:valerius' || id === 'camp:tower') return 'valerius'
  if (isSpineHunt(state)) return spineHunterFor(state).art
  // The Court Guard hunt shows the guard, not Thalia's portrait.
  if (isThreshHunt(state)) return 'courtguard'
  if (id === 'spine:valerius') return 'valerius'
  if (id === 'spine:hunter' || id === 'spine:hound') return 'handler'
  // Cup-Shadow is Kaelen's pack-shade, never Thalia's.
  if (id === 'thresh:sift') return 'kaelen'
  if (id === 'thresh:thalia' || id.startsWith('thresh:thalia')) return 'thalia'

  // v150: the empty stall has its own art, never the camp fence cover.
  if (id === 'camp:lean' && state.flags.chapter1Done) return 'stall_empty'
  // v151: no scene uses the fence cover (camp04.jpg) any more.
  // v191: the quiet holding-cells art is the scene after 'Sit up'.
  if (id === 'camp:cages') return 'holding_cells'
  if (state.flags.chapter1Done && id.startsWith('camp:jaxson')) return 'stall_empty'
  if (state.flags.chapter1Done && id === 'crisis:camp') return 'down'
  if (state.door === 'prisoner' && (id === 'crisis:spine' || id === 'crisis:spine-again' || id === 'crisis:thresh')) return 'down'
  if (id === 'camp:gate') return 'guard'
  if (id === 'camp:forced') return 'storm'
  // v154: the Court is the hall, not Thalia's portrait. Her portrait stays on her scene and the Stairs, so the three no longer look like one screen.
  if (id === 'thresh:court') return 'threshold'
  const who = npcCover(id, state)
  if (who) return who

  // The hotwire art is the one-time lookout beat: station down, Jaxson under his skiff.
  if (id === 'camp:bay') return bayLookout(state) ? 'hotwire' : 'skiff_bay_docks'
  if (id === 'camp:bay-pike') return 'bay_pike'
  if (id === 'camp:relic') return 'hoard'
  // v191: the first Prisoner scene matches its text: face-down in the pen muck, Camp-04 loud around you.
  if (id === 'open:prisoner') return 'prisoner_opening'
  if (id === 'crisis:maw') return 'down'
  // The Cache Run collapse is a Down screen too.
  if (id === 'crisis:dunes') return 'down'
  // v147: the camp Sap-0 rescue after Chapter One has nobody in it: the Down art.
  if (id === 'crisis:camp-alone') return 'down'
  if (id === 'ch1:ossa-fix') return 'lash_holds'
  if (id === 'ch1:hollow') return 'valued_thing'
  if (id === 'ch1:end') return 'ch1_end'
  if (id === 'ch2:stub') return 'under_jaw'
  // v166: Chapter Two covers.
  // v199: the new places.
  const NEW_PLACE_ART: Record<string, CoverKey> = {'deep:rubble': 'p2_rubble', 'deep:shanty': 'p2_shanty', 'deep:anvil': 'p2_anvil', 'deep:drill-deck': 'p2_drill_deck', 'deep:vents': 'p2_vents', 'deep:vein-approach': 'p2_vein_approach', 'deep:crucible': 'p2_crucible', 'deep:lock': 'p2_lock', 'camp:sift-gate': 'p1_sift_gate', 'camp:log-vents': 'p1_log_vents', 'camp:log-deck': 'p1_log_deck', 'spine:dugouts': 'p1_dugouts', 'spine:sable': 'p1_sable_tent', 'spine:skimmer': 'p1_skimmer', 'spine:dusteye': 'p1_dusteye', 'thresh:echo-gate': 'p1_echo_gate', 'thresh:conduits': 'p1_conduits', 'thresh:parade': 'p1_parade', 'thresh:breach': 'v205_breach', 'thresh:subdrain': 'v205_subdrain', 'thresh:oasis': 'v205_oasis', 'thresh:canyon': 'np_canyon', 'thresh:gate': 'np_gate', 'thresh:command': 'np_command', 'camp:overlook': 'np_overlook', 'camp:siftline': 'np_siftline', 'camp:ration': 'np_ration', 'camp:genpop': 'np_genpop', 'spine:shattered': 'np_shattered', 'spine:ossuary': 'np_ossuary', 'maw:tunnels': 'np_tunnels', 'maw:gullet': 'np_gullet', 'maw:bargain': 'np_bargain', 'ch2:v-hidden': 'np_hidden', 'maw:mill': 'np_mill', 'camp:jammed': 'np_shim'}
  if (NEW_PLACE_ART[id]) return NEW_PLACE_ART[id]
  // v206 DRAFT: Chapter Three covers.
  const CH3_ART: Record<string, CoverKey> = { 'ch3:capture': 'ch3_capture', 'ch3:wagon': 'ch3_wagon', 'ch3:supply': 'ch3_supply', 'ch3:tent': 'ch3_tent', 'ch3:crosshaven': 'ch3_crosshaven', 'ch3:gatehouse': 'ch3_gatehouse', 'ch3:courtyard': 'ch3_courtyard', 'ch3:junction': 'ch3_junction', 'ch3:rustvein': 'ch3_rustvein', 'ch3:causeway': 'ch3_causeway', 'ch3:ossuary': 'ch3_ossuary', 'ch3:trench': 'ch3_trench', 'ch3:relay': 'ch3_relay', 'ch3:siphon': 'ch3_siphon' }
  // v216: Wren's own art (from her portrait card) when she is the helper.
  if (id === 'ch3:wagon' && state.flags.ch3Helper === 'wren') return 'ch3_wagon_wren'
  if (id === 'ch3:tent' && state.flags.wrenPromise) return 'ch3_wren_deal'
  // v268: the End of Chapter Three card keeps the Ossuary Cut's cover (no new art).
  if (id === 'ch3:end') return 'ch3_ossuary'
  if (CH3_ART[id]) return CH3_ART[id]
  // v263 (branch): Chapter 4 covers.
  const CH4_ART: Record<string, CoverKey> = { 'ch4:choke': 'ch4_choke', 'ch4:toll': 'ch4_toll', 'ch4:wren': 'ch4_wren', 'ch4:vat': 'ch4_vat', 'ch4:ribs': 'ch4_ribs', 'ch4:turnoff': 'ch4_turnoff', 'ch4:haul': 'ch4_haul', 'ch4:slips': 'ch4_slips', 'ch4:under': 'ch4_under', 'ch4:lip': 'ch4_lip', 'ch4:ruts': 'ch4_ruts', 'ch4:stack': 'ch4_stack', 'ch4:iron': 'ch4_iron' }
  // v273: the Watch with her gone shows the empty stone (no person).
  if (id === 'ch4:wren' && state.flags.wrenPromiseBroken) return 'ch4_wren_gone'
  if (CH4_ART[id]) return CH4_ART[id]
  // v245: Kaelen's and Varro's side-quest spots.
  const SQ_ART: Record<string, CoverKey> = { 'spine:sq-sluice': 'sq_sluice_spine', 'camp:sq-sluice': 'sq_sluice_camp', 'thresh:sq-sluice': 'sq_sluice_thresh', 'maw:sq-chute': 'sq_chute', 'maw:sq-beacon': 'sq_beacon', 'ch3:sq-culvert': 'sq_culvert', 'ch3:sq-seam': 'sq_seam', 'ch3:sq-drywell': 'sq_drywell' }
  if (SQ_ART[id]) return SQ_ART[id]
  const CH2_ART: Record<string, CoverKey> = {'ch2:greg-toll': 'greg', 'ch2:gate': 'ch2_s_gate', 'ch2:cache': 'ch2_s_cache', 'ch2:trapped': 'ch2_s_trapped', 'ch2:heart': 'ch2_s_heart', 'ch2:end': 'ch2_s_end', 'ch2:o-abyss': 'ch2_o_abyss', 'ch2:o-bounty': 'ch2_o_bounty', 'ch2:o-cage': 'ch2_o_cage', 'ch2:o-hounds': 'ch2_o_hounds', 'ch2:o-hermit': 'ch2_o_hermit', 'ch2:o-root': 'ch2_o_root', 'ch2:o-stakes': 'ch2_o_stakes', 'ch2:o-stilts': 'ch2_o_stilts', 'ch2:o-strays': 'ch2_o_strays', 'ch2:o-wash': 'ch2_o_wash', 'ch2:p-abyss': 'ch2_p_abyss', 'ch2:p-bays': 'ch2_p_bays', 'ch2:p-bilge': 'ch2_p_bilge', 'ch2:p-haul': 'ch2_p_haul', 'ch2:p-jaws': 'ch2_p_jaws', 'ch2:p-shaft': 'ch2_p_shaft', 'ch2:p-sift': 'ch2_p_sift', 'ch2:v-bleed': 'ch2_v_bleed', 'ch2:v-blown': 'ch2_v_blown', 'ch2:v-garden': 'ch2_v_garden', 'ch2:v-greg': 'ch2_v_greg', 'ch2:v-murch': 'ch2_v_murch', 'ch2:v-outpost': 'ch2_v_outpost', 'ch2:v-ribs': 'ch2_v_ribs', 'ch2:v-scar': 'ch2_v_scar', 'ch2:v-stair': 'ch2_v_stair', 'ch2:v-test': 'ch2_v_test', 'ch2:p-supply': 'ch2_s_p_supply', 'ch2:p-drillrun': 'ch2_s_p_drillrun', 'ch2:survivor': 'ch2_s_survivor', 'ch2:approach': 'ch2_s_approach', 'ch2:ditch': 'ch2_s_ditch', 'ch2:gully': 'ch2_s_gully', 'ch2:irongut': 'ch2_s_irongut', 'ch2:ribs': 'ch2_s_ribs', 'ch2:vein': 'ch2_s_vein'}
  // v179: Valerius has moved on; the test chamber shows the outpost, not him.
  if (id === 'ch2:greg-toll' && state.flags.gregDead) return 'greg_empty'
  if (id === 'ch2:v-test' && state.flags.valeriusMoved) return 'ch2_v_outpost'
  // v180: the lift is awake.
  // v181: Murch only when he ran it for you; forced by hand or no Murch, the empty lift.
  // v185: nobody working on the lift, nobody in the picture.
  if (id === 'ch2:ribs' && !state.flags.murchProtected && !state.flags.liftDone) return 'ch2_s_ribs_lift_solo'
  if (id === 'ch2:ribs' && state.flags.liftDone && !state.flags.liftLadder) return state.flags.murchProtected && state.flags.murchShop === 'full' ? 'ch2_s_ribs_lift' : 'ch2_s_ribs_lift_solo'
  if (CH2_ART[id]) return CH2_ART[id]
  // The South Wind: the hull on the horizon, not yet her face. v165: the Outcast sees her skiff on the Bone Wash (it used to borrow the camp dock art).
  if (id === 'ch1:south-wind') return state.door === 'outcast' ? 'south_wind' : fightGround(state, scene)
  // The Vessel's Cache Run (the Pilgrim's Scar) shows the Scar, not the title art.
  if (state.door === 'vessel' && (id === 'ch1:leave' || id === 'ch1:v-hymn')) return 'rim_pilgrims_scar'
  // The Outcast's road start (Cache Run / the Bone Wash) gets the Bone Wash art, not the title art.
  if (id === 'ch1:leave' && state.door === 'outcast') return 'rim_bonewash'
  if (id === 'ch1:leave') return 'cache_run'
  if (id === 'ch1:v-hymn') return 'hymn_road'
  if (id === 'ch1:p-pipe') return 'last_fence'
  if (id === 'ch1:o-noon') return 'noon_country'
  if (id === 'open:vessel') return 'resin_vault'
  if (id === 'thresh:crucible-rig') return 'extraction_rig'
  if (id === 'thresh:stairs') return 'stairs'
  if (id === 'thresh:crucible-stairs') return 'thalia'
  if (id === 'thresh:court-guard') return 'courtguard'
  // The Maw arrival shows the road each door came in by.
  if (id === 'maw:rim' || id === 'ch1:land') {
    if (state.door === 'outcast') return 'rim_bonewash'
    if (state.door === 'vessel') return 'rim_pilgrims_scar'
    return 'rim_gullet'
  }
  if (id === 'maw:lip') return 'maw_lip'
  if (id === 'maw:ribs') return 'maw_ribs'
  if (id === 'maw:hold') return 'maw_hold'
  if (id === 'maw:tuner') return 'maw_wreck'
  if (id === 'camp:guard' || id === 'camp:sabotage') return 'guard'
  if (id === 'camp:yard' || id === 'camp:vats') return 'yard'
  if (id === 'camp:vents') return 'vents'
  if (id === 'spine:korvan') return 'korvan'
  if (id === 'ch1:storm') return 'storm'
  if (id === 'ch1:p-reunion') return 'jaxson_reunion'
  if (id === 'spine:boots') return 'bootprints'
  if (id === 'camp:shiv') return 'camp_shiv'
  if (id === 'camp:bay-sarn') return 'bay_sarn'
  if (id === 'camp:bay-vetch') return 'bay_vetch'

  if (scene.art === 'hunger' || scene.chapterId === 'cache-run' || state.chapterId === 'cache-run' || state.hubId === 'redmaw' || id.startsWith('maw:') || id.startsWith('ch1:') || id.startsWith('ch2:')) {
    return 'hunger'
  }
  if (state.hubId === 'camp04' || id.startsWith('camp:') || id.startsWith('open:prisoner')) return 'yard'
  if (state.hubId === 'spine' || id.startsWith('spine:') || id.startsWith('open:outcast')) return 'spine'
  if (state.hubId === 'threshold' || id.startsWith('thresh:') || id.startsWith('open:vessel')) return 'threshold'
  if (state.door === 'prisoner') return 'yard'
  if (state.door === 'outcast') return 'spine'
  if (state.door === 'vessel') return 'threshold'
  return scene.art === 'world' ? 'world' : 'world'
}
