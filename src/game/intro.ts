/**
 * The six skippable lore cards shown at New Game, before the door choice. Also replayable from the title.
 *
 * Lore lock: the Spire is sealed. The Seekers camp at the Outer Threshold, a fallen spire in the southeast, and cannot open it.
 * What opens it is at Red Maw, so the Seekers send the Vessel out to fetch it. All three doors funnel into
 * Red Maw before the Spire. Do not name what opens the Spire here.
 */
export type IntroCard = {
  id: 'world' | 'sap' | 'cartel' | 'seekers' | 'strays' | 'doors'
  title: string
  /** File under public/intro/. The full image is always shown; the text sits below it. */
  img: string
  /** v201: a tall portrait map. Shown whole (no pan or zoom) and given more of the screen. */
  tall?: boolean
  alt: string
  text: string
}

export const INTRO_CARDS: IntroCard[] = [
  {
    id: 'world',
    title: 'The Amber Shroud',
    img: 'great-bleed.jpg',
    tall: true,
    alt: 'Painted map of the Great Bleed: Ironwood Camp-04 and the Bleached Spine in the north, the Maw in the middle, the Threshold Garrison and the Fallen Spire below it, roads down to the First Active Spire',
    text: 'The sand is ground amber, holding the stagnant memories of a dead civilization. The Great Bleed uncovered the ruins of the First Spires. The greatest of them, in the east, is sealed. Camp-04 sits far west, the Bleached Spine north, the Outer Threshold southeast. All three roads run to Red Maw, the only way to the Spire.',
  },
  {
    id: 'sap',
    title: 'Sap',
    img: 'sap.jpg',
    alt: 'A cracked hand holding a vial of amber Sap labeled Drop',
    text: 'No rain falls here. Oasis Sap bleeds from the roots of the petrified ironwood. Sap is your thirst and your legs. Walking costs Sap, and it tops out at 8. A Drop is one vial of Oasis Sap: drink it for +3. Drops are also what people trade in. At 0 Sap, you dry out.',
  },
  {
    id: 'cartel',
    title: 'The Cartel',
    img: 'cartel.jpg',
    alt: 'A Cartel strip mine at sunset, carts and crates full of glowing amber shards',
    text: 'The Logging Cartel owns Ironwood and its labor camps. Prisoners strip-mine the amber for memory shards, and the Cartel sells the cut. Camp-04 is their far west wire. Out past the wire, the golden storms can disorient or trap travelers.',
  },
  {
    id: 'seekers',
    title: 'The Seekers',
    img: 'seekers.jpg',
    alt: 'Wrapped Seekers with Damascus falchions ring a burning amber shard on an altar while an Amber Husk stands behind them',
    text: 'The Seekers of the Shroud worship the shards and walk Amber Husks to guard what they claim. They camp at the Outer Threshold, a fallen spire to the southeast. They cannot open the sealed Spire. The key lies at Red Maw.',
  },
  {
    id: 'strays',
    title: 'The Dune-Strays',
    img: 'strays.jpg',
    alt: 'A Dune-Stray camp of tents on sledges in the dunes, a Stray walking in',
    text: 'The ruins started a three-way war: the Dune-Strays, the Cartel, and the Seekers. The Strays keep mobile camps on the Bleached Spine and run the cache roads. They answer to neither side. They remember who paid and who did not.',
  },
  {
    id: 'doors',
    title: 'Three doors',
    img: 'doors.jpg',
    alt: 'Three doors: a Cartel wire camp, a Seeker cloth threshold, and a branded Stray outpost',
    text: 'Pick where you wake. Prisoner: Camp-04, the longest road. Outcast: the Bleached Spine, north. Vessel: the Crucible Chambers under the Threshold Court, where the Seekers send you to Red Maw to bring back what opens the Spire. All three roads meet at Red Maw before the Spire.',
  },
]

/** Crossfade between scenes, ms (slow). Starts only after the scene's hold. */
export const INTRO_FADE_MS = 1500
/** The text starts fading in this long after the scene appears… */
export const INTRO_TEXT_DELAY_MS = 1200
/** …and takes this long to fade in fully. */
export const INTRO_TEXT_FADE_MS = 2200
/** Text fully visible at this point in the scene. */
export const INTRO_TEXT_IN_MS = INTRO_TEXT_DELAY_MS + INTRO_TEXT_FADE_MS
/** After the reading time, the scene sits still and fully readable this long before the crossfade. */
export const INTRO_HOLD_MS = 2500

/** Reading time once the text is fully in: about 5.4-9.9 s, longer for longer text. */
export function introReadMs(card: IntroCard): number {
  return Math.round(Math.min(9900, Math.max(5400, 900 + card.text.length * 34)))
}

/** When the picture's slow pan/zoom finishes: the scene is still for the whole hold. */
export function introMotionMs(card: IntroCard): number {
  return INTRO_TEXT_IN_MS + introReadMs(card)
}

/**
 * How long a scene plays before the crossfade to the next one begins, ms:
 * text fades in, reading time, then a still 2.5 s hold.
 */
export function introCardMs(card: IntroCard): number {
  return introMotionMs(card) + INTRO_HOLD_MS
}
