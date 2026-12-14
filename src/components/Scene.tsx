import { useMemo } from 'react'

function rng(seed: number) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

interface Building {
  x: number
  w: number
  h: number
}

function makeSkyline(seed: number, from: number, to: number, minH: number, maxH: number, minW: number, maxW: number) {
  const r = rng(seed)
  const out: Building[] = []
  let x = from
  while (x < to) {
    const w = minW + r() * (maxW - minW)
    const h = minH + Math.pow(r(), 1.6) * (maxH - minH)
    out.push({ x, w, h })
    x += w + r() * 6
  }
  return out
}

function Frond({ rot, mirror }: { rot: number; mirror?: boolean }) {
  return (
    <path
      d="M0 0 C 50 -64 150 -66 215 20 C 150 -28 60 -26 0 8 Z"
      transform={`${mirror ? 'scale(-1 1) ' : ''}rotate(${rot})`}
      className="palm-frond"
    />
  )
}

function Palm({ x, y, scale, flip, delay }: { x: number; y: number; scale: number; flip?: boolean; delay: number }) {
  const rots = [-62, -38, -14, 10, 34]
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      <path d="M0 0 C 8 -140 -6 -260 22 -380 L 34 -378 C 10 -260 24 -140 18 0 Z" className="palm-trunk" />
      <g transform="translate(28 -380)" className="palm-crown" style={{ animationDelay: `${delay}s` }}>
        {rots.map((r) => (
          <Frond key={`r${r}`} rot={r} />
        ))}
        {rots.map((r) => (
          <Frond key={`l${r}`} rot={r} mirror />
        ))}
        <circle r="10" className="palm-trunk" />
      </g>
    </g>
  )
}

export function Scene() {
  const far = useMemo(() => makeSkyline(7, 0, 1600, 50, 150, 22, 46), [])
  const near = useMemo(() => makeSkyline(42, 140, 1460, 70, 240, 28, 62), [])
  const windows = useMemo(() => {
    const r = rng(99)
    const w: { x: number; y: number; c: number; d: number }[] = []
    near.forEach((b) => {
      const cols = Math.max(1, Math.floor(b.w / 12))
      const rows = Math.floor(b.h / 24)
      for (let i = 0; i < cols; i++)
        for (let j = 1; j < rows; j++)
          if (r() > 0.78) w.push({ x: b.x + 5 + i * 12, y: 640 - b.h + j * 24, c: r() > 0.5 ? 0 : 1, d: r() * 6 })
    })
    return w
  }, [near])

  const stars = useMemo(() => {
    const r = rng(5)
    return Array.from({ length: 70 }, () => ({ x: r() * 1600, y: r() * 360, s: 0.6 + r() * 1.4, d: r() * 5 }))
  }, [])

  const ripples = useMemo(() => {
    const r = rng(21)
    return Array.from({ length: 22 }, (_, i) => ({
      y: 664 + i * 11 + r() * 4,
      w: 80 + (i / 22) * 520 + r() * 60,
      d: r() * 6,
    }))
  }, [])

  return (
    <svg className="scene" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="sunfill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd37a" />
          <stop offset="0.45" stopColor="#ff8a5c" />
          <stop offset="1" stopColor="#ff3d7f" />
        </linearGradient>
        <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ff8a5c" stopOpacity="0.55" />
          <stop offset="0.55" stopColor="#ff3d7f" stopOpacity="0.18" />
          <stop offset="1" stopColor="#ff3d7f" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff7a5a" stopOpacity="0.55" />
          <stop offset="0.12" stopColor="#12506a" />
          <stop offset="1" stopColor="#051523" />
        </linearGradient>
        <mask id="sunstripes">
          <rect width="1600" height="900" fill="#fff" />
          {Array.from({ length: 8 }, (_, i) => (
            <rect key={i} x="560" width="480" y={528 + i * 20 + i * i * 0.9} height={2 + i * 1.6} fill="#000" />
          ))}
        </mask>
        <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#06121f" stopOpacity="0" />
          <stop offset="1" stopColor="#06121f" stopOpacity="1" />
        </linearGradient>
      </defs>

      {stars.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.s} className="star" style={{ animationDelay: `${s.d}s` }} />
      ))}

      <circle cx="800" cy="500" r="420" fill="url(#glow)" className="sun-glow" />
      <g className="sun">
        <circle cx="800" cy="520" r="190" fill="url(#sunfill)" mask="url(#sunstripes)" />
      </g>

      <g fill="#0d3a52" opacity="0.8">
        {far.map((b, i) => (
          <rect key={i} x={b.x} y={640 - b.h} width={b.w} height={b.h} />
        ))}
      </g>
      <g fill="#071a2b">
        {near.map((b, i) => (
          <rect key={i} x={b.x} y={640 - b.h} width={b.w} height={b.h} />
        ))}
        <rect x="0" y="636" width="1600" height="8" />
      </g>
      <g>
        {windows.map((w, i) => (
          <rect
            key={i}
            x={w.x}
            y={w.y}
            width="5"
            height="8"
            className={w.c ? 'win win-a' : 'win win-b'}
            style={{ animationDelay: `${w.d}s` }}
          />
        ))}
      </g>

      <rect x="0" y="640" width="1600" height="260" fill="url(#sea)" />
      <g className="sun-reflect">
        {ripples.map((r, i) => (
          <rect
            key={i}
            x={800 - r.w / 2}
            y={r.y}
            width={r.w}
            height={2 + i * 0.12}
            rx="1"
            className="ripple"
            style={{ animationDelay: `${r.d}s` }}
          />
        ))}
      </g>
      <rect x="0" y="780" width="1600" height="120" fill="url(#fade)" />

      <Palm x={170} y={900} scale={1.15} delay={0} />
      <Palm x={330} y={920} scale={0.75} flip delay={1.4} />
      <Palm x={1450} y={900} scale={1.25} flip delay={0.7} />
      <Palm x={1290} y={925} scale={0.7} delay={2.1} />
    </svg>
  )
}
