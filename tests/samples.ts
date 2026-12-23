/** Markdown that each layout must recognize. Add yours when you add a layout. */
export const SAMPLES: Record<string, string[]> = {
  Steps: ['### → Setup\n\n1. ✓ **Get it:** press the button\n\n2. **Open:** look\n   second line\n3. **Try:** say hi', '### → Einrichten\n\n1. **Laden:** x\n2. **Öffnen:** y', '### Cách làm\n\n1. **Tải:** x\n2. **Mở:** y'],
  Options: ['| Flat ★ | Glass |\n|---|---|\n| + clear | + deep |\n| - no glass | - dimmer |', '| A (recommended) | B | C |\n|---|---|---|\n| + a | - b | + c |'],
  Numbers: ['- **20/20** tests pass\n- **76%** of the week used', '- **$12** a month\n- **3x** faster'],
  'Before and after': ['- **Before:** one color\n- **After:** many', '- ✗ **Vorher:** a\n- ✓ **Nachher:** b', '- **Trước:** a\n- **Sau:** b'],
  Flow: ['- Customer → Filter → Bot\n- Filter → Person', '客户 → 过滤器 → 机器人'],
}
