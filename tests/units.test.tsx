import { expect, test } from 'claude-code/testing'
import { blocksOf } from '../hooks/blocks/common'
import { meaning } from '../hooks/blocks/heading'
import { INSTRUCTIONS, LAYOUTS, partsOf } from '../hooks/blocks/index'
import { ICONS, iconOf, strip } from '../hooks/icons'
import { paceOf, resetText } from '../hooks/panel'
import { boldToHeadings } from '../hooks/sections'
import { strings } from '../hooks/strings'
import { DEFAULT_LOOK, FONTS, PALETTES, PALETTE_NAMES, contrast, readLook, themeOf, toolColor } from '../hooks/theme'
import { SAMPLES } from './samples'

const kinds = (s: string) => (partsOf(s) ?? []).map((p: any) => (p.k === 'layout' ? p.layout.name : p.k)).join(',')
test('each layout knows its own shape, in any language, and no other', () => {
  expect(Object.keys(SAMPLES).sort()).toEqual(LAYOUTS.map(l => l.name).sort())
  for (const [name, list] of Object.entries(SAMPLES)) for (const s of list) {
    expect(kinds(s).split(',').at(-1)).toBe(name)
    const heading = /^### (.*)/.exec(s)?.[1] ?? '', block = blocksOf(s).at(-1)!
    expect(LAYOUTS.filter(l => l.match(block, heading)).length).toBe(1)
  }
  for (const l of LAYOUTS) expect(INSTRUCTIONS.includes(l.write)).toBe(true)
})
test('near misses stay plain text', () => {
  for (const s of ['1. **A:** x\n2. **B:** y', '| Name | Price |\n|---|---|\n| a | b |', '- **20/20** pass\n- the rest', '- **2 ways** to do it\n- **Note:** x', '- **Before:** a\n- **After:** b\n- c',
    'Go to Settings → Colors.', 'A → B', '- A → B → C\n- C → A', '- A → B → C\n- A → C', 'one line', '```\nA → B → C\n```', '[a]: https://x.y\n\n### A\n\nx\n\n### B\n\ny']) expect(partsOf(s)).toBe(null)
})
test('cutting a reply loses nothing, and stops at two layouts', () => {
  const s = ['A long opening.', '### A', '- a\n\n- b\n\n  c', '```js\n### not a heading\n\n- x\n```', 'text', '| a | b |\n|---|---|\n| 1 | 2 |'].join('\n\n')
  expect(blocksOf(s).join('\n\n')).toBe(s)
  expect(kinds([SAMPLES.Numbers![0], SAMPLES['Before and after']![0], SAMPLES.Flow![0]].join('\n\ntext\n\n'))).toBe('Numbers,markdown,Before and after,markdown')
})
test('a heading takes its color from its sign, or from its words', () => {
  expect(['✓ Fertig', '⚠ Risiken', '? 決めること', '✗ Ursache', '→ Schritte'].map(h => meaning(h).kind).join()).toBe('done,risk,you,problem,steps')
  expect(meaning('⚠️ Risks').name).toBe('Risks')
  expect(['What I changed', 'Risks', 'Not yet tested', 'Your call', 'Root cause', 'How to install', 'Structure', 'Đã làm', 'Rủi ro', 'Stepan'].map(h => meaning(h).kind).join()).toBe('done,risk,risk,you,problem,steps,,done,risk,')
  expect(meaning('✓')).toEqual({ kind: '', name: '✓' })
})
test('bold lines that open a part become headings', () => {
  expect(boldToHeadings('Hi.\n\n**The order:**\n1. **Pick:** one')).toBe('Hi.\n\n### The order\n\n1. **Pick:** one')
  expect(boldToHeadings('**Risk:** old files mislead')).toBe('### Risk\n\nOld files mislead')
  for (const s of ['A **bold:** word', '**Note** that this', '**Do not delete this.**\n\nIt is in use', '- **A:** b', '| **A:** | b |', '> **A:** b', '```\n\n**A:** b\n```', 'above\n**A:** b', '**Last line**', '']) expect(boldToHeadings(s)).toBe(s)
})
test('icons: the kind of work, then the state', () => {
  const b = (command: string) => iconOf('Bash', { command }), c = (tool: string, x: any = {}) => ({ tool, input: {}, isRunning: false, isErrored: false, isInterrupted: false, ...x }), s = strings('en')
  expect([b('ls'), b('git status'), b('git push'), b('cargo test'), b('npm run test'), b('rm -rf a'), b('rm a.txt'), b('echo "git push"'), b("cat > a <<'E'\nrm -rf x\nE\nls")].join()).toBe('run,run,git,test,test,remove,run,run,run')
  expect(['Read', 'Write', 'mcp__x__list_files', 'mcp__x__delete_file', 'mcp__playwright__click', 'constructor'].map(t => iconOf(t, undefined)).join()).toBe('read,write,read,remove,browser,other')
  expect(strip([], s)).toBe(null)
  expect(strip([c('Read'), c('Read'), c('Edit', { isErrored: true })], s)!.alt).toBe('Read, Edit, failed')
  expect(strip([c('Read'), c('Edit'), c('Grep'), c('Agent'), c('Skill')], s)!.alt).toBe('Read, Edit, Search, 2 more')
  expect(strip([c('Read', { isRunning: true })], s)!.source.match(/<path/g)!.length).toBe(1)
  expect(new Set(Object.values(ICONS).map(i => i[1])).size).toBe(Object.keys(ICONS).length)
})
test('pace and reset time', () => {
  expect([paceOf(100, 0.5), paceOf(90, 0.99), paceOf(10, 0.05), paceOf(50, 0.05), paceOf(70, 0.5), paceOf(55, 0.5), paceOf(50, 0.5), paceOf(20, 0.5), paceOf(10, null)].map(p => p.word).join()).toBe('out,low,fresh,fast,over,fast,even,spare,ok')
  const now = new Date(2026, 5, 3, 10, 0).getTime()
  expect([resetText(new Date(2026, 5, 3, 13, 5).getTime(), now, strings('en')), resetText(new Date(2026, 5, 6, 1, 0).getTime(), now, strings('en')), resetText(now - 1, now, strings('en'))]).toEqual(['13:05', '01:00 Sat', ''])
})
test('every palette is readable, and tool rows stay apart from the reply', () => {
  for (const n of PALETTE_NAMES) {
    const p = PALETTES[n], t = contrast(toolColor(n), p.ground[1])
    expect(contrast(p.text, p.ground[1]) > 12 && contrast(p.accent, p.ground[1]) > 6 && contrast(p.muted, p.low) >= 4.5).toBe(true)
    expect(t >= 4.5 && t < 5.3).toBe(true)
    for (const font of Object.keys(FONTS) as (keyof typeof FONTS)[]) expect((themeOf({ ...DEFAULT_LOOK, palette: n, font }).full as any).style.ToolUse.fontFamily[0] === font).toBe(false)
  }
})
test('a damaged saved look falls back piece by piece', () => {
  expect(readLook(null)).toEqual(DEFAULT_LOOK)
  expect(readLook({ palette: 'sea', font: 'toString', size: 9, glass: 'yes', lang: 'xx' })).toEqual({ ...DEFAULT_LOOK, palette: 'sea' })
})
test('the two languages have the same keys', () => {
  const keys = (o: any, at = ''): string[] => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && k !== 'palettes' ? keys(v, at + k + '.') : [at + k])).sort()
  expect(keys(strings('vi'))).toEqual(keys(strings('en')))
})
