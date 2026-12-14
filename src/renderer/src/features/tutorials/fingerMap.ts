export type FingerId =
  | 'left-pinky'
  | 'left-ring'
  | 'left-middle'
  | 'left-index'
  | 'right-index'
  | 'right-middle'
  | 'right-ring'
  | 'right-pinky'
  | 'thumb'

export interface FingerInfo {
  id: FingerId
  label: string
  color: string
  homeKey: string
  keys: string[]
}

export const FINGERS: Record<FingerId, FingerInfo> = {
  'left-pinky':  { id: 'left-pinky',  label: 'Left pinky',  color: '#f472b6', homeKey: 'a', keys: ['q','a','z'] },
  'left-ring':   { id: 'left-ring',   label: 'Left ring',   color: '#a78bfa', homeKey: 's', keys: ['w','s','x'] },
  'left-middle': { id: 'left-middle', label: 'Left middle', color: '#60a5fa', homeKey: 'd', keys: ['e','d','c'] },
  'left-index':  { id: 'left-index',  label: 'Left index',  color: '#34d399', homeKey: 'f', keys: ['r','f','v','t','g','b'] },
  'right-index': { id: 'right-index', label: 'Right index', color: '#fbbf24', homeKey: 'j', keys: ['y','h','n','u','j','m'] },
  'right-middle':{ id: 'right-middle',label: 'Right middle',color: '#fb923c', homeKey: 'k', keys: ['i','k',','] },
  'right-ring':  { id: 'right-ring',  label: 'Right ring',  color: '#f87171', homeKey: 'l', keys: ['o','l','.'] },
  'right-pinky': { id: 'right-pinky', label: 'Right pinky', color: '#c084fc', homeKey: ';', keys: ['p',';','/','[',']','\\',"'",'-','=','`'] },
  'thumb':       { id: 'thumb',       label: 'Thumb',       color: '#94a3b8', homeKey: ' ', keys: [' '] }
}

export function fingerForChar(ch: string): FingerId | null {
  const c = ch.toLowerCase()
  for (const f of Object.values(FINGERS)) {
    if (f.keys.includes(c)) return f.id
  }
  return null
}

/** Shifted symbol → base key mapping, so Shift+1 maps to the '1' key. */
export const SHIFTED_BASE: Record<string, string> = {
  '!': '1', '@': '2', '#': '3', '$': '4', '%': '5',
  '^': '6', '&': '7', '*': '8', '(': '9', ')': '0',
  '_': '-', '+': '=', '{': '[', '}': ']', '|': '\\',
  ':': ';', '"': "'", '<': ',', '>': '.', '?': '/',
  '~': '`'
}

export function baseKeyFor(char: string): string {
  if (SHIFTED_BASE[char]) return SHIFTED_BASE[char]
  return char.toLowerCase()
}

export function fingerForCharWithShift(ch: string): FingerId | null {
  const base = baseKeyFor(ch)
  return fingerForChar(base)
}