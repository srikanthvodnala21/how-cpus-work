import { useState } from 'react'
import { Canvas, rrect, text, mono } from '../../kit/Canvas'
import { Slider } from '../../kit/controls'
import { useStepClock } from '../../kit/anim'
import type { SceneProps } from '../../kit/types'
import { lamp, alpha, bits } from '../hw'

const MODES = ['count', 'place', 'hex', 'signed', 'overflow', 'float'] as const

function f32bits(v: number) {
  const dv = new DataView(new ArrayBuffer(4))
  dv.setFloat32(0, v)
  return bits(dv.getUint32(0), 32)
}
const f32 = (v: number) => Math.fround(v)

export default function Binary({ step }: SceneProps) {
  const clock = useStepClock(step)
  const mode = MODES[step] ?? 'count'
  const [val, setVal] = useState(0b10110101)
  const [fv, setFv] = useState(0.1)

  const bitX = (w: number, i: number, n = 8) => {
    const gap = Math.min(80, (w - 80) / n)
    return w / 2 - (gap * (n - 1)) / 2 + i * gap
  }
  const onPointer = (x: number, y: number, kind: string, w: number) => {
    if (kind !== 'down' || (mode !== 'place' && mode !== 'hex')) return
    for (let i = 0; i < 8; i++) {
      if (Math.hypot(x - bitX(w, i), y - 120) < 26) setVal((v) => v ^ (1 << (7 - i)))
    }
  }

  return (
    <div>
      <Canvas
        height={400}
        deps={[mode, val, fv]}
        onPointer={onPointer}
        label="Binary counting, place values, hexadecimal, negative numbers with two’s complement, overflow and floating point"
        draw={({ ctx, w, h, t, p }) => {
          const lt = clock.local(t)
          if (mode === 'count') {
            const n = Math.floor(lt * 2.5) % 256
            const prev = (n + 255) % 256
            const b = bits(n, 8)
            const pb = bits(prev, 8)
            b.forEach((v, i) => {
              lamp(ctx, bitX(w, i), 120, 24, v, p)
              if (v !== pb[i]) {
                ctx.strokeStyle = p.warn
                ctx.lineWidth = 2
                ctx.beginPath()
                ctx.arc(bitX(w, i), 120, 32, 0, Math.PI * 2)
                ctx.stroke()
              }
            })
            text(ctx, `${n}`, w / 2, 220, p.text, 54, 'center', 800)
            text(ctx, 'Counting in binary: the rightmost bit flips every time; a bit flips when the one to its right rolls over from 1 to 0.', w / 2, 290, p.muted, 11.5)
            text(ctx, 'Exactly like an odometer, but every wheel has only two digits: 0 and 1. Orange rings = bits that just flipped.', w / 2, 312, p.muted, 11.5)
            return
          }
          if (mode === 'place' || mode === 'hex') {
            const b = bits(val, 8)
            b.forEach((v, i) => {
              lamp(ctx, bitX(w, i), 120, 24, v, p)
              mono(ctx, String(1 << (7 - i)), bitX(w, i), 166, v ? p.accent : p.muted, 13)
            })
            text(ctx, 'click the bits ↓', w / 2, 60, p.accent2, 11, 'center', 700)
            if (mode === 'place') {
              const terms = b.map((v, i) => (v ? String(1 << (7 - i)) : null)).filter(Boolean)
              mono(ctx, `${terms.join(' + ') || '0'} = ${val}`, w / 2, 220, p.text, 18)
              text(ctx, 'Each position is worth double the one to its right: 1, 2, 4, 8… 128.', w / 2, 270, p.muted, 12)
              text(ctx, '8 bits = 1 byte = 256 possible values (0–255). A 64-bit register holds numbers up to about 18 quintillion.', w / 2, 292, p.muted, 12)
              return
            }
            const hi = val >> 4
            const lo = val & 15
            ;[0, 1].forEach((k) => {
              const x1 = bitX(w, k * 4) - 32
              const x2 = bitX(w, k * 4 + 3) + 32
              ctx.strokeStyle = p.accent2
              ctx.lineWidth = 2
              rrect(ctx, x1, 84, x2 - x1, 96, 12)
              ctx.stroke()
              text(ctx, (k ? lo : hi).toString(16).toUpperCase(), (x1 + x2) / 2, 216, p.accent2, 34, 'center', 800)
            })
            mono(ctx, `0x${val.toString(16).toUpperCase().padStart(2, '0')} = ${val}`, w / 2, 262, p.text, 16)
            const hex = `#${val.toString(16).padStart(2, '0')}88cc`
            ctx.fillStyle = hex
            rrect(ctx, w / 2 - 160, 290, 60, 40, 8)
            ctx.fill()
            mono(ctx, `colour ${hex.toUpperCase()}: your byte is the red channel`, w / 2 - 90, 310, p.muted, 11, 'left')
            text(ctx, 'Hexadecimal: each group of 4 bits is one digit 0–9, A–F. Two hex digits = one byte.', w / 2, h - 30, p.muted, 11.5)
            return
          }
          if (mode === 'signed') {
            const cx = w * 0.3
            const cy = h / 2 + 10
            const R = Math.min(140, h * 0.38)
            const cur = Math.floor(lt * 1.5) % 16
            for (let i = 0; i < 16; i++) {
              const a = (i / 16) * Math.PI * 2 - Math.PI / 2
              const x = cx + Math.cos(a) * R
              const y = cy + Math.sin(a) * R
              const signed = i >= 8 ? i - 16 : i
              ctx.fillStyle = i === cur ? alpha(p.accent, 0.3) : signed < 0 ? alpha(p.bad, 0.12) : alpha(p.accent2, 0.12)
              ctx.beginPath()
              ctx.arc(x, y, 22, 0, Math.PI * 2)
              ctx.fill()
              mono(ctx, i.toString(2).padStart(4, '0'), x, y - 6, p.text, 10)
              mono(ctx, String(signed), x, y + 8, signed < 0 ? p.bad : p.accent2, 11)
            }
            text(ctx, '4-bit two’s complement', cx, cy - 8, p.text, 12, 'center', 750)
            text(ctx, '−8 … +7', cx, cy + 12, p.muted, 11)
            const rx = w * 0.6
            text(ctx, 'Negative numbers', rx, 60, p.text, 15, 'left', 750)
            ;['The top bit means −8 instead of +8.', 'So 1111 = −8 + 4 + 2 + 1 = −1.', '', 'To negate: flip every bit, then add 1.'].forEach((l, i) => text(ctx, l, rx, 92 + i * 20, p.muted, 11.5, 'left'))
            mono(ctx, ` 5 = 0101`, rx, 190, p.text, 13, 'left')
            mono(ctx, `flip → 1010`, rx, 212, p.text, 13, 'left')
            mono(ctx, ` +1 → 1011 = −5`, rx, 234, p.bad, 13, 'left')
            text(ctx, `Bonus: 5 + (−5) = 0101 + 1011 = 1 0000:`, rx, 276, p.muted, 11, 'left')
            text(ctx, 'the same adder circuit does subtraction.', rx, 294, p.muted, 11, 'left')
            return
          }
          if (mode === 'overflow') {
            const n = (250 + Math.floor(lt * 1.6)) % 256
            const b = bits(n, 8)
            b.forEach((v, i) => lamp(ctx, bitX(w, i), 110, 24, v, p))
            text(ctx, String(n), w / 2, 190, n < 10 ? p.bad : p.text, 44, 'center', 800)
            if (n < 10) text(ctx, '255 + 1 wrapped around to 0: overflow!', w / 2, 232, p.bad, 14, 'center', 750)
            const lines = [
              'A register has a fixed number of bits, so numbers silently wrap around.',
              'Signed 32-bit integers max out at 2,147,483,647. Unix time in signed 32-bit seconds overflows on 19 January 2038.',
              'In 1996 the Ariane 5 rocket was lost after a 64-bit float was converted into a 16-bit integer that overflowed.',
            ]
            lines.forEach((l, i) => text(ctx, l, w / 2, 280 + i * 22, p.muted, 11.5))
            return
          }
          // float
          const b = f32bits(fv)
          const cw = Math.min(24, (w - 60) / 32)
          const x0 = w / 2 - (cw * 32) / 2
          b.forEach((v, i) => {
            const col = i === 0 ? p.bad : i < 9 ? p.accent2 : p.accent
            ctx.fillStyle = v ? col : alpha(col, 0.12)
            ctx.fillRect(x0 + i * cw, 60, cw - 2, 34)
            mono(ctx, String(v), x0 + i * cw + cw / 2 - 1, 77, v ? (p.dark ? '#000' : '#fff') : p.muted, 11)
          })
          text(ctx, 'sign', x0 + cw / 2, 110, p.bad, 10.5, 'center', 700)
          text(ctx, 'exponent (8 bits)', x0 + cw * 5, 110, p.accent2, 10.5, 'center', 700)
          text(ctx, 'fraction / mantissa (23 bits)', x0 + cw * 20.5, 110, p.accent, 10.5, 'center', 700)
          const dv = new DataView(new ArrayBuffer(4))
          dv.setFloat32(0, fv)
          const u = dv.getUint32(0)
          const e = ((u >>> 23) & 255) - 127
          const m = 1 + (u & 0x7fffff) / 2 ** 23
          mono(ctx, `${(u >>> 31) ? '−' : '+'}${m.toFixed(7)} × 2^${e}`, w / 2, 150, p.text, 16)
          mono(ctx, `stored value: ${f32(fv).toPrecision(12)}`, w / 2, 182, f32(fv) === fv ? p.good : p.warn, 13)
          text(ctx, 'Floating point = scientific notation in base 2. Most decimals (like 0.1) cannot be stored exactly.', w / 2, 230, p.muted, 11.5)
          mono(ctx, `0.1 + 0.2 = ${0.1 + 0.2}   (64-bit double)`, w / 2, 270, p.bad, 14)
          text(ctx, 'That is why programs compare floats with a tolerance and use integers (cents) for money.', w / 2, 300, p.muted, 11.5)
        }}
      />
      {mode === 'float' && (
        <div className="border-t border-line px-4 py-4">
          <Slider label="Value to store as a 32-bit float" value={fv} min={-10} max={10} step={0.05} onChange={setFv} format={(v) => v.toFixed(2)} />
        </div>
      )}
    </div>
  )
}
