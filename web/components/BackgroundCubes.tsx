'use client'

import React, { useMemo } from 'react'

type Cube = {
  left: string
  top: string
  size: number
  duration: number
  delay: number
  z: number
}

// Lightweight 3D-looking cubes using CSS transforms (no extra deps)
export default function BackgroundCubes() {
  const cubes: Cube[] = useMemo(
    () => [
      { left: '5%', top: '10%', size: 28, duration: 18, delay: 0, z: -120 },
      { left: '18%', top: '70%', size: 36, duration: 22, delay: 1, z: -160 },
      { left: '28%', top: '35%', size: 20, duration: 16, delay: 0.6, z: -100 },
      { left: '40%', top: '15%', size: 32, duration: 20, delay: 1.2, z: -140 },
      { left: '52%', top: '62%', size: 26, duration: 19, delay: 0.4, z: -110 },
      { left: '63%', top: '28%', size: 22, duration: 17, delay: 0.2, z: -130 },
      { left: '72%', top: '78%', size: 34, duration: 23, delay: 0.8, z: -150 },
      { left: '82%', top: '18%', size: 24, duration: 18, delay: 0.5, z: -125 },
      { left: '10%', top: '85%', size: 22, duration: 21, delay: 1.1, z: -135 },
      { left: '88%', top: '55%', size: 28, duration: 20, delay: 0.9, z: -145 },
      { left: '33%', top: '82%', size: 18, duration: 17, delay: 0.3, z: -105 },
      { left: '58%', top: '8%', size: 20, duration: 19, delay: 0.7, z: -115 },
    ],
    []
  )

  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden opacity-40"
      aria-hidden="true"
    >
      <div
        className="absolute inset-0"
        style={{
          perspective: 800,
          transformStyle: 'preserve-3d',
          willChange: 'transform',
        }}
      >
        {cubes.map((c, idx) => (
          <Cube3D key={idx} {...c} />
        ))}
      </div>

      <style jsx global>{`
        @keyframes dv-cube-float {
          0% {
            transform: translateZ(var(--z)) rotateX(0deg) rotateY(0deg)
              translateY(0px);
          }
          50% {
            transform: translateZ(var(--z)) rotateX(15deg) rotateY(20deg)
              translateY(-10px);
          }
          100% {
            transform: translateZ(var(--z)) rotateX(0deg) rotateY(0deg)
              translateY(0px);
          }
        }
      `}</style>
    </div>
  )
}

function Cube3D({ left, top, size, duration, delay, z }: Cube) {
  const side = Math.max(16, Math.min(40, size))
  const color = 'rgba(16,185,129,0.15)' // primary with low opacity
  const edge = 'rgba(16,185,129,0.35)'

  return (
    <div
      className="absolute"
      style={{
        left,
        top,
        width: side,
        height: side,
        transformStyle: 'preserve-3d',
        animation: `dv-cube-float ${duration}s ease-in-out ${delay}s infinite`,
        // pass z via CSS variable to use in keyframes
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        '--z': `${z}px`,
      }}
    >
      {/* 6 faces */}
      <Face
        w={side}
        h={side}
        style={{ transform: `translateZ(${side / 2}px)` }}
        color={color}
        edge={edge}
      />
      <Face
        w={side}
        h={side}
        style={{ transform: `rotateY(180deg) translateZ(${side / 2}px)` }}
        color={color}
        edge={edge}
      />
      <Face
        w={side}
        h={side}
        style={{ transform: `rotateY(90deg) translateZ(${side / 2}px)` }}
        color={color}
        edge={edge}
      />
      <Face
        w={side}
        h={side}
        style={{ transform: `rotateY(-90deg) translateZ(${side / 2}px)` }}
        color={color}
        edge={edge}
      />
      <Face
        w={side}
        h={side}
        style={{ transform: `rotateX(90deg) translateZ(${side / 2}px)` }}
        color={color}
        edge={edge}
      />
      <Face
        w={side}
        h={side}
        style={{ transform: `rotateX(-90deg) translateZ(${side / 2}px)` }}
        color={color}
        edge={edge}
      />
    </div>
  )
}

function Face({
  w,
  h,
  style,
  color,
  edge,
}: {
  w: number
  h: number
  style?: React.CSSProperties
  color: string
  edge: string
}) {
  return (
    <div
      className="absolute"
      style={{
        width: w,
        height: h,
        background: `linear-gradient(135deg, ${color}, transparent)`,
        border: `1px solid ${edge}`,
        boxShadow: `0 0 20px ${color}`,
        ...style,
      }}
    />
  )
}



