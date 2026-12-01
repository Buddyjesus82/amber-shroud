/** v261: story opens at the top after Continue; intro hold is 2.5 s, with Next and swipe left to advance. */
import { readFileSync } from 'node:fs'
import { INTRO_CARDS, INTRO_HOLD_MS, INTRO_TEXT_IN_MS, introCardMs, introReadMs } from '../src/game/intro.ts'

let fails = 0
const ok = (c: unknown, m: string) => { if (!c) { fails++; console.log('FAIL', m) } }

ok(readFileSync('src/version.ts', 'utf8').includes("'v269'") && readFileSync('public/sw.js', 'utf8').includes("'amber-shroud-v269'"), 'build v261')

const play = readFileSync('src/components/PlayScreen.tsx', 'utf8')
ok(play.includes('const wasHeld = useRef(false)') && play.includes('const leftHold = wasHeld.current') && play.includes('if (leftHold || scrolledScene.current !== state.sceneId)'), 'Continue after a held result resets the story to the top')
ok(play.includes('story.scrollTo({ top: Math.max(0, resultCard.offsetTop - 12) })') && play.includes("story.querySelector('.flash')"), 'held results and same-screen flashes still scroll to the result')

const intro = readFileSync('src/components/IntroCards.tsx', 'utf8')
ok(INTRO_HOLD_MS === 2500, 'still hold is 2500ms')
ok(/return Math\.round\(Math\.min\(9900, Math\.max\(5400, 900 \+ card\.text\.length \* 34\)\)\)/.test(readFileSync('src/game/intro.ts', 'utf8')), 'reading-time formula unchanged')
for (const c of INTRO_CARDS) {
  ok(introCardMs(c) - INTRO_TEXT_IN_MS - introReadMs(c) === 2500, `${c.id} hold is 2500ms after reading`)
}
ok(intro.includes('data-intro-next') && intro.includes('>Next<') && intro.includes('data-intro-skip') && intro.includes('Skip intro'), 'Next sits with Skip intro')
ok(!/>\s*Back\s*</.test(intro), 'no Back control')
ok(intro.includes('swallowClick') && intro.includes('SWIPE_MIN_PX') && /dx <= -SWIPE_MIN_PX/.test(intro), 'swipe left advances')
ok(intro.includes('e.stopPropagation()') && intro.includes('goNext()'), 'Next calls goNext and does not bubble to the stage')
ok(intro.includes('if (swallowClick.current)') && intro.includes('setPaused((p) => !p)'), 'a swipe swallows the click so pause does not toggle')
ok(intro.includes("if (cur >= INTRO_CARDS.length - 1)") && intro.includes('finish()'), 'Next or swipe on the last card ends the intro')
ok(intro.includes('Tap to pause · swipe left or Next for the next scene.') && intro.includes('Paused · tap to resume'), 'approved hint lines')
ok(!/clearSave|clearAllSaves|newGame|saveGame|flushSave/.test(intro), 'intro advance never writes a save')

if (fails) { console.log(`v261: ${fails} FAIL`); process.exit(1) }
console.log('v261 ok')
