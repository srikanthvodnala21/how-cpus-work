import { useState } from 'react'
import { Canvas, rrect, text, mono, glowDot } from '../../kit/Canvas'
import { Segmented } from '../../kit/controls'
import { useStepClock } from '../../kit/anim'
import type { SceneProps } from '../../kit/types'
import { alpha, chip } from '../hw'

const MODES = ['race', 'direct', 'lines', 'traverse', 'levels', 'coherence'] as const
const STREAM = [3, 7, 3, 11, 3, 7, 19, 3, 27, 11, 3, 7, 35, 3, 7, 11]

export default function Cache({ step }: SceneProps) {
  const clock = useStepClock(step)
  const mode = MODES[step] ?? 'race'
  const [order, setOrder] = useState<'row' | 'col'>('row')

  return (
    <div>
      <Canvas
        height={420}
        deps={[mode, order]}
        label="Caches: hits versus misses, a direct-mapped cache, cache lines, array traversal order, cache levels and coherence between cores"
        draw={({ ctx, w, h, t, p }) => {
          const lt = clock.local(t)
          if (mode === 'race') {
            const lanes: [string, number, string][] = [['L1 hit', 4, p.good], ['L2 hit', 12, p.c2], ['L3 hit', 40, p.c3], ['RAM (miss everywhere)', 250, p.bad]]
            const L = 200
            const R = w - 40
            const tt = (lt * 90) % 320
            lanes.forEach(([n, cyc, col], i) => {
              const y = 70 + i * 70
              text(ctx, n, L - 16, y, p.text, 12, 'right', 700)
              mono(ctx, `${cyc} cycles`, L - 16, y + 18, p.muted, 10.5, 'right')
              ctx.strokeStyle = p.border
              ctx.lineWidth = 1
              ctx.beginPath()
              ctx.moveTo(L, y)
              ctx.lineTo(R, y)
              ctx.stroke()
              const f = Math.min(1, tt / cyc)
              const x = L + ((R - L) * (f < 0.5 ? f * 2 : 2 - f * 2))
              glowDot(ctx, x, y, 6, col)
              if (f >= 1) text(ctx, '✓ data back', L + 10, y - 16, col, 10.5, 'left', 700)
            })
            text(ctx, 'CPU', L - 4, 40, p.muted, 10, 'left', 700)
            text(ctx, 'memory', R, 40, p.muted, 10, 'right', 700)
            text(ctx, `cycle ${Math.floor(Math.min(tt, 300))}`, w / 2, 30, p.warn, 12, 'center', 700)
            text(ctx, 'Each dot is a load. In the time one RAM access takes, the core could have run ~1,000 instructions. Caches keep recently used data close.', 20, h - 26, p.muted, 11.5, 'left')
            return
          }
          if (mode === 'direct') {
            const lines = 8
            const k = Math.min(STREAM.length, Math.floor(lt / 0.9) + 1)
            const cache: (number | null)[] = Array(lines).fill(null)
            let hits = 0
            let last = { addr: 0, hit: false, line: 0, evicted: null as number | null }
            for (let i = 0; i < k; i++) {
              const a = STREAM[i]
              const ln = a % lines
              const hit = cache[ln] === a
              last = { addr: a, hit, line: ln, evicted: hit ? null : cache[ln] }
              if (hit) hits++
              else cache[ln] = a
            }
            const cx = w * 0.45
            text(ctx, 'cache (8 lines)', cx, 30, p.text, 12, 'left', 750)
            cache.forEach((v, i) => {
              const y = 46 + i * 36
              const on = i === last.line
              ctx.fillStyle = on ? alpha(last.hit ? p.good : p.bad, 0.22) : p.surface2
              ctx.strokeStyle = on ? (last.hit ? p.good : p.bad) : p.border
              ctx.lineWidth = 1.5
              rrect(ctx, cx, y, 180, 30, 6)
              ctx.fill()
              ctx.stroke()
              mono(ctx, `line ${i}`, cx + 10, y + 15, p.muted, 10, 'left')
              mono(ctx, v === null ? 'empty' : `address ${v}`, cx + 70, y + 15, v === null ? p.muted : p.text, 11, 'left')
            })
            text(ctx, 'address stream', 20, 30, p.text, 12, 'left', 750)
            STREAM.forEach((a, i) => {
              const y = 46 + (i % 8) * 36
              const x = 20 + Math.floor(i / 8) * 120
              const cur = i === k - 1
              mono(ctx, String(a).padStart(2, ' '), x + 10, y + 15, i < k ? (cur ? p.warn : p.text) : p.muted, 12, 'left')
              if (i < k) mono(ctx, `→ ${a % lines}`, x + 36, y + 15, p.muted, 10, 'left')
            })
            const rx = cx + 210
            text(ctx, last.hit ? `HIT: ${last.addr} is in line ${last.line}` : `MISS: ${last.addr} fetched into line ${last.line}`, rx, 60, last.hit ? p.good : p.bad, 13, 'left', 750)
            if (!last.hit && last.evicted !== null) text(ctx, `(evicted ${last.evicted})`, rx, 82, p.bad, 11, 'left')
            text(ctx, `hits ${hits} / ${k}  (${Math.round((hits / k) * 100)}%)`, rx, 120, p.text, 15, 'left', 800)
            ;['Direct-mapped: address mod 8 picks the', 'only line it may live in. 3, 11, 19, 27, 35', 'all fight over line 3 (conflict misses).', '', 'Real caches are 8–16-way set-associative:', 'each address may live in several lines', 'and the least-recently-used one is evicted.'].forEach((l, i) => text(ctx, l, rx, 160 + i * 19, p.muted, 11, 'left'))
            return
          }
          if (mode === 'lines') {
            const n = 32
            const cs = Math.min(26, (w - 60) / n)
            const i = Math.floor(lt * 5) % (n + 6)
            text(ctx, 'Reading array[0], array[1], array[2]… (each element 8 bytes, a cache line is 64 bytes = 8 elements)', 20, 30, p.text, 12, 'left', 700)
            for (let j = 0; j < n; j++) {
              const x = 30 + j * cs
              const lineLoaded = Math.floor(j / 8) <= Math.floor(Math.min(i, n - 1) / 8)
              const miss = j % 8 === 0
              ctx.fillStyle = j <= i ? (miss ? alpha(p.bad, 0.7) : alpha(p.good, 0.7)) : lineLoaded ? alpha(p.accent2, 0.25) : p.surface2
              ctx.fillRect(x, 70, cs - 2, 40)
              mono(ctx, String(j), x + cs / 2 - 1, 90, p.text, 9)
              if (j % 8 === 0) {
                ctx.strokeStyle = p.border
                ctx.strokeRect(x - 1, 64, cs * 8, 52)
                text(ctx, `line ${j / 8}`, x + cs * 4, 130, p.muted, 10)
              }
            }
            const done = Math.min(i + 1, n)
            const misses = Math.ceil(done / 8)
            text(ctx, `${done} reads: ${misses} misses, ${done - misses} hits (${Math.round(((done - misses) / done) * 100)}%)`, 20, 180, p.text, 15, 'left', 800)
            ;['A miss doesn’t fetch one value: it brings in the whole 64-byte line.', 'The next 7 elements are then already in the cache (light blue): spatial locality.', 'Hardware prefetchers notice sequential access and fetch the next lines before you ask.', 'Reusing the same data soon is temporal locality. Good code is written to exploit both.'].forEach((l, j) => text(ctx, l, 20, 220 + j * 22, p.muted, 11.5, 'left'))
            return
          }
          if (mode === 'traverse') {
            const N = 8
            const cs = Math.min(34, (h - 120) / N)
            const x0 = 40
            const y0 = 60
            const k = Math.floor(lt * 6) % (N * N + 8)
            let misses = 0
            const cached = new Set<number>()
            const lru: number[] = []
            const order2 = [...Array(N * N)].map((_, i) => (order === 'row' ? i : (i % N) * N + Math.floor(i / N)))
            const st: number[] = []
            for (let i = 0; i < Math.min(k, N * N); i++) {
              const idx = order2[i]
              const line = Math.floor(idx / 4)
              if (!cached.has(line)) {
                misses++
                cached.add(line)
                lru.push(line)
                if (lru.length > 2) cached.delete(lru.shift()!)
                st[idx] = 0
              } else st[idx] = 1
            }
            for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
              const idx = r * N + c
              ctx.fillStyle = st[idx] === undefined ? p.surface2 : st[idx] ? alpha(p.good, 0.7) : alpha(p.bad, 0.75)
              ctx.fillRect(x0 + c * cs, y0 + r * cs, cs - 2, cs - 2)
            }
            for (let r = 0; r < N; r++) for (let c = 0; c < N; c += 4) {
              ctx.strokeStyle = p.border
              ctx.strokeRect(x0 + c * cs - 1, y0 + r * cs - 1, cs * 4, cs)
            }
            const done = Math.min(k, N * N)
            mono(ctx, order === 'row' ? 'for r: for c: sum += a[r][c]' : 'for c: for r: sum += a[r][c]', x0, 36, p.text, 12, 'left')
            const rx = x0 + N * cs + 40
            text(ctx, order === 'row' ? 'Row by row' : 'Column by column', rx, 70, p.text, 15, 'left', 750)
            text(ctx, `${misses} misses in ${done} reads`, rx, 100, misses / Math.max(1, done) > 0.5 ? p.bad : p.good, 14, 'left', 750)
            ;['Rows are stored one after another in memory', '(boxes = cache lines of 4 elements).', order === 'row' ? 'Walking along a row uses every element of each line.' : 'Walking down a column jumps to a new line each step,', order === 'row' ? '' : 'and lines are evicted before they are reused.', '', 'Same result, same number of additions, yet on large', 'arrays the column order can be 5–10× slower.'].forEach((l, i) => text(ctx, l, rx, 140 + i * 19, p.muted, 11, 'left'))
            return
          }
          if (mode === 'levels') {
            const cores = 4
            const cw = (w - 80) / cores
            for (let c = 0; c < cores; c++) {
              const x = 40 + c * cw
              chip(ctx, x + 10, 40, cw - 20, 44, `core ${c}`, p.accent, p, 'registers', true)
              chip(ctx, x + 10, 100, (cw - 30) / 2, 40, 'L1i', p.c1, p, '32 KB')
              chip(ctx, x + 20 + (cw - 30) / 2, 100, (cw - 30) / 2, 40, 'L1d', p.c1, p, '48 KB')
              chip(ctx, x + 10, 156, cw - 20, 40, 'L2', p.c2, p, '1–2 MB private')
            }
            chip(ctx, 50, 216, w - 100, 50, 'L3 cache (shared by all cores)', p.c3, p, '32 MB')
            chip(ctx, 50, 300, w - 100, 50, 'memory controller → DRAM', p.c4, p, '32 GB, ~80 ns away')
            const c = Math.floor(lt / 1.5) % cores
            const f = (lt % 1.5) / 1.5
            const x = 40 + c * cw + cw / 2
            const yy = 84 + f * (300 - 84)
            glowDot(ctx, x, yy, 6, p.warn)
            text(ctx, 'Each core has private L1 (split into instructions and data) and L2. All cores share L3. Misses travel down the hierarchy.', w / 2, h - 30, p.muted, 11, 'center')
            return
          }
          // coherence: false sharing ping-pong
          const cw = (w - 100) / 2
          const owner = Math.floor(lt / 1.2) % 2
          const f = (lt % 1.2) / 1.2
          for (let c = 0; c < 2; c++) {
            const x = 40 + c * (cw + 20)
            chip(ctx, x, 40, cw, 50, `core ${c}`, p.accent, p, c === 0 ? 'writes counterA' : 'writes counterB', owner === c)
            ctx.fillStyle = owner === c ? alpha(p.good, 0.2) : alpha(p.bad, 0.12)
            ctx.strokeStyle = owner === c ? p.good : p.bad
            ctx.lineWidth = 2
            rrect(ctx, x, 110, cw, 70, 10)
            ctx.fill()
            ctx.stroke()
            text(ctx, `L1 copy of the cache line: ${owner === c ? 'MODIFIED (owner)' : 'INVALID'}`, x + cw / 2, 128, owner === c ? p.good : p.bad, 11, 'center', 700)
            const bw = (cw - 40) / 8
            for (let b = 0; b < 8; b++) {
              const isA = b === 0
              const isB = b === 1
              ctx.fillStyle = isA ? alpha(p.c1, 0.6) : isB ? alpha(p.c3, 0.6) : p.surface2
              ctx.fillRect(x + 20 + b * bw, 144, bw - 2, 24)
              if (isA || isB) mono(ctx, isA ? 'A' : 'B', x + 20 + b * bw + bw / 2, 156, p.text, 10)
            }
          }
          const fromX = 40 + (1 - owner) * (cw + 20) + cw / 2
          const toX = 40 + owner * (cw + 20) + cw / 2
          glowDot(ctx, fromX + (toX - fromX) * f, 210, 6, p.warn)
          text(ctx, 'line transferred + other copy invalidated', w / 2, 236, p.warn, 11, 'center', 700)
          ;['Caches must agree (coherence protocols such as MESI): before a core writes, every other copy is invalidated.', 'counterA and counterB are different variables, but they share one 64-byte line, so the cores keep stealing it from', 'each other: “false sharing”. Padding the variables onto separate lines can make such code many times faster.'].forEach((l, i) => text(ctx, l, 20, 290 + i * 22, p.muted, 11.5, 'left'))
        }}
      />
      {mode === 'traverse' && (
        <div className="border-t border-line px-4 py-4">
          <Segmented value={order} onChange={(v) => { setOrder(v); clock.restart() }} options={[{ value: 'row', label: 'Row by row' }, { value: 'col', label: 'Column by column' }]} />
        </div>
      )}
    </div>
  )
}
