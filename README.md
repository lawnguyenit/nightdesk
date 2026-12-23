# Nightdesk

A calmer dark look for the Code tab of the Claude desktop app. Replies are laid out by meaning, tool rows carry an icon, and a small panel shows your usage.

[Tiếng Việt](README.vi.md)

![Nightdesk: a reply with colored headings and steps, tool rows with icons, and the panel](docs/preview.png)

*Rendered from the plugin's own code with sample text. The app may draw it slightly differently.*

> A community plugin. Not made or endorsed by Anthropic.

## What you get

- **Replies you can skim.** Each part's name is colored by what it is: done, risk, a decision for you, a problem, steps to follow. Steps, options, key numbers, before and after, and simple flows are drawn as such when the reply has that shape.
- **Tool rows that don't read like the reply.** An icon shows what each call does: looks, runs, changes files, hands work to an agent, or deletes. A failed call turns into a red cross.
- **Nine dark palettes,** five fonts, three text sizes, flat or glass.
- **A panel** with the share of your 5-hour and weekly limits used, a mark for steady pace, how full the context is, and the last three jobs.
- **English and Vietnamese** for the plugin's own words. Replies are laid out in any language.

## Install

You need a version of Claude Code that supports plugins with hooks modules.

In a terminal session:

```
/plugin install nightdesk --marketplace lawnguyenit/nightdesk
```

From a shell:

```
claude plugin install nightdesk --marketplace lawnguyenit/nightdesk
```

In the desktop app: click **+** next to the prompt box, then **Plugins**, **Add marketplace** with `lawnguyenit/nightdesk`, then **Add plugin**.

## Use

The panel opens with a session. Everything is changed there, takes effect at once, and is remembered. If you close it, type `/nightdesk`.

- **Plain replies** turns off the layouts and the icons, and leaves the colors.
- **Glass** makes the panes translucent. The app then draws headings in the plain text color.
- To go back to the app's own look, disable or uninstall the plugin.

Use one theme plugin at a time: two would keep replacing each other's colors.

## What it touches

It runs no program, opens no file, and sends nothing over the network. It reads your usage figures and the names of tool calls to draw the panel, and stores only what you picked.

It does add a short instruction to Claude's system prompt (about 450 tokens) that says which Markdown shapes get drawn. **Plain replies** removes it. Your messages and Claude's stored replies are never changed, only how they are drawn.

## Limits

- Dark only, and made for the desktop app. The terminal gets the colors at most.
- Which icon a command gets is a guess from its text. It has no effect on what runs.
- Text inside a flow drawing can't be selected.

## Add a layout

Each layout is one file in [`hooks/blocks`](hooks/blocks): when to use it, what Markdown it matches, how it is drawn. Copy [`numbers.tsx`](hooks/blocks/numbers.tsx), the shortest, list yours in [`index.tsx`](hooks/blocks/index.tsx), and add a sample to [`tests/samples.ts`](tests/samples.ts). Then:

```
claude plugin validate .
claude plugin test .
```

For a new language, add a column to [`hooks/strings.ts`](hooks/strings.ts).

## License

MIT, except `hooks/make-colors.js` and `hooks/make-colors.d.ts`. Those come unchanged from Claude Code's plugin authoring kit, which asks authors to copy them into their plugins.
