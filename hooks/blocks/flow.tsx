import { P } from '../theme'
import { esc, items, plain, svg } from './common'
import type { Layout } from './common'

type Flow = { w: number; h: number; nodes: { x: number; y: number; w: number; text: string }[]; edges: [number, number][]; down: boolean }
const H = 40, MAX = 660
/** Wide scripts (CJK, Hangul, kana, fullwidth) take about twice a Latin letter. */
const wide = (t: string) => [...t].reduce((n, c) => n + (/[\u1100-\u115f\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe6f\uff00-\uff60]/.test(c) ? 14.5 : 8.2), 30)
export const flow: Layout<Flow> = {
  name: 'Flow', use: 'what leads to what, or where data goes',
  write: 'a list where each item is one path, `- Customer → Filter → Bot`; for a branch, add an item that starts at the branching box. Names under 28 characters, 10 boxes at most',
  match(block) {
    const paths = (items(block, /^[-*+]\s+/) ?? block.split('\n').map(x => x.trim())).map(l => l.split(/\s*(?:→|->|⟶)\s*/).map(plain))
    if (paths.some(p => p.length < 2 || p.some(t => !t || t.length > 28 || /[.:;[\]\n]/.test(t)))) return null
    const names = [...new Set(paths.flat())]
    if (names.length < 3 || names.length > 10) return null
    const edges: [number, number][] = []
    for (const p of paths) for (let i = 1; i < p.length; i++) { const a = names.indexOf(p[i - 1]!), b = names.indexOf(p[i]!); if (!edges.some(e => e[0] === a && e[1] === b)) edges.push([a, b]) }
    // A box sits at the length of the longest path to it. Still moving after as many rounds as boxes means a loop.
    const layer = names.map(() => 0)
    for (let r = 0; ; r++) { let moved = false; for (const [a, b] of edges) if (layer[b]! <= layer[a]!) { layer[b] = layer[a]! + 1; moved = true } if (!moved) break; if (r > names.length) return null }
    if (edges.some(([a, b]) => layer[b]! - layer[a]! !== 1)) return null // an arrow over a layer would cross a box
    const width = names.map(t => Math.round(wide(t))), cols: number[][] = []
    layer.forEach((l, i) => (cols[l] ??= []).push(i))
    const cw = cols.map(c => Math.max(...c.map(i => width[i]!))), w = cw.reduce((a, b) => a + b, 0) + (cols.length - 1) * 48, most = Math.max(...cols.map(c => c.length))
    if (w > MAX) {
      if (most > 1) return null
      const W = Math.max(...width)
      return { w: W + 4, h: cols.length * (H + 24) - 20, down: true, edges, nodes: names.map((text, i) => ({ x: 2, y: 2 + layer[i]! * (H + 24), w: W, text })) }
    }
    const h = most * (H + 16) - 12, left: number[] = []
    cw.reduce((x, c, i) => { left[i] = x; return x + c + 48 }, 2)
    return { w: w + 4, h, down: false, edges, nodes: names.map((text, i) => { const c = cols[layer[i]!]!, k = c.indexOf(i); return { x: left[layer[i]!]!, y: 2 + (h - 4 - c.length * H - (c.length - 1) * 16) / 2 + k * (H + 16), w: cw[layer[i]!]!, text } }) }
  },
  draw({ Svg }, f, s) {
    const n = (x: number) => x.toFixed(1)
    const edges = f.edges.map(([a, b]) => {
      const p = f.nodes[a]!, q = f.nodes[b]!
      if (f.down) return `<path d="M${n(p.x + p.w / 2)} ${p.y + H}V${q.y - 3}" marker-end="url(#tip)"/>`
      const x1 = p.x + p.w, y1 = p.y + H / 2, x2 = q.x - 3, y2 = q.y + H / 2, m = (x1 + x2) / 2
      return `<path d="M${n(x1)} ${n(y1)}C${n(m)} ${n(y1)} ${n(m)} ${n(y2)} ${n(x2)} ${n(y2)}" marker-end="url(#tip)"/>`
    }).join('')
    const nodes = f.nodes.map(x => `<rect x="${n(x.x)}" y="${n(x.y)}" width="${x.w}" height="${H}" rx="11" fill="${P.raised}" stroke="${P.accent}" stroke-opacity=".75"/><text x="${n(x.x + x.w / 2)}" y="${n(x.y + H / 2 + 5)}" text-anchor="middle" font-size="14" fill="${P.text}">${esc(x.text)}</text>`).join('')
    return <Svg source={svg(f.w, f.h, `<defs><marker id="tip" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L8 4L0 8z" fill="${P.muted}"/></marker></defs><g fill="none" stroke="${P.muted}" stroke-width="1.6">${edges}</g>${nodes}`)} alt={f.edges.map(([a, b]) => `${f.nodes[a]!.text} ${s.to} ${f.nodes[b]!.text}`).join('; ')} />
  },
}
