import { useEffect, useRef, useState } from 'react'
import { Canvas, rrect, text, mono, glowDot } from '../../kit/Canvas'
import { Button, Toggle, Slider } from '../../kit/controls'
import { useStepClock, rng } from '../../kit/anim'
import type { SceneProps } from '../../kit/types'
import { wire, gate, lamp, alpha, bits } from '../hw'

const MODES = ['latch', 'flipflop', 'register', 'ram', 'dram', 'hierarchy'] as const
const LEVELS: [string, string, number, string][] = [
  ['registers', '~1 KB', 0.25, '1 cycle'],
  ['L1 cache', '32–64 KB / core', 1, '~4 cycles'],
  ['L2 cache', '1–2 MB / core', 3, '~12 cycles'],
  ['L3 cache', '16–64 MB shared', 10, '~40 cycles'],
  ['RAM (DRAM)', '8–64 GB', 62, '~250 cycles'],
  ['SSD', '0.5–4 TB', 100000, '~400,000 cycles'],
]

export default function Memory({ step }: SceneProps) {
  const clock = useStepClock(step)
  const mode = MODES[step] ?? 'latch'
  const [q, setQ] = useState(0)
  const [pulse, setPulse] = useState<'S' | 'R' | null>(null)
  const [d, setD] = useState(1)
  const [addr, setAddr] = useState(5)
  const [refresh, setRefresh] = useState(true)
  const ff = useRef({ q: 0, lastClk: 0, trace: [] as [number, number, number][] })
  const reg = useRef({ val: 0x2a, input: 0x2a })
  useEffect(() => {
    ff.current = { q: 0, lastClk: 0, trace: [] }
  }, [mode])
  useEffect(() => {
    if (mode === 'latch') {
      setQ(0)
      const a = setTimeout(() => press('S'), 1500)
      return () => clearTimeout(a)
    }
    if (mode === 'flipflop') {
      const iv = setInterval(() => setD((v) => 1 - v), 1700)
      return () => clearInterval(iv)
    }
  }, [mode])
  const press = (k: 'S' | 'R') => {
    setPulse(k)
    setQ(k === 'S' ? 1 : 0)
    setTimeout(() => setPulse(null), 600)
  }

  return (
    <div>
      <Canvas
        height={410}
        deps={[mode, q, pulse, d, addr, refresh]}
        label="Memory from gates: a latch that remembers, a clocked flip-flop, a register, RAM addressing, DRAM refresh and the memory hierarchy"
        draw={({ ctx, w, h, t, p }) => {
          const lt = clock.local(t)
          if (mode === 'latch') {
            const s = 80
            const x = w * 0.3
            const nq = 1 - q
            const sOn = pulse === 'S' ? 1 : 0
            const rOn = pulse === 'R' ? 1 : 0
            lamp(ctx, x - 120, 110, 15, sOn, p, 'Set')
            lamp(ctx, x - 120, 270, 15, rOn, p, 'Reset')
            wire(ctx, [[x - 105, 110], [x, 110 - s / 4]], !!sOn, p, t)
            wire(ctx, [[x - 105, 270], [x, 270 + s / 4]], !!rOn, p, t)
            gate(ctx, 'NOR', x, 120, s, nq, p)
            gate(ctx, 'NOR', x, 260, s, q, p)
            // cross feedback
            wire(ctx, [[x + s, 120], [x + s + 30, 120], [x + s + 30, 170], [x - 30, 210], [x - 30, 260 - s / 4], [x, 260 - s / 4]], !!nq, p, t)
            wire(ctx, [[x + s, 260], [x + s + 50, 260], [x + s + 50, 210], [x - 50, 170], [x - 50, 120 + s / 4], [x, 120 + s / 4]], !!q, p, t)
            wire(ctx, [[x + s + 50, 260], [x + s + 120, 260]], !!q, p, t)
            lamp(ctx, x + s + 140, 260, 18, q, p, 'Q (stored bit)')
            const rx = w * 0.64
            text(ctx, 'A latch: gates that remember', rx, 60, p.text, 15, 'left', 750)
            ;['Two NOR gates feed each other’s inputs.', 'Press Set: Q becomes 1, and the loop keeps', 'it at 1 even after you let go.', 'Press Reset: Q becomes 0 and stays 0.', '', 'Feedback turns logic into memory: this', 'loop is one bit of storage.'].forEach((l, i) => text(ctx, l, rx, 96 + i * 20, p.muted, 11.5, 'left'))
            return
          }
          if (mode === 'flipflop') {
            const L = 80
            const R = w - 30
            const period = 2
            const span = 8
            const now = lt
            const clk = (tt: number) => ((tt % period) < period / 2 ? 1 : 0)
            const s = ff.current
            const c = clk(now)
            if (c && !s.lastClk) s.q = d
            s.lastClk = c
            s.trace.push([now, d, s.q])
            while (s.trace.length && s.trace[0][0] < now - span) s.trace.shift()
            const X = (tt: number) => R - ((now - tt) / span) * (R - L)
            const row = (y: number, name: string, f: (tt: number) => number, col: string, idx?: number) => {
              text(ctx, name, L - 12, y - 14, p.text, 12, 'right', 700)
              ctx.strokeStyle = col
              ctx.lineWidth = 2.5
              ctx.beginPath()
              let first = true
              if (idx === undefined) {
                for (let k = 0; k <= 400; k++) {
                  const tt = now - span + (k / 400) * span
                  const v = f(tt)
                  const yy = y - v * 30
                  if (first) {
                    ctx.moveTo(X(tt), yy)
                    first = false
                  } else ctx.lineTo(X(tt), yy)
                }
              } else {
                s.trace.forEach(([tt, ...vals]) => {
                  const yy = y - vals[idx] * 30
                  if (first) {
                    ctx.moveTo(X(tt), yy)
                    first = false
                  } else ctx.lineTo(X(tt), yy)
                })
              }
              ctx.stroke()
            }
            row(110, 'clock', clk, p.warn)
            row(200, 'D (input)', () => 0, p.accent2, 0)
            row(290, 'Q (output)', () => 0, p.accent, 1)
            for (let k = Math.ceil((now - span) / period) * period; k <= now; k += period) {
              ctx.strokeStyle = alpha(p.warn, 0.4)
              ctx.setLineDash([4, 4])
              ctx.beginPath()
              ctx.moveTo(X(k), 70)
              ctx.lineTo(X(k), 300)
              ctx.stroke()
              ctx.setLineDash([])
            }
            text(ctx, '↑ rising edges: the only moments Q copies D', L, 340, p.warn, 11.5, 'left', 700)
            text(ctx, 'Toggle D at any time: Q waits for the next tick. The clock keeps billions of flip-flops in lock-step.', L, 362, p.muted, 11, 'left')
            return
          }
          if (mode === 'register') {
            const r = reg.current
            const tick = Math.floor(lt / 2.5)
            const R0 = rng(tick + 3)
            r.input = Math.floor(R0() * 256)
            const phaseT = (lt % 2.5) / 2.5
            if (phaseT > 0.5) r.val = r.input
            const ib = bits(r.input, 8)
            const vb = bits(r.val, 8)
            const gap = Math.min(80, (w - 120) / 8)
            const x0 = w / 2 - (gap * 7) / 2
            text(ctx, 'data bus (input)', 40, 80, p.muted, 11, 'left', 700)
            ib.forEach((v, i) => lamp(ctx, x0 + i * gap, 80, 14, v, p))
            ctx.fillStyle = p.surface2
            ctx.strokeStyle = phaseT > 0.5 && phaseT < 0.6 ? p.warn : p.border
            ctx.lineWidth = 2
            rrect(ctx, x0 - 40, 150, gap * 7 + 80, 90, 12)
            ctx.fill()
            ctx.stroke()
            text(ctx, '8 flip-flops = one 8-bit register', w / 2, 140, p.text, 11, 'center', 700)
            vb.forEach((v, i) => {
              wire(ctx, [[x0 + i * gap, 96], [x0 + i * gap, 175]], !!ib[i], p, t)
              lamp(ctx, x0 + i * gap, 195, 16, v, p)
            })
            mono(ctx, `stored: ${r.val} (0x${r.val.toString(16).padStart(2, '0')})`, w / 2, 270, p.accent, 14)
            text(ctx, phaseT > 0.5 ? 'clock ticked: register loaded the new value' : 'input changes… register still holds the old value', w / 2, 300, phaseT > 0.5 ? p.good : p.muted, 12, 'center', 650)
            text(ctx, 'A 64-bit CPU core has a few dozen such registers (×64 bits): its fastest storage.', w / 2, h - 30, p.muted, 11.5)
            return
          }
          if (mode === 'ram') {
            const rows = 16
            const cols = 8
            const x0 = 220
            const y0 = 30
            const cs = Math.min(28, (h - 60) / rows, (w - x0 - 200) / cols)
            const R = rng(42)
            const mem = [...Array(rows)].map(() => Math.floor(R() * 256))
            const ab = bits(addr, 4)
            ab.forEach((v, i) => lamp(ctx, 30 + i * 34, y0 + 40, 12, v, p))
            text(ctx, `address ${addr}`, 30, y0 + 10, p.text, 12, 'left', 700)
            ctx.fillStyle = p.surface2
            rrect(ctx, 30, y0 + 80, 140, 60, 10)
            ctx.fill()
            text(ctx, 'decoder', 100, y0 + 102, p.text, 12, 'center', 700)
            text(ctx, '4 bits → 1 of 16 rows', 100, y0 + 122, p.muted, 10)
            for (let r = 0; r < rows; r++) {
              const on = r === addr
              mono(ctx, String(r).padStart(2, ' '), x0 - 16, y0 + r * cs + cs / 2, on ? p.accent : p.muted, 10, 'right')
              bits(mem[r], 8).forEach((v, c) => {
                ctx.fillStyle = on ? (v ? p.accent : alpha(p.accent, 0.15)) : v ? alpha(p.text, 0.35) : p.surface2
                ctx.fillRect(x0 + c * cs, y0 + r * cs, cs - 2, cs - 2)
              })
            }
            wire(ctx, [[170, y0 + 110], [x0 - 30, y0 + addr * cs + cs / 2]], true, p, t)
            const rx = x0 + cols * cs + 30
            text(ctx, 'read', rx, y0 + addr * cs + cs / 2 - 14, p.accent, 11, 'left', 700)
            mono(ctx, `→ ${mem[addr]}`, rx, y0 + addr * cs + cs / 2 + 4, p.accent, 13, 'left')
            text(ctx, 'RAM = a grid of cells. The', rx + 80, 60, p.muted, 11, 'left')
            text(ctx, 'address picks a row; its bits', rx + 80, 78, p.muted, 11, 'left')
            text(ctx, 'appear on the data bus.', rx + 80, 96, p.muted, 11, 'left')
            text(ctx, 'Any address takes the same', rx + 80, 128, p.muted, 11, 'left')
            text(ctx, 'time: “random access”.', rx + 80, 146, p.muted, 11, 'left')
            text(ctx, '64-bit addresses could reach', rx + 80, 178, p.muted, 11, 'left')
            text(ctx, '16 billion GB.', rx + 80, 196, p.muted, 11, 'left')
            return
          }
          if (mode === 'dram') {
            const n = 8
            const cw = (w - 80) / n
            const per = 2.4
            text(ctx, 'DRAM: each bit is a tiny capacitor (a bucket of charge) behind one transistor.', 30, 34, p.text, 12.5, 'left', 700)
            for (let i = 0; i < n; i++) {
              const bit = [1, 0, 1, 1, 0, 1, 0, 1][i]
              const age = refresh ? (lt + i * 0.13) % per : lt
              const charge = bit ? Math.max(0, 1 - age * 0.32) : 0
              const x = 40 + i * cw + cw / 2
              const bh = 150
              ctx.strokeStyle = p.border
              ctx.lineWidth = 2
              ctx.strokeRect(x - 22, 90, 44, bh)
              ctx.fillStyle = charge > 0.5 ? p.accent : charge > 0 ? p.warn : p.surface2
              ctx.fillRect(x - 20, 90 + bh - charge * bh, 40, charge * bh)
              ctx.strokeStyle = alpha(p.bad, 0.7)
              ctx.setLineDash([3, 3])
              ctx.beginPath()
              ctx.moveTo(x - 26, 90 + bh / 2)
              ctx.lineTo(x + 26, 90 + bh / 2)
              ctx.stroke()
              ctx.setLineDash([])
              const read = charge > 0.5 ? 1 : 0
              mono(ctx, `stored ${bit}`, x, 270, p.muted, 10)
              mono(ctx, `reads ${read}`, x, 290, read === bit ? p.good : p.bad, 11)
              if (refresh && age < 0.15) glowDot(ctx, x, 80, 5, p.good)
            }
            text(ctx, 'threshold', 30, 90 + 75, p.bad, 9.5, 'left')
            text(ctx, refresh ? 'Refresh on: every few milliseconds each row is read and rewritten, topping the charge back up (green flashes).' : 'Refresh off: charge leaks away and 1s fade into 0s. The data is lost.', 30, h - 50, refresh ? p.good : p.bad, 12, 'left', 700)
            text(ctx, 'That is why main memory is “dynamic” and forgets everything when the power goes off. Caches use faster SRAM (6 transistors per bit, no refresh).', 30, h - 28, p.muted, 11, 'left')
            return
          }
          // hierarchy pyramid
          const cx = w * 0.3
          LEVELS.forEach(([n, size, ns, cyc], i) => {
            const y = 40 + i * 56
            const bw = 80 + i * 60
            const on = Math.floor(lt / 1.2) % LEVELS.length === i
            ctx.fillStyle = alpha([p.accent, p.c1, p.c2, p.c3, p.c4, p.c5][i], on ? 0.45 : 0.2)
            rrect(ctx, cx - bw / 2, y, bw, 46, 8)
            ctx.fill()
            text(ctx, n, cx, y + 16, p.text, 12, 'center', 750)
            text(ctx, size, cx, y + 33, p.muted, 10)
            const human = ns * 4
            const hs = human < 60 ? `${human.toFixed(0)} s` : human < 3600 ? `${(human / 60).toFixed(0)} min` : human < 86400 * 2 ? `${(human / 3600).toFixed(0)} hours` : `${(human / 86400).toFixed(0)} days`
            mono(ctx, `${ns < 1 ? ns.toFixed(2) : ns >= 1000 ? (ns / 1000).toFixed(0) + ' µs' : ns.toFixed(0)}${ns >= 1000 ? '' : ' ns'}`, w * 0.6, y + 23, p.text, 12, 'left')
            mono(ctx, cyc, w * 0.72, y + 23, p.muted, 11, 'left')
            mono(ctx, hs, w * 0.88, y + 23, on ? p.warn : p.muted, 11, 'left')
          })
          text(ctx, 'latency', w * 0.6, 26, p.muted, 10, 'left', 700)
          text(ctx, 'CPU cycles', w * 0.72, 26, p.muted, 10, 'left', 700)
          text(ctx, 'if 1 cycle = 1 s', w * 0.88, 26, p.warn, 10, 'left', 700)
          text(ctx, 'faster, smaller, pricier ↑      slower, bigger, cheaper ↓', cx, h - 14, p.muted, 10.5)
        }}
      />
      {mode === 'latch' && (
        <div className="flex gap-3 border-t border-line px-4 py-3">
          <Button onClick={() => press('S')}>Set (store 1)</Button>
          <Button onClick={() => press('R')}>Reset (store 0)</Button>
        </div>
      )}
      {mode === 'flipflop' && (
        <div className="border-t border-line px-4 py-4">
          <Toggle label="D input" checked={!!d} onChange={(v) => setD(v ? 1 : 0)} />
        </div>
      )}
      {mode === 'ram' && (
        <div className="border-t border-line px-4 py-4">
          <Slider label="Address" value={addr} min={0} max={15} step={1} onChange={setAddr} format={(v) => `${v} = ${v.toString(2).padStart(4, '0')}`} />
        </div>
      )}
      {mode === 'dram' && (
        <div className="border-t border-line px-4 py-4">
          <Toggle label="Refresh" checked={refresh} onChange={(v) => { setRefresh(v); clock.restart() }} />
        </div>
      )}
    </div>
  )
}
