'use client'

import React from 'react'

export default function Aurora() {
  return (
    <div className="pointer-events-none absolute inset-0 -z-20 overflow-hidden">
      <div className="aurora-blur" />
      <style jsx global>{`
        .aurora-blur {
          position: absolute;
          inset: -40%;
          background: radial-gradient(50% 50% at 50% 50%, rgba(16, 185, 129, 0.35) 0%, rgba(16, 185, 129, 0.0) 60%),
            radial-gradient(40% 40% at 70% 30%, rgba(59, 130, 246, 0.28) 0%, rgba(59, 130, 246, 0.0) 60%),
            radial-gradient(35% 35% at 30% 70%, rgba(168, 85, 247, 0.22) 0%, rgba(168, 85, 247, 0.0) 60%);
          filter: blur(60px);
          animation: aurora-move 18s ease-in-out infinite alternate;
        }
        @keyframes aurora-move {
          0% {
            transform: translate3d(-4%, -2%, 0) scale(1);
          }
          50% {
            transform: translate3d(3%, 2%, 0) scale(1.05);
          }
          100% {
            transform: translate3d(-2%, 4%, 0) scale(1);
          }
        }
      `}</style>
    </div>
  )
}



