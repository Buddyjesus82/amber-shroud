/**
 * v263: Chapter 4 lines Jeramie has approved, word for word
 * (drafts/ch4-lines.md, approved 2026-11-27; quiet-track look lines and the fork add from ch4-node-map.md;
 * drafts/v263-lines-needed.md, approved 2026-11-29).
 */

// Fork add at the Ossuary Cut (approved).
export const CH4_FORK_ADD = 'The wash splits at the choke. East, the numbered stone counts down toward Red Maw through red dust. Between the ribs, the hand-cart ruts run on past the blank one.'
export const CH4_FORK_NO_PROMISE_SUB = 'Tolls, ambush, red dust.'

// Wren's Watch (ch4:wren).
export const WREN_KEPT_BODY = 'She is off the road, one boot in the red dust, watching the wash behind you.'
export const WREN_KEPT_SAY = '"You came," Wren says. "The ribs have decoys. I\'ll mark the true gap. Walk that one."'
export const WREN_KEPT_AFTER = 'She does not wait for thanks.'
export const WREN_KEPT_BUTTON = { label: 'Walk on', sub: 'She will mark the true gap.' }
export const WREN_NOPROMISE_BODY = 'She is there, in the same dust, and she does not step off the road for you. Her hand stays near the latch-knife.'
export const WREN_NOPROMISE_SAY = '"I don\'t know your word," Wren says. "I sell the road, or a mark for the ribs. Nothing free."'
export const WREN_ROAD_WORD = { label: 'Buy the road word', subScrap: 'Needs: 1 Scrap.', subSap: 'Needs: 1 Sap.' }
export const WREN_ROAD_WORD_SAY = '"Toll on the wash. A vat post after. Then the ribs, and most of the gaps are wrong."'
export const WREN_MARK = { label: 'Buy a mark for the ribs', sub: 'Needs: 2 Scrap.' }
export const WREN_MARK_SAY = '"The true gap has a clean lip. The decoys spit grit when you breathe on them. That\'s all you get."'
export const WREN_WALK_ON_NOTHING = { label: 'Walk on', sub: 'Nothing free.' }
export const WREN_BROKEN_BODY = 'The stone she stood on is empty. One boot print, already filling with red dust. She is gone.'
export const WREN_BROKEN_BUTTON = { label: 'Walk on', sub: 'The ribs are ahead, unmarked.' }

// Deep Ribs (ch4:ribs).
export const RIBS_MARKED = 'The mouths of bone all look like roads. At the base of one, a chip of resin is pressed into the rib, still soft. The other mouths are bare.'
export const RIBS_MARKED_BUTTON = { label: 'Take the marked gap', sub: 'The resin is still soft.' }
export const RIBS_HINT = 'The mouths of bone all look like roads. You breathe on the lips. Most spit grit back. One stays clean.'
export const RIBS_HINT_BUTTON = { label: 'Take the clean lip', sub: 'The way she sold you.' }
export const RIBS_BLIND = 'The gaps look the same. Dust in all of them. No mark.'
export const RIBS_BLIND_BUTTON = { label: 'Try a gap', sub: 'If it is wrong, the bone takes a piece of you.' }

// Wash Toll (ch4:toll).
export const TOLL_SPEAKER = 'Toll-keeper Harlan Craw'
export const TOLL_BODY = 'The gate is a bar across the wash, chain on a post. A man in a sun-faded Cartel coat sits with a tally board on his knee. Two runners stand in the red dust, iron in their hands, not close, not far.'
export const TOLL_SAY = '"Toll," Harlan Craw says, without looking up. "Or you can try the sides, and they can try you."'
export const TOLL_PAY = { label: 'Pay the toll', sub: 'Needs: 1 Scrap.' }
export const TOLL_PAID = 'He takes the Scrap and makes a mark that is not your name. The bar lifts. The runners do not move.'
export const TOLL_SLIP = { label: 'Slip past the toll', sub: 'Cartel Heat +1.' }
export const TOLL_SLIPPED = 'You go around the post, not under the bar. One runner steps, then stops when Harlan Craw does not look up. The chain rattles once and settles.'

// Red-Dust Choke ambush (event on ch4:choke).
export const AMBUSH_INTRO = 'The red dust closes, then breaks into people. A pack-leader in a sand-wrap, scavenged blade low, two at his shoulders. They have been waiting in the choke.'
export const AMBUSH_FIGHT = { label: 'Stand and fight', sub: 'They will not give the wash.' }
export const AMBUSH_RUN = { label: 'Run the dust' }
export const AMBUSH_FOE = { name: 'Stray pack-leader', strike: 3, shell: 2, health: 4 }
export const AMBUSH_WIN = 'The pack-leader hits the grit and stays there. The others drag him into the red. The choke opens.'
export const AMBUSH_LOSE = 'The pack is gone when you can stand.'
export const AMBUSH_KNOT = 'He sees the Knot at your brow. The blade lowers a finger.\n\n"Ossa\'s," he says. He spits red dust and steps aside. The others follow.'
export const AMBUSH_KNOT_BUTTON = { label: 'Walk through' }
/** The Knot's existing line (kit.ts KNOT_STRAYS_NOTE), copied here so content does not import kit (import cycle). v263 test checks they match. */
export const AMBUSH_KNOT_NOTE = 'The Knot at your brow. Strays who know Ossa ease off.'

// Quiet track look lines (approved with the node map).
export const HAUL_LOOK = 'The ruts are cut for a heavier load than an empty cart. Raw amber, in slabs, and sealed bone-casks. Nothing here is marked the way the mile-stones mark the wash.'
export const SLIPS_LOOK = 'Pages torn from a tally book, the same marks as the Rustvein gate. They count a hauling run that never went on the books. One name is scratched out and written back in, smaller, the way you write a person who stopped coming back from the cuts.'

// v263-lines-needed.md (approved 2026-11-29), word for word.
export const CH4_MAP_TITLE = 'The Deep Cuts'
export const CH4_NODES = {
  choke: { name: 'The Red-Dust Choke', short: 'Choke' },
  toll: { name: 'The Wash Toll', short: 'Toll' },
  wren: { name: "Wren's Watch", short: 'Watch' },
  vat: { name: 'The Vat Post', short: 'Vat' },
  ribs: { name: 'The Deep Ribs', short: 'Ribs' },
  turnoff: { name: 'The Blank Turnoff', short: 'Turnoff' },
  haul: { name: 'The Haul Scar', short: 'Haul Scar' },
  slips: { name: 'The Missing Tallies', short: 'Tallies' },
  under: { name: 'Under the Bone', short: 'Bone' },
  lip: { name: 'The Spire Lip', short: 'Lip' },
  // v272 (pt1383u).
  ruts: { name: 'The Cart Ruts', short: 'Ruts' },
  stack: { name: 'Where the Ruts End', short: 'Ruts End' },
} as const

export const CHOKE_BODY = 'The wash drops into red dust thick enough to taste. The walls close in. You hear the cuts before you see them.'
export const CHOKE_DOWN = { label: 'Down the wash', sub: 'Toward the toll.' }
export const CHOKE_APPROACH = { label: 'Toward the Approach', sub: 'The old road to the Rim.' }
export const CHOKE_BACK = 'Back to the Ossuary Cut'
export const AMBUSH_RAN = 'You go low and fast through the red. Something cuts at you and misses most of you.'
export const CH4_SAP_1 = 'Sap −1.'
export const CH4_HEALTH_1 = 'Health −1.'

export const TOLL_WALK_ON = { label: 'Walk on', sub: 'Up the wash.' }
export const TOLL_BACK = 'Back to the choke'

export const WREN_BACK = 'Back to the toll'

export const VAT_BODY = 'A vat sits on sledge runners in the cut, chained and cooling. Amber settles in it, slow. Beside it stands a person sealed in amber, upright, facing the road you came down.'
export const VAT_SLIP = { label: 'Slip past the vat', sub: 'Quiet. Seeker Heat if they see you.' }
export const VAT_AROUND = { label: 'Go around', sub: 'Longer. Costs 1 Sap.' }
export const VAT_BACK = "Back to Wren's Watch"
export const VAT_CLEAN = 'Nobody comes. The amber ticks as it cools.'
export const VAT_SEEN = 'A shutter bangs somewhere above the vat.'
export const VAT_SEEN_HEAT = 'Seeker Heat +1.'
export const VAT_AROUND_DONE = 'You take the long way through the rocks. The statue watches the road, not you.'

export const RIBS_THROUGH = 'The gap opens on cold dark. The road goes on under the bone.'
export const RIBS_WRONG = 'The bone closes on you. You tear free.'
export const CH4_HEALTH_2 = 'Health −2.'
export const RIBS_END = 'Further in, the dark waits. Not yet.'
export const RIBS_BACK = 'Back to the Vat Post'

export const TURNOFF_BODY = 'The blank stone stands where the numbers should be, chiseled raw. Past it, the hand-cart ruts slip between the ribs and leave the wash.'
export const TURNOFF_RUTS = { label: 'Follow the ruts', sub: 'Off the books.' }
export const TURNOFF_BACK = 'Back to the Ossuary Cut'

export const HAUL_RUTS = { label: 'Follow the ruts', sub: 'They run on, deeper.' }
export const HAUL_BACK = 'Back to the turnoff'

export const SLIPS_BODY = 'Scraps of paper are caught in the ruts, half-buried, marked.'
export const SLIPS_READ = { label: 'Read the slips', sub: 'Torn from a tally book.' }
export const SLIPS_AFTER = 'The slips go back into the dust where you found them.'
export const SLIPS_BACK = 'Back to the Haul Scar'
export const SLIPS_END = 'The ruts go on past here. Not yet.'

// v270: Outline C, locked word for word (Jeramie, t1374u).
export const STOOD_LOOK = { label: 'Look where he stood', sub: 'He is already gone.' }
export const RIBS_ON = { label: 'Go further in', sub: 'Needs: 1 Sap.' }
export const SLIPS_ON = { label: 'Follow the ruts on', sub: 'Needs: 1 Sap.' }
export const UNDER_BODY = 'The bone closes over the road. A slit of light waits far ahead, pale as dust.'
export const UNDER_ON = { label: 'Walk on toward the light', sub: 'Needs: 1 Sap.' }
export const UNDER_BACK_RIBS = 'Back to the Deep Ribs'
export const UNDER_BACK_SLIPS = 'Back to the Missing Tallies'
export const LIP_BODY = 'The cut climbs to a lip of bone. East of the Maw, the sealed face of the Spire. Closed.'
export const LIP_LOOK = { label: 'Stand and look', sub: 'Too far to touch.' }
export const LIP_LOOK_FLASH = 'Closed stone, raw as a scar. Whatever opens it is not here.'
export const LIP_BACK = 'Back under the bone'

// v272: Outline A, The haul goes on. Locked word for word, option 1 on every slot (Jeramie, pt1383u).
export const UNDER_RUTS = { label: 'Follow the cart ruts', sub: 'Needs: 1 Sap.' }
export const UNDER_TO_RIBS = { label: 'Walk to the Deep Ribs', sub: 'Needs: 1 Sap.' }
export const UNDER_TO_SLIPS = { label: 'Walk to the Missing Tallies', sub: 'Needs: 1 Sap.' }
export const RUTS_BODY = 'The ruts run on under the bone, cut deep for a heavy load. Something raw was dragged along them, and not once.'
export const RUTS_TALLIES = 'The same run the slips counted. It never went on the books.'
export const RUTS_ON = { label: 'Follow the ruts down', sub: 'Needs: 1 Sap.' }
export const STACK_BODY = 'The ruts end in a hollow the wash was never meant to see. Raw amber in slabs, stacked out of the sun. Bone-casks beside them, still sealed.'
export const STACK_TAKE = { label: 'Take what you can carry', sub: 'Scrap and resin.' }
export const STACK_TAKEN = 'You break a slab at the seam and pry one cask just enough. Nothing wakes. Scrap +2. Resin Salve +1.'
export const STACK_CASK = { label: 'Look at the split cask', sub: 'Amber and bone.' }
export const STACK_CASK_FLASH = 'One cask has split along its seam. Amber has run into the bone and set, the two grown into one.'
export const STACK_LOOK = { label: 'Look where the ruts point', sub: 'East.' }
export const STACK_LOOK_FLASH = 'The last ruts bend east. Toward the Maw, and past it.'
/** The existing Primary Vein line (intoTheMaw.ts), reused verbatim. v272 test checks they match. */
export const KEY_HUMS = 'The Spire Key hums back.'
export const STACK_BACK = 'Back up the ruts'

// v273: Outline B, Wren's word, paid. Locked word for word, option 1 on every slot (Jeramie, pt1388u).
export const STACK_EAST = { label: 'Follow the last ruts east', sub: 'Needs: 1 Sap.' }
/** Off the Deep Cuts sheet (no map node): the short name is kept for the record only. */
export const IRON_NAME = { name: 'Retriever Ground', short: 'Ground' }
export const IRON_BODY = "Black-iron banners hang from posts driven into the bone, the same as the wagon's. The net did not end at Luminspire."
/** The existing Chapter 3 line (luminspire.ts CH3_WREN_WORD), reused verbatim. v273 test checks they match. */
export const WREN_WORD_ECHO = 'You gave Wren your word.'
export const IRON_LOOK = { label: 'Look along the banners', sub: 'They all face one way.' }
export const IRON_LOOK_FLASH = 'The banners all face the cut. Whatever this ground keeps, it keeps it looking at the road.'
export const IRON_TELL = { label: 'Tell them where she waits', sub: 'She will not wait again.' }
export const IRON_TOLD = 'They write it down. Far back in the wash, the stone she stood on goes cold.'
