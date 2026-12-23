import { capital } from '../sections'
import { P } from '../theme'
import { items, plain, svg } from './common'
import type { Layout } from './common'

type Side = { name: string; text: string }
const side = (x: string, sign: string, words: string): Side | null => {
  const m = new RegExp(`^(${sign})?\\s*\\*\\*([^*\\n]{1,24}?)[:：]?\\*\\*[:：]?\\s+([\\s\\S]+)$`, 'u').exec(x)
  return m && (m[1] || new RegExp(`^(${words})$`, 'iu').test(m[2]!)) ? { name: plain(m[2]!), text: capital(m[3]!) } : null
}
export const beforeAfter: Layout<[Side, Side]> = {
  name: 'Before and after', use: 'a fix or a change in behavior, where the difference matters',
  write: 'a list of exactly two items, `- ✗ **Before:** ...` and `- ✓ **After:** ...`',
  match(block) {
    const l = items(block, /^[-*+]\s+/)
    if (l?.length !== 2) return null
    const a = side(l[0]!, '✗|❌', 'before|trước'), b = side(l[1]!, '✓|✅', 'after|sau')
    return a && b ? [a, b] : null
  },
  draw({ Box, Text, Svg, Markdown }, [a, b]) {
    const col = (key: string, x: Side, color: string) => <Box key={key} flexDirection="column" width="45%" gap={0.15}><Text weight="bold" color={color}>{x.name}</Text><Markdown text={x.text} /></Box>
    return (
      <Box flexDirection="row" justifyContent="space-between" width="100%">
        {col('a', a, P.bad)}
        <Box key="m" flexShrink={0} paddingTop={1.4}><Svg source={svg(26, 16, '<path d="M2 8H23M17 2l6 6-6 6"/>', `fill="none" stroke="${P.muted}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`)} alt="→" /></Box>
        {col('b', b, P.good)}
      </Box>
    )
  },
}
