import { P } from '../theme'
import { items, plain } from './common'
import type { Layout } from './common'

type Figure = { value: string; label: string }
const full = (s: string) => { const m = /^(\d+)\/(\d+)$/.exec(s); return !!m && m[1] === m[2] }
export const numbers: Layout<Figure[]> = {
  name: 'Numbers', use: 'the point is in two to four figures',
  write: 'a list of only `- **20/20** tests pass`, the figure first, then a few words',
  match(block) {
    const l = items(block, /^[-*+]\s+/)
    if (!l || l.length < 2 || l.length > 4) return null
    const out = l.map(x => /^\*\*([~≈<>+−$€£¥-]{0,2}\s?\d[^*\n]{0,11})\*\*:?\s+([^\n]{2,42})$/.exec(x))
    return out.every(m => m && !/[[\]]/.test(m[2]!)) ? out.map(m => ({ value: m![1]!.replace(/:$/, '').trim(), label: plain(m![2]!) })) : null
  },
  draw({ Box, Text }, list) {
    return (
      <Box flexDirection="row" flexWrap="wrap" columnGap={4} rowGap={0.6} width="100%">
        {list.map((x, i) => <Box key={'n' + i} flexDirection="column"><Text size="title" weight="bold" tabular color={full(x.value) ? P.good : P.accent}>{x.value}</Text><Text color={P.text2}>{x.label}</Text></Box>)}
      </Box>
    )
  },
}
