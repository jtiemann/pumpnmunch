import React, { useEffect, useRef, useState } from 'react';
import { Gauge, Maximize2, Pause, Play, Video } from 'lucide-react';
import { studioAudio } from '../engine/audioEngine';

interface ExerciseVideoPlayerProps {
  src: string;
  title: string;
  subtitle?: string;
  badgeText?: string;
  compact?: boolean;
}

export const ExerciseVideoPlayer: React.FC<ExerciseVideoPlayerProps> = ({
  src,
  title,
  subtitle,
  badgeText = 'Real Form Demo',
  compact = false,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [paused, setPaused] = useState(false);
  const [slowMo, setSlowMo] = useState(false);

  // Reset playback cleanly whenever the exercise or joint-safe swap video changes
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.playbackRate = slowMo ? 0.65 : 1.0;
    if (!paused) {
      vid.play().catch(() => {});
    }
  }, [src, slowMo, paused]);

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    studioAudio.playSoftClick();
    if (vid.paused) {
      vid.play().catch(() => {});
      setPaused(false);
    } else {
      vid.pause();
      setPaused(true);
    }
  };

  const toggleSlowMo = () => {
    studioAudio.playSoftClick();
    setSlowMo((s) => !s);
  };

  const handleFullscreen = () => {
    const el = wrapRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
  };

  return (
    <div
      ref={wrapRef}
      className="group relative w-full overflow-hidden rounded-2xl border border-amber-200/20 bg-black shadow-xl"
    >
      <div
        className={`relative w-full bg-black ${
          compact ? 'aspect-[16/9] max-h-56' : 'aspect-[16/9] max-h-72'
        }`}
      >
        <video
          key={src}
          ref={videoRef}
          src={src}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          className="h-full w-full object-cover"
          style={{
            filter: 'contrast(1.03) saturate(1.05)',
          }}
        />

        {/* Subtle bottom gradient for crisp label readability */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/35" />

        {/* Top Badge & Controls */}
        <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-black/65 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-200 backdrop-blur-md ring-1 ring-white/15">
            <Video className="h-3 w-3 text-amber-300" />
            <span>{badgeText}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleSlowMo}
              className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold backdrop-blur-md ring-1 transition ${
                slowMo
                  ? 'bg-teal-400 text-stone-950 ring-teal-300'
                  : 'bg-black/65 text-stone-100 ring-white/15 hover:bg-black/85'
              }`}
              title="Toggle 0.65x slow-motion form study"
            >
              <Gauge className="h-3 w-3" />
              <span>{slowMo ? '0.65× Slow-Mo' : '1× Speed'}</span>
            </button>

            <button
              type="button"
              onClick={togglePlay}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-black/65 text-stone-100 backdrop-blur-md ring-1 ring-white/15 transition hover:bg-black/85"
              title={paused ? 'Play form video' : 'Pause form video'}
            >
              {paused ? (
                <Play className="h-3.5 w-3.5" />
              ) : (
                <Pause className="h-3.5 w-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={handleFullscreen}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-black/65 text-stone-100 backdrop-blur-md ring-1 ring-white/15 transition hover:bg-black/85"
              title="Watch exercise demo fullscreen"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Bottom Caption */}
        <div className="pointer-events-none absolute bottom-2.5 left-3 right-3 flex items-end justify-between gap-2">
          <div className="min-w-0">
            <div className="truncate text-xs font-bold text-white drop-shadow">
              {title}
            </div>
            {subtitle && (
              <div className="truncate text-[11px] text-stone-200/90 drop-shadow">
                {subtitle}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
