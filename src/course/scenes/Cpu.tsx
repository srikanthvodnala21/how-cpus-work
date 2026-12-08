import { useState } from 'react'
import { Canvas, rrect, text, mono, glowDot } from '../../kit/Canvas'
import { Slider } from '../../kit/controls'
import { useStepClock } from '../../kit/anim'
import type { SceneProps } from '../../kit/types'
import { alpha, chip } from '../hw'

const MODES = ['overview', 'fetch', 'decode', 'execute', 'run', 'compile'] as const
type Ins = { asm: string; hex: string; op: string; fields: [string, string][] }
const PROG: Ins[] = [
  { asm: 'MOV  R0, 0', hex: '10 00', op: 'MOV', fields: [['0001', 'opcode MOV'], ['00', 'R0'], ['00', '—'], ['0000', 'value 0']] },
  { asm: 'MOV  R1, 5', hex: '14 05', op: 'MOV', fields: [['0001', 'opcode MOV'], ['01', 'R1'], ['00', '—'], ['0101', 'value 5']] },
  { asm: 'ADD  R0, R1', hex: '21 00', op: 'ADD', fields: [['0010', 'opcode ADD'], ['00', 'R0'], ['01', 'R1'], ['0000', '—']] },
  { asm: 'SUB  R1, 1', hex: '34 01', op: 'SUB', fields: [['0011', 'opcode SUB'], ['01', 'R1'], ['00', '—'], ['0001', 'value 1']] },
  { asm: 'JNZ  R1, 2', hex: '54 02', op: 'JNZ', fields: [['0101', 'opcode JNZ'], ['01', 'R1'], ['00', '—'], ['0010', 'target 2']] },
  { asm: 'STORE R0, [7]', hex: '60 07', op: 'STORE', fields: [['0110', 'opcode STORE'], ['00', 'R0'], ['00', '—'], ['0111', 'address 7']] },
  { asm: 'HALT', hex: 'F0 00', op: 'HALT', fields: [['1111', 'opcode HALT'], ['00', ''], ['00', ''], ['0000', '']] },
]
type St = { pc: number; r: [number, number]; m7: number; z: boolean; halted: boolean }
function trace(): { pc: number; before: St; after: St }[] {
  const out: { pc: number; before: St; after: St }[] = []
  let s: St = { pc: 0, r: [0, 0], m7: 0, z: false, halted: false }
  for (let k = 0; k < 40 && !s.halted; k++) {
    const b = { ...s, r: [...s.r] as [number, number] }
    const n = { ...s, r: [...s.r] as [number, number], pc: s.pc + 1 }
    switch (s.pc) {
      case 0: n.r[0] = 0; break
      case 1: n.r[1] = 5; break
      case 2: n.r[0] = s.r[0] + s.r[1]; break
      case 3: n.r[1] = s.r[1] - 1; n.z = n.r[1] === 0; break
      case 4: if (s.r[1] !== 0) n.pc = 2; break
      case 5: n.m7 = s.r[0]; break
      case 6: n.halted = true; n.pc = 6; break
    }
    out.push({ pc: s.pc, before: b, after: n })
    s = n
  }
  return out
}
const TRACE = trace()

export default function Cpu({ step }: SceneProps) {
  const clock = useStepClock(step)
  const mode = MODES[step] ?? 'overview'
  const [speed, setSpeed] = useState(1)

  return (
    <div>
      <Canvas
        height={430}
        deps={[mode, speed]}
        label="A tiny CPU running a program: fetching instructions from memory, decoding them, executing them in the ALU, and looping"
        draw={({ ctx, w, h, t, p }) => {
          const lt = clock.local(t)
          // which instruction / phase is shown
          let k = 2
          let ph = 0
          if (mode === 'run') {
            const per = 1.6 / speed
            const idx = Math.floor(lt / per) % (TRACE.length + 2)
            k = Math.min(TRACE.length - 1, idx)
            ph = idx >= TRACE.length ? 3 : ((lt % per) / per) * 3
          } else if (mode === 'fetch') ph = (lt % 3) / 3
          else if (mode === 'decode') ph = 1 + Math.min(0.99, (lt % 3) / 3)
          else if (mode === 'execute') ph = 2 + Math.min(0.99, (lt % 3) / 3)
          else if (mode === 'overview') ph = (lt % 4.5) / 1.5
          const tr = TRACE[k]
          const st = ph >= 2.7 ? tr.after : tr.before
          const ins = PROG[tr.pc]
          if (mode === 'compile') {
            const cx = [20, w * 0.36, w * 0.7]
            const hdr = ['C code', 'assembly', 'machine code']
            hdr.forEach((s, i) => text(ctx, s, cx[i], 30, p.text, 13, 'left', 750))
            const c = ['int sum = 0;', 'for (int i = 5; i != 0; i--)', '    sum += i;', 'result = sum;']
            const map = [[0], [1, 3, 4], [2], [5]]
            const hl = Math.floor(lt / 1.4) % c.length
            c.forEach((l, i) => {
              if (i === hl) {
                ctx.fillStyle = alpha(p.accent, 0.18)
                ctx.fillRect(14, 50 + i * 26, w * 0.33 - 20, 24)
              }
              mono(ctx, l, 20, 62 + i * 26, p.text, 12, 'left')
            })
            PROG.forEach((ins2, i) => {
              const on = map[hl].includes(i)
              if (on) {
                ctx.fillStyle = alpha(p.accent, 0.18)
                ctx.fillRect(cx[1] - 6, 50 + i * 26, w * 0.3, 24)
                ctx.fillRect(cx[2] - 6, 50 + i * 26, w * 0.28, 24)
              }
              mono(ctx, `${i}: ${ins2.asm}`, cx[1], 62 + i * 26, on ? p.text : p.muted, 12, 'left')
              const bin = ins2.hex.split(' ').map((x) => parseInt(x, 16).toString(2).padStart(8, '0')).join(' ')
              mono(ctx, bin, cx[2], 62 + i * 26, on ? p.accent : p.muted, 12, 'left')
            })
            text(ctx, 'A compiler translates your code into the CPU’s instruction set (x86-64, ARM, RISC-V…). Each instruction is a small binary', 20, h - 60, p.muted, 11, 'left')
            text(ctx, 'number. The CPU only ever sees those numbers; this toy instruction set uses 16-bit instructions.', 20, h - 42, p.muted, 11, 'left')
            return
          }
          // memory panel
          const mx = w * 0.66
          const mw = w - mx - 16
          ctx.fillStyle = p.surface2
          rrect(ctx, mx, 20, mw, h - 40, 12)
          ctx.fill()
          text(ctx, 'memory (RAM)', mx + mw / 2, 38, p.text, 12, 'center', 750)
          PROG.forEach((ins2, i) => {
            const y = 60 + i * 34
            const on = i === tr.pc
            ctx.fillStyle = on ? alpha(p.accent2, 0.25) : 'transparent'
            rrect(ctx, mx + 8, y, mw - 16, 28, 6)
            ctx.fill()
            mono(ctx, String(i), mx + 22, y + 14, p.muted, 10.5)
            mono(ctx, ins2.hex, mx + 62, y + 14, on ? p.accent2 : p.muted, 11)
            mono(ctx, ins2.asm, mx + 100, y + 14, on ? p.text : p.muted, 11, 'left')
          })
          const y7 = 60 + 7 * 34 + 10
          ctx.fillStyle = st.m7 ? alpha(p.good, 0.2) : 'transparent'
          rrect(ctx, mx + 8, y7, mw - 16, 28, 6)
          ctx.fill()
          mono(ctx, '7', mx + 22, y7 + 14, p.muted, 10.5)
          mono(ctx, `data: ${st.m7}`, mx + 100, y7 + 14, st.m7 ? p.good : p.muted, 11, 'left')
          // cpu
          ctx.strokeStyle = p.border
          ctx.lineWidth = 2
          rrect(ctx, 16, 20, mx - 80, h - 40, 14)
          ctx.stroke()
          text(ctx, 'CPU core', 30, 38, p.muted, 11, 'left', 700)
          const cw = mx - 110
          const f = ph < 1
          const d = ph >= 1 && ph < 2
          const e = ph >= 2 && ph < 3
          chip(ctx, 30, 56, cw * 0.3, 52, `PC = ${f && ph > 0.7 ? tr.pc + 1 : tr.pc}`, p.accent2, p, 'program counter', f)
          chip(ctx, 40 + cw * 0.3, 56, cw * 0.66, 52, ph > 0.5 ? ins.asm : '…', p.accent2, p, 'instruction register', f || d)
          chip(ctx, 30, 130, cw * 0.96, 52, 'control unit', p.warn, p, d ? `decoding ${ins.op}` : 'decodes, sends control signals', d)
          chip(ctx, 30, 204, cw * 0.46, 52, `R0 = ${st.r[0]}`, p.c3, p, 'register', e && (ins.asm.includes('R0') && !ins.asm.startsWith('STORE')))
          chip(ctx, 30 + cw * 0.5, 204, cw * 0.46, 52, `R1 = ${st.r[1]}`, p.c3, p, 'register', e && ins.asm.includes('R1'))
          const aluOn = e && ['ADD', 'SUB', 'JNZ'].includes(ins.op)
          ctx.fillStyle = aluOn ? alpha(p.accent, 0.22) : p.surface2
          ctx.strokeStyle = aluOn ? p.accent : p.border
          ctx.lineWidth = 2
          const ax = 30 + cw * 0.2
          const ay = 280
          const aw = cw * 0.56
          ctx.beginPath()
          ctx.moveTo(ax, ay)
          ctx.lineTo(ax + aw * 0.4, ay)
          ctx.lineTo(ax + aw * 0.5, ay + 16)
          ctx.lineTo(ax + aw * 0.6, ay)
          ctx.lineTo(ax + aw, ay)
          ctx.lineTo(ax + aw * 0.8, ay + 60)
          ctx.lineTo(ax + aw * 0.2, ay + 60)
          ctx.closePath()
          ctx.fill()
          ctx.stroke()
          text(ctx, 'ALU', ax + aw / 2, ay + 32, p.text, 13, 'center', 800)
          text(ctx, aluOn ? (ins.op === 'ADD' ? `${tr.before.r[0]} + ${tr.before.r[1]} = ${tr.after.r[0]}` : ins.op === 'SUB' ? `${tr.before.r[1]} − 1 = ${tr.after.r[1]}` : `R1 ≠ 0 ? ${tr.before.r[1] !== 0 ? 'yes → jump to 2' : 'no → continue'}`) : 'arithmetic & logic', ax + aw / 2, ay + 48, aluOn ? p.accent : p.muted, 10)
          // buses
          const busY = 82
          if (f) {
            const s = ph
            const fromX = 30 + cw * 0.15
            const toX = mx + 8
            if (s < 0.5) glowDot(ctx, fromX + (toX - fromX) * (s / 0.5), 50, 5, p.accent2)
            else glowDot(ctx, toX - (toX - (40 + cw * 0.6)) * ((s - 0.5) / 0.5), busY + 30, 5, p.accent2)
            text(ctx, s < 0.5 ? 'address bus: “give me address ' + tr.pc + '”' : 'data bus: instruction ' + ins.hex, (30 + mx) / 2, s < 0.5 ? 46 : busY + 46, p.accent2, 10, 'center', 700)
          }
          if (ins.op === 'STORE' && e) glowDot(ctx, 30 + cw * 0.25 + (mx - 30 - cw * 0.25) * ((ph - 2) % 1), y7 + 14, 5, p.good)
          if (mode === 'decode') {
            ctx.fillStyle = p.surface
            ctx.strokeStyle = p.warn
            ctx.lineWidth = 2
            rrect(ctx, 30, 196, cw * 0.96, 150, 10)
            ctx.fill()
            ctx.stroke()
            text(ctx, `decoding ${ins.hex}: the bits are split into fields`, 44, 214, p.text, 11, 'left', 700)
            const fw = (cw * 0.96 - 28) / 4
            ins.fields.forEach(([b, m], i) => {
              const x = 44 + i * fw
              const on = (ph - 1) * 4 > i
              ctx.fillStyle = on ? alpha([p.warn, p.c3, p.c3, p.accent2][i], 0.25) : p.surface2
              rrect(ctx, x, 230, fw - 8, 40, 6)
              ctx.fill()
              mono(ctx, b, x + (fw - 8) / 2, 250, p.text, 13)
              if (on) text(ctx, m, x + (fw - 8) / 2, 288, p.muted, 10)
            })
            text(ctx, 'The control unit turns the opcode into signals: which registers', 44, 316, p.muted, 10.5, 'left')
            text(ctx, 'to read, what the ALU should do, where the result goes.', 44, 332, p.muted, 10.5, 'left')
          }
          const phases = ['FETCH', 'DECODE', 'EXECUTE']
          phases.forEach((s, i) => {
            const on = Math.floor(ph) === i
            ctx.fillStyle = on ? [p.accent2, p.warn, p.accent][i] : p.surface2
            rrect(ctx, 30 + i * ((cw - 10) / 3 + 5), h - 60, (cw - 10) / 3, 26, 6)
            ctx.fill()
            text(ctx, s, 30 + i * ((cw - 10) / 3 + 5) + (cw - 10) / 6, h - 47, on ? (p.dark ? '#04130d' : '#fff') : p.muted, 11, 'center', 800)
          })
          if (mode === 'run') {
            text(ctx, `instruction ${k + 1} of ${TRACE.length}${st.halted || (k === TRACE.length - 1 && ph >= 2.7) ? '  ·  halted: 5+4+3+2+1 = 15 stored at address 7' : ''}`, 30, h - 72, p.text, 10.5, 'left', 700)
          }
        }}
      />
      {mode === 'run' && (
        <div className="border-t border-line px-4 py-4">
          <Slider label="Clock speed (instructions per 1.6 s)" value={speed} min={0.25} max={4} step={0.25} onChange={(v) => { setSpeed(v); clock.restart() }} format={(v) => `${v}×`} />
        </div>
      )}
    </div>
  )
}
