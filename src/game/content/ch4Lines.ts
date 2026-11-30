/**
 * v263 (branch, NOT wired, NOT shipped): Chapter 4 lines Jeramie has approved, word for word
 * (drafts/ch4-lines.md, approved 2026-11-27; quiet-track look lines and the fork add from ch4-node-map.md).
 * Scenes are not built until the missing lines are approved — see drafts/v263-lines-needed.md.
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
export const WREN_NOPROMISE_SAY = '"I don\'t know your word," Wren says. "I sell the road, or a mark for the ribs. The mark is two Scrap. Nothing free."'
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

// Quiet track look lines (approved with the node map).
export const HAUL_LOOK = 'The ruts are cut for a heavier load than an empty cart. Raw amber, in slabs, and sealed bone-casks. Nothing here is marked the way the mile-stones mark the wash.'
export const SLIPS_LOOK = 'Pages torn from a tally book, the same marks as the Rustvein gate. They count a hauling run that never went on the books. One name is scratched out and written back in, smaller, the way you write a person who stopped coming back from the cuts.'
