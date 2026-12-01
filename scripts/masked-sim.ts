/**
 * v264 tool (not in the smoke chain): how often the masked figure shows up, per chapter, under a thorough random player.
 * An explorer walks each chapter (buttons and map legs, preferring places it has not seen), fights or waits out anything
 * that stops it, and is topped up so it never stalls on Sap or Health. It stops when the chapter ends, when it has seen
 * nothing new for a while, or at a step cap.
 *   npx tsx scripts/masked-sim.ts [runs]
 */
import { applyEffect, chapterTwoFromCode, isChoiceOn, newGame, travelTo, visibleChoices } from '../src/game/engine.ts'
import { adjacency, currentNode, hubMapOf, nodeById } from '../src/game/map.ts'
import { maskedChapter } from '../src/game/masked.ts'
import type { DoorId, GameState } from '../src/game/types.ts'

const RUNS = Number(process.argv[2] ?? 40)
const DOORS: DoorId[] = ['prisoner', 'outcast', 'vessel']
let seed = 12345
const rnd = () => ((seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) / 2 ** 32)
const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }
const SKIP = /title|again|restart|quit/
const STOP_ROWS = ['enc-fight', 'enc-continue', 'wake', 'masked-wait', 'masked-strike']

type Act = () => GameState
function actions(s: GameState): Act[] {
  const rows = visibleChoices(s).filter((c) => isChoiceOn(s, c.enable) && !SKIP.test(c.id) && !c.effects?.restoreCheckpoint)
  const f = s.flags
  if (f.encounterHere || f.hunterHere || f.strayHunterHere || f.maskedHere || f.downed || s.health <= 0) {
    const pref = rows.filter((c) => STOP_ROWS.includes(c.id))
    return (pref.length ? pref : rows).map((c) => () => applyEffect(s, c.effects))
  }
  const acts: Act[] = rows.map((c) => () => applyEffect(s, c.effects))
  const map = hubMapOf(s)
  const here = currentNode(s)
  if (map && here) for (const n of adjacency(map).get(here.id) ?? []) {
    const node = nodeById(map, n.id)
    if (node?.sceneId) acts.push(() => travelTo(s, node.sceneId))
  }
  return acts
}

type Tally = { arrivals: number; sights: number; beats?: number; kinds: Record<string, number> }
const finished: Record<string, number> = {}
const firstSeen: Record<string, string> = {}
let runNo = 0
function walk(key: string, start: GameState, done: (s: GameState) => boolean, cap: number, tally: Record<number, Tally>): void {
  let s = start
  const seen = new Set<string>([s.sceneId])
  let stale = 0
  for (let i = 0; i < cap && !done(s) && stale < 40; i++) {
    s = { ...s, sap: Math.max(s.sap, 4), health: Math.max(s.health, 3) }
    const acts = shuffle(actions(s))
    if (!acts.length) break
    let next: GameState | null = null
    if (rnd() < 0.75) {
      for (const a of acts) { const n = a(); if (!seen.has(n.sceneId)) { next = n; break } }
    }
    next ??= acts[0]()
    const ch = maskedChapter(next)
    const t = (tally[ch] ??= { arrivals: 0, sights: 0, kinds: {} })
    if (next.sceneId !== s.sceneId) t.arrivals++
    const d = Number(next.flags.maskedSeen ?? 0) - Number(s.flags.maskedSeen ?? 0)
    if (d > 0) {
      const k = String(next.flags.maskedLog ?? '').slice(-1)
      // v267: what he shows first in Chapter One, per door (the road beat should be first).
      if (key.endsWith('ch1') && !firstSeen[key + '#' + runNo]) { firstSeen[key + '#' + runNo] = `${k}@${s.sceneId}` }
      // v266: the guaranteed set-piece beats ('b') are counted on their own line, not in his random walk.
      if (k === 'b') t.beats = (t.beats ?? 0) + d
      else t.sights += d
      t.kinds[k] = (t.kinds[k] ?? 0) + 1
    }
    stale = seen.has(next.sceneId) ? stale + 1 : 0
    seen.add(next.sceneId)
    s = next
  }
  if (done(s)) finished[key] = (finished[key] ?? 0) + 1
}

const ch3Start = (door: DoorId): GameState => {
  const g = newGame(door)
  return { ...g, sceneId: 'ch3:capture', hubId: null, chapterId: 'into-the-maw', sap: 5, items: { ...g.items, spire_key: 1, salve: 2, scrap: 2 }, flags: { ...g.flags, chapter1Done: true, chapter2Done: true, chapter1EndSeen: true, rimRoadSeen: true, ch2Started: true, maskedSet1: true, maskedSet2: true } } as GameState
}
const ch4Start = (door: DoorId): GameState => {
  const g = newGame(door)
  return applyEffect({ ...g, sceneId: 'ch3:ossuary', hubId: 'barrow', chapterId: 'luminspire', sap: 8, health: 8, healthMax: 8, items: { ...g.items, scrap: 3 }, heat: { cartel: 2, seekers: 1, strays: 1 }, flags: { ...g.flags, chapter1Done: true, chapter2Done: true, ch2Started: true, ch3Started: true, ch3Stripped: true, ch3Out: true, ch3VaultDone: true, crosshavenGateOpen: true, barrowMap: true, causewayCrossed: true, chapter1EndSeen: true, rimRoadSeen: true, mawMap: true, mawSeen: 'rim,market,stilt,smoke,lip,tuner', maskedSet1: true, maskedSet2: true, maskedSet3: true, maskedMarkSeen: true, wrenPromise: rnd() < 0.5 } } as GameState, { goto: rnd() < 0.5 ? 'ch4:choke' : 'ch4:turnoff', sap: -1, flag: { chapter3Done: true } })
}

const per: Record<string, Record<number, Tally>> = {}
for (const door of DOORS) {
  const t: Record<number, Tally> = (per[door] = {})
  for (let r = 0; r < RUNS; r++) {
    runNo = r
    walk(`${door} ch1`, newGame(door), (s) => !!s.flags.chapter1Done, 260, t)
    // v266: each later chapter starts with the earlier chapters' set-piece beats spent, as in a real run.
    walk(`${door} ch2`, (() => { const g = chapterTwoFromCode(door); return { ...g, flags: { ...g.flags, maskedSet1: true } } })(), (s) => !!s.flags.chapter2Done || s.sceneId === 'ch2:end', 220, t)
    walk(`${door} ch3`, ch3Start(door), (s) => !!s.flags.chapter3Done, 160, t)
    walk(`${door} ch4`, ch4Start(door), () => false, 90, t)
  }
}
const all: Record<number, Tally> = {}
for (const door of DOORS) for (const [ch, v] of Object.entries(per[door])) {
  const a = (all[+ch] ??= { arrivals: 0, sights: 0, kinds: {} })
  a.arrivals += v.arrivals; a.sights += v.sights; a.beats = (a.beats ?? 0) + (v.beats ?? 0)
  for (const [k, n] of Object.entries(v.kinds)) a.kinds[k] = (a.kinds[k] ?? 0) + n
}
const row = (label: string, t: Record<number, Tally>, runs: number) => {
  const cells = [1, 2, 3, 4].map((c) => { const v = t[c]; return v ? `Ch${c} ${(v.sights / runs).toFixed(2)} (${(v.arrivals / runs).toFixed(0)} arr)` : `Ch${c} -` })
  const total = [1, 2, 3, 4].reduce((n, c) => n + (t[c]?.sights ?? 0), 0) / runs
  console.log(`${label.padEnd(9)} ${cells.join(' | ')} | run ${total.toFixed(2)}`)
}
for (const door of DOORS) row(door, per[door], RUNS)
row('all', all, RUNS * DOORS.length)
console.log(`beats     ${[1, 2, 3, 4].map((c) => `Ch${c} ${((all[c]?.beats ?? 0) / (RUNS * DOORS.length)).toFixed(2)}`).join(' | ')} (set-pieces, on top of the random walk)`)
console.log('kinds (g glimpse, s sign, d drop, t threat/block, o toll, i interrupt, b set-piece beat):', JSON.stringify([1, 2, 3, 4].map((c) => all[c]?.kinds ?? {})))
console.log('chapters finished by the walker (of', RUNS, 'each):', JSON.stringify(finished))

// v267: Chapter One's first appearance, per door: the road beat ('b'), or something else first (and where).
for (const door of DOORS) {
  const firsts = Object.entries(firstSeen).filter(([k]) => k.startsWith(`${door} ch1#`)).map(([, v]) => v)
  const road = firsts.filter((v) => v.startsWith('b@')).length
  const from: Record<string, number> = {}
  for (const v of firsts) if (!v.startsWith('b@')) from[v] = (from[v] ?? 0) + 1
  const top = Object.entries(from).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, n]) => `${k} x${n}`).join(', ')
  console.log(`first-ch1 ${door.padEnd(8)} road beat first ${road}/${firsts.length}${top ? ` | else: ${top}` : ''}`)
}
