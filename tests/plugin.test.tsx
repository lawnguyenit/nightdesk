import { expect, test } from 'claude-code/testing'
import { PALETTES } from '../hooks/theme'
import { SAMPLES } from './samples'

const START = { cwd: '/work', surface: 'desktop', isInteractive: true }
const PANE = { plugin: 'nightdesk', surface: 'desktop', component: 'Pane', requestId: 'nightdesk', props: {} }
const LIMITS = [{ kind: 'five_hour', percentUsed: 27, resetsAt: new Date(Date.now() + 7200000).toISOString() }, { kind: 'seven_day', percentUsed: 61, resetsAt: new Date(Date.now() + 3e8).toISOString() }]
function world(on: any, o: { store?: any; refuse?: (e: any) => boolean } = {}) {
  const w = { themes: [] as any[], panes: [] as any[], toasts: [] as any[], outside: [] as string[], store: { ...o.store } as Record<string, any> }
  on('session.start', async (_: any, e: any) => ({ cwd: e.cwd }))
  on('theme.set', async (_: any, e: any) => { if (o.refuse?.(e)) throw new Error('refused'); w.themes.push(e); return { value: { isDrawn: true } } })
  on('session.usage', async () => ({ value: { rateLimits: LIMITS, context: { percent: 34, window: 200000 } } }))
  on('session.state', async (_: any, e: any) => ({ status: e.status }))
  on('ui.open', async (_: any, e: any) => { w.panes.push(e); return { value: { isPlaced: true } } })
  on('ui.toast', async (_: any, e: any) => { w.toasts.push(e); return { value: undefined } })
  on('store.get', async (_: any, e: any) => ({ value: w.store[e.key] }))
  on('store.set', async (_: any, e: any) => { w.store[e.key] = e.value; return { value: { isSet: true, version: 1 } } })
  for (const n of ['command.register', 'clock.every', 'ui.log']) on(n, async () => ({ value: undefined }))
  for (const n of ['process.run', 'fs.read', 'fs.write', 'http.fetch']) try { on(n, async () => { w.outside.push(n); return { value: undefined } }) } catch { /* not an event of this build */ }
  on('ui.render', { component: ['AssistantMessage', 'ToolUse', 'ToolGroup'] }, ($: any, e: any) => { const { Text } = $.ui.resolve(e); return <Text>{'APP ' + (e.props.text ?? '')}</Text> })
  return w
}
const reply = (text: string, surface = 'desktop') => ({ plugin: 'nightdesk', surface, component: 'AssistantMessage', props: { text, isFirstOfReply: true } })

test('picks apply at once, are saved together, and return next session', async ($: any, on: any) => {
  const w = world(on)
  await $.session.start(START)
  expect(w.themes.at(-1).style.Heading.color).toBe(PALETTES.ink.accent)
  expect(w.panes.length).toBe(1)
  const ui = await $.ui.mount(PANE)
  for (const key of ['palette-sea', 'font-mono', 'size-large', 'lang-vi']) await ui.press({ key })
  expect([w.store.look.palette, w.store.look.font, w.store.look.size, w.store.look.lang].join()).toBe('sea,mono,large,vi')
  expect(w.panes.at(-1).backgroundColor).toBe(PALETTES.sea.ground[0])
  expect(!!(await ui.find({ type: 'Text', text: 'hạn mức' }))).toBe(true)
  await ui.press({ key: 'glass' })
  expect(w.themes.at(-1).backdrop.scene).toBe('nightdesk-sea')
  await $.session.start(START)
  expect(w.themes.at(-1).style.Text.fontSize).toBe(17)
  await ui.unmount()
  expect(w.outside).toEqual([])
})
test('an older app keeps its colors; a refused pick is put back and not saved', async ($: any, on: any) => {
  const w = world(on, { refuse: e => !!e.style })
  await $.session.start(START)
  expect([!!w.themes.at(-1).colors, w.themes.at(-1).style]).toEqual([true, undefined])
  const ui = await $.ui.mount(PANE)
  await ui.press({ key: 'font-serif' })
  expect([w.store.look, w.toasts.length]).toEqual([undefined, 1])
  await ui.press({ key: 'palette-plum' })
  expect(w.store.look.palette).toBe('plum')
  await ui.unmount()
})
test('the panel stays shut at start when asked to', async ($: any, on: any) => {
  const w = world(on, { store: { look: { autoOpen: false } } })
  await $.session.start(START)
  expect(w.panes.length).toBe(0)
})
test('the app takes the drawing of every layout, in both languages', async ($: any, on: any) => {
  world(on)
  await $.session.start(START)
  for (const s of Object.values(SAMPLES).flat()) {
    const ui = await $.ui.mount(reply(s))
    expect(!!(await ui.find({ type: 'Text', text: 'APP ' + s }))).toBe(false)
    await ui.unmount()
  }
})
test('Plain replies hands everything back to the app, and the terminal is never touched', async ($: any, on: any) => {
  world(on)
  await $.session.start(START)
  const text = 'Done.\n\n**What changed:** a\n\n**Risks:** b', has = async (m: any, t: string) => { const ui = await $.ui.mount(m), r = !!(await ui.find({ type: 'Text', text: t })); await ui.unmount(); return r }
  expect(await has(reply(text), 'Risks')).toBe(true)
  expect(await has(reply(text, 'terminal'), 'APP ' + text)).toBe(true)
  const tool = { plugin: 'nightdesk', surface: 'desktop', component: 'ToolUse', props: { tool_use_id: 'a', tool: 'Edit', input: {}, isRunning: false, isErrored: false, isInterrupted: false } }
  const row = await $.ui.mount(tool)
  expect([(await row.find({ type: 'Svg' })).props.alt, !!(await row.find({ type: 'Text', text: 'APP ' }))]).toEqual(['Edit', true])
  await row.unmount()
  const ui = await $.ui.mount(PANE)
  await ui.press({ key: 'plain' })
  expect(await has(reply(text), 'APP ' + text)).toBe(true)
  const off = await $.ui.mount(tool)
  expect(!!(await off.find({ type: 'Svg' }))).toBe(false)
  await off.unmount(); await ui.unmount()
})
