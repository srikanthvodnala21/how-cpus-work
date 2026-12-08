import { useState } from 'react'
import { Canvas, rrect, text, mono } from '../../kit/Canvas'
import { Slider } from '../../kit/controls'
import { useStepClock, rng } from '../../kit/anim'
import type { SceneProps } from '../../kit/types'
import { alpha } from '../hw'

const MODES = ['powerwall', 'multicore', 'amdahl', 'threads', 'simd', 'gpu'] as const
// approximate top desktop clock speeds (GHz) and transistor counts (log10) by year
const HIST: [number, number, number][] = [
  [1971, 0.00074, 3.4], [1978, 0.005, 4.5], [1985, 0.016, 5.4], [1989, 0.025, 6.1], [1993, 0.066, 6.5], [1995, 0.2, 6.7], [1997, 0.3, 6.9], [1999, 0.6, 7.0],
  [2000, 1.0, 7.6], [2002, 2.8, 7.7], [2004, 3.6, 8.1], [2006, 3.0, 8.4], [2008, 3.2, 8.8], [2010, 3.5, 9.0], [2013, 4.0, 9.2], [2016, 4.2, 9.5], [2019, 5.0, 9.8], [2022, 5.8, 10.2], [2024, 6.0, 10.4],
]

export default function Cores({ step }: SceneProps) {
  const clock = useStepClock(step)
  const mode = MODES[step] ?? 'powerwall'
  const [cores, setCores] = useState(4)
  const [par, setPar] = useState(0.9)

  return (
    <div>
      <Canvas
        height={420}
        deps={[mode, cores, par]}
        label="Why clock speeds stopped rising, multiple cores sharing work, Amdahl’s law, thread scheduling, SIMD vector instructions and GPUs"
        draw={({ ctx, w, h, t, p }) => {
          const lt = clock.local(t)
          if (mode === 'powerwall') {
            const L = 60
            const R = w * 0.62
            const T = 40
            const B = h - 50
            const X = (y: number) => L + ((y - 1970) / 56) * (R - L)
            const Yc = (g: number) => B - ((Math.log10(g) + 3.3) / 4.2) * (B - T)
            const Yt = (l: number) => B - ((l - 3) / 8) * (B - T)
            ctx.strokeStyle = p.axis
            ctx.beginPath()
            ctx.moveTo(L, T)
            ctx.lineTo(L, B)
            ctx.lineTo(R, B)
            ctx.stroke()
            for (let y = 1970; y <= 2025; y += 10) mono(ctx, String(y), X(y), B + 14, p.muted, 9.5)
            const n = Math.min(HIST.length, Math.floor(lt * 5) + 2)
            const line = (f: (r: [number, number, number]) => number, col: string) => {
              ctx.strokeStyle = col
              ctx.lineWidth = 2.5
              ctx.beginPath()
              HIST.slice(0, n).forEach((r, i) => (i ? ctx.lineTo(X(r[0]), f(r)) : ctx.moveTo(X(r[0]), f(r))))
              ctx.stroke()
            }
            line((r) => Yt(r[2]), p.accent2)
            line((r) => Yc(r[1]), p.accent)
            text(ctx, 'transistors per chip (log)', L + 8, T + 4, p.accent2, 11, 'left', 700)
            text(ctx, 'clock speed GHz (log)', L + 8, T + 22, p.accent, 11, 'left', 700)
            if (n > 11) {
              ctx.fillStyle = alpha(p.bad, 0.1)
              ctx.fillRect(X(2004), T, R - X(2004), B - T)
              text(ctx, '“power wall”', X(2005) + 6, B - 20, p.bad, 11, 'left', 700)
            }
            const rx = w * 0.66
            ;['Moore’s law: transistor counts kept', 'doubling roughly every two years.', '', 'Clock speed rose too… until ~2004.', 'Power ≈ capacitance × voltage² × frequency;', 'voltage could no longer shrink, so faster', 'clocks meant chips too hot to cool.', '', 'Since then the extra transistors go into', 'more cores, bigger caches, wider units', 'and specialised accelerators.', '', 'Data approximate, for illustration.'].forEach((l, i) => text(ctx, l, rx, 50 + i * 19, i === 12 ? p.muted : p.text, 11, 'left', i === 3 ? 700 : 500))
            return
          }
          if (mode === 'multicore') {
            const tasks = 24
            const L = 140
            const R = w - 40
            const rowH = Math.min(36, (h - 120) / 8)
            const per = 1
            const total = Math.ceil(tasks / cores) * per
            const tt = (lt * 1.6) % (Math.ceil(tasks / 1) * per + 3)
            const scale = (R - L) / (tasks * per)
            for (let c = 0; c < cores; c++) {
              const y = 50 + c * rowH
              text(ctx, `core ${c + 1}`, L - 12, y + rowH / 2, p.text, 11, 'right', 650)
              for (let k = 0; k * cores + c < tasks; k++) {
                const a = k * per
                const b = Math.min(a + per, tt)
                if (b <= a) continue
                ctx.fillStyle = alpha([p.c1, p.c2, p.c3, p.c4, p.c5, p.c6][(k * cores + c) % 6], 0.7)
                rrect(ctx, L + a * scale, y + 3, (b - a) * scale - 2, rowH - 6, 4)
                ctx.fill()
              }
            }
            text(ctx, `24 independent tasks on ${cores} core${cores > 1 ? 's' : ''}: done after ${total} time units (${(24 / total).toFixed(1)}× faster than 1 core)`, 20, 26, p.text, 12.5, 'left', 700)
            text(ctx, 'Perfectly independent work (rendering frames, serving web requests) scales almost linearly with cores.', 20, h - 26, p.muted, 11.5, 'left')
            return
          }
          if (mode === 'amdahl') {
            const L = 60
            const R = w * 0.6
            const T = 40
            const B = h - 50
            const maxN = 64
            const X = (n: number) => L + (Math.log2(n) / Math.log2(maxN)) * (R - L)
            const Y = (s: number) => B - (s / 20) * (B - T)
            const sp = (f: number, n: number) => 1 / (1 - f + f / n)
            ctx.strokeStyle = p.axis
            ctx.beginPath()
            ctx.moveTo(L, T)
            ctx.lineTo(L, B)
            ctx.lineTo(R, B)
            ctx.stroke()
            ;[1, 2, 4, 8, 16, 32, 64].forEach((n) => mono(ctx, String(n), X(n), B + 14, p.muted, 10))
            ;[0, 5, 10, 15, 20].forEach((s) => mono(ctx, `${s}×`, L - 8, Y(s), p.muted, 10, 'right'))
            ;[...new Set([0.5, 0.75, 0.9, 0.95, 0.99, par])].forEach((f) => {
              const on = Math.abs(f - par) < 0.001
              ctx.strokeStyle = on ? p.accent : alpha(p.muted, 0.35)
              ctx.lineWidth = on ? 3 : 1.2
              ctx.beginPath()
              for (let k = 0; k <= 100; k++) {
                const n = 2 ** ((k / 100) * Math.log2(maxN))
                const y = Y(Math.min(20, sp(f, n)))
                if (k) ctx.lineTo(X(n), y)
                else ctx.moveTo(X(n), y)
              }
              ctx.stroke()
              text(ctx, `${Math.round(f * 100)}%`, R + 6, Y(Math.min(20, sp(f, maxN))), on ? p.accent : p.muted, 10, 'left', on ? 700 : 500)
            })
            text(ctx, 'speed-up', L + 6, T - 10, p.muted, 10, 'left')
            text(ctx, 'cores →', R, B + 30, p.muted, 10, 'right')
            const rx = w * 0.68
            const s64 = sp(par, 64)
            text(ctx, `${Math.round(par * 100)}% of the work can run in parallel`, rx, 60, p.text, 13, 'left', 750)
            mono(ctx, `speed-up = 1 / ((1−p) + p/n)`, rx, 92, p.accent, 11.5, 'left')
            mono(ctx, `8 cores  → ${sp(par, 8).toFixed(1)}×`, rx, 124, p.text, 12, 'left')
            mono(ctx, `64 cores → ${s64.toFixed(1)}×`, rx, 146, p.text, 12, 'left')
            mono(ctx, `limit    → ${(1 / (1 - par)).toFixed(0)}×`, rx, 168, p.bad, 12, 'left')
            ;['Amdahl’s law: the serial part dominates.', 'With 10% serial work, even infinite cores', 'give at most 10×.'].forEach((l, i) => text(ctx, l, rx, 210 + i * 19, p.muted, 11, 'left'))
            return
          }
          if (mode === 'threads') {
            const threads = ['browser', 'music', 'editor', 'antivirus', 'game']
            const tc = [p.c1, p.c2, p.c3, p.c4, p.accent]
            const slice = 0.5
            const L = 120
            const R = w - 30
            const span = 14
            const now = lt
            const X = (tt: number) => L + ((tt - Math.max(0, now - span)) / span) * (R - L)
            for (let c = 0; c < 2; c++) {
              const y = 70 + c * 80
              text(ctx, `core ${c + 1}`, L - 12, y + 25, p.text, 12, 'right', 700)
              for (let k = Math.max(0, Math.floor((now - span) / slice)); k * slice < now; k++) {
                const R0 = rng(k * 7 + c * 3 + 1)
                const th = (k * 2 + c + Math.floor(R0() * 2)) % threads.length
                const a = k * slice
                const b = Math.min(now, a + slice - 0.06)
                if (X(b) < L) continue
                ctx.fillStyle = alpha(tc[th], 0.75)
                rrect(ctx, Math.max(L, X(a)), y, X(b) - Math.max(L, X(a)), 50, 4)
                ctx.fill()
                if (X(b) - X(a) > 40) text(ctx, threads[th], (Math.max(L, X(a)) + X(b)) / 2, y + 25, p.dark ? '#000' : '#fff', 9.5, 'center', 700)
              }
            }
            text(ctx, '5 programs, 2 cores: the operating system scheduler gives each thread a time slice of a few milliseconds,', 20, 260, p.muted, 11.5, 'left')
            text(ctx, 'then saves its registers and switches (a context switch). It happens so fast that everything seems to run at once.', 20, 282, p.muted, 11.5, 'left')
            text(ctx, 'Hyper-threading / SMT goes further: one core keeps two threads’ registers and fills idle units with the other thread’s work.', 20, 316, p.muted, 11.5, 'left')
            return
          }
          if (mode === 'simd') {
            const n = 8
            const cs = Math.min(56, (w - 200) / n)
            const a = [3, 1, 4, 1, 5, 9, 2, 6]
            const b = [2, 7, 1, 8, 2, 8, 1, 8]
            const scalarK = Math.floor(lt / 0.5) % (n + 4)
            const vecDone = lt % 6 > 0.5
            const row = (y: number, vals: number[], label: string, col: string, upto = n) => {
              text(ctx, label, 160, y + cs / 2 - 8, p.text, 11, 'right', 650)
              vals.forEach((v, i) => {
                ctx.fillStyle = i < upto ? alpha(col, 0.35) : p.surface2
                ctx.fillRect(180 + i * cs, y, cs - 4, cs - 16)
                mono(ctx, i < upto ? String(v) : '', 180 + i * cs + cs / 2 - 2, y + cs / 2 - 8, p.text, 13)
              })
            }
            text(ctx, 'Scalar: one addition per instruction', 20, 30, p.text, 13, 'left', 750)
            row(44, a, 'a', p.c1)
            row(44 + cs - 10, b, 'b', p.c2)
            row(44 + 2 * (cs - 10), a.map((v, i) => v + b[i]), 'a + b', p.accent, Math.min(n, scalarK))
            mono(ctx, `${Math.min(n, scalarK)} instructions so far`, 180, 44 + 3 * (cs - 10) + 6, p.muted, 11, 'left')
            const y2 = 44 + 3 * (cs - 10) + 40
            text(ctx, 'SIMD: one vector instruction adds all 8 at once (e.g. AVX)', 20, y2, p.text, 13, 'left', 750)
            row(y2 + 14, a, 'a', p.c1)
            row(y2 + 14 + cs - 10, b, 'b', p.c2)
            row(y2 + 14 + 2 * (cs - 10), a.map((v, i) => v + b[i]), 'a + b', p.good, vecDone ? n : 0)
            mono(ctx, vecDone ? '1 instruction' : '', 180, y2 + 14 + 3 * (cs - 10) + 6, p.good, 11, 'left')
            return
          }
          // CPU vs GPU
          const half = w / 2 - 20
          text(ctx, 'CPU: a few big, clever cores', 20, 30, p.text, 13, 'left', 750)
          text(ctx, 'GPU: thousands of small, simple cores', w / 2 + 10, 30, p.text, 13, 'left', 750)
          for (let i = 0; i < 8; i++) {
            const x = 20 + (i % 4) * ((half - 10) / 4)
            const y = 50 + Math.floor(i / 4) * 90
            ctx.fillStyle = alpha(p.accent, 0.25)
            rrect(ctx, x, y, (half - 10) / 4 - 8, 80, 8)
            ctx.fill()
            text(ctx, 'core', x + (half - 10) / 8 - 4, y + 40, p.text, 11, 'center', 700)
          }
          text(ctx, 'big caches · branch prediction · out-of-order', 20, 250, p.muted, 10.5, 'left')
          const gx = w / 2 + 10
          const g = 32
          const gs = (half - 10) / g
          const R = rng(3)
          for (let i = 0; i < g * 10; i++) {
            const x = gx + (i % g) * gs
            const y = 50 + Math.floor(i / g) * gs * 1.1
            const on = (lt * 3 + R()) % 1 < 0.6
            ctx.fillStyle = on ? alpha(p.accent2, 0.8) : alpha(p.accent2, 0.25)
            ctx.fillRect(x, y, gs - 1.5, gs * 1.1 - 1.5)
          }
          text(ctx, 'same instruction on many data · huge memory bandwidth', gx, 250, p.muted, 10.5, 'left')
          ;['CPUs minimise the time for one task: ideal for branchy, sequential code like operating systems and browsers.', 'GPUs maximise throughput for massively parallel work: graphics (millions of pixels), and the matrix maths of AI.', 'Phones and laptops now also include NPUs: accelerators specialised for neural networks.'].forEach((l, i) => text(ctx, l, 20, 290 + i * 22, p.muted, 11.5, 'left'))
        }}
      />
      {mode === 'multicore' && (
        <div className="border-t border-line px-4 py-4">
          <Slider label="Cores" value={cores} min={1} max={8} step={1} onChange={(v) => { setCores(v); clock.restart() }} />
        </div>
      )}
      {mode === 'amdahl' && (
        <div className="border-t border-line px-4 py-4">
          <Slider label="Parallel fraction" value={par} min={0.5} max={0.99} step={0.01} onChange={setPar} format={(v) => `${Math.round(v * 100)}%`} />
        </div>
      )}
    </div>
  )
}
