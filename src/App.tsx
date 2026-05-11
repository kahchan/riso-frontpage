import { useEffect, useRef, useState } from 'react'
import './App.css'

const DESCRIPTORS = [
  'designer',
  'product person',
  'tinkerer',
] as const

// Same inks in both modes — blend mode does the work (screen on dark, multiply on light)
const PALETTE = ['#FF48B0', '#4169E1', '#FFE500'] as const

type PatternType = 'dot' | 'stripe'
interface DotCfg { size: number; fill: number }

const DOT_CONFIG: Record<string, DotCfg> = {
  '#FF48B0': { size: 2,   fill: 0.45 },
  '#4169E1': { size: 3,   fill: 0.40 },
  '#FFE500': { size: 1.5, fill: 0.50 },
}

// Returns background-image/size/position — apply to both layer and descriptor
function getPatternStyles(color: string, cfg: DotCfg, pattern: PatternType): React.CSSProperties {
  if (pattern === 'stripe') {
    const w = cfg.size
    return {
      backgroundImage: `repeating-linear-gradient(45deg, ${color} 0px, ${color} ${w}px, transparent ${w}px, transparent ${w * 2}px)`,
      backgroundSize: 'auto',
      backgroundPosition: '0 0',
    }
  }
  const r = +(cfg.size * cfg.fill).toFixed(1)
  const s = cfg.size
  return {
    backgroundImage: [
      `radial-gradient(circle, ${color} ${r}px, transparent ${r}px)`,
      `radial-gradient(circle, ${color} ${r}px, transparent ${r}px)`,
    ].join(', '),
    backgroundSize: `${s}px ${s}px`,
    backgroundPosition: `0 0, ${s / 2}px ${s / 2}px`,
  }
}

function rand(): number { return Math.random() * 6 - 3 }
function randDesc(): number { return Math.random() * 10 - 5 }

function pickTwo(palette: readonly string[]): [string, string] {
  const shuffled = [...palette].sort(() => Math.random() - 0.5)
  return [shuffled[0], shuffled[1]]
}

interface Offset { x: number; y: number }
interface Shadow {
  colors: [string, string]
  offsets: [Offset, Offset]
  descOffsets: [Offset, Offset]
  patterns: [PatternType, PatternType]
}

function makeShadow(palette: readonly string[]): Shadow {
  const stripeIdx = Math.random() < 0.5 ? 0 : 1
  const patterns: [PatternType, PatternType] = ['dot', 'dot']
  patterns[stripeIdx] = 'stripe'
  return {
    colors: pickTwo(palette),
    offsets: [{ x: rand(), y: rand() }, { x: rand(), y: rand() }],
    descOffsets: [{ x: randDesc(), y: randDesc() }, { x: randDesc(), y: randDesc() }],
    patterns,
  }
}

const TYPEWRITER_MS = 50

export default function App() {
  const [isLight, setIsLight] = useState(false)
  const [index, setIndex] = useState(0)
  const [displayedDesc, setDisplayedDesc] = useState(DESCRIPTORS[0] + '.')
  const [shadow, setShadow] = useState<Shadow>({
    colors: ['#FF48B0', '#4169E1'],
    offsets: [{ x: 3, y: -2 }, { x: -2, y: 3 }],
    descOffsets: [{ x: 8, y: -6 }, { x: -9, y: 7 }],
    patterns: ['stripe', 'dot'],
  })
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const isFirst = useRef(true)

  // Sync html + body class for CSS mode switch
  useEffect(() => {
    document.documentElement.classList.toggle('light', isLight)
    document.body.classList.toggle('light', isLight)
  }, [isLight])

  // Typewriter effect when descriptor changes
  useEffect(() => {
    if (isFirst.current) { isFirst.current = false; return }

    if (timerRef.current) clearInterval(timerRef.current)
    const target = DESCRIPTORS[index] + '.'
    let i = 1
    setDisplayedDesc(target[0])

    timerRef.current = setInterval(() => {
      i++
      setDisplayedDesc(target.slice(0, i))
      if (i >= target.length) {
        clearInterval(timerRef.current!)
        timerRef.current = null
      }
    }, TYPEWRITER_MS)

    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [index])

  function handleEnter() {
    setIndex(i => (i + 1) % DESCRIPTORS.length)
    setShadow(makeShadow(PALETTE))
  }

  function handleClick() {
    setIsLight(l => !l)
    setShadow(makeShadow(PALETTE))
  }

  const dotConfig = DOT_CONFIG

  // Period stays with static text registration, not the descriptor offset
  const typedWord = displayedDesc.endsWith('.') ? displayedDesc.slice(0, -1) : displayedDesc
  const typedPeriod = displayedDesc.endsWith('.') ? '.' : ''

  return (
    <>
      <svg className="riso-filters" aria-hidden="true">
        <defs>
          <filter id="riso-ink" x="-5%" y="-20%" width="110%" height="140%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="3" seed="7" stitchTiles="stitch" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="5" xChannelSelector="R" yChannelSelector="G" result="displaced" />
            <feGaussianBlur in="displaced" stdDeviation="0.6" />
          </filter>
          <filter id="riso-text" x="-2%" y="-10%" width="104%" height="120%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="11" stitchTiles="stitch" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.2" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>

      <header className="header" onClick={handleClick}>
        <div className="riso-wrapper" onMouseEnter={handleEnter}>
          {([0, 1] as const).map(i => {
            const color = shadow.colors[i]
            const cfg = dotConfig[color]
            const pattern = getPatternStyles(color, cfg, shadow.patterns[i])
            const { x: bx, y: by } = shadow.offsets[i]
            const { x: dx, y: dy } = shadow.descOffsets[i]
            return (
              <span
                key={i}
                className="shadow-layer"
                aria-hidden="true"
                style={{ transform: `translate(${bx}px, ${by}px)`, ...pattern }}
              >
                Kah is a{' '}
                <span
                  className="descriptor"
                  style={{
                    display: 'inline-block',
                    transform: `translate(${dx}px, ${dy}px)`,
                    ...pattern,
                    WebkitBackgroundClip: 'text',
                    backgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  {typedWord}
                </span>
                {typedPeriod}
              </span>
            )
          })}
          <h1 className="headline">
            Kah is a <span className="descriptor">{typedWord}</span>{typedPeriod}
          </h1>
        </div>
      </header>
    </>
  )
}
