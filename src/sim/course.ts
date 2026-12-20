import {
  BANQUET_DRIFT_X, BANQUET_DRIFT_Y, CEILING_Y, FINAL_GATE_GAP, FLOOR_Y, SECTION_LENGTH,
} from './constants'

interface Region {
  kind: 'heat' | 'draft' | 'drift'
  left: number
  right: number
  top: number
  bottom: number
}

export interface Section {
  kind: 'flat' | 'floor-flames' | 'ceiling-heat' | 'draft' | 'drift' | 'pipe' | 'split'
  length: number
  regions: readonly Region[]
}

function section(kind: Section['kind'], ...regions: Region[]): Section {
  return { kind, length: SECTION_LENGTH, regions }
}

function rect(kind: Region['kind'], left: number, right: number, top: number, bottom: number): Region {
  return { kind, left, right, top, bottom }
}

function flames(tip: number) {
  return section('floor-flames', rect('heat', 300, 650, tip, FLOOR_Y))
}

export function pipe(center: number, gap = 150, lowerEnd = FLOOR_Y) {
  return section('pipe',
    rect('heat', 420, 580, CEILING_Y, center - gap / 2),
    rect('heat', 420, 580, center + gap / 2, lowerEnd),
  )
}

export function draft(left: number) {
  return section('draft', rect('draft', left, left + 400, 245, 480))
}

export function split(top: number, withDrift = false) {
  const divider = rect('heat', 200, 800, top, 355)
  const column = rect('draft', 300, 700, 390, 480)
  return withDrift
    ? section('split', divider, column, rect('drift', 300, 400, 420, 450))
    : section('split', divider, column)
}

function patch(x: number, y: number) {
  return rect('drift', x, x + 100, y, y + 40)
}

const lowPatch = patch(450, 395)

export const sectionKit = {
  F: section('flat'),
  L: flames(405),
  highFlames: flames(330),
  H: section('ceiling-heat', rect('heat', 300, 650, CEILING_Y, 215)),
  D: draft(300),
  S: section('drift', lowPatch),
  banquetDrifts: section('drift', lowPatch, patch(BANQUET_DRIFT_X, BANQUET_DRIFT_Y)),
  P: pipe(280),
  foundryGate: pipe(240, FINAL_GATE_GAP),
  banquetGate: pipe(215, FINAL_GATE_GAP, 355),
  X: split(245),
  'X+': split(245, true),
}

export function compileCourse(sequence: readonly Section[]) {
  let length = 0
  const regions: (Region & { id: string })[] = []
  const sections = sequence.map(({ kind, length: width, regions: local }, index) => {
    const x = length
    const id = `${kind}-${index + 1}`
    // Instance IDs keep repeated patches independent without changing the templates.
    local.forEach((region, i) => regions.push({
      ...region, id: `${id}-${i + 1}`, left: x + region.left, right: x + region.right,
    }))
    length += width
    return { id, kind, x, length: width }
  })
  return { length, sections, regions }
}

export type Course = ReturnType<typeof compileCourse>

export function draftAt(course: Course, x: number, y: number) {
  // Half-open edges give a 400 px column exactly 120 ticks at 200 px/s.
  return course.regions.find(rect => rect.kind === 'draft'
    && x >= rect.left && x < rect.right && y >= rect.top && y < rect.bottom)
}

export function touchesRect(x: number, y: number, radius: number, rect: Region) {
  const dx = Math.max(rect.left - x, 0, x - rect.right)
  const dy = Math.max(rect.top - y, 0, y - rect.bottom)
  return dx * dx + dy * dy <= radius * radius
}

export function heatContact(course: Course, x: number, y: number, radius: number) {
  for (const rect of course.regions) {
    if (rect.kind !== 'heat' || !touchesRect(x, y, radius, rect)) continue
    // A divider has two exits. Break an exact tie toward the upper lane.
    const down = rect.top === CEILING_Y || (rect.bottom !== FLOOR_Y && y - rect.top > rect.bottom - y)
    return {
      direction: down ? 1 : -1,
      x: Math.max(rect.left, Math.min(x, rect.right)),
      y: Math.max(rect.top, Math.min(y, rect.bottom)),
    }
  }
}

export function heatDirection(course: Course, x: number, y: number, radius: number) {
  return heatContact(course, x, y, radius)?.direction ?? 0
}
