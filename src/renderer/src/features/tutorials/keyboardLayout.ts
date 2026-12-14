export interface KeyDef {
  key: string          // base key ('a', '1', ';', etc.)
  shifted?: string     // shifted symbol if different
  width?: number       // relative width, default 1
  label?: string       // override display label
}

export interface RowDef {
  keys: KeyDef[]
  indent?: number      // relative left offset
}

export const KEYBOARD_ROWS: RowDef[] = [
  {
    keys: [
      { key: '`', shifted: '~' }, { key: '1', shifted: '!' }, { key: '2', shifted: '@' },
      { key: '3', shifted: '#' }, { key: '4', shifted: '$' }, { key: '5', shifted: '%' },
      { key: '6', shifted: '^' }, { key: '7', shifted: '&' }, { key: '8', shifted: '*' },
      { key: '9', shifted: '(' }, { key: '0', shifted: ')' }, { key: '-', shifted: '_' },
      { key: '=', shifted: '+' }, { key: 'Backspace', width: 2, label: '⌫' }
    ]
  },
  {
    indent: 0.5,
    keys: [
      { key: 'Tab', width: 1.5, label: 'Tab' },
      ...'qwertyuiop'.split('').map(k => ({ key: k })),
      { key: '[', shifted: '{' }, { key: ']', shifted: '}' },
      { key: '\\', shifted: '|', width: 1.5 }
    ]
  },
  {
    indent: 0.75,
    keys: [
      { key: 'CapsLock', width: 1.75, label: 'Caps' },
      ...'asdfghjkl'.split('').map(k => ({ key: k })),
      { key: ';', shifted: ':' }, { key: "'", shifted: '"' },
      { key: 'Enter', width: 2.25, label: 'Enter' }
    ]
  },
  {
    indent: 1.0,
    keys: [
      { key: 'ShiftLeft', width: 2.25, label: 'Shift' },
      ...'zxcvbnm'.split('').map(k => ({ key: k })),
      { key: ',', shifted: '<' }, { key: '.', shifted: '>' }, { key: '/', shifted: '?' },
      { key: 'ShiftRight', width: 2.75, label: 'Shift' }
    ]
  },
  {
    keys: [
      { key: 'CtrlLeft', width: 1.25, label: 'Ctrl' },
      { key: 'MetaLeft', width: 1.25, label: 'Win' },
      { key: 'AltLeft', width: 1.25, label: 'Alt' },
      { key: ' ', width: 6.25, label: 'Space' },
      { key: 'AltRight', width: 1.25, label: 'Alt' },
      { key: 'MetaRight', width: 1.25, label: 'Win' },
      { key: 'Menu', width: 1.25, label: 'Menu' },
      { key: 'CtrlRight', width: 1.25, label: 'Ctrl' }
    ]
  }
]