import type { Palette } from '../kit/theme'
import { text, mono, rrect } from '../kit/Canvas'

const hex = (h: string): [number, number, number] => {
  const s = h.replace('#', '')
  const f = s.length === 3 ? s.split('').map((c) => c + c).join('') : s
  return [parseInt(f.slice(0, 2), 16), parseInt(f.slice(2, 4), 16), parseInt(f.slice(4, 6), 16)]
}
export function alpha(c: string, a: number) {
  const A = hex(c)
  return `rgba(${A[0]},${A[1]},${A[2]},${a})`
}

/** A wire as a polyline; live wires glow and carry moving dashes. */
export function wire(ctx: CanvasRenderingContext2D, pts: [number, number][], on: boolean, p: Palette, t: number) {
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.strokeStyle = on ? p.accent : alpha(p.muted, 0.55)
  ctx.lineWidth = on ? 3 : 2
  ctx.beginPath()
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
  ctx.stroke()
  if (on) {
    ctx.strokeStyle = alpha('#ffffff', p.dark ? 0.7 : 0.9)
    ctx.lineWidth = 1.5
    ctx.setLineDash([3, 9])
    ctx.lineDashOffset = -t * 30
    ctx.beginPath()
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
    ctx.stroke()
    ctx.setLineDash([])
  }
}

export type GateKind = 'AND' | 'OR' | 'NOT' | 'XOR' | 'NAND' | 'NOR'
export const GATE: Record<GateKind, (a: number, b: number) => number> = {
  AND: (a, b) => a & b,
  OR: (a, b) => a | b,
  NOT: (a) => 1 - a,
  XOR: (a, b) => a ^ b,
  NAND: (a, b) => 1 - (a & b),
  NOR: (a, b) => 1 - (a | b),
}

/** Draw a gate symbol with its body spanning x..x+s; inputs at (x, y±s/4) and output at (x+s, y). */
export function gate(ctx: CanvasRenderingContext2D, kind: GateKind, x: number, y: number, s: number, out: number, p: Palette, label = true) {
  const h = s * 0.8
  ctx.fillStyle = p.surface2
  ctx.strokeStyle = out ? p.accent : p.axis
  ctx.lineWidth = 2
  ctx.beginPath()
  const bubble = kind === 'NOT' || kind === 'NAND' || kind === 'NOR'
  const bx = bubble ? s - 8 : s
  if (kind === 'AND' || kind === 'NAND') {
    ctx.moveTo(x, y - h / 2)
    ctx.lineTo(x + bx * 0.5, y - h / 2)
    ctx.arc(x + bx * 0.5, y, h / 2, -Math.PI / 2, Math.PI / 2)
    ctx.lineTo(x, y + h / 2)
    ctx.closePath()
  } else if (kind === 'NOT') {
    ctx.moveTo(x, y - h / 2.4)
    ctx.lineTo(x + bx, y)
    ctx.lineTo(x, y + h / 2.4)
    ctx.closePath()
  } else {
    ctx.moveTo(x, y - h / 2)
    ctx.quadraticCurveTo(x + bx * 0.6, y - h / 2, x + bx, y)
    ctx.quadraticCurveTo(x + bx * 0.6, y + h / 2, x, y + h / 2)
    ctx.quadraticCurveTo(x + bx * 0.25, y, x, y - h / 2)
    ctx.closePath()
  }
  ctx.fill()
  ctx.stroke()
  if (kind === 'XOR') {
    ctx.beginPath()
    ctx.moveTo(x - 7, y - h / 2)
    ctx.quadraticCurveTo(x - 7 + bx * 0.25, y, x - 7, y + h / 2)
    ctx.stroke()
  }
  if (bubble) {
    ctx.beginPath()
    ctx.arc(x + s - 4, y, 4, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
  }
  if (label) text(ctx, kind, x + bx * 0.42, y, p.text, Math.max(9, s * 0.16), 'center', 750)
}

/** A clickable-looking bit lamp. */
export function lamp(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, on: number, p: Palette, label?: string) {
  ctx.fillStyle = on ? p.accent : p.surface2
  ctx.strokeStyle = on ? p.accent : p.border
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()
  if (on) {
    ctx.fillStyle = alpha(p.accent, 0.25)
    ctx.beginPath()
    ctx.arc(x, y, r + 6, 0, Math.PI * 2)
    ctx.fill()
  }
  mono(ctx, String(on), x, y + 1, on ? (p.dark ? '#06281d' : '#fff') : p.muted, r * 0.9)
  if (label) text(ctx, label, x, y - r - 10, p.muted, 10.5, 'center', 650)
}

export function chip(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, label: string, col: string, p: Palette, sub?: string, on = false) {
  ctx.fillStyle = on ? alpha(col, 0.22) : p.surface2
  ctx.strokeStyle = on ? col : p.border
  ctx.lineWidth = on ? 2.2 : 1.5
  rrect(ctx, x, y, w, h, 8)
  ctx.fill()
  ctx.stroke()
  text(ctx, label, x + w / 2, y + h / 2 - (sub ? 7 : 0), p.text, 12, 'center', 700)
  if (sub) text(ctx, sub, x + w / 2, y + h / 2 + 10, p.muted, 9.5)
}

export const bits = (n: number, w: number) => [...Array(w)].map((_, i) => (n >> (w - 1 - i)) & 1)
