import { useState } from 'react'
import { Canvas, rrect, text, mono, glowDot } from '../../kit/Canvas'
import { Toggle, Segmented, Slider } from '../../kit/controls'
import { useStepClock } from '../../kit/anim'
import type { SceneProps } from '../../kit/types'
import { wire, gate, lamp, GATE, alpha, bits, type GateKind } from '../hw'

const MODES = ['transistor', 'gates', 'nand', 'half', 'full', 'ripple'] as const

export default function Gates({ step }: SceneProps) {
  const clock = useStepClock(step)
  const mode = MODES[step] ?? 'transistor'
  const [A, setA] = useState(1)
  const [B, setB] = useState(0)
  const [C, setC] = useState(1)
  const [kind, setKind] = useState<GateKind>('AND')
  const [na, setNa] = useState(11)
  const [nb, setNb] = useState(6)

  return (
    <div>
      <Canvas
        height={400}
        deps={[mode, A, B, C, kind, na, nb]}
        label="A transistor switching, logic gates with truth tables, gates built from NAND, and adders built from gates"
        draw={({ ctx, w, h, t, p }) => {
          const lt = clock.local(t)
          if (mode === 'transistor') {
            const cx = w * 0.32
            const cy = h / 2
            // silicon body
            ctx.fillStyle = alpha(p.c4, 0.18)
            rrect(ctx, cx - 160, cy, 320, 110, 10)
            ctx.fill()
            text(ctx, 'silicon (p-type)', cx, cy + 92, p.muted, 10.5)
            const reg = (x: number, label: string) => {
              ctx.fillStyle = alpha(p.accent2, 0.35)
              rrect(ctx, x - 50, cy, 100, 50, 8)
              ctx.fill()
              text(ctx, label, x, cy + 25, p.text, 11, 'center', 700)
            }
            reg(cx - 105, 'source')
            reg(cx + 105, 'drain')
            ctx.fillStyle = p.surface2
            ctx.strokeStyle = A ? p.accent : p.border
            ctx.lineWidth = 2
            rrect(ctx, cx - 50, cy - 40, 100, 30, 6)
            ctx.fill()
            ctx.stroke()
            text(ctx, 'gate', cx, cy - 25, p.text, 11, 'center', 700)
            ctx.fillStyle = p.muted
            ctx.fillRect(cx - 50, cy - 10, 100, 8)
            text(ctx, 'insulator', cx + 70, cy - 6, p.muted, 9, 'left')
            if (A) {
              ctx.fillStyle = alpha(p.accent, 0.35)
              ctx.fillRect(cx - 55, cy + 2, 110, 12)
              text(ctx, 'channel opens', cx, cy + 32, p.accent, 10, 'center', 700)
              for (let i = 0; i < 9; i++) {
                const f = (lt * 0.5 + i / 9) % 1
                glowDot(ctx, cx - 120 + f * 240, cy + 8, 3, p.accent2)
              }
            }
            wire(ctx, [[cx, cy - 40], [cx, cy - 90]], !!A, p, t)
            text(ctx, `gate voltage: ${A ? 'ON (1)' : 'OFF (0)'}`, cx, cy - 104, A ? p.accent : p.muted, 12, 'center', 750)
            wire(ctx, [[cx - 105, cy], [cx - 105, cy - 60], [cx - 200, cy - 60]], !!A, p, t)
            wire(ctx, [[cx + 105, cy], [cx + 105, cy - 60], [cx + 200, cy - 60]], !!A, p, t)
            text(ctx, A ? 'current flows → 1' : 'no current → 0', cx + 205, cy - 60, A ? p.good : p.muted, 12, 'left', 750)
            const rx = w * 0.66
            text(ctx, 'A transistor is a switch', rx, 60, p.text, 15, 'left', 750)
            text(ctx, 'with no moving parts.', rx, 80, p.text, 15, 'left', 750)
            ;['A voltage on the gate pulls electrons', 'into a thin channel, connecting source', 'to drain. Remove it and the path closes.', '', 'On/off = 1/0: every bit in a computer.', '', 'A modern CPU has 10–100+ billion of', 'them, each only a few dozen atoms wide,', 'switching billions of times per second.'].forEach((l, i) => text(ctx, l, rx, 116 + i * 19, p.muted, 11, 'left'))
            return
          }
          if (mode === 'gates') {
            const gx = w * 0.18
            const gy = h * 0.42
            const s = 110
            const out = GATE[kind](A, B)
            const one = kind === 'NOT'
            const inA: [number, number] = [gx, one ? gy : gy - s / 4]
            const inB: [number, number] = [gx, gy + s / 4]
            wire(ctx, [[gx - 90, inA[1]], inA], !!A, p, t)
            lamp(ctx, gx - 104, inA[1], 14, A, p, 'A')
            if (!one) {
              wire(ctx, [[gx - 90, inB[1]], inB], !!B, p, t)
              lamp(ctx, gx - 104, inB[1], 14, B, p, 'B')
            }
            gate(ctx, kind, gx, gy, s, out, p)
            wire(ctx, [[gx + s, gy], [gx + s + 80, gy]], !!out, p, t)
            lamp(ctx, gx + s + 96, gy, 16, out, p, 'out')
            const rx = w * 0.6
            const rows = one ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]]
            text(ctx, `${kind} truth table`, rx, 50, p.text, 14, 'left', 750)
            const hdr = one ? ['A', 'out'] : ['A', 'B', 'out']
            hdr.forEach((hh, i) => text(ctx, hh, rx + 20 + i * 60, 84, p.muted, 12, 'center', 700))
            rows.forEach((r, i) => {
              const y = 112 + i * 34
              const cur = r[0] === A && (one || r[1] === B)
              if (cur) {
                ctx.fillStyle = alpha(p.accent, 0.18)
                rrect(ctx, rx - 10, y - 14, hdr.length * 60, 28, 6)
                ctx.fill()
              }
              const o = GATE[kind](r[0], r[1] ?? 0)
              ;[...r, o].forEach((v, j) => mono(ctx, String(v), rx + 20 + j * 60, y, j === r.length ? (o ? p.accent : p.muted) : p.text, 14))
            })
            const desc: Record<GateKind, string> = {
              AND: '1 only if A and B are both 1',
              OR: '1 if A or B (or both) is 1',
              NOT: 'flips the input',
              XOR: '1 if exactly one input is 1',
              NAND: 'NOT AND: 0 only if both are 1',
              NOR: 'NOT OR: 1 only if both are 0',
            }
            text(ctx, desc[kind], rx, 270, p.text, 12, 'left', 650)
            text(ctx, 'Each gate is just a few transistors.', rx, 296, p.muted, 11, 'left')
            return
          }
          if (mode === 'nand') {
            const cols = 3
            const cw = w / cols
            const s = 54
            const items: [string, string, number][] = [
              ['NOT from 1 NAND', 'tie both inputs together', 1 - A],
              ['AND from 2 NANDs', 'NAND, then NOT', A & B],
              ['OR from 3 NANDs', 'NOT each input, then NAND', A | B],
            ]
            items.forEach(([n, d, o], i) => {
              const x0 = i * cw + 30
              const y0 = h * 0.45
              text(ctx, n, x0 + cw / 2 - 30, 40, p.text, 13, 'center', 750)
              text(ctx, d, x0 + cw / 2 - 30, 60, p.muted, 10.5)
              lamp(ctx, x0, y0 - 40, 11, A, p, 'A')
              if (i > 0) lamp(ctx, x0, y0 + 40, 11, B, p, 'B')
              if (i === 0) {
                const gx = x0 + 60
                wire(ctx, [[x0 + 12, y0 - 40], [gx - 20, y0 - 40], [gx - 20, y0 - s / 4], [gx, y0 - s / 4]], !!A, p, t)
                wire(ctx, [[gx - 20, y0 - 40], [gx - 20, y0 + s / 4], [gx, y0 + s / 4]], !!A, p, t)
                gate(ctx, 'NAND', gx, y0, s, o, p, false)
                wire(ctx, [[gx + s, y0], [gx + s + 40, y0]], !!o, p, t)
                lamp(ctx, gx + s + 54, y0, 13, o, p, 'out')
              } else if (i === 1) {
                const g1 = x0 + 50
                const n1 = 1 - (A & B)
                wire(ctx, [[x0 + 12, y0 - 40], [g1 - 14, y0 - 40], [g1 - 14, y0 - s / 4], [g1, y0 - s / 4]], !!A, p, t)
                wire(ctx, [[x0 + 12, y0 + 40], [g1 - 14, y0 + 40], [g1 - 14, y0 + s / 4], [g1, y0 + s / 4]], !!B, p, t)
                gate(ctx, 'NAND', g1, y0, s, n1, p, false)
                const g2 = g1 + s + 30
                wire(ctx, [[g1 + s, y0], [g2 - 12, y0], [g2 - 12, y0 - s / 4], [g2, y0 - s / 4]], !!n1, p, t)
                wire(ctx, [[g2 - 12, y0], [g2 - 12, y0 + s / 4], [g2, y0 + s / 4]], !!n1, p, t)
                gate(ctx, 'NAND', g2, y0, s, o, p, false)
                wire(ctx, [[g2 + s, y0], [g2 + s + 20, y0]], !!o, p, t)
                lamp(ctx, g2 + s + 34, y0, 13, o, p, 'out')
              } else {
                const g1 = x0 + 40
                const na1 = 1 - A
                const nb1 = 1 - B
                const ss = s * 0.75
                wire(ctx, [[x0 + 12, y0 - 40], [g1, y0 - 40 - ss / 4], [g1, y0 - 40 - ss / 4]], !!A, p, t)
                wire(ctx, [[x0 + 12, y0 - 40], [g1, y0 - 40 + ss / 4]], !!A, p, t)
                gate(ctx, 'NAND', g1, y0 - 40, ss, na1, p, false)
                wire(ctx, [[x0 + 12, y0 + 40], [g1, y0 + 40 - ss / 4]], !!B, p, t)
                wire(ctx, [[x0 + 12, y0 + 40], [g1, y0 + 40 + ss / 4]], !!B, p, t)
                gate(ctx, 'NAND', g1, y0 + 40, ss, nb1, p, false)
                const g2 = g1 + ss + 40
                wire(ctx, [[g1 + ss, y0 - 40], [g2 - 14, y0 - 40], [g2 - 14, y0 - s / 4], [g2, y0 - s / 4]], !!na1, p, t)
                wire(ctx, [[g1 + ss, y0 + 40], [g2 - 14, y0 + 40], [g2 - 14, y0 + s / 4], [g2, y0 + s / 4]], !!nb1, p, t)
                gate(ctx, 'NAND', g2, y0, s, o, p, false)
                wire(ctx, [[g2 + s, y0], [g2 + s + 16, y0]], !!o, p, t)
                lamp(ctx, g2 + s + 30, y0, 13, o, p, 'out')
              }
            })
            text(ctx, 'NAND is “universal”: any circuit, even a whole CPU, can be built from NAND gates alone.', w / 2, h - 30, p.text, 12.5, 'center', 650)
            return
          }
          if (mode === 'half' || mode === 'full') {
            const full = mode === 'full'
            const s = 70
            const x0 = 80
            const yA = 90
            const yB = 170
            const yC = 270
            lamp(ctx, x0 - 40, yA, 14, A, p, 'A')
            lamp(ctx, x0 - 40, yB, 14, B, p, 'B')
            if (full) lamp(ctx, x0 - 40, yC, 14, C, p, 'carry in')
            const x1 = A ^ B
            const a1 = A & B
            const g1x = x0 + 90
            wire(ctx, [[x0 - 26, yA], [g1x - 30, yA], [g1x - 30, 110 - s / 4], [g1x, 110 - s / 4]], !!A, p, t)
            wire(ctx, [[x0 - 26, yB], [g1x - 50, yB], [g1x - 50, 110 + s / 4], [g1x, 110 + s / 4]], !!B, p, t)
            gate(ctx, 'XOR', g1x, 110, s, x1, p)
            wire(ctx, [[g1x - 30, yA], [g1x - 30, 210 - s / 4], [g1x, 210 - s / 4]], !!A, p, t)
            wire(ctx, [[g1x - 50, yB], [g1x - 50, 210 + s / 4], [g1x, 210 + s / 4]], !!B, p, t)
            gate(ctx, 'AND', g1x, 210, s, a1, p)
            if (!full) {
              wire(ctx, [[g1x + s, 110], [g1x + s + 120, 110]], !!x1, p, t)
              lamp(ctx, g1x + s + 136, 110, 16, x1, p, 'sum')
              wire(ctx, [[g1x + s, 210], [g1x + s + 120, 210]], !!a1, p, t)
              lamp(ctx, g1x + s + 136, 210, 16, a1, p, 'carry')
              const rx = w * 0.62
              text(ctx, 'Half adder: adds two bits', rx, 60, p.text, 14, 'left', 750)
              mono(ctx, `${A} + ${B} = ${a1}${x1} (binary) = ${A + B}`, rx, 92, p.accent, 14, 'left')
              ;['sum   = A XOR B', 'carry = A AND B', '', '1 + 1 = 10 in binary: sum 0, carry 1,', 'just like 5 + 5 = 10 carries a 1', 'into the tens column.'].forEach((l, i) => text(ctx, l, rx, 130 + i * 20, i < 2 ? p.text : p.muted, 11.5, 'left', i < 2 ? 650 : 500))
              return
            }
            const s2 = A ^ B ^ C
            const a2 = x1 & C
            const co = a1 | a2
            const g2x = g1x + s + 70
            wire(ctx, [[g1x + s, 110], [g2x - 20, 110], [g2x - 20, 130 - s / 4], [g2x, 130 - s / 4]], !!x1, p, t)
            wire(ctx, [[x0 - 26, yC], [g2x - 40, yC], [g2x - 40, 130 + s / 4], [g2x, 130 + s / 4]], !!C, p, t)
            gate(ctx, 'XOR', g2x, 130, s, s2, p)
            wire(ctx, [[g2x - 20, 110], [g2x - 20, 250 - s / 4], [g2x, 250 - s / 4]], !!x1, p, t)
            wire(ctx, [[g2x - 40, yC], [g2x - 40, 250 + s / 4], [g2x, 250 + s / 4]], !!C, p, t)
            gate(ctx, 'AND', g2x, 250, s, a2, p)
            const g3x = g2x + s + 60
            wire(ctx, [[g1x + s, 210], [g1x + s + 30, 210], [g1x + s + 30, 330], [g3x - 20, 330], [g3x - 20, 300 - s / 4], [g3x, 300 - s / 4]], !!a1, p, t)
            wire(ctx, [[g2x + s, 250], [g3x - 40, 250], [g3x - 40, 300 + s / 4], [g3x, 300 + s / 4]], !!a2, p, t)
            gate(ctx, 'OR', g3x, 300, s, co, p)
            wire(ctx, [[g2x + s, 130], [g3x + s + 40, 130]], !!s2, p, t)
            lamp(ctx, g3x + s + 56, 130, 16, s2, p, 'sum')
            wire(ctx, [[g3x + s, 300], [g3x + s + 40, 300]], !!co, p, t)
            lamp(ctx, g3x + s + 56, 300, 16, co, p, 'carry out')
            mono(ctx, `${A} + ${B} + ${C} = ${co}${s2} (binary) = ${A + B + C}`, g3x + s + 100, 210, p.accent, 13, 'left')
            text(ctx, 'Full adder = 2 half adders + OR: it also accepts a carry from the column to its right.', 20, h - 18, p.muted, 11, 'left')
            return
          }
          // ripple-carry adder
          const ab = bits(na, 4)
          const bb = bits(nb, 4)
          const sum = na + nb
          const cols = 4
          const cw = Math.min(150, (w - 200) / cols)
          const x0 = 140
          const delay = 0.9
          const done = Math.min(4, Math.floor(lt / delay))
          let carry = 0
          const sums: number[] = []
          const carries: number[] = []
          for (let i = 3; i >= 0; i--) {
            const s = ab[i] ^ bb[i] ^ carry
            const c = (ab[i] & bb[i]) | (carry & (ab[i] ^ bb[i]))
            sums[i] = s
            carries[i] = c
            carry = c
          }
          text(ctx, 'A', x0 - 40, 70, p.muted, 12, 'right', 700)
          text(ctx, 'B', x0 - 40, 110, p.muted, 12, 'right', 700)
          text(ctx, 'sum', x0 - 40, 280, p.muted, 12, 'right', 700)
          for (let i = 0; i < 4; i++) {
            const x = x0 + i * cw + cw / 2
            const stage = 3 - i
            const ready = stage < done
            lamp(ctx, x - 18, 70, 12, ab[i], p)
            lamp(ctx, x + 18, 110, 12, bb[i], p)
            ctx.fillStyle = ready ? alpha(p.accent, 0.15) : p.surface2
            ctx.strokeStyle = stage === done ? p.warn : ready ? p.accent : p.border
            ctx.lineWidth = 2
            rrect(ctx, x - 44, 150, 88, 70, 10)
            ctx.fill()
            ctx.stroke()
            text(ctx, 'full adder', x, 172, p.text, 11, 'center', 700)
            mono(ctx, `bit ${3 - i}`, x, 196, p.muted, 10)
            lamp(ctx, x, 280, 14, ready ? sums[i] : 0, p)
            if (!ready) mono(ctx, '?', x, 306, p.muted, 10)
            if (i > 0) wire(ctx, [[x - 44, 185], [x - cw + 44, 185]], ready && !!carries[i], p, t)
          }
          const cOut = done >= 4 ? carries[0] : 0
          wire(ctx, [[x0 + 2, 185], [x0 - 40, 185], [x0 - 40, 240]], !!cOut, p, t)
          lamp(ctx, x0 - 40, 254, 12, cOut, p)
          text(ctx, 'carry out', x0 - 40, 228, p.muted, 9.5, 'right')
          const rx = x0 + 4 * cw + 30
          mono(ctx, `${na} + ${nb}`, rx, 80, p.text, 16, 'left')
          mono(ctx, `= ${done >= 4 ? sum : '…'}`, rx, 108, done >= 4 ? p.accent : p.muted, 16, 'left')
          if (done >= 4 && sum > 15) text(ctx, 'overflow! 4 bits only hold 0–15', rx, 140, p.bad, 11, 'left', 700)
          text(ctx, 'The carry ripples right → left, one stage at a time (orange). A 64-bit adder', 20, h - 40, p.muted, 11, 'left')
          text(ctx, 'would wait for 64 ripples, so real CPUs use carry-lookahead tricks to compute carries in parallel.', 20, h - 22, p.muted, 11, 'left')
        }}
      />
      {(mode === 'transistor' || mode === 'gates' || mode === 'nand' || mode === 'half' || mode === 'full') && (
        <div className="flex flex-wrap items-center gap-5 border-t border-line px-4 py-4">
          <Toggle label={mode === 'transistor' ? 'Gate voltage' : 'Input A'} checked={!!A} onChange={(v) => setA(v ? 1 : 0)} />
          {mode !== 'transistor' && !(mode === 'gates' && kind === 'NOT') && <Toggle label="Input B" checked={!!B} onChange={(v) => setB(v ? 1 : 0)} />}
          {mode === 'full' && <Toggle label="Carry in" checked={!!C} onChange={(v) => setC(v ? 1 : 0)} />}
          {mode === 'gates' && <Segmented value={kind} onChange={setKind} size="sm" options={(['AND', 'OR', 'NOT', 'XOR', 'NAND', 'NOR'] as const).map((k) => ({ value: k, label: k }))} />}
        </div>
      )}
      {mode === 'ripple' && (
        <div className="grid gap-4 border-t border-line px-4 py-4 sm:grid-cols-2">
          <Slider label="A" value={na} min={0} max={15} step={1} onChange={(v) => { setNa(v); clock.restart() }} format={(v) => `${v} = ${v.toString(2).padStart(4, '0')}`} />
          <Slider label="B" value={nb} min={0} max={15} step={1} onChange={(v) => { setNb(v); clock.restart() }} format={(v) => `${v} = ${v.toString(2).padStart(4, '0')}`} />
        </div>
      )}
    </div>
  )
}
