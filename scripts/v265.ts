/** v265: cleanup batch, approved copy, and the four Vessel bugs. */
import { readFileSync } from 'node:fs'
import {
  applyEffect,
  AUTO_DRINK_LINE,
  BIND_SALVE_BUTTON,
  bindSalve,
  chapterTwoFromCode,
  DOWN_SCRAP_CAP,
  DOWN_SCRAP_LINE,
  drinkDrop,
  interpret,
  isChoiceOn,
  sceneOf,
  visibleChoices,
} from '../src/game/engine.ts'
import { beginEncounter, encounterChoices } from '../src/game/encounter.ts'
import { BARROW_BYPASS, barrowLootKey } from '../src/game/heatRelief.ts'
import { SPARE_SAP_LOCK } from '../src/game/sapLock.ts'
import { CAUSEWAY_CAIRN_AGAIN, CAUSEWAY_CAIRN_EMPTY } from '../src/game/content/luminspire.ts'
import { WREN_NOPROMISE_SAY, WREN_ROAD_WORD } from '../src/game/content/ch4Lines.ts'
import { chapterTwoSummary } from '../src/game/content/intoTheMaw.ts'
import { honestHeatText } from '../src/game/heatLines.ts'
import { compassLine } from '../src/game/map.ts'
import { ROAD_INTO_LOCK, ROAD_INTO_NEED, ROAD_RIM_DOWN_LOCK, ROAD_RIM_DOWN_NEED, roadDown, roadToMaw } from '../src/game/returnRoad.ts'
import { midChapterTrek } from '../src/game/returnRoad.ts'
import type { GameState } from '../src/game/types.ts'

let fails = 0
let checks = 0
const ok = (c: unknown, m: string) => { checks++; if (!c) { fails++; console.log('FAIL', m) } }

ok(readFileSync('src/version.ts', 'utf8').includes("'v269'") && readFileSync('public/sw.js', 'utf8').includes("'amber-shroud-v269'"), 'build v265')

const g = chapterTwoFromCode('outcast')
const mid = (sceneId: string, over: Partial<GameState> = {}, flags: Record<string, boolean | string | number> = {}): GameState => ({
  ...g,
  sceneId,
  hubId: sceneId.startsWith('ch4:') ? 'deepcuts' : sceneId.startsWith('ch3:') ? 'barrow' : sceneId.startsWith('maw:') ? 'redmaw' : null,
  chapterId: sceneId.startsWith('ch2:') ? 'into-the-maw' : 'luminspire',
  sap: 8,
  sapMax: 8,
  health: 8,
  healthMax: 8,
  hands: 2,
  items: { ...g.items, scrap: 3, vial_drop: 0 },
  heat: { cartel: 2, seekers: 2, strays: 1 },
  flash: undefined,
  flags: {
    ...g.flags,
    chapter1Done: true,
    chapter1EndSeen: true,
    chapter2Done: true,
    ch2Started: true,
    ch3Started: true,
    ch3Out: true,
    ch3Stripped: true,
    ch3VaultDone: true,
    crosshavenGateOpen: true,
    barrowMap: true,
    causewayCrossed: true,
    rimRoadSeen: true,
    mawMap: true,
    mawSeen: 'rim,market,stilt,smoke,tuner',
    noMasked: true,
    chapter3Done: sceneId.startsWith('ch4:') || undefined,
    chokeAmbushDone: sceneId.startsWith('ch4:') || undefined,
    ...flags,
  },
  ...over,
} as GameState)

const row = (s: GameState, id: string) => visibleChoices(s).find((c) => c.id === id)
const ids = (s: GameState) => visibleChoices(s).map((c) => c.id)
const press = (s: GameState, id: string) => {
  const c = row(s, id)
  if (!c) throw new Error(`no ${id} on ${s.sceneId}: ${ids(s).join()}`)
  return applyEffect(s, c.effects)
}

// ── 1. Rim → Approach Needs 5; inbound stays Needs 6 ──
{
  ok(ROAD_INTO_NEED === 6 && ROAD_INTO_LOCK === 'Needs: 6 Sap' && ROAD_RIM_DOWN_NEED === 5 && ROAD_RIM_DOWN_LOCK === 'Needs: 5 Sap', 'Needs 6 inbound, Needs 5 Rim → down')
  const atRim = (sap: number): GameState => {
    const s = mid('maw:rim', { sap, hubId: 'redmaw', chapterId: 'luminspire' }, { returnAt: 'ch3:junction', returnChapter: 'luminspire', returnHub: 'barrow' })
    return s
  }
  const r2 = atRim(2)
  ok(midChapterTrek(r2) && roadDown(r2)?.locked === ROAD_RIM_DOWN_LOCK && !isChoiceOn(r2, roadDown(r2)!.enable), 'Rim → down locked at 2 Sap')
  const drank = drinkDrop({ ...r2, items: { ...r2.items, vial_drop: 1 } })
  ok(drank.sap === 5 && isChoiceOn(drank, roadDown(drank)!.enable), 'Rim at 2 plus one Drop (5) can walk down')
  const home = applyEffect({ ...drank, flags: { ...drank.flags, noMasked: true } }, roadDown(drank)!.effects)
  ok(home.sceneId === 'ch2:approach' || home.flags.encounterHere, `walk down from the Rim lands on Approach (${home.sceneId})`)
  const climb = mid('ch3:junction', { sap: 5 }, { returnAt: 'ch3:junction' })
  ok(roadToMaw(climb)?.locked === ROAD_INTO_LOCK && !isChoiceOn(climb, roadToMaw(climb)!.enable), 'inbound Junction → Approach stays Needs 6, locked at 5')
  const climbOpen = mid('ch3:junction', { sap: 6 }, { returnAt: 'ch3:junction' })
  ok(isChoiceOn(climbOpen, roadToMaw(climbOpen)!.enable), 'inbound Junction → Approach opens at 6')
}

// ── 2. Buy the road word: last-Sap guard, including with a Drop in the bag ──
{
  const watch = mid('ch4:wren', { sap: 1, items: { ...g.items, scrap: 0, vial_drop: 0 } })
  ok(!!row(watch, 'wren-word-sap') && !isChoiceOn(watch, row(watch, 'wren-word-sap')!.enable) && row(watch, 'wren-word-sap')?.locked === SPARE_SAP_LOCK, 'at Sap 1, no Scrap: the Sap row uses the approved last-Sap lock')
  const forced = applyEffect(watch, row(watch, 'wren-word-sap')!.effects)
  ok(forced.flash === SPARE_SAP_LOCK && forced.sap === 1 && !forced.flags.wrenRoadWord, 'engine backstop: last Sap is not spent')

  // Vessel retest: a Drop in the bag must not auto-drink; the guard blocks the spend first.
  const withDrop = mid('ch4:wren', { sap: 1, items: { ...g.items, scrap: 0, vial_drop: 1 } })
  ok(!!row(withDrop, 'wren-word-sap') && !isChoiceOn(withDrop, row(withDrop, 'wren-word-sap')!.enable) && row(withDrop, 'wren-word-sap')?.locked === SPARE_SAP_LOCK, 'at Sap 1 with a Drop: the row stays locked')
  const drank = applyEffect(withDrop, row(withDrop, 'wren-word-sap')!.effects)
  ok(
    drank.flash === SPARE_SAP_LOCK &&
      drank.sap === 1 &&
      (drank.items.vial_drop ?? 0) === 1 &&
      !drank.flags.wrenRoadWord &&
      drank.flash !== AUTO_DRINK_LINE &&
      !String(drank.flash).includes('glass runs dry'),
    'with a Drop: the guard blocks before auto-drink; the Drop stays in the bag',
  )
}

// ── 3. The 2-Scrap mark row is gone; buying the word grants the ribs hint ──
{
  const watch = mid('ch4:wren', { items: { ...g.items, scrap: 3 } })
  ok(ids(watch).join() === 'wren-word-scrap,wren-walk,back-toll' && !row(watch, 'wren-mark') && row(watch, 'wren-word-scrap')?.label === WREN_ROAD_WORD.label, 'only Buy the road word remains')
  const bought = press(watch, 'wren-word-scrap')
  ok(bought.flags.wrenRoadWord && bought.flags.wrenRibHint && (bought.items.scrap ?? 0) === 2, 'buying the word grants the ribs hint')
}

// ── 4. Fight card: six standard options; fighting CSS and stat-line class are in the source ──
{
  const tent = mid('ch3:tent')
  const fight = applyEffect(tent, beginEncounter(tent, 'ash'))
  const fightIds = encounterChoices(fight).map((c) => c.id)
  for (const id of ['enc-fight', 'enc-guard', 'enc-feint', 'enc-trick', 'enc-run', 'enc-skip']) {
    ok(fightIds.includes(id), `fight card offers ${id}`)
  }
  const css = readFileSync('src/index.css', 'utf8')
  ok(css.includes('.play-screen.fighting .choice') && css.includes('.play-screen.fighting .story p.fight-stat'), 'fight spacing is tightened under .fighting')
  const play = readFileSync('src/components/PlayScreen.tsx', 'utf8')
  ok(play.includes("play-screen${split ? ' play-split' : ''}${state.flags.encounterHere && !held ? ' fighting' : ''}") && /A-Z' -/.test(play), 'live fights get .fighting; fight-stat allows a multi-word name')
}

// ── 5. Conduit Alpha Siphon: exit after Bypass; far Map nodes say why not ──
{
  const siphon = mid('ch3:siphon', { items: { ...g.items, scrap: 3, vial_drop: 0, rig_passkey: 1 } })
  ok(row(siphon, 'barrow-bypass')?.label === BARROW_BYPASS && isChoiceOn(siphon, row(siphon, 'barrow-bypass')!.enable), 'Bypass the lock is offered')
  const after = press(siphon, 'barrow-bypass')
  ok(after.flags[barrowLootKey('ch3:siphon')] && row(after, 'back-relay')?.label === 'Walk to the Sunken Relay', 'after Bypass, Walk to the Sunken Relay is the exit')
  const left = press(after, 'back-relay')
  ok(left.sceneId === 'ch3:relay' && left.sap === after.sap - 1, 'the walk costs 1 Sap and lands on the Relay')
  const mapSrc = readFileSync('src/components/MapSheet.tsx', 'utf8')
  ok(mapSrc.includes('No road from') && mapSrc.includes('Walk the connected routes.') && mapSrc.includes('scrollIntoView'), 'far Map nodes say why not, and the hint is scrolled into view')
}

// ── 6. Barrow mounds repeat tap: approved empty line, then the approved later line ──
{
  const cw = mid('ch3:causeway')
  const first = press(cw, 'climb-mounds')
  ok(String(first.flash).includes('flat slate') && (first.items.salve ?? 0) === (cw.items.salve ?? 0) + 1, 'first climb loots the cairn')
  const second = press(first, 'climb-mounds-empty')
  ok(second.flash === CAUSEWAY_CAIRN_EMPTY, 'first repeat uses the existing approved empty line')
  const third = press(second, 'climb-mounds-empty')
  ok(third.flash === CAUSEWAY_CAIRN_AGAIN && CAUSEWAY_CAIRN_AGAIN === 'Nothing left under the slate.' && third.flash !== second.flash, 'later taps use the approved later line')
  const fourth = press(third, 'climb-mounds-empty')
  ok(fourth.flash === CAUSEWAY_CAIRN_AGAIN, 'further taps keep the later line')
}

// ── 7. Gullet Descent header shows its own title, not the Red Maw Approach hub line ──
{
  const play = readFileSync('src/components/PlayScreen.tsx', 'utf8')
  ok(sceneOf(mid('maw:gullet')).title === 'The Gullet Descent', 'the scene title is The Gullet Descent')
  ok(play.includes("'maw:gullet'") && play.includes('NO_GULLET_HUB') && play.includes("!NO_GULLET_HUB(scene.id)"), 'the header drops the Red Maw Approach hub label on this scene')
}

// ── 8. Command Tent Down cap (ambiguous: the old rule was half the pile, not a full wipe) ──
{
  ok(DOWN_SCRAP_CAP === 1, 'DOWN_SCRAP_CAP is 1, matching rescue / Choke ambush')
  const tent = mid('ch3:tent', { health: 1, items: { ...g.items, scrap: 28, vial_drop: 1 } })
  const lost = applyEffect(tent, { health: -5 })
  ok(
    lost.flags.downed &&
      lost.items.scrap === 27 &&
      String(lost.flags.downedNote).includes(DOWN_SCRAP_LINE(1)) &&
      !String(lost.flags.downedNote).includes('Scrap -14') &&
      (lost.items.vial_drop ?? 0) === 1,
    `generic Down from the Tent on 28 Scrap takes 1, not half (14): ${lost.items.scrap} / ${lost.flags.downedNote}`,
  )
}

// ── 9. Heal button: same effect as typed heal / Gear > Bind; approved label ──
{
  const hurt = mid('ch3:junction', { health: 4, items: { ...g.items, scrap: 3, salve: 1 } })
  const viaBind = bindSalve(hurt)
  const viaType = interpret(hurt, 'heal')
  ok((viaBind.items.salve ?? 0) === 0 && viaBind.health === 7 && viaBind.flash === viaType.flash && viaType.health === 7, 'bindSalve matches typed heal: salve -1, Health +3')
  ok(BIND_SALVE_BUTTON === 'Bind a Resin Salve · +3 Health', 'approved heal label')
  const play = readFileSync('src/components/PlayScreen.tsx', 'utf8')
  ok(play.includes('BIND_SALVE_BUTTON') && play.includes('bindSalve(state)'), 'the button sits with Drink a Drop and calls bindSalve')
  const full = bindSalve(mid('ch3:junction', { health: 8, healthMax: 8, items: { ...g.items, salve: 1 } }))
  ok((full.items.salve ?? 0) === 1 && full.health === 8, 'full Health: the salve stays in the tin')
}


// ── Vessel (a): End of Chapter Two summary reflects Hollow / Kip & Mara / Murch ──
{
  ok(chapterTwoSummary({}, {}).includes('The Hollow: not met') && chapterTwoSummary({ metHollow: true }, {}).includes('The Hollow: left in chains') && chapterTwoSummary({}, {}).includes('Kip and Mara: not met') && chapterTwoSummary({}, {}).includes('Murch "The Socket": not met') && !chapterTwoSummary({}, {}).includes('left behind'), 'defaults (v268 rule): Hollow not met unless seen, Kip and Mara not met, Murch not met')
  ok(chapterTwoSummary({ vexFreed: true }, {}).includes('The Hollow: freed'), 'freed by force (or any free) reads freed')
  ok(chapterTwoSummary({ vexFreed: true, vexFate: 'scout' }, {}).includes('The Hollow: scout'), 'a later vein fate still wins')
  const pried = chapterTwoSummary({ kipCodes: 'pried', kipDistrust: true }, {})
  ok(pried.includes('Kip and Mara: met, codes pried (trust lost)'), `pried codes match (${pried})`)
  ok(chapterTwoSummary({ kipCodes: 'fixed' }, {}).includes('Kip and Mara: met') && !chapterTwoSummary({ kipCodes: 'fixed' }, {}).includes('trust lost'), 'repaired relay: met, trust intact')
  ok(chapterTwoSummary({ murchProtected: true }, {}).includes('Murch "The Socket": safe: vendor ahead'), 'protected Murch')
  ok(chapterTwoSummary({ murchCaptured: true }, {}).includes('Murch "The Socket": captured'), 'captured Murch')
  ok(chapterTwoSummary({ murchAbandoned: true }, {}).includes('Murch "The Socket": left behind'), 'abandoned Murch is left behind')
}

// ── Vessel (b): never print Heat -N when that meter is already 0 ──
{
  ok(honestHeatText('Cartel Heat -1.', { cartel: 0 }) === '', 'Cartel Heat -1. is dropped when the meter did not fall')
  ok(honestHeatText('He gets away.\n\nCartel Heat -1.', { cartel: 0 }) === 'He gets away.', 'the win line stays; the false fall is dropped')
  ok(honestHeatText('Seeker Heat -1.', { seekers: -1 }) === 'Seeker Heat -1.', 'a real fall still prints')
  ok(honestHeatText('Seeker Heat -2.', { seekers: -1 }) === 'Seeker Heat -1.', 'a printed fall shrinks to what the meter actually lost')
  const at0 = mid('ch2:v-ribs', { heat: { cartel: 0, seekers: 2, strays: 1 } })
  const cool = applyEffect(at0, { heat: { cartel: -1 }, flash: 'He gets away.\n\nCartel Heat -1.' })
  ok(cool.heat.cartel === 0 && !String(cool.flash).includes('Cartel Heat -') && String(cool.flash).includes('He gets away.'), `apply at Cartel 0 drops the fall (${cool.flash})`)
}

// ── Vessel (c): Brin/Kesh no longer carries Varro's first-person map line ──
{
  const src = readFileSync('src/game/content/cacheRun.ts', 'utf8')
  ok(!src.includes('Kesh spits at the feed-dust on the map. Brin lets you keep walking. Seeker Heat rises. Varro is ahead.'), 'Oram-heading flash no longer appends Varro\'s line')
  ok(src.includes('Kesh spits at the feed-dust on the map. Brin lets you keep walking. Seeker Heat rises.'), 'the Kesh/Brin result itself stays')
  ok(src.includes('They watch you pour the Drop. "Useful. Do not become a hymn yet." Seeker Heat drops.') && !src.includes('She already knows you are coming.'), 'pour-Drop flash no longer appends Varro\'s line')
  ok(src.includes("I left the lamps. I will not draw her a map to you. She already knows."), 'the line still belongs on the lamps / Varro beat')
}

// ── Vessel (d): Relay look and post-map Walk rows ──
{
  const relay = mid('ch3:relay', {}, { barrowMap: true, ch3Stripped: false, ch3Out: false })
  const look = compassLine(relay)
  ok(!/Citadel Approach/.test(look) && !/Not now/.test(look), `look at the Relay before capture does not promise Approach (${look})`)
  ok(row(relay, 'walk-trench') && row(relay, 'walk-siphon') && isChoiceOn(relay, row(relay, 'walk-trench')!.enable) && isChoiceOn(relay, row(relay, 'walk-siphon')!.enable), 'after the trail-runner\'s map, Walk to Trench and Siphon stay')
  const wagon = row(relay, 'walk-wagon')
  ok(!!wagon && !isChoiceOn(relay, wagon.enable) && wagon.sub === '1 Sap.' && wagon.locked === 'Not until you face them at the Exit.', 'Walk to Approach stays locked until the Exit capture')
  const opened = mid('ch3:relay', {}, { barrowMap: true, ch3Stripped: true })
  ok(/Citadel Approach/.test(compassLine(opened)) && isChoiceOn(opened, row(opened, 'walk-wagon')!.enable), `after capture, South names Approach and the walk is open (${compassLine(opened)})`)
  ok(WREN_NOPROMISE_SAY === '"I don\'t know your word," Wren says. "I sell the road, or a mark for the ribs. Nothing free."', 'Wren no longer promises a two-Scrap mark')
}

console.log(fails ? `v265: ${fails} FAILED of ${checks}` : `v265 ok (${checks} checks)`)
process.exit(fails ? 1 : 0)
