import { capital } from '../sections'
import { P } from '../theme'
import { esc, items, plain, svg } from './common'
import type { Layout } from './common'
import { meaning } from './heading'

type Step = { name: string; text: string; done: boolean }
export const steps: Layout<Step[]> = {
  name: 'Steps', use: 'instructions to follow in order',
  write: 'a heading that starts with `→`, then a numbered list `1. **Step name:** what to do`; a finished step is `1. ✓ **Step name:** ...`',
  match(block, heading) {
    if (meaning(heading).kind !== 'steps') return null
    const list = items(block, /^\d+[.)]\s+/)
    if (!list || list.length < 2 || list.length > 12) return null
    const out = list.map(x => /^(✓|✅)?\s*\*\*([^*\n]+)\*\*[:：]?\s*([\s\S]*)$/.exec(x)).map(m => (m ? { name: plain(m[2]!).replace(/[:：]$/, ''), text: capital(m[3]!.trim()), done: !!m[1] } : null))
    return out.every(Boolean) ? (out as Step[]) : null
  },
  draw({ Box, Text, Svg, Markdown }, list, s) {
    return (
      <Box flexDirection="column" width="100%">
        {list.map((x, i) => {
          const last = i === list.length - 1, color = x.done ? P.good : P.accent
          // The connector is part of the drawing: the app collapses an empty colored Box.
          const mark = svg(28, last ? 28 : 54, `<circle cx="14" cy="14" r="12.5" fill="none" stroke="${color}" stroke-width="2"/>${x.done ? `<path d="M8.5 14.5l4 4 7-8.5" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>` : `<text x="14" y="18.6" text-anchor="middle" font-size="13" font-weight="700" fill="${color}">${esc(String(i + 1))}</text>`}${last ? '' : `<path d="M14 31V54" stroke="${P.track}" stroke-width="2"/>`}`)
          return (
            <Box key={'s' + i} flexDirection="row" gap={1.4} width="100%">
              <Box flexShrink={0}><Svg source={mark} alt={`${s.step} ${i + 1}${x.done ? ', ' + s.done : ''}`} /></Box>
              <Box flexDirection="column" flexGrow={1} minWidth={0} paddingTop={0.1} paddingBottom={last ? 0 : 0.6}>
                <Text weight="bold" color={P.text}>{x.name}</Text>
                {x.text ? <Markdown text={x.text} /> : null}
              </Box>
            </Box>
          )
        })}
      </Box>
    )
  },
}
