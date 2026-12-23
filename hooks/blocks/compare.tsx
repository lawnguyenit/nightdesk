import { P } from '../theme'
import { plain, rule } from './common'
import type { Layout } from './common'

type Option = { name: string; pick: boolean; points: { plus: boolean; text: string }[] }
const cells = (l: string) => l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(x => x.trim())
const PICK = /\s*\((★|recommended|nên chọn)\)|\s*★/iu
export const compare: Layout<Option[]> = {
  name: 'Options', use: 'two or three ways to choose from',
  write: 'a table with one column per option, `★` after the name of the one you recommend, and every cell starting with `+ ` (a gain) or `- ` (a cost)',
  match(block) {
    const l = block.split('\n').filter(x => x.trim())
    if (l.length < 3 || !l.every(x => x.trim().startsWith('|')) || !/^\|[\s:|-]+$/.test(l[1]!.trim())) return null
    const head = cells(l[0]!), body = l.slice(2).map(cells)
    if (head.length < 2 || head.length > 3 || head.some(x => !x) || body.some(r => r.length !== head.length)) return null
    const cols = head.map((h, i) => ({ name: plain(h).replace(PICK, ''), pick: PICK.test(h), text: body.map(r => r[i]!).filter(Boolean) }))
    if (cols.some(c => !c.text.length || !c.text.every(x => /^[+−–-]\s+\S/.test(x)))) return null
    return cols.map(c => ({ name: c.name, pick: c.pick, points: c.text.map(x => ({ plus: x[0] === '+', text: x.slice(1).trim() })) }))
  },
  draw({ Box, Text, Svg, Markdown }, options, s) {
    return (
      <Box flexDirection="row" justifyContent="space-between" width="100%">
        {options.map((o, i) => (
          <Box key={'o' + i} flexDirection="column" width={options.length === 2 ? '47%' : '31%'} gap={0.25}>
            <Svg source={rule(o.pick ? P.accent : P.track)} alt="" height={3} />
            <Box flexDirection="row" flexWrap="wrap" columnGap={1} alignItems="center"><Text size="heading" weight="bold" color={o.pick ? P.accent : P.text}>{o.name}</Text>{o.pick ? <Text size="footnote" color={P.accent}>{s.recommended}</Text> : null}</Box>
            {o.points.map((p, j) => (
              <Box key={'p' + j} flexDirection="row" gap={0.8} width="100%">
                <Box flexShrink={0}><Text weight="bold" color={p.plus ? P.good : P.bad}>{p.plus ? '+' : '−'}</Text></Box>
                <Box flexGrow={1} minWidth={0}><Markdown text={p.text} /></Box>
              </Box>
            ))}
          </Box>
        ))}
      </Box>
    )
  },
}
