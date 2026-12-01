/**
 * v268: the End of Chapter Three card (Jeramie, t1355u), modelled on the Chapter One and Two end cards.
 * Every string marked FLAGGED below is a NEW line, wired as option 1 of the drafts in
 * /workspace/drafts/ch3-endcard.md: flagged for approval, not approved. Reused wording is marked EXISTING.
 */
export const CH3_END = 'ch3:end'
/** FLAGGED for approval (new). */ export const CH3_END_TITLE = 'End of Chapter Three'
/** FLAGGED for approval (new; the pattern of END OF CHAPTER TWO). */ export const CH3_END_HEAD = 'END OF CHAPTER THREE'
/** FLAGGED for approval (new; the pattern of Chapter One's "Chapter One ends here. Continue to go down into the Maw."). */
export const CH3_END_THRESHOLD = 'Chapter Three ends here. Continue to go down into the Deep Cuts.'
/** FLAGGED for approval (new). */ export const CH3_END_CONTINUE_SUB = 'Go down into the Deep Cuts.'
/** FLAGGED for approval (new summary labels). */
export const CH3_END_LABELS = { capture: 'The capture', wagon: 'Supply Wagon', lockbox: 'The lockbox', wren: 'Wren Blackthorn', gate: 'Crosshaven gate', marta: 'Marta Pryce' } as const
/** FLAGGED for approval (new summary values). Values reused from the Chapter Two summary are inline in chapterThreeSummary. */
export const CH3_END_VALUES = {
  fought: 'fought',
  ran: 'ran',
  keyHeld: 'still with Ash Vane',
  nothingBack: 'nothing taken back',
  weapon: 'weapon',
  armor: 'armor',
  sap: 'Sap and supplies',
  opened: 'opened',
  shut: 'left shut',
  word: 'your word given',
  gateOpen: 'open',
  gateShut: 'shut',
  paid: 'toll paid',
} as const
