// A part's name, colored by what the part is. A leading sign settles it in any language; English and Vietnamese words work without one.
import { P } from '../theme'
import { plain, rule, svg } from './common'

export type Meaning = 'you' | 'risk' | 'done' | 'problem' | 'steps' | ''
const SIGN: [RegExp, Meaning][] = [[/^(❓|\?)\s*/u, 'you'], [/^(⚠️?|!)\s*/u, 'risk'], [/^(✅|✓|✔️?)\s*/u, 'done'], [/^(❌|✗|✘)\s*/u, 'problem'], [/^(→|➡️?)\s*/u, 'steps']]
const words = (s: string) => new RegExp(`(?<!\\p{L})(${s})(?!\\p{L})`, 'iu')
const WORDS: [Meaning, RegExp][] = [
  ['you', words('your call|you decide|need(s|ed)? from you|your decision|open questions?|cần m|cần bạn|chờ bạn|cần quyết|câu hỏi')],
  ['risk', words("risks?|caveats?|warnings?|trade-?offs?|limitations?|watch out|heads up|not (yet )?(done|tested|verified)|rủi ro|cảnh báo|lưu ý|đánh đổi|hạn chế|chưa \\p{L}+")],
  ['done', words('done|finished|completed|results?|what (i|we) (did|changed)|fixed|đã|xong|kết quả|hoàn thành')],
  ['problem', words('errors?|failed|failures?|root cause|bugs?|lỗi|hỏng|thất bại|nguyên nhân')],
  ['steps', words('steps?|how to|quy trình|cách làm|hướng dẫn|các bước')],
]
export function meaning(heading: string): { kind: Meaning; name: string } {
  const h = plain(heading)
  for (const [re, kind] of SIGN) if (re.test(h) && h.replace(re, '')) return { kind, name: h.replace(re, '') }
  return { kind: WORDS.find(([, re]) => re.test(h))?.[0] ?? '', name: h }
}
const PATH = { done: 'M5 11.5l4 4 8-9', risk: 'M11 4l8 14H3zM11 10v3.5M11 16v.01', you: 'M7.5 8a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1-1.5 2.3M11 17v.01', problem: 'M6 6l10 10M16 6L6 16', steps: 'M4 11h13M12 6l5 5-5 5' }

export function drawHeading(ui: any, heading: string) {
  const { Box, Text, Svg } = ui, { kind, name } = meaning(heading)
  const color = kind ? { done: P.good, risk: P.warn, you: P.info, problem: P.bad, steps: P.accent }[kind] : P.accent
  // The rule sits on a line of its own: beside the name, a 600-point drawing squeezes the name onto two lines.
  return (
    <Box flexDirection="column" width="100%" gap={0.2} marginTop={0.4}>
      <Box flexDirection="row" alignItems="center" gap={1} width="100%">
        {kind ? <Box flexShrink={0}><Svg source={svg(20, 20, `<path d="${PATH[kind]}" transform="scale(.91)"/>`, `fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"`)} alt="" /></Box> : null}
        <Text size="heading" weight="bold" color={color}>{name}</Text>
      </Box>
      <Svg source={rule(color, true)} alt="" height={2} />
    </Box>
  )
}
