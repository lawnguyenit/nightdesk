// Palettes, fonts, and the theme handed to the app.
import type { ThemeSetArgs } from 'claude-code'
import type { Look, PaletteName } from '../types'
import { makeColors } from './make-colors.js'

type Hex = `#${string}`
/**
 * swatch: the button in the panel, and the foot of the glass gradient. ground: five steps, darkest first: sidebars and
 * panel, chat, panel blocks and your messages, menus, hover. low: the lowest block in the panel. accent: headings and
 * links, picked to stand out on this very ground.
 */
type Palette = { name: string; swatch: string; ground: [string, string, string, string, string]; low: string; text: string; text2: string; muted: string; line: string; accent: string }
export const PALETTES: Record<PaletteName, Palette> = {
  ink: { name: 'Ink', swatch: '#141612', ground: ['#0b0b09', '#131311', '#1b1c19', '#222320', '#30312d'], low: '#292b27', text: '#eceee4', text2: '#c0c4b5', muted: '#959a89', line: '#d8dccb', accent: '#ff8f5e' },
  violet: { name: 'Violet night', swatch: '#422c59', ground: ['#0d0911', '#15111a', '#1e1924', '#25202c', '#332d3b'], low: '#2e2539', text: '#f3eef6', text2: '#d7ccde', muted: '#b9a8c3', line: '#e3cef0', accent: '#ffb87a' },
  plum: { name: 'Plum', swatch: '#61212f', ground: ['#11080a', '#1b1011', '#251819', '#2d1e20', '#3c2b2d'], low: '#3a2226', text: '#f8eded', text2: '#e3caca', muted: '#c9a5a5', line: '#f7cbcb', accent: '#ffc46b' },
  sea: { name: 'Deep sea', swatch: '#013b59', ground: ['#060c11', '#0b141b', '#131d25', '#18242d', '#25323c'], low: '#182d3a', text: '#e9f2f7', text2: '#c0d5e1', muted: '#96b5c6', line: '#b8def4', accent: '#ffb27a' },
  forest: { name: 'Forest', swatch: '#054131', ground: ['#050d0a', '#0a1612', '#121f1a', '#172721', '#24352e'], low: '#163027', text: '#eaf3ed', text2: '#c2d7cb', muted: '#99b8a7', line: '#bce2cc', accent: '#ffb56b' },
  copper: { name: 'Copper', swatch: '#532a12', ground: ['#110906', '#1a110c', '#241913', '#2c2019', '#3b2d25'], low: '#39251a', text: '#f7eee8', text2: '#e0cdbf', muted: '#c5aa96', line: '#f2d0b8', accent: '#ffd27a' },
  rose: { name: 'Smoky rose', swatch: '#532343', ground: ['#10090d', '#191015', '#23181e', '#2b1e26', '#3a2b34'], low: '#37232f', text: '#f7edf1', text2: '#e1cad3', muted: '#c6a5b2', line: '#f3cbdb', accent: '#ffbd85' },
  coal: { name: 'Warm coal', swatch: '#1d1b18', ground: ['#0d0b08', '#151310', '#1e1b18', '#25221e', '#33302b'], low: '#2d2925', text: '#f0ece5', text2: '#c6c0b6', muted: '#a39c91', line: '#ddd3c4', accent: '#ff9a66' },
  black: { name: 'Flat black', swatch: '#0c0c0c', ground: ['#0b0b0b', '#131313', '#1c1c1c', '#232323', '#303030'], low: '#2a2a2a', text: '#ececea', text2: '#bcbcb8', muted: '#979794', line: '#d8d8d8', accent: '#ff8f5e' },
}
export const PALETTE_NAMES = Object.keys(PALETTES) as PaletteName[]

const mono = "'Cascadia Mono','SF Mono',Menlo,Consolas,'DejaVu Sans Mono',monospace"
const sans = "'Segoe UI Variable Text','Segoe UI',-apple-system,'SF Pro Text',system-ui,'Noto Sans',sans-serif"
export const FONTS: Record<Look['font'], { css: string; fixed: boolean }> = {
  sans: { css: sans, fixed: false },
  mono: { css: mono, fixed: true },
  code: { css: `'Cascadia Code',${mono}`, fixed: true },
  serif: { css: "Georgia,'Times New Roman',serif", fixed: false },
  cursive: { css: "'Segoe Print','Bradley Hand','Comic Sans MS',cursive", fixed: false },
}
export const SIZES: Record<Look['size'], { px: number; line: number }> = { small: { px: 13, line: 21 }, medium: { px: 15, line: 25 }, large: { px: 17, line: 28 } }
export const DEFAULT_LOOK: Look = { palette: 'ink', font: 'sans', size: 'medium', glass: false, styled: true, autoOpen: true, lang: 'en' }

/** A stored look, with anything missing or unknown put back to its default. */
export function readLook(x: any): Look {
  const d = DEFAULT_LOOK, bool = (v: unknown, or: boolean) => (typeof v === 'boolean' ? v : or)
  if (!x || typeof x !== 'object') return d
  return {
    palette: Object.hasOwn(PALETTES, x.palette) ? x.palette : d.palette, font: Object.hasOwn(FONTS, x.font) ? x.font : d.font, size: Object.hasOwn(SIZES, x.size) ? x.size : d.size,
    glass: bool(x.glass, d.glass), styled: bool(x.styled, d.styled), autoOpen: bool(x.autoOpen, d.autoOpen), lang: x.lang === 'vi' ? 'vi' : 'en',
  }
}

/* ---------- color math ---------- */
const mix = (a: string, b: string, t: number) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('')
const luminance = (c: string) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255).map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((t, v, i) => t + v * [0.2126, 0.7152, 0.0722][i]!, 0)
export const contrast = (a: string, b: string) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p) as [number, number]; return (x + 0.05) / (y + 0.05) }
/** Tool rows sink well below the reply yet stay readable: 4.5 or more. The app drops the whole rule under 3. */
export function toolColor(n: PaletteName): string {
  const { muted, ground } = PALETTES[n]
  let c = muted
  for (let t = 0.05; t < 0.6; t += 0.05) { const m = mix(muted, ground[1], t); if (contrast(m, ground[1]) < 4.5) break; c = m }
  return c
}

/* ---------- what drawings read ---------- */
/** Fixed colors carry meaning, the same on every palette. */
const MEANING = { good: '#a5dc86', warn: '#ffd166', bad: '#ff8a80', info: '#8fcbff', look: '#c9b2ff' }
const paintOf = (p: Palette) => ({ ...MEANING, block: p.ground[2] as string, inset: p.ground[1] as string, raised: p.ground[4] as string, line: p.line + '2b', track: p.line + '29', text: p.text, text2: p.text2, muted: p.muted, accent: p.accent })
/** The colors, font and width of the drawing under way. Each hook calls `prepare`, then draws without awaiting. */
export const P = paintOf(PALETTES.ink)
export const F = { css: sans, fixed: false, width: 300 }
let current = DEFAULT_LOOK
export function prepare(look: Look, columns = 80) {
  current = look
  Object.assign(P, paintOf(PALETTES[look.palette]))
  F.fixed = FONTS[look.font].fixed
  F.css = F.fixed ? FONTS[look.font].css : sans // serif and handwriting suit long text, not a panel
  F.width = Math.round(Math.min(620, Math.max(250, columns * 8 - 29)))
}
/** Block `i` of `n` in the panel. Solid steps that deepen downwards; translucent under glass. (The app paints an absolute layer over text, so the gradient can't be one.) */
export function step(i: number, n: number) {
  const p = PALETTES[current.palette]
  if (current.glass) { P.block = p.line + '12'; P.inset = '#0000004d'; P.raised = p.line + '33'; return }
  P.block = mix(p.ground[2], p.low, i / (n - 1)); P.inset = mix(P.block, '#000000', 0.28); P.raised = mix(P.block, p.line, 0.18)
}

/* ---------- the theme ---------- */
export const SCENE = 'nightdesk-'
export function sceneSvg(n: PaletteName): string {
  const p = PALETTES[n], top = mix(p.ground[0], '#000000', 0.25), foot = ['ink', 'coal', 'black'].includes(n) ? mix(p.ground[2], p.line, 0.12) : p.swatch
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="none"><defs><linearGradient id="g-${n}" x1="0" y1="0" x2="0" y2="1">${[[0, 0], [0.2, 0.22], [0.5, 0.6], [0.78, 0.9], [1, 1]].map(([o, t]) => `<stop offset="${o}" stop-color="${mix(top, foot, t!)}"/>`).join('')}</linearGradient></defs><rect width="1600" height="1000" fill="url(#g-${n})"/></svg>`
}
/** `full` for an app that takes `style`; `colors` alone for an older one, which refuses the whole theme otherwise. */
export function themeOf(look: Look): { full: ThemeSetArgs; colors: ThemeSetArgs } {
  const p = PALETTES[look.palette], font = [look.font] as const, { px, line } = SIZES[look.size]
  const { theme } = makeColors({
    label: 'Nightdesk ' + p.name, only: 'dark',
    roles: { accent: p.accent, danger: MEANING.bad, success: MEANING.good, warning: MEANING.warn, pro: MEANING.look },
    dark: { gray: { anchors: { 'surface-0': p.ground[0], 'surface-1': p.ground[1], 'surface-2': p.ground[2], 'surface-3': p.ground[3], 'text-primary': p.text, 'text-secondary': p.text2, 'text-muted': p.muted } } },
  })
  const colors: ThemeSetArgs = { colors: theme, overrideColorScheme: 'dark' }
  return {
    colors,
    full: {
      ...colors,
      ...(look.glass ? { backdrop: { scene: SCENE + look.palette, glass: { blur: 20, tint: p.ground[0] as Hex, opacity: 0.38 } } } : {}),
      style: {
        Text: { fontFamily: font, fontSize: px, lineHeight: line },
        Heading: { fontFamily: font, fontSize: px + 3, lineHeight: line + 3, fontWeight: 'bold', color: p.accent as Hex },
        UserMessage: {
          color: p.text as Hex, backgroundColor: p.ground[2] as Hex, radius: 12, paddingY: 10, paddingX: 16, borderWidth: 1, borderColor: (p.accent + '59') as Hex,
          fill: { gradient: { angle: 180, stops: [{ at: 0, color: p.ground[4] as Hex }, { at: 1, color: p.ground[2] as Hex }] } },
        },
        // Never the reply's own font, so a tool row can't pass for a sentence.
        ToolUse: { color: toolColor(look.palette) as Hex, fontFamily: [FONTS[look.font].fixed ? 'sans' : 'code'] },
      },
    },
  }
}
