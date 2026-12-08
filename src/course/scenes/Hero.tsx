import { Canvas, rrect, text, mono, glowDot } from '../../kit/Canvas'
import type { SceneProps } from '../../kit/types'
import { alpha } from '../hw'

/** A stylised processor die: four cores, shared cache, memory controller, a ticking clock and data streaming through. */
export default function Hero(_: SceneProps) {
  return (
    <Canvas
      height={330}
      label="Animated processor die with four cores, a shared cache and data moving between them in time with a clock signal"
      draw={({ ctx, w, h, t, p }) => {
        const dw = Math.min(w * 0.62, 520)
        const dx = 16
        const dy = 20
        const dh = h - 40
        ctx.fillStyle = p.surface2
        ctx.strokeStyle = p.border
        ctx.lineWidth = 2
        rrect(ctx, dx, dy, dw, dh, 14)
        ctx.fill()
        ctx.stroke()
        for (let i = 0; i < 18; i++) {
          ctx.fillStyle = alpha(p.muted, 0.4)
          ctx.fillRect(dx + 20 + i * ((dw - 40) / 18), dy - 6, 6, 6)
          ctx.fillRect(dx + 20 + i * ((dw - 40) / 18), dy + dh, 6, 6)
        }
        const cw = (dw - 50) / 2
        const ch = (dh - 110) / 2
        const tick = Math.floor(t * 4)
        for (let c = 0; c < 4; c++) {
          const x = dx + 16 + (c % 2) * (cw + 18)
          const y = dy + 16 + Math.floor(c / 2) * (ch + 12)
          const busy = (tick + c * 3) % 5 !== 0
          ctx.fillStyle = alpha(p.accent, busy ? 0.22 : 0.08)
          ctx.strokeStyle = busy ? p.accent : p.border
          rrect(ctx, x, y, cw, ch, 10)
          ctx.fill()
          ctx.stroke()
          text(ctx, `core ${c}`, x + 12, y + 16, p.text, 11, 'left', 700)
          for (let k = 0; k < 5; k++) {
            const on = (tick + k + c) % 5 === 0
            ctx.fillStyle = on ? p.accent : alpha(p.muted, 0.25)
            rrect(ctx, x + 12 + k * ((cw - 24) / 5), y + ch - 22, (cw - 24) / 5 - 4, 12, 3)
            ctx.fill()
          }
          mono(ctx, ['IF', 'ID', 'EX', 'MEM', 'WB'][(tick + c) % 5], x + cw - 14, y + 16, p.muted, 10, 'right')
        }
        const ly = dy + 16 + 2 * (ch + 12)
        ctx.fillStyle = alpha(p.accent2, 0.18)
        ctx.strokeStyle = p.accent2
        rrect(ctx, dx + 16, ly, dw - 32, 38, 8)
        ctx.fill()
        ctx.stroke()
        text(ctx, 'shared L3 cache', dx + dw / 2, ly + 19, p.text, 11, 'center', 700)
        for (let c = 0; c < 4; c++) {
          const x = dx + 16 + (c % 2) * (cw + 18) + cw / 2
          const f = (t * 0.9 + c * 0.27) % 1
          const y0 = dy + 16 + Math.floor(c / 2) * (ch + 12) + ch
          glowDot(ctx, x + (c % 2 ? 10 : -10), y0 + (ly - y0) * f, 3, p.accent2)
        }
        const kx = dx + dw + 30
        const kw = w - kx - 16
        if (kw > 120) {
          text(ctx, 'clock', kx, 50, p.muted, 11, 'left', 700)
          ctx.strokeStyle = p.warn
          ctx.lineWidth = 2.5
          ctx.beginPath()
          for (let s = 0; s <= 200; s++) {
            const x = kx + (s / 200) * kw
            const v = Math.floor(((s / 200) * 6 + t * 4) % 2)
            if (s) ctx.lineTo(x, 90 - v * 26)
            else ctx.moveTo(x, 90 - v * 26)
          }
          ctx.stroke()
          mono(ctx, `cycle ${tick}`, kx, 120, p.text, 12, 'left')
          text(ctx, '4 GHz = 4 billion', kx, 160, p.muted, 11, 'left')
          text(ctx, 'ticks per second', kx, 178, p.muted, 11, 'left')
          const bits = (tick * 2654435761) >>> 0
          mono(ctx, bits.toString(2).padStart(32, '0').slice(0, 16), kx, 220, p.accent, 11, 'left')
          mono(ctx, bits.toString(2).padStart(32, '0').slice(16), kx, 238, p.accent, 11, 'left')
        }
      }}
    />
  )
}
