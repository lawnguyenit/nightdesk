// The panel: usage, this session, look. Pure drawing from the values it is given.
import type { Look, Session, Usage, Window } from '../types'
import { esc, svg } from './blocks/common'
import { iconOf } from './icons'
import { strings } from './strings'
import type { Strings } from './strings'
import { F, FONTS, P, PALETTES, PALETTE_NAMES, SIZES, step } from './theme'

export type Data = { look: Look; usage: Usage; session: Session; now: number }
export type Pick = (change: Partial<Look>) => Promise<unknown>

/* ---------- pace ---------- */
export const LENGTH = { session: 5 * 3600000, week: 7 * 86400000 }
type Pace = { rank: number; word: keyof Strings['pace']; color: 'bad' | 'warn' | 'good' | 'muted' }
/** The share of the window gone, 0 to 1. Null when its end is unknown or past. */
const gone = (w: Window, length: number, now: number) => (w?.reset && w.reset > now ? 1 - Math.min(1, (w.reset - now) / length) : null)
export function paceOf(used: number, time: number | null): Pace {
  const p = (rank: number, word: Pace['word'], color: Pace['color']): Pace => ({ rank, word, color })
  if (used >= 100) return p(5, 'out', 'bad')
  if (used >= 85) return p(4, 'low', 'bad')
  if (time == null) return used >= 60 ? p(2, 'fast', 'warn') : p(0, 'ok', 'good')
  if (time < 0.15) return used > 40 ? p(2, 'fast', 'warn') : p(-1, 'fresh', 'muted') // too early to tell
  const ahead = used - time * 100
  return ahead > 10 ? p(3, 'over', 'warn') : ahead > 3 ? p(2, 'fast', 'warn') : ahead > -8 ? p(1, 'even', 'good') : p(0, 'spare', 'good')
}
export function resetText(reset: number | null | undefined, now: number, s: Strings): string {
  if (!reset || reset <= now) return ''
  const d = new Date(reset), t = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
  return d.toDateString() === new Date(now).toDateString() ? t : `${t} ${s.days[d.getDay()]}`
}

/* ---------- drawings ---------- */
const text = (x: number, y: number, t: string, attrs = '') => `<text x="${x}" y="${y}" ${attrs}>${esc(t)}</text>`
const frame = (w: number, h: number, body: string) => svg(w, h, body, `font-size="12.5" fill="${P.text}"`)
function bar(y: number, used: number, color: string, mark: number | null, hint = ''): string {
  const w = F.width, x = mark == null ? 0 : Math.min(w - 2, Math.max(2, mark * w))
  return `<rect y="${y}" width="${w}" height="5" rx="2.5" fill="${P.track}"/>`
    + (used > 0 ? `<rect y="${y}" width="${Math.min(w, Math.max(5, (used / 100) * w)).toFixed(1)}" height="5" rx="2.5" fill="${color}"/>` : '')
    + (mark == null ? '' : `<g><title>${esc(hint)}</title><rect x="${(x - 2).toFixed(1)}" y="${y - 3}" width="4" height="11" fill="${P.block}"/><rect x="${(x - 0.8).toFixed(1)}" y="${y - 3}" width="1.6" height="11" fill="${P.text}"/></g>`)
}
function windowSvg(y: number, name: string, w: Window, length: number, now: number, s: Strings): string {
  if (!w) return text(0, y, name, `fill="${P.text2}"`) + text(F.width, y, '–', `text-anchor="end" fill="${P.muted}"`) + bar(y + 8, 0, P.muted, null)
  const time = gone(w, length, now), pace = paceOf(w.used, time), at = resetText(w.reset, now, s)
  return text(0, y, name, `fill="${P.text2}"`) + (at ? text(F.width - 44, y, `${F.width < 300 ? '↻' : s.resets} ${at}`, `text-anchor="end" fill="${P.muted}"`) : '')
    + text(F.width, y, `${w.used}%`, 'text-anchor="end" font-weight="700"') + bar(y + 8, w.used, pace.color === 'muted' ? P.good : P[pace.color], time, s.paceHint)
}
const label = (w: number, t: string, on: boolean) => svg(w, 30, `<text x="${w / 2}" y="19.5" text-anchor="middle" font-size="13" ${on ? 'font-weight="700"' : ''} fill="${on ? P.text : P.muted}">${esc(t)}</text>`)
const ring = (w: number, on: boolean) => `<rect x="1" y="1" width="${w - 2}" height="26" rx="5" fill="none" stroke="${on ? P.accent : P.line}" stroke-width="${on ? 2 : 1}"/>`
const swatch = (fill: string, on: boolean) => svg(28, 28, `<rect x="1" y="1" width="26" height="26" rx="5" fill="${fill}"/>${ring(28, on)}`)
const letter = (w: number, t: string, px: number, css: string, on: boolean) => svg(w, 28, `<rect x="1" y="1" width="${w - 2}" height="26" rx="5" fill="${P.inset}"/><text x="${w / 2}" y="${14 + px * 0.36}" text-anchor="middle" font-size="${px}" font-family="${css}" fill="${on ? P.text : P.text2}">${t}</text>${ring(w, on)}`)
export const seconds = (ms: number) => { const n = Math.max(0, Math.round(ms / 1000)); return n < 60 ? `${n}s` : `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}` }

export function drawPanel(ui: any, d: Data, pick: Pick) {
  const { Box, Text, Button } = ui, { look, usage, session, now } = d, s = strings(look.lang)
  const picture = (source: string, alt: string) => ('Svg' in ui ? <ui.Svg source={source} alt={alt} /> : <Text color={P.muted}>{alt}</Text>)
  const named = (on: boolean, t: string) => (on ? `${t}, ${s.chosen}` : t)
  const press = (key: string, name: string, change: Partial<Look>, child: any) => <Button key={key} label={name} plain onPress={() => pick(change)}>{child}</Button>
  // Padding is written out on every bordered Box: left out, the app adds 16 points a side.
  const block = (key: string, title: string, right: any, body: any) => (
    <Box key={key} flexDirection="column" width="100%" borderStyle="single" borderColor={P.line} backgroundColor={P.block} paddingX={1.5} paddingY={0.5} gap={0.45}>
      <Box flexDirection="row" justifyContent="space-between" width="100%" gap={1}><Box flexShrink={0}><Text bold color={P.accent}>{title}</Text></Box>{right}</Box>
      {body}
    </Box>
  )
  const pair = (key: string, options: [string, string, Partial<Look>, boolean][]) => (
    <Box key={key} flexDirection="row" width="100%" justifyContent="space-between">
      {options.map(([k, t, change, on]) => <Box key={'b-' + k}>{press(k, named(on, t), change,
        <Box paddingX={0.01} paddingY={0.01} borderStyle="single" borderColor={P.line} backgroundColor={on ? P.raised : P.block} hover={{ backgroundColor: P.raised }}>{picture(label(Math.floor((F.width * 0.985 - 6) / 2) - 2, t, on), t)}</Box>)}</Box>)}
    </Box>
  )

  step(0, 3)
  const worst = [usage.session && paceOf(usage.session.used, gone(usage.session, LENGTH.session, now)), usage.week && paceOf(usage.week.used, gone(usage.week, LENGTH.week, now))].filter(x => !!x).sort((a, b) => b.rank - a.rank)[0]
  const kUsage = block('usage', s.usage, worst ? <Text color={P[worst.color]}>{s.pace[worst.word]}</Text> : null, usage.session || usage.week
    ? picture(frame(F.width, 62, windowSvg(12, s.fiveHours, usage.session, LENGTH.session, now, s) + windowSvg(46, s.week, usage.week, LENGTH.week, now, s)), s.used(usage.session ? `${usage.session.used}%` : '–', usage.week ? `${usage.week.used}%` : '–'))
    : <Text color={P.muted}>{s.noUsage}</Text>)

  step(1, 3)
  const jobs = session.jobs.slice(-3), ctx = session.context
  const kSession = block('session', s.session, <Text color={session.busy ? P.info : P.muted}>{session.busy ? s.working(seconds(session.now - session.since)) : s.idle}</Text>, [
    picture(frame(F.width, 26, text(0, 12, s.context, `fill="${P.text2}"`) + text(F.width, 12, ctx == null ? '–' : `${Math.round(ctx)}%`, 'text-anchor="end" font-weight="700"') + bar(19, ctx ?? 0, P.info, null)), `${s.context} ${ctx == null ? '–' : Math.round(ctx) + '%'}`),
    ...(jobs.length ? jobs.map(j => {
      const running = j.to == null
      return (
        <Box key={'j-' + j.id} flexDirection="row" width="100%" gap={1}>
          <Box width={2} flexShrink={0}><Text color={running ? P.info : P.good}>{running ? '■' : '✓'}</Text></Box>
          <Box flexGrow={1} flexShrink={1} minWidth={0}><Text color={running ? P.text : P.text2} wrap="truncate">{j.label || s.icons[iconOf(j.tool, j.input)]}</Text></Box>
          <Box flexShrink={0}><Text color={P.muted}>{running ? s.running : seconds(j.to! - j.from)}</Text></Box>
        </Box>
      )
    }) : [<Text key="none" color={P.muted}>{s.noJobs}</Text>]),
  ])

  step(2, 3)
  const nameOf = (n: Look['palette']) => s.palettes?.[n] ?? PALETTES[n].name
  const kLook = block('look', s.look, <Box flexShrink={0}><Text color={P.muted}>{nameOf(look.palette).replace(/ /g, '\u00a0')}</Text></Box>, [
    <Box key="palettes" flexDirection="row" flexWrap="wrap" gap={0.5}>
      {PALETTE_NAMES.map(n => <Box key={'c-' + n}>{press('palette-' + n, named(n === look.palette, `${s.palette}: ${nameOf(n)}`), { palette: n }, picture(swatch(PALETTES[n].swatch, n === look.palette), nameOf(n)))}</Box>)}
    </Box>,
    <Box key="fonts" flexDirection="row" flexWrap="wrap" gap={0.5}>
      {(Object.keys(FONTS) as Look['font'][]).map(f => <Box key={'f-' + f}>{press('font-' + f, named(f === look.font, `${s.font}: ${s.fonts[f]}`), { font: f }, picture(letter(32, 'Aa', 14, FONTS[f].css, f === look.font), s.fonts[f]))}</Box>)}
      {(Object.keys(SIZES) as Look['size'][]).map(z => <Box key={'z-' + z}>{press('size-' + z, named(z === look.size, `${s.size}: ${s.sizes[z]}`), { size: z }, picture(letter(28, 'A', SIZES[z].px, F.css, z === look.size), s.sizes[z]))}</Box>)}
    </Box>,
    pair('ground', [['flat', s.flat, { glass: false }, !look.glass], ['glass', s.glass, { glass: true }, look.glass]]),
    pair('replies', [['styled', s.styled, { styled: true }, look.styled], ['plain', s.plain, { styled: false }, !look.styled]]),
    pair('open', [['open-on', s.openOn, { autoOpen: true }, look.autoOpen], ['open-off', s.openOff, { autoOpen: false }, !look.autoOpen]]),
    pair('lang', [['lang-en', 'English', { lang: 'en' }, look.lang === 'en'], ['lang-vi', 'Tiếng Việt', { lang: 'vi' }, look.lang === 'vi']]),
  ])

  return <Box {...(F.fixed ? { mono: true } : {})} flexDirection="column" gap={0.7} width="100%">{kUsage}{kSession}{kLook}</Box>
}
