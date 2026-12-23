// Picks a layout for each block of a reply, much as Claude picks a skill: by what the content is.
import type { Strings } from '../strings'
import { F, P } from '../theme'
import { beforeAfter } from './before-after'
import { blocksOf } from './common'
import type { Layout } from './common'
import { compare } from './compare'
import { flow } from './flow'
import { drawHeading } from './heading'
import { numbers } from './numbers'
import { steps } from './steps'

export const LAYOUTS: Layout[] = [steps, compare, numbers, beforeAfter, flow]
/** More than two in one reply is noise: from the third on, the text is drawn as usual. */
const MOST = 2
export type Part = { k: 'heading'; text: string } | { k: 'lead'; text: string } | { k: 'markdown'; text: string } | { k: 'layout'; layout: Layout; data: any }

/** Null leaves the reply to the app: a short answer, or one that would not survive being cut. */
export function partsOf(text: string): Part[] | null {
  if (text.length > 40000 || /^ {0,3}\[[^\]]+\]:\s/m.test(text)) return null // reference links break when split
  const blocks = blocksOf(text), out: Part[] = [], headings = blocks.filter(b => /^#{1,6}\s/.test(b)).length
  let heading = '', used = 0
  blocks.forEach((b, i) => {
    const h = /^#{1,6}\s+(.*?)\s*#*$/.exec(b)
    if (h) { heading = h[1]!; out.push(/[[\]<]/.test(heading) || !heading ? { k: 'markdown', text: b } : { k: 'heading', text: heading }); return }
    if (!i && headings > 1 && b.length <= 90 && !/[\n[\]`*_|<]|^\s*([-+>]|\d+[.)])\s/.test(b)) { out.push({ k: 'lead', text: b }); return }
    if (used < MOST) for (const layout of LAYOUTS) { const data = layout.match(b, heading); if (data) { used++; out.push({ k: 'layout', layout, data }); return } }
    const last = out[out.length - 1]
    if (last?.k === 'markdown') last.text += '\n\n' + b
    else out.push({ k: 'markdown', text: b })
  })
  return used || out.filter(p => p.k === 'heading').length > 1 ? out : null
}

export function drawReply(ui: any, parts: Part[], s: Strings) {
  const { Box, Text, Markdown } = ui
  return (
    <Box {...(F.fixed ? { mono: true } : {})} flexDirection="column" gap={0.6} width="100%">
      {parts.map((p, i) => <Box key={'p' + i} flexDirection="column" width="100%">{
        p.k === 'heading' ? drawHeading(ui, p.text) : p.k === 'lead' ? <Text size="title" weight="semibold" color={P.text}>{p.text}</Text> : p.k === 'markdown' ? <Markdown text={p.text} /> : p.layout.draw(ui, p.data, s)
      }</Box>)}
    </Box>
  )
}

export const INSTRUCTIONS = `REPLY LAYOUT (chosen by the user in the Nightdesk plugin). Skip this if you are a subagent.
Write in the user's language. When a reply has two or more parts, open each with a short Markdown heading (\`### Name\`) that says what the part is about, never with a bold line. Put the conclusion first, as a paragraph of its own under 90 characters. A reply with one point needs no heading.
Start a heading with one of these signs when it fits, and it is drawn in a matching color: \`✓\` finished, \`⚠\` risk or caveat, \`?\` something the user must decide, \`✗\` a problem or its cause, \`→\` steps to follow.
The app draws the shapes below when the Markdown matches exactly. Use one where the content already has that shape, at most two in a reply, and never add content to fill a shape:
${LAYOUTS.map(l => `- ${l.name}: ${l.use}. Write ${l.write}.`).join('\n')}`
