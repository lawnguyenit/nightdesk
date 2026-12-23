// The icon before each tool row, so a glance tells it from the reply. The row's words stay the app's own.
import type { Strings } from './strings'
import { P } from './theme'

/** look: changes nothing. run: a command. change: files or a repository changed. people: handed to an agent or to you. careful: deletes. */
type Tone = 'look' | 'run' | 'change' | 'people' | 'careful' | 'minor'
export const ICONS = {
  run: ['run', 'M3.5 5.5L8 10l-4.5 4.5M10 15h6.5'],
  test: ['run', 'M8 3v5l-4.2 7a1.4 1.4 0 0 0 1.2 2h10a1.4 1.4 0 0 0 1.2-2L12 8V3M6.5 3h7M6 13h8'],
  git: ['change', 'M6 7v9M6 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM14.5 8.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM14.5 8.5c0 3.5-8.5 2-8.5 5.5'],
  remove: ['careful', 'M3.5 5.5h13M8 5.5V3.5h4v2M5.5 5.5l.8 11h7.4l.8-11M8.5 9v4.5M11.5 9v4.5'],
  read: ['look', 'M5 2.8h6.5L15.5 7v10.2H5zM11.5 2.8V7h4M7.7 10.5h5M7.7 13.6h5'],
  find: ['look', 'M9 14.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11zM13 13l4 4'],
  web: ['look', 'M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM3 10h14M10 3c4 4 4 10 0 14M10 3c-4 4-4 10 0 14'],
  browser: ['look', 'M3 4h14v12H3zM3 7.8h14M5.6 5.9h.01M8 5.9h.01'],
  edit: ['change', 'M3.8 16.2l.9-3.8 8.6-8.6 2.9 2.9-8.6 8.6zM11.4 5.7l2.9 2.9'],
  write: ['change', 'M5 2.8h6.5L15.5 7v10.2H5zM11.5 2.8V7h4M10.2 9.5v5M7.7 12h5'],
  agent: ['people', 'M7.5 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2.5 16.5c0-6 10-6 10 0M14.5 6v5M12 8.5h5'],
  ask: ['people', 'M3 4h14v9.5H9L5.5 17v-3.5H3zM10 6.5v2.7M10 11.2v.01'],
  send: ['people', 'M17 3L2.8 9l5.4 2.6L11 17zM8.2 11.6L17 3'],
  plan: ['minor', 'M3 5.5l1.3 1.3L6.6 4.4M3 13.5l1.3 1.3 2.3-2.4M10 5.8h7M10 13.8h7'],
  other: ['minor', 'M12 3.2a4.3 4.3 0 0 0-3.9 6L3 14.3 5.7 17l5.1-5.1a4.3 4.3 0 0 0 5.8-5.2l-2.6 2.5-2.6-.6-.6-2.6L13.3 3.4z'],
} as const satisfies Record<string, readonly [Tone, string]>
export type Icon = keyof typeof ICONS
export type Call = { tool: string; input: unknown; isRunning: boolean; isErrored: boolean; isInterrupted: boolean }

const BY_NAME: Record<string, Icon> = {
  Read: 'read', NotebookRead: 'read', Grep: 'find', Glob: 'find', ToolSearch: 'find', WebFetch: 'web', WebSearch: 'web', Edit: 'edit', MultiEdit: 'edit', NotebookEdit: 'edit', Write: 'write',
  Agent: 'agent', Task: 'agent', Workflow: 'agent', SendMessage: 'agent', AskUserQuestion: 'ask', SendUserFile: 'send', TodoWrite: 'plan', TaskCreate: 'plan', TaskUpdate: 'plan', ExitPlanMode: 'plan',
}
/** The command without heredoc bodies and quoted text: "git push" inside a script being written is not a push. */
const bare = (s: string) => s.replace(/<<-?\s*(['"]?)(\w+)\1[\s\S]*?\n\2(?=\s|$)/g, ' ').replace(/'[^'\n]*'|"[^"\n]*"/g, ' ')

/** A guess from the call's name and command. It only picks a picture; nothing is allowed or refused by it. */
export function iconOf(tool: string, input: unknown): Icon {
  if (tool === 'Bash' || tool === 'PowerShell') {
    const c = bare(String((input as any)?.command ?? ''))
    if (/\brm\s+-\w*r|\bRemove-Item\b|\bgit\s+(clean|reset\s+--hard)/.test(c)) return 'remove'
    if (/\bgit\s+(-\S+\s+\S+\s+)?(commit|push|tag|merge|rebase|pull)\b|\bgh\s+(pr|repo|release)\s+(create|merge|edit)/.test(c)) return 'git'
    if (/\b(unittest|pytest|vitest|jest|rspec|phpunit|tsc)\b|\b(go|cargo|dotnet|mvn|gradle|deno|bun|plugin|make)\s+test\b|--test\b|\b(npm|pnpm|yarn)\s+(run\s+)?test/.test(c)) return 'test'
    return 'run'
  }
  if (Object.hasOwn(BY_NAME, tool)) return BY_NAME[tool]!
  if (/browser|chrome|playwright|puppeteer/i.test(tool)) return 'browser'
  if (tool.startsWith('mcp__')) {
    const t = tool.split('__').pop()!
    if (/^(search|find|query)/.test(t)) return 'find'
    if (/^(get|list|read|describe|download)/.test(t)) return 'read'
    if (/^(create|update|edit|write|publish|upload|copy)/.test(t)) return 'edit'
    if (/^(delete|trash|remove)/.test(t)) return 'remove'
  }
  return 'other'
}

const CLOCK = 'M10 3.2a6.8 6.8 0 1 1-6.4 4.5M10 6.5V10l2.4 1.6', CROSS = 'M5.5 5.5l9 9M14.5 5.5l-9 9', STOP = 'M6 6h8v8H6z', DOTS = 'M4.5 10h.01M10 10h.01M15.5 10h.01'
/** Up to three kinds of work, then the state. A lone call that runs or failed shows its state in the icon's place. */
export function strip(calls: readonly Call[], s: Strings): { source: string; alt: string } | null {
  if (!calls.length) return null
  const color: Record<Tone, string> = { look: P.look, run: P.info, change: P.accent, people: P.good, careful: P.warn, minor: P.muted }
  const kinds = [...new Set(calls.map(c => iconOf(c.tool, c.input)))]
  const marks: [string, string, string][] = kinds.slice(0, 3).map(k => [s.icons[k], color[ICONS[k][0]], ICONS[k][1]])
  if (kinds.length > 3) marks.push([s.more(kinds.length - 3), P.muted, DOTS])
  const state: [string, string, string] | null = calls.some(c => c.isRunning) ? [s.isRunning, P.info, CLOCK] : calls.some(c => c.isErrored) ? [s.failed, P.bad, CROSS] : calls.some(c => c.isInterrupted) ? [s.stopped, P.muted, STOP] : null
  if (state) { if (calls.length === 1) marks[0] = [`${marks[0]![0]}, ${state[0]}`, state[1], state[2]]; else marks.push(state) }
  const w = marks.length * 23 - 5
  return {
    source: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} 18" width="${w}" height="18" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${marks.map(([, c, d], i) => `<path d="${d}" stroke="${c}" transform="translate(${i * 23} 0) scale(.9)"/>`).join('')}</svg>`,
    alt: marks.map(m => m[0]).join(', '),
  }
}

/** `row` is the app's own drawing. The boxes around it carry no width or height, or the app refuses the tree. */
export function drawRow(ui: any, calls: readonly Call[], row: any, s: Strings) {
  const { Box, Svg } = ui, d = strip(calls, s)
  return d ? <Box flexDirection="row" alignItems="flex-start" columnGap={1.2}><Box flexShrink={0} paddingTop={0.15}><Svg source={d.source} alt={d.alt} /></Box><Box flexDirection="column" flexGrow={1} flexShrink={1}>{row}</Box></Box> : row
}
