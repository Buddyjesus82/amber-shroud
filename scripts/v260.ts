/** v260: keep the Do box inside the visible viewport on Android Chrome (toolbar vs 100dvh). */
import { readFileSync } from 'node:fs'

let fails = 0
const ok = (c: unknown, m: string) => { if (!c) { fails++; console.log('FAIL', m) } }

ok(readFileSync('src/version.ts', 'utf8').includes("'v264'") && readFileSync('public/sw.js', 'utf8').includes("'amber-shroud-v264'"), 'build v260')

const frame = readFileSync('src/frame.ts', 'utf8')
ok(frame.includes('export function bindFrameSize'), 'bindFrameSize is exported')
ok(frame.includes('window.visualViewport') && frame.includes('vv?.height ?? window.innerHeight'), 'height follows visualViewport, then innerHeight')
ok(frame.includes("setProperty('--frame-h'") && frame.includes("setProperty('--frame-top'") && frame.includes("setProperty('--frame-left'"), 'sets --frame-h, --frame-top, --frame-left')
ok(frame.includes("addEventListener('resize', sync)") && frame.includes("addEventListener('scroll', sync)") && frame.includes("addEventListener('orientationchange', sync)"), 'listens for viewport resize, scroll, and orientation')

const main = readFileSync('src/main.tsx', 'utf8')
ok(main.includes("import { bindFrameSize } from './frame.ts'") && main.indexOf('bindFrameSize()') < main.indexOf('createRoot(document'), 'bindFrameSize runs before React mounts')

const css = readFileSync('src/index.css', 'utf8')
ok(/--frame-h:\s*100svh/.test(css) && /--frame-top:\s*0px/.test(css) && /--frame-left:\s*0px/.test(css), 'CSS fallback is 100svh, not 100dvh')
ok(/height:\s*var\(--frame-h, 100svh\)/.test(css) && /max-height:\s*var\(--frame-h, 100svh\)/.test(css), 'html/body/#root and .screen cap at --frame-h')
ok(/#root \{[^}]*position:\s*fixed;[^}]*top:\s*var\(--frame-top, 0px\);[^}]*left:\s*var\(--frame-left, 0px\)/s.test(css), '#root is fixed to the visual viewport offset')
ok(css.includes('width: min(100vw, calc(var(--frame-h, 100svh) * 430 / 780))') && css.includes('height: min(var(--frame-h, 100svh), calc(100vw * 780 / 430))'), 'wide-viewport letterbox uses --frame-h')
// v259 compact prose must stay; this fix does not touch the art window.
ok(/\.play-screen \.story\.story-compact \{[^}]*font-size: 1\.04rem;[^}]*line-height: 1\.4;/.test(css), 'v259 compact prose rule kept')
ok(!/story-compact[^{]*\{[^}]*--story-top/.test(css) && !/story-compact[^{]*scene-(art|img)/.test(css), 'art window still untouched')

if (fails) { console.log(`v260: ${fails} FAIL`); process.exit(1) }
console.log('v260 ok')
