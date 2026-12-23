// Nightdesk. It draws and remembers what you picked. It runs no process, opens no file and calls no network.
import { atom, read, update } from 'claude-code'
import type { Register, SessionRateLimit } from 'claude-code'
import type { Look, Session, Usage, Window } from '../types'
import { INSTRUCTIONS, drawReply, partsOf } from './blocks/index'
import { drawRow } from './icons'
import { drawPanel } from './panel'
import { boldToHeadings } from './sections'
import { strings } from './strings'
import { DEFAULT_LOOK, F, P, PALETTES, PALETTE_NAMES, SCENE, prepare, readLook, sceneSvg, themeOf } from './theme'

const PANE = 'nightdesk'
const lookAtom = atom({ plugin: 'nightdesk', key: 'look' } as const, DEFAULT_LOOK, { shape: 'look-1' })
const usageAtom = atom({ plugin: 'nightdesk', key: 'usage' } as const, { session: null, week: null }, { shape: 'usage-1' })
const sessionAtom = atom({ plugin: 'nightdesk', key: 'session' } as const, { busy: false, since: 0, now: 0, jobs: [] }, { shape: 'session-1' })

/* ---------- look ---------- */
/** 'full', or 'colors' from an older app that takes no style, or 'none'. */
async function apply($: any, look: Look): Promise<'full' | 'colors' | 'none'> {
  await update($, lookAtom, () => look)
  const t = themeOf(look)
  try { await $.theme.set(t.full); return 'full' } catch (err) { $.ui.log(String(err)) }
  try { await $.theme.set(t.colors); return 'colors' } catch (err) { $.ui.log(String(err)); return 'none' }
}
async function load($: any) {
  let stored: unknown
  try { stored = await $.store.get('look') } catch (err) { $.ui.log(String(err)) }
  await apply($, readLook(stored))
}
// The panel's ground is set only as it opens, so a new ground opens it again under the same id, without taking focus.
async function openPanel($: any) {
  const l = await read($, lookAtom)
  try { await $.ui.open({ id: PANE, title: 'Nightdesk', backgroundColor: l.glass ? 'transparent' : PALETTES[l.palette].ground[0] }) } catch (err) { $.ui.log(String(err)) }
}
/** Merges one pick into the look, so two quick presses both count. What the app refuses is put back. */
async function pick($: any, change: Partial<Look>) {
  const old = await read($, lookAtom), look = { ...old, ...change }, s = strings(look.lang), got = await apply($, look)
  if (got === 'none' || (got === 'colors' && (change.font || change.size || change.glass))) {
    await apply($, old)
    $.ui.toast(got === 'none' ? s.refused : s.colorsOnly)
    return
  }
  if (change.palette || change.glass != null) await openPanel($)
  try { await $.store.set('look', look) } catch (err) { $.ui.log(String(err)); $.ui.toast(s.notSaved) }
}
let queue: Promise<unknown> = Promise.resolve()
const inTurn = (job: () => Promise<unknown>) => (queue = queue.catch(() => {}).then(job))

/* ---------- usage and session ---------- */
function usageOf(list: readonly SessionRateLimit[]): Usage {
  const w = (kind: string): Window => {
    const r = list.find(x => x.kind === kind)
    return r?.percentUsed == null ? null : { used: Math.min(100, Math.max(0, Math.round(r.percentUsed))), reset: r.resetsAt ? Date.parse(r.resetsAt) || null : null }
  }
  return { session: w('five_hour'), week: w('seven_day') }
}
async function measure($: any) {
  try {
    const u = await $.session.usage()
    await update($, usageAtom, () => usageOf(u.rateLimits))
    await update($, sessionAtom, (x: Session) => ({ ...x, context: u.context?.percent ?? x.context, now: Date.now() }))
  } catch (err) { $.ui.log(String(err)) }
}
/** What a job is called: Claude's own description, or the file's name. Commands are kept to pick an icon and cut short. */
function describe(e: any): string {
  const file = e.file_path ?? e.notebook_path
  return String(file ? String(file).split(/[\\/]/).pop() : e.description ?? e.pattern ?? e.query ?? e.url ?? '').slice(0, 60)
}
let count = 0

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await load($)
    const l = await read($, lookAtom)
    await $.command.register({ name: 'nightdesk', description: strings(l.lang).command })
    if (l.autoOpen) void openPanel($)
    void measure($)
    $.clock.every(60000, () => { void measure($) })
    $.clock.every(5000, async () => { if ((await read($, sessionAtom)).busy) await update($, sessionAtom, x => ({ ...x, now: Date.now() })) })
    return next(e)
  })
  on('session.attach', async ($, e, next) => {
    const r = await next(e), old = await read($, lookAtom)
    await load($)
    const l = await read($, lookAtom)
    if (l.autoOpen && (l.palette !== old.palette || l.glass !== old.glass)) await openPanel($) // changed in another session
    return r
  })
  on('command.run', { command: 'nightdesk' }, async $ => {
    await openPanel($)
    void measure($)
    return { text: strings((await read($, lookAtom)).lang).opened }
  })

  on('session.measure', async ($, e, next) => {
    if (e.changed.includes('rateLimits')) await update($, usageAtom, () => usageOf(e.rateLimits))
    if (e.changed.includes('context')) await update($, sessionAtom, x => ({ ...x, context: e.context.percent ?? x.context }))
    return next(e)
  })
  on('session.state', async ($, e, next) => {
    const busy = e.status !== 'idle', now = Date.now()
    // At the end of a turn, a job cut short counts as over.
    await update($, sessionAtom, x => ({ ...x, busy, now, since: busy && !x.busy ? now : x.since, jobs: busy ? x.jobs : x.jobs.map(j => (j.to ? j : { ...j, to: now })) }))
    return next(e)
  })
  on('tool.call', async ($, e, next) => {
    if (e.agentId) return next(e) // a subagent's calls would push yours out
    const id = Date.now() * 1000 + (++count % 1000), command = (e as any).command
    try { await update($, sessionAtom, x => ({ ...x, jobs: [...x.jobs.slice(-5), { id, tool: String(e.tool), input: typeof command === 'string' ? { command: command.slice(0, 400) } : {}, label: describe(e), from: Date.now() }] })) } catch (err) { $.ui.log(String(err)) }
    try { return await next(e) } finally {
      try { await update($, sessionAtom, x => ({ ...x, jobs: x.jobs.map(j => (j.id === id ? { ...j, to: Date.now() } : j)) })) } catch (err) { $.ui.log(String(err)) }
    }
  })

  on('prompt.compose', async ($, e, next) => {
    const out = await next(e)
    return (await read($, lookAtom)).styled ? { sections: [...out.sections, { id: 'nightdesk:layout', text: INSTRUCTIONS, scope: 'session' as const }] } : out
  })

  /* ---------- drawing ---------- */
  // Only the drawing changes. The stored message, and what you copy from it, stays Claude's.
  on('ui.render', { component: 'AssistantMessage' }, async ($, e, next) => {
    if (e.surface !== 'desktop') return next(e)
    const l = await read($, lookAtom)
    if (!l.styled) return next(e)
    const ui = $.ui.resolve(e)
    if (e.props.isSummary) {
      // The app draws its own summaries in its default font; only the fixed-width one can be matched here.
      prepare(l)
      if (!F.fixed || /[`*_[\]<|#]|\n/.test(e.props.text)) return next(e)
      return <ui.Box mono width="100%"><ui.Text color={P.text}>{e.props.text}</ui.Text></ui.Box>
    }
    const text = boldToHeadings(e.props.text), parts = partsOf(text)
    if (!parts) return text === e.props.text ? next(e) : next({ ...e, props: { ...e.props, text } })
    prepare(l)
    return drawReply(ui, parts, strings(l.lang))
  })
  on('ui.render', { component: 'ToolUse' }, async ($, e, next) => {
    const l = await read($, lookAtom)
    if (e.surface !== 'desktop' || !l.styled) return next(e)
    const row = await next(e)
    prepare(l)
    return drawRow($.ui.resolve(e), [e.props], row, strings(l.lang))
  })
  on('ui.render', { component: 'ToolGroup' }, async ($, e, next) => {
    const l = await read($, lookAtom)
    if (e.surface !== 'desktop' || !l.styled || e.props.isExpanded) return next(e) // unfolded, each row has its own icon
    const row = await next(e)
    prepare(l)
    return drawRow($.ui.resolve(e), e.props.calls, row, strings(l.lang))
  })
  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    const n = PALETTE_NAMES.find(x => SCENE + x === e.props.scene)
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || !n) return next(e)
    const { Svg } = $.ui.resolve(e)
    return <Svg source={sceneSvg(n)} alt="" />
  })
  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const look = await read($, lookAtom), usage = await read($, usageAtom), session = await read($, sessionAtom)
    prepare(look, e.props.bodyColumns)
    return drawPanel($.ui.resolve(e), { look, usage, session, now: Date.now() }, change => inTurn(() => pick($, change)))
  })
}
