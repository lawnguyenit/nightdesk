// Claude often opens a part with a bold line. The app colors headings, not bold text, so those lines are drawn as headings. The stored message never changes.
const LABEL = /^\*\*(?!\s)([^*\n]+?)\*\*(:?)(.*)$/
export const capital = (s: string) => s.replace(/^\p{Ll}/u, c => c.toUpperCase())

function label(line: string): { name: string; rest: string } | null {
  const m = LABEL.exec(line.trimEnd())
  if (!m) return null
  const inner = m[1]!.trim(), rest = m[3]!.trim(), name = inner.replace(/[:：]$/, '').trim()
  if (!name || name.length > 80) return null
  if (/[:：]$/.test(inner) || m[2] === ':' || /^\([^()]*\):$/.test(rest)) return { name, rest }
  // A whole bold line that ends like a sentence is emphasis, not a name.
  return !rest && !/[.!…,;。！]$/.test(name) ? { name, rest: '' } : null
}

export function boldToHeadings(text: string): string {
  if (!text.includes('**')) return text
  const lines = text.split('\n'), out: string[] = []
  let fence = '', open = true // open: the line above is blank, or has just become a heading
  lines.forEach((line, i) => {
    const f = /^ {0,3}(`{3,}(?=[^`]*$)|~{3,})(.*)$/.exec(line)
    if (fence) {
      if (f && f[1]![0] === fence[0] && f[1]!.length >= fence.length && !f[2]!.trim()) fence = ''
      out.push(line); open = false
      return
    }
    if (f) { fence = f[1]!; out.push(line); open = false; return }
    const l = open ? label(line) : null
    if (!l || (!l.rest && !lines.slice(i + 1).some(x => x.trim()))) { out.push(line); open = !line.trim(); return }
    if (out.length && out[out.length - 1]!.trim()) out.push('')
    out.push('### ' + l.name, '')
    if (l.rest) out.push(capital(l.rest))
    open = true
  })
  return out.join('\n')
}
