export type Pen = CanvasRenderingContext2D
export const palette = {
  plum: '#291632', fire: '#F04B37', peach: '#FFB66B', mint: '#62EAD6', cream: '#FFF5DC',
}
export const { plum, fire, peach, mint, cream } = palette

export function box(c: Pen, x: number, y: number, w: number, h: number, fill: string, r = 0) {
  c.fillStyle = fill
  if (!r) return c.fillRect(x, y, w, h)
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  c.fill()
}

export function dot(c: Pen, x: number, y: number, r: number, fill: string, ry = r) {
  c.beginPath()
  c.ellipse(x, y, r, ry, 0, 0, 2 * Math.PI)
  c.fillStyle = fill
  c.fill()
}

export function path(c: Pen, d: string, fill: string, stroke?: string, width = 4) {
  const shape = new Path2D(d)
  if (fill) {
    c.fillStyle = fill
    c.fill(shape)
  }
  if (stroke) {
    c.strokeStyle = stroke
    c.lineWidth = width
    c.stroke(shape)
  }
}

export function star(c: Pen, x: number, y: number, r: number, fill: string) {
  c.save()
  c.translate(x, y)
  c.scale(r, r)
  path(c, 'M0 -1 Q.08 -.1 .74 0 Q.08 .1 0 1 Q-.08 .1 -.74 0 Q-.08 -.1 0 -1', fill)
  c.restore()
}

// Single-stroke capitals on an 8 × 12 grid. All digits share one advance.
const strokes: Record<string, string> = {
  A: 'M0 12V4L4 0L8 4V12M0 7H8', B: 'M0 0H5Q10 1 6 6Q11 11 5 12H0ZM0 6H6',
  C: 'M8 2Q8 0 4 0Q0 0 0 4V8Q0 12 4 12Q8 12 8 10', D: 'M0 0H3Q8 0 8 5V7Q8 12 3 12H0Z',
  E: 'M8 0H0V12H8M0 6H6', F: 'M8 0H0V12M0 6H6', G: 'M8 2Q7 0 4 0Q0 0 0 4V8Q0 12 4 12Q8 12 8 9V7H5',
  H: 'M0 0V12M8 0V12M0 6H8', I: 'M1 0H7M4 0V12M1 12H7', J: 'M8 0V8Q8 12 4 12Q0 12 0 9',
  K: 'M0 0V12M8 0L0 7M3.5 4L8 12', L: 'M0 0V12H8', M: 'M0 12V0L4 7L8 0V12',
  N: 'M0 12V0L8 12V0', O: 'M0 4Q0 0 4 0Q8 0 8 4V8Q8 12 4 12Q0 12 0 8Z',
  P: 'M0 12V0H5Q8 0 8 3.5Q8 7 5 7H0', Q: 'M0 4Q0 0 4 0Q8 0 8 4V8Q8 12 4 12Q0 12 0 8ZM5 9L9 13',
  R: 'M0 12V0H5Q8 0 8 3Q8 6 5 6H0M4 6L8 12', S: 'M8 1Q7 0 4 0Q0 0 0 3Q0 5.5 4 6T8 9Q8 12 4 12Q1 12 0 11',
  T: 'M0 0H8M4 0V12', U: 'M0 0V8Q0 12 4 12Q8 12 8 8V0', V: 'M0 0L4 12L8 0',
  W: 'M0 0V12L4 6L8 12V0', X: 'M0 0L8 12M8 0L0 12', Y: 'M0 0L4 6L8 0M4 6V12',
  Z: 'M0 0H8L0 12H8', '0': 'M0 4Q0 0 4 0Q8 0 8 4V8Q8 12 4 12Q0 12 0 8ZM1 10L7 2',
  '1': 'M1 3L4 0V12M1 12H7', '2': 'M0 3Q0 0 4 0T8 3Q8 5 4 7T0 12H8',
  '3': 'M0 1Q1 0 4 0Q8 0 8 3T4 6H3Q8 6 8 9Q8 12 4 12Q1 12 0 11',
  '4': 'M6 12V0L0 8H8', '5': 'M8 0H0V5H4Q8 5 8 8.5T4 12Q1 12 0 11',
  '6': 'M7 0Q0 0 0 8Q0 12 4 12T8 8Q8 5 4 5T0 8', '7': 'M0 0H8L2 12',
  '8': 'M4 6Q0 6 0 3T4 0T8 3T4 6Q0 6 0 9T4 12T8 9T4 6',
  '9': 'M1 12Q8 12 8 4Q8 0 4 0T0 4Q0 7 4 7T8 4',
  '+': 'M0 6H8M4 2V10', '-': 'M0 6H8', '%': 'M0 12L8 0M1 1V3M7 9V11', '/': 'M0 12L8 0', '·': 'M4 5V7',
  '&': 'M8 12L2 5Q-1 0 4 0Q9 0 4 5L1 7Q-2 12 3 12Q6 12 8 6',
  '[': 'M6 0H2V12H6', ']': 'M2 0H6V12H2', '×': 'M1 3L7 9M7 3L1 9',
  '=': 'M0 4H8M0 8H8', '(': 'M6 0Q0 6 6 12', ')': 'M2 0Q8 6 2 12',
  // Mixed-case copy on the title uses the same stroke grid as the capitals.
  a: 'M1 5Q7 2 7 7V12M7 8Q0 6 0 10Q0 14 7 11', b: 'M0 0V12M0 5Q7 2 7 8T0 11',
  c: 'M7 5Q0 2 0 8T7 11', d: 'M7 0V12M7 5Q0 2 0 8T7 11',
  e: 'M0 8H7Q7 4 3.5 4T0 8Q0 14 7 11', f: 'M7 0Q2 -1 2 4V12M0 5H6',
  g: 'M7 5Q0 2 0 8T7 11M7 4V12Q7 17 1 15', h: 'M0 0V12M0 6Q7 1 7 7V12',
  i: 'M1 4V12M1 0V.3', l: 'M1 0V12', m: 'M0 12V4M0 6Q5 1 5 7V12M5 6Q10 1 10 7V12',
  n: 'M0 12V4M0 6Q7 1 7 7V12', o: 'M0 8Q0 4 3.5 4T7 8T3.5 12T0 8',
  r: 'M0 12V4M0 7Q2 4 5 4', s: 'M6 5Q5 4 3 4Q0 4 0 6T3 8Q6 8 6 10T3 12Q1 12 0 11',
  u: 'M0 4V9Q0 15 7 10M7 4V12', w: 'M0 4L2 12L5 6L8 12L10 4',
  y: 'M0 4L4 12M8 4L2 16', ':': 'M1 5V5.3M1 11V11.3', ',': 'M2 11L1 14',
  "'": 'M2 0L1 3', '.': 'M1 11V11.3',
}

const letters = new Map<string, Path2D>()

export function labelWidth(text: string, size: number, bold = false) {
  return (text.length * (bold ? 14 : 12) - 2) * size / 12
}

function glyph(c: Pen, char: string) {
  if (char === ' ') return
  if (!strokes[char]) throw new Error(`Missing glyph ${char}`)
  if (!letters.has(char)) letters.set(char, new Path2D(strokes[char]))
  c.stroke(letters.get(char)!)
}

export function copyLine(c: Pen, text: string, y: number, color: string) {
  const advances: number[] = [...text].map(ch => "il:,.'".includes(ch) ? 5 : 'mw'.includes(ch) ? 14 : ch === ' ' ? 7 : 11)
  c.save()
  const scale = 1.72
  c.translate(480 - advances.reduce((a, b) => a + b) * scale / 2, y - 6 * scale)
  c.scale(scale, scale)
  c.lineWidth = 1.8
  c.strokeStyle = color
  for (const [i, ch] of [...text].entries()) {
    glyph(c, ch)
    c.translate(advances[i], 0)
  }
  c.restore()
}

export function label(c: Pen, text: string, x: number, y: number, size: number, color: string, bold = false) {
  c.save()
  const width = labelWidth(text, size, bold)
  c.translate(x - width / 2, y - size / 2)
  c.scale(size / 12, size / 12)
  c.lineCap = c.lineJoin = 'round'
  c.lineWidth = bold ? 4 : 2
  c.strokeStyle = color
  c.translate(bold ? 2 : 1, 0)
  for (const char of text.toUpperCase()) {
    glyph(c, char)
    c.translate(bold ? 14 : 12, 0)
  }
  c.restore()
}

export function headline(c: Pen, text: string, x: number, y: number, size: number, color = cream) {
  label(c, text, x + 2, y + size / 7, size, plum, true)
  label(c, text, x, y, size, color, true)
}
