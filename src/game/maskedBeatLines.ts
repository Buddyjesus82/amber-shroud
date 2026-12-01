/**
 * v266: the masked figure's set-piece beats (Jeramie, t1340u). No imports, so the fight and art code can use them.
 * He is the run the sand kept: silent until the Spire, unkillable, never Heat.
 *
 * LOCKED (Jeramie): the beats, the marks, the Spire line (option B).
 * APPROVED (Jeramie, t1346u): all seven set-piece lines below, as written. Do not change their text.
 * The Outcast brand shape (a broken ring with a hooked tail) is approved too (t1345u).
 */

/** The Chapter 1 glimpse: on each door's opening road (the existing glimpse lines). */
export const SET1_SCENES: Record<'prisoner' | 'outcast' | 'vessel', string> = { prisoner: 'ch1:p-pipe', outcast: 'ch1:o-noon', vessel: 'ch1:v-hymn' }
/** The Chapter 2 block, "He fights like you": his fight copies your Strike and Shell. */
export const SET2_SCENES: Record<'prisoner' | 'outcast' | 'vessel', string> = { prisoner: 'ch2:p-bilge', outcast: 'ch2:o-stilts', vessel: 'ch2:v-garden' }
/** v268: the Thalia drain road (Mill Line) also carries the Chapter 2 mirror, once a run. */
export const SET2_BYPASS_SCENES: readonly string[] = ['maw:mill']
/** The Chapter 3 mark: the Barrow Causeway. */
export const SET3_SCENE = 'ch3:causeway'
/** The Chapter 4 block, "Not yet": whichever of these comes first. */
export const SET4_SCENES: readonly string[] = ['ch4:ribs', 'ch4:slips']

/** APPROVED (t1346u): the row on the Causeway once he has been seen on the ridge. */
export const MARK_ROW = { label: 'Climb to where he stood' }
/** APPROVED (t1346u): the three door marks. */
export const MARK_LINES: Record<'prisoner' | 'outcast' | 'vessel', string> = {
  outcast: "Scratched into the flat stone where he stood: your brand's shape. This one is not crossed out.",
  prisoner: 'A pen tag lies on the flat stone where he stood, Camp-04 stamped, the number filed off.',
  vessel: 'On the flat stone where he stood, a strip of white altar linen. An amber-wax seal is pressed into it, whole, not a crack in it.',
}

/** APPROVED (t1346u): the Chapter 4 Wait, the hand at the mask's edge. */
export const HAND_LINE = 'He lifts a hand to the edge of the mask. It stops there.'
/** The existing Chapter 4 refrain. */
export const NOT_YET = 'Not yet.'

/** APPROVED (t1346u): the mask lift at the Spire. */
export const LIFT_LINE = 'He lifts a hand to the edge of the mask. This time it does not stop.'
/** APPROVED (t1346u): the face. */
export const FACE_LINE = 'Under the mask is a face you have only ever seen in still water.'
/** LOCKED (Jeramie, option B): the only words he ever says. */
export const SPIRE_LINE = 'The sand keeps what it takes. It kept me.'
export const SPIRE_SAID = `"${SPIRE_LINE}"`

/**
 * Drafted, NOT approved, NOT wired: a line for after the Chapter 2 mirror fight breaks off. Kept here only as a note.
 * "He moved the way you move."
 */
