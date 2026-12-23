// Every word the plugin draws. To add a language: add it to Lang in types/index.d.ts and give it a column here.
import type { Lang, Look, PaletteName } from '../types'

const en = {
  usage: 'usage', fiveHours: '5 hours', week: 'week', resets: 'resets', noUsage: 'Shows after the first reply.', paceHint: 'Where steady use would be. Short of the mark, you have room to spare.',
  pace: { out: 'used up', low: 'almost out', fresh: 'just started', over: 'well ahead', fast: 'a bit fast', even: 'on pace', spare: 'room to spare', ok: 'fine' },
  used: (a: string, b: string) => `Claude usage: ${a} of the 5-hour window, ${b} of the week`,
  session: 'this session', idle: 'idle', working: (t: string) => `working ${t}`, context: 'context', noJobs: 'Nothing has run yet.', running: 'running',
  look: 'look', palette: 'Palette', font: 'Font', size: 'Text size', chosen: 'selected', flat: 'Flat', glass: 'Glass', styled: 'Styled replies', plain: 'Plain replies', openOn: 'Opens at start', openOff: 'Opens on /nightdesk',
  days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  fonts: { sans: 'Clean', mono: 'Monospace', code: 'Code', serif: 'Serif', cursive: 'Handwritten' } as Record<Look['font'], string>,
  sizes: { small: 'small', medium: 'medium', large: 'large' } as Record<Look['size'], string>,
  palettes: null as Record<PaletteName, string> | null,
  refused: 'The app refused this look, so the last one stays.', colorsOnly: 'This version of the app takes colors only.', notSaved: 'Changed, but it could not be saved for the next session.',
  opened: 'Nightdesk is open.', command: 'Open the Nightdesk panel: usage, session, look',
  recommended: 'recommended', step: 'Step', done: 'done', to: 'to',
  icons: { run: 'Command', test: 'Tests', git: 'Git', remove: 'Delete', read: 'Read', find: 'Search', web: 'Web', browser: 'Browser', edit: 'Edit', write: 'New file', agent: 'Agent', ask: 'Question', send: 'Send file', plan: 'Plan', other: 'Tool' },
  isRunning: 'running', failed: 'failed', stopped: 'stopped', more: (n: number) => `${n} more`,
}
export type Strings = typeof en
const vi: Strings = {
  usage: 'hạn mức', fiveHours: '5 giờ', week: 'tuần', resets: 'đặt lại', noUsage: 'Có số sau câu trả lời đầu tiên.', paceHint: 'Mức nếu dùng đều tay. Thanh chưa tới vạch là còn dư.',
  pace: { out: 'đã hết', low: 'sắp hết', fresh: 'mới bắt đầu', over: 'nhanh quá', fast: 'hơi nhanh', even: 'vừa nhịp', spare: 'dư dả', ok: 'ổn' },
  used: (a, b) => `Hạn mức Claude: đã dùng ${a} của 5 giờ, ${b} của tuần`,
  session: 'phiên này', idle: 'nghỉ', working: t => `đang làm ${t}`, context: 'ngữ cảnh', noJobs: 'Chưa có việc nào.', running: 'đang chạy',
  look: 'giao diện', palette: 'Nền', font: 'Phông', size: 'Cỡ chữ', chosen: 'đang chọn', flat: 'Phẳng', glass: 'Kính', styled: 'Trình bày đẹp', plain: 'Chữ thường', openOn: 'Tự mở khi vào', openOff: 'Mở bằng /nightdesk',
  days: ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'],
  fonts: { sans: 'Gọn', mono: 'Đều nét', code: 'Code', serif: 'Sách', cursive: 'Viết tay' },
  sizes: { small: 'nhỏ', medium: 'vừa', large: 'lớn' },
  palettes: { ink: 'Mực đêm', violet: 'Tím đêm', plum: 'Đỏ mận', sea: 'Biển sâu', forest: 'Rừng đêm', copper: 'Đồng cháy', rose: 'Hồng khói', coal: 'Than ấm', black: 'Đen phẳng' },
  refused: 'App không nhận giao diện này, đã giữ như cũ.', colorsOnly: 'Bản app này chỉ đổi được màu.', notSaved: 'Đổi được nhưng không lưu được cho phiên sau.',
  opened: 'Đã mở Nightdesk.', command: 'Mở bảng Nightdesk: hạn mức, phiên, giao diện',
  recommended: 'nên chọn', step: 'Bước', done: 'đã xong', to: 'tới',
  icons: { run: 'Chạy lệnh', test: 'Kiểm thử', git: 'Git', remove: 'Xóa', read: 'Đọc', find: 'Tìm', web: 'Web', browser: 'Trình duyệt', edit: 'Sửa', write: 'File mới', agent: 'Agent', ask: 'Hỏi', send: 'Gửi file', plan: 'Kế hoạch', other: 'Công cụ' },
  isRunning: 'đang chạy', failed: 'có lỗi', stopped: 'bị dừng', more: n => `${n} loại khác`,
}
const ALL: Record<Lang, Strings> = { en, vi }
export const strings = (l: Lang): Strings => ALL[l]
