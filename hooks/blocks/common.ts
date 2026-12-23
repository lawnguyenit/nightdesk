import type { Strings } from '../strings'
import { F } from '../theme'

/**
 * One way to lay out a part of a reply. To add one: write a file shaped like this and list it in index.tsx.
 * `use` and `write` go into Claude's instructions, so Claude knows when to reach for it and what Markdown to write.
 * `match` returns null unless the Markdown is surely of this shape; the text is then drawn as usual.
 */
export type Layout<T = any> = {
  name: string
  use: string
  write: string
  match: (block: string, heading: string) => T | null
  draw: (ui: any, t: T, s: Strings) => any
}
export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
export const plain = (s: string) => s.replace(/\*\*|`/g, '').trim()
export const svg = (w: number, h: number, body: string, attrs = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="${F.css}" ${attrs}>${body}</svg>`
export const rule = (color: string, fade = false) => svg(600, 3, `<defs><linearGradient id="r"><stop offset="0" stop-color="${color}" stop-opacity="${fade ? 0.4 : 1}"/><stop offset="1" stop-color="${color}" stop-opacity="${fade ? 0 : 1}"/></linearGradient></defs><rect width="600" height="${fade ? 1.5 : 3}" fill="url(#r)"/>`, 'preserveAspectRatio="none"')

/** The top items of a list, indented lines joined to the item above. Null if any line is not the list's. */
export function items(block: string, marker: RegExp): string[] | null {
  const out: string[] = []
  for (const line of block.split('\n')) {
    const m = marker.exec(line)
    if (m) out.push(line.slice(m[0].length))
    else if (!line.trim() || /^\s{2,}\S/.test(line)) { if (!out.length) return null; out[out.length - 1] += '\n' + line.replace(/^ {2,3}/, '') }
    else return null
  }
  return out.map(x => x.trim())
}

/** A reply cut into headings, paragraphs, lists, tables and code. */
export function blocksOf(text: string): string[] {
  const out: string[] = [], lines = text.split('\n')
  let cur: string[] = [], fence = ''
  const end = () => { while (cur.length && !cur[cur.length - 1]!.trim()) cur.pop(); if (cur.length) out.push(cur.join('\n')); cur = [] }
  const list = (l: string | undefined) => /^([-*+]|\d+[.)])\s/.exec(l ?? '')?.[1]?.replace(/\d+/, '1')
  lines.forEach((line, i) => {
    const f = /^\s*(`{3,}(?=[^`]*$)|~{3,})(.*)$/.exec(line)
    if (fence) { cur.push(line); if (f && f[1]![0] === fence[0] && f[1]!.length >= fence.length && !f[2]!.trim()) fence = ''; return }
    if (f) { fence = f[1]!; cur.push(line); return }
    if (/^#{1,6}\s/.test(line)) { end(); out.push(line); return }
    if (!line.trim()) {
      const next = lines.slice(i + 1).find(x => x.trim()), mark = list(cur[0])
      if (mark && next && (/^\s{2,}/.test(next) || list(next) === mark)) cur.push(line) // a loose list is still one list
      else end()
      return
    }
    if (cur.length && !list(cur[0]) && !cur[0]!.startsWith('|') && (list(line) || line.startsWith('|'))) end()
    cur.push(line)
  })
  end()
  return out
}
