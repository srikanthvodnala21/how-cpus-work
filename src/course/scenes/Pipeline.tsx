import { useMemo, useState } from 'react'
import { Canvas, rrect, text, mono } from '../../kit/Canvas'
import { Toggle } from '../../kit/controls'
import { useStepClock, rng } from '../../kit/anim'
import type { SceneProps } from '../../kit/types'
import { alpha } from '../hw'

const MODES = ['laundry', 'pipeline', 'hazard', 'branch', 'predict', 'ooo'] as const
const ST = ['IF', 'ID', 'EX', 'MEM', 'WB']
const ST_LONG = ['fetch', 'decode', 'execute', 'memory', 'write back']

type Row = { name: string; start: number; stalls?: number; flushed?: boolean; bubbleAt?: number }

export default function Pipeline({ step }: SceneProps) {
  const clock = useStepClock(step)
  const mode = MODES[step] ?? 'laundry'
  const [fwd, setFwd] = useState(false)
  const [sorted, setSorted] = useState(false)
  const [piped, setPiped] = useState(true)
  const branchData = useMemo(() => {
    const R = rng(8)
    const arr = [...Array(200)].map(() => Math.floor(R() * 256))
    return { rand: arr, sorted: [...arr].sort((a, b) => a - b) }
  }, [])

  return (
    <div>
      <Canvas
        height={420}
        deps={[mode, fwd, sorted, piped]}
        label="Pipelining: overlapping instruction stages, hazards and stalls, branch misprediction, branch prediction and out-of-order execution"
        draw={({ ctx, w, h, t, p }) => {
          const lt = clock.local(t)
          const cols = [p.c1, p.c2, p.accent, p.c4, p.c5]
          const grid = (rows: Row[], ncyc: number, y0: number, cyc: number, labelW = 150) => {
            const cw = Math.min(46, (w - labelW - 30) / ncyc)
            const rh = Math.min(34, (h - y0 - 70) / rows.length)
            for (let c = 0; c < ncyc; c++) mono(ctx, String(c + 1), labelW + c * cw + cw / 2, y0 - 12, c === cyc ? p.warn : p.muted, 10)
            rows.forEach((r, i) => {
              const y = y0 + i * rh
              text(ctx, r.name, labelW - 10, y + rh / 2, r.flushed ? p.bad : p.text, 11, 'right', 600)
              let c = r.start
              for (let s = 0; s < 5; s++) {
                if (r.bubbleAt === s && r.stalls) {
                  for (let b = 0; b < r.stalls; b++) {
                    if (c <= cyc) {
                      ctx.fillStyle = alpha(p.bad, 0.18)
                      ctx.fillRect(labelW + c * cw + 1, y + 2, cw - 2, rh - 4)
                      mono(ctx, 'stall', labelW + c * cw + cw / 2, y + rh / 2, p.bad, 9)
                    }
                    c++
                  }
                }
                if (c <= cyc && c < ncyc) {
                  const dead = r.flushed && s >= 2
                  if (!dead) {
                    ctx.fillStyle = r.flushed ? alpha(p.muted, 0.3) : alpha(cols[s], 0.75)
                    rrect(ctx, labelW + c * cw + 1, y + 2, cw - 2, rh - 4, 5)
                    ctx.fill()
                    mono(ctx, ST[s], labelW + c * cw + cw / 2, y + rh / 2, r.flushed ? p.muted : p.dark ? '#000' : '#fff', 10)
                  } else if (s === 2) {
                    mono(ctx, '✕ flushed', labelW + c * cw + cw, y + rh / 2, p.bad, 10)
                  }
                }
                c++
              }
            })
            ctx.strokeStyle = p.warn
            ctx.lineWidth = 2
            ctx.beginPath()
            ctx.moveTo(labelW + cyc * cw + cw, y0 - 4)
            ctx.lineTo(labelW + cyc * cw + cw, y0 + rows.length * rh)
            ctx.stroke()
            return { cw, rh }
          }
          if (mode === 'laundry') {
            const loads = 4
            const stepT = 0.9
            const cyc = Math.floor(lt / stepT) % 16
            const tasks = ['wash', 'dry', 'fold']
            const tc = [p.c1, p.c3, p.c4]
            const total = piped ? loads + 2 : loads * 3
            const cw = Math.min(48, (w - 160) / 12)
            text(ctx, piped ? 'Pipelined: start the next wash while the first load dries' : 'One load at a time: wash, dry, fold, then start the next', 20, 30, p.text, 13, 'left', 750)
            for (let l = 0; l < loads; l++) {
              const y = 60 + l * 50
              text(ctx, `load ${l + 1}`, 100, y + 18, p.text, 11.5, 'right', 650)
              for (let s = 0; s < 3; s++) {
                const c = piped ? l + s : l * 3 + s
                if (c > cyc) continue
                ctx.fillStyle = alpha(tc[s], 0.75)
                rrect(ctx, 110 + c * cw + 1, y, cw - 2, 36, 6)
                ctx.fill()
                text(ctx, tasks[s], 110 + c * cw + cw / 2, y + 18, p.dark ? '#000' : '#fff', 9.5, 'center', 700)
              }
            }
            text(ctx, `${loads} loads finish after ${total} hours ${piped ? '(vs 12)' : ''}`, 20, 290, piped ? p.good : p.warn, 14, 'left', 750)
            text(ctx, 'Each load still takes 3 hours (latency), but a load finishes every hour (throughput). CPUs do the same with instructions.', 20, 320, p.muted, 11.5, 'left')
            return
          }
          if (mode === 'pipeline') {
            const names = ['ADD R1, R2, R3', 'SUB R4, R5, R6', 'LOAD R7, [R8]', 'OR  R9, R10, R11', 'MUL R12, R13, R14', 'AND R15, R1, R2']
            const rows = names.map((n, i) => ({ name: n, start: i }))
            const cyc = Math.floor(lt / 0.8) % 12
            grid(rows, 11, 56, cyc)
            ST.forEach((s, i) => {
              ctx.fillStyle = alpha(cols[i], 0.75)
              rrect(ctx, 20 + i * 110, 14, 22, 16, 4)
              ctx.fill()
              text(ctx, `${s} ${ST_LONG[i]}`, 48 + i * 110, 22, p.muted, 10, 'left')
            })
            text(ctx, '5-stage pipeline: up to 5 instructions in flight. 6 instructions in 10 cycles instead of 30; once full, one finishes every cycle.', 20, h - 22, p.muted, 11, 'left')
            return
          }
          if (mode === 'hazard') {
            const rows: Row[] = [
              { name: 'ADD R1, R2, R3', start: 0 },
              { name: 'SUB R4, R1, R5', start: 1, stalls: fwd ? 0 : 2, bubbleAt: 2 },
              { name: 'OR  R6, R7, R8', start: 2, stalls: fwd ? 0 : 2, bubbleAt: 1 },
              { name: 'AND R9, R6, R1', start: 3, stalls: fwd ? 0 : 2, bubbleAt: 0 },
            ]
            const cyc = Math.floor(lt / 0.8) % 12
            grid(rows, 11, 60, cyc)
            text(ctx, 'SUB needs R1, which ADD has not written back yet: a data hazard.', 20, 26, p.text, 12.5, 'left', 700)
            text(ctx, fwd ? 'Forwarding: the ALU result is passed straight to the next instruction. No stalls: 8 cycles.' : 'Without forwarding the pipeline stalls (bubbles) until R1 is written back: 10 cycles.', 20, h - 30, fwd ? p.good : p.bad, 12, 'left', 700)
            return
          }
          if (mode === 'branch') {
            const rows: Row[] = [
              { name: 'CMP R1, 0', start: 0 },
              { name: 'JNE loop', start: 1 },
              { name: 'ADD … (guessed)', start: 2, flushed: true },
              { name: 'SUB … (guessed)', start: 3, flushed: true },
              { name: 'loop: MOV …', start: 4 },
              { name: 'loop: LOAD …', start: 5 },
            ]
            const cyc = Math.floor(lt / 0.8) % 13
            grid(rows, 11, 60, cyc)
            text(ctx, 'A branch’s outcome is known only in EX, but the CPU has already fetched the next instructions.', 20, 26, p.text, 12.5, 'left', 700)
            text(ctx, 'Wrong guess → those instructions are thrown away (flushed). Modern CPUs have 15–20 stage pipelines, so a miss costs ~15–20 cycles.', 20, h - 30, p.muted, 11.5, 'left')
            return
          }
          if (mode === 'predict') {
            const data = sorted ? branchData.sorted : branchData.rand
            const n = Math.min(data.length, Math.floor(lt * 30))
            let state = 2
            let hits = 0
            const res: number[] = []
            for (let i = 0; i < n; i++) {
              const taken = data[i] >= 128 ? 1 : 0
              const pred = state >= 2 ? 1 : 0
              res.push(pred === taken ? 1 : 0)
              hits += pred === taken ? 1 : 0
              state = Math.max(0, Math.min(3, state + (taken ? 1 : -1)))
            }
            mono(ctx, 'for (x of data) if (x >= 128) sum += x;', 20, 30, p.text, 13, 'left')
            const cs = Math.min(18, (w - 40) / 40)
            for (let i = 0; i < n; i++) {
              const x = 20 + (i % 40) * cs
              const y = 60 + Math.floor(i / 40) * cs
              ctx.fillStyle = res[i] ? alpha(p.good, 0.75) : alpha(p.bad, 0.85)
              ctx.fillRect(x, y, cs - 2, cs - 2)
            }
            const acc = n ? hits / n : 0
            text(ctx, `prediction accuracy ${(acc * 100).toFixed(0)}%`, 20, 60 + 5 * cs + 30, acc > 0.9 ? p.good : p.bad, 18, 'left', 800)
            text(ctx, sorted ? 'Sorted data: the branch goes “no” 128 times, then “yes” forever. The predictor learns it almost perfectly.' : 'Random data: the branch is a coin flip. No predictor can beat ~50%, so half the time the pipeline is flushed.', 20, 60 + 5 * cs + 60, p.muted, 11.5, 'left')
            text(ctx, 'A 2-bit saturating counter per branch: it changes its guess only after two misses in a row. Real predictors also use branch history and reach 95–99%.', 20, 60 + 5 * cs + 82, p.muted, 11.5, 'left')
            text(ctx, 'green = guessed right · red = mispredicted', 20, 60 + 5 * cs + 104, p.muted, 10.5, 'left')
            return
          }
          // out-of-order / superscalar
          const ins: [string, number[], string][] = [
            ['1  LOAD R1, [A]', [], 'slow: cache miss, 8 cycles'],
            ['2  ADD  R2, R1, 1', [0], 'needs R1: must wait'],
            ['3  MUL  R3, R4, R5', [], 'independent'],
            ['4  SUB  R6, R7, R8', [], 'independent'],
            ['5  ADD  R9, R3, R6', [2, 3], 'needs 3 and 4'],
            ['6  AND  R10, R11, R12', [], 'independent'],
          ]
          const lat = [8, 1, 3, 1, 1, 1]
          const done: number[] = []
          const startC: number[] = []
          for (let i = 0; i < ins.length; i++) {
            const ready = Math.max(0, ...ins[i][1].map((d) => done[d]))
            startC[i] = ready
            done[i] = ready + lat[i]
          }
          const inorder: number[] = []
          let cur = 0
          for (let i = 0; i < ins.length; i++) {
            const ready = Math.max(cur, ...ins[i][1].map((d) => inorder[d] ?? 0))
            inorder[i] = ready + lat[i]
            cur = inorder[i]
          }
          const cyc = (lt * 2) % 26
          const L = 220
          const cw = Math.min(30, (w - L - 40) / 24)
          const lane = (y0: number, title: string, st: number[], en: number[], col: string) => {
            text(ctx, title, 20, y0 - 14, p.text, 12, 'left', 750)
            ins.forEach(([n], i) => {
              const y = y0 + i * 22
              mono(ctx, n, 20, y + 9, p.muted, 10, 'left')
              const a = st[i]
              const b = Math.min(en[i], cyc)
              if (b > a) {
                ctx.fillStyle = alpha(col, 0.7)
                rrect(ctx, L + a * cw, y + 1, (b - a) * cw, 16, 4)
                ctx.fill()
              }
            })
            const fin = Math.max(...en)
            mono(ctx, `finished at cycle ${fin}`, L + fin * cw + 8, y0 + ins.length * 11, cyc >= fin ? col : p.muted, 11, 'left')
          }
          lane(40, 'In order: each instruction waits for the one before', inorder.map((e, i) => e - lat[i]), inorder, p.warn)
          lane(230, 'Out of order: run whatever has its inputs ready', startC, done, p.good)
          text(ctx, 'Modern cores look hundreds of instructions ahead and issue 4–8 per cycle (superscalar), then commit results in order.', 20, h - 16, p.muted, 11, 'left')
        }}
      />
      {mode === 'laundry' && (
        <div className="border-t border-line px-4 py-4">
          <Toggle label="Pipelining" checked={piped} onChange={(v) => { setPiped(v); clock.restart() }} />
        </div>
      )}
      {mode === 'hazard' && (
        <div className="border-t border-line px-4 py-4">
          <Toggle label="Forwarding (bypass)" checked={fwd} onChange={(v) => { setFwd(v); clock.restart() }} />
        </div>
      )}
      {mode === 'predict' && (
        <div className="border-t border-line px-4 py-4">
          <Toggle label="Sort the data first" checked={sorted} onChange={(v) => { setSorted(v); clock.restart() }} />
        </div>
      )}
    </div>
  )
}
