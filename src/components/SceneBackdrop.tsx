import React, { useEffect, useState } from 'react';
import type { ActId } from '../engine/types';

interface SceneBackdropProps {
  act: ActId;
}

const SCENE_CONFIG: Record<
  ActId,
  {
    src: string;
    objectPosition: string;
    extraScale: string;
    tint: string;
    label: string;
  }
> = {
  lobby: {
    src: '/assets/scene-lobby.jpg',
    objectPosition: 'center center',
    extraScale: 'scale-105',
    tint: 'from-stone-950/45 via-stone-950/20 to-stone-950/60',
    label: 'Sunlit Reception & Check-In',
  },
  warmup: {
    src: '/assets/scene-turf.jpg',
    objectPosition: 'center center',
    extraScale: 'scale-105',
    tint: 'from-stone-950/45 via-emerald-950/15 to-stone-950/60',
    label: 'Mobility & Warm-Up Turf',
  },
  circuit: {
    src: '/assets/scene-pods.jpg',
    objectPosition: 'center center',
    extraScale: 'scale-105',
    tint: 'from-stone-950/45 via-stone-950/20 to-stone-950/62',
    label: 'Functional Pump Pods',
  },
  milestone: {
    src: '/assets/scene-pods.jpg',
    objectPosition: 'right center',
    extraScale: 'scale-110',
    tint: 'from-stone-950/55 via-amber-950/25 to-stone-950/68',
    label: 'Studio Milestone & Squad Wall',
  },
  munchbar: {
    // Framed on the sunlit brass espresso & bistro counter on the right side of the studio
    src: '/assets/scene-lobby.jpg',
    objectPosition: '88% 45%',
    extraScale: 'scale-125',
    tint: 'from-stone-950/45 via-amber-950/20 to-stone-950/62',
    label: 'The Munch Bar & Bistro Lounge',
  },
};

export const SceneBackdrop: React.FC<SceneBackdropProps> = ({ act }) => {
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const config = SCENE_CONFIG[act];

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * -14;
      const ny = (e.clientY / window.innerHeight - 0.5) * -10;
      setParallax({ x: nx, y: ny });
    };
    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMove);
  }, []);

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-stone-950">
      <div
        className="absolute inset-0 transition-transform duration-700 ease-out will-change-transform"
        style={{
          transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0)`,
        }}
      >
        <img
          key={act}
          src={config.src}
          alt={config.label}
          className={`h-full w-full object-cover cinema-ken-burns transition-opacity duration-700 ${config.extraScale}`}
          style={{ objectPosition: config.objectPosition }}
        />
      </div>

      {/* Warm cinema vignette + readability gradient */}
      <div className={`absolute inset-0 bg-gradient-to-b ${config.tint}`} />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(251, 191, 36, 0.08) 0%, rgba(12, 10, 9, 0.34) 85%)',
        }}
      />
    </div>
  );
};
