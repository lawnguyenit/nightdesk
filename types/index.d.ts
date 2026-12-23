export type PaletteName = 'ink' | 'violet' | 'plum' | 'sea' | 'forest' | 'copper' | 'rose' | 'coal' | 'black'
export type Lang = 'en' | 'vi'
/** Everything a person picks in the panel. Kept in the store as one value. */
export type Look = {
  palette: PaletteName
  font: 'sans' | 'mono' | 'code' | 'serif' | 'cursive'
  size: 'small' | 'medium' | 'large'
  /** Translucent panes over a gradient. The app then draws headings in the plain text color. */
  glass: boolean
  /** Lay replies out and put icons on tool rows. Off: the app draws both as usual. */
  styled: boolean
  /** Open the panel when a session starts. */
  autoOpen: boolean
  lang: Lang
}
export type Window = { used: number; reset: number | null } | null
export type Usage = { session: Window; week: Window }
export type Job = { id: number; tool: string; input: { command?: string }; label: string; from: number; to?: number }
export type Session = { context?: number; busy: boolean; since: number; now: number; jobs: Job[] }

declare module 'claude-code' {
  interface PluginState {
    nightdesk: { look: Shaped<Look>; usage: Shaped<Usage>; session: Shaped<Session> }
  }
}
