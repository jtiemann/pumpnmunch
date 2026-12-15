import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Pause,
  Play,
  Sparkles,
  Wind,
} from 'lucide-react';
import type { MemberProfile } from '../engine/types';
import { COACHES, MENTORS } from '../engine/cast';
import { WARMUP_MOVES } from '../engine/exercises';
import { studioAudio } from '../engine/audioEngine';
import { AvatarPortrait } from './AvatarPortrait';
import { ExerciseVideoPlayer } from './ExerciseVideoPlayer';

interface ActWarmupProps {
  profile: MemberProfile;
  onAwardWarmupPoints: (label: string, points: number) => void;
  onUnlockLongevityMultiplier: () => void;
  onCompleteWarmup: () => void;
}

const FOLLOW_ALONG_SECONDS = 20;

export const ActWarmup: React.FC<ActWarmupProps> = ({
  profile,
  onAwardWarmupPoints,
  onUnlockLongevityMultiplier,
  onCompleteWarmup,
}) => {
  const coach = COACHES.bob;
  const mentor = MENTORS[profile.mentorId];
  const isFollowAlong = profile.followAlongMode;

  const [moveIdx, setMoveIdx] = useState(0);
  const [holding, setHolding] = useState(false);
  const [handsFreeRunning, setHandsFreeRunning] = useState(false);
  const [progress, setProgress] = useState(0); // 0..1
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [coachLine, setCoachLine] = useState(
    `Welcome to the turf, ${profile.name || 'friend'}! Let’s warm up your joints first—finish all 3 moves and you lock in a 1.25× Longevity Multiplier for the entire circuit.`
  );
  const [floatBurst, setFloatBurst] = useState<string | null>(null);

  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const completedRef = useRef(false);
  const lastBreathStepRef = useRef(-1);

  const currentMove = WARMUP_MOVES[moveIdx];
  const allDone = completedIds.length === WARMUP_MOVES.length;
  const targetDuration = isFollowAlong
    ? FOLLOW_ALONG_SECONDS
    : currentMove.holdSeconds;

  const completeCurrentMove = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    setHandsFreeRunning(false);
    setHolding(false);
    setProgress(1);

    studioAudio.playBreathChime();
    onAwardWarmupPoints(currentMove.name, currentMove.points);
    setFloatBurst(`+${currentMove.points} WARM-UP PTS!`);
    setTimeout(() => setFloatBurst(null), 1200);

    const callout =
      coach.perfectCallouts[moveIdx % coach.perfectCallouts.length];
    setCoachLine(callout);

    setCompletedIds((ids) => {
      const updated = ids.includes(currentMove.id)
        ? ids
        : [...ids, currentMove.id];
      if (updated.length === WARMUP_MOVES.length) {
        onUnlockLongevityMultiplier();
        setTimeout(() => studioAudio.playCelebration(), 220);
      }
      return updated;
    });

    if (moveIdx < WARMUP_MOVES.length - 1) {
      setTimeout(() => {
        setMoveIdx((i) => i + 1);
      }, 900);
    }
  };

  useEffect(() => {
    completedRef.current = false;
    lastBreathStepRef.current = -1;
    setProgress(0);
    setHolding(false);
    setHandsFreeRunning(false);
    const mv = WARMUP_MOVES[moveIdx];
    if (mv) {
      studioAudio.speak(`${mv.name}. ${mv.cue}`, 'bob');
    }
    return () => studioAudio.stopSpeech();
  }, [moveIdx, isFollowAlong]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !e.repeat && !allDone) {
        e.preventDefault();
        if (isFollowAlong) {
          studioAudio.playSoftClick();
          setHandsFreeRunning((r) => !r);
        } else {
          setHolding(true);
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !isFollowAlong) {
        e.preventDefault();
        setHolding(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [allDone, isFollowAlong]);

  useEffect(() => {
    if (allDone) return;

    const tick = (now: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = now;
      const dt = Math.min(0.08, (now - lastTimeRef.current) / 1000);
      lastTimeRef.current = now;

      setProgress((prev) => {
        if (completedRef.current) return 1;
        const speed = 1 / targetDuration;
        const active = isFollowAlong ? handsFreeRunning : holding;

        let next = prev;
        if (active) {
          next = Math.min(1, prev + dt * speed);
        } else if (!isFollowAlong) {
          next = Math.max(0, prev - dt * 0.45);
        }

        if (isFollowAlong && active) {
          const elapsed = next * FOLLOW_ALONG_SECONDS;
          const breathStep = Math.floor(elapsed / 4);
          if (breathStep > lastBreathStepRef.current && next < 1) {
            lastBreathStepRef.current = breathStep;
            studioAudio.playCadenceTick();
          }
        }

        if (next >= 1 && !completedRef.current) {
          completeCurrentMove();
        }
        return next;
      });

      rafRef.current = requestAnimationFrame(tick);
    };

    lastTimeRef.current = 0;
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  });

  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  const elapsedSec = progress * FOLLOW_ALONG_SECONDS;
  const remainingSec = Math.max(0, Math.ceil(FOLLOW_ALONG_SECONDS - elapsedSec));
  const breathCue =
    Math.floor(elapsedSec / 4) % 2 === 0
      ? 'Slow Inhale (4s)'
      : 'Long Exhale (4s)';

  return (
    <div className="mx-auto grid w-full max-w-5xl gap-6 px-4 pb-12 pt-5 sm:px-6 lg:grid-cols-12">
      {/* Left: Coach Bob & Mentor Guidance */}
      <div className="space-y-4 lg:col-span-5">
        <div className="glass-panel rounded-3xl p-6">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-200">
              <Wind className="h-3.5 w-3.5" />
              <span>Act 2 of 5 • Warm-Up &amp; Mobility Turf</span>
            </div>
            {isFollowAlong && (
              <span className="inline-flex items-center gap-1 rounded-full border border-teal-400/40 bg-teal-500/20 px-2.5 py-1 text-[11px] font-bold text-teal-200">
                <Activity className="h-3 w-3" />
                Follow-Along
              </span>
            )}
          </div>

          <div className="mt-4 flex items-center gap-4">
            <AvatarPortrait
              src={coach.portrait}
              name={coach.name}
              role="coach"
              size="lg"
              ringColor="ring-emerald-400/75"
            />
            <div>
              <h2 className="font-display text-2xl font-semibold text-amber-50">
                {coach.name}
              </h2>
              <p className="text-xs font-semibold text-emerald-300">
                {coach.title}
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-emerald-400/25 bg-stone-900/70 p-4 text-sm leading-relaxed text-stone-100">
            “{coachLine}”
          </div>

          {/* 3-Move Progress Checklist */}
          <div className="mt-5 space-y-2">
            {WARMUP_MOVES.map((m, idx) => {
              const done = completedIds.includes(m.id);
              const active = idx === moveIdx && !allDone;
              return (
                <div
                  key={m.id}
                  className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs transition ${
                    done
                      ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-100'
                      : active
                        ? 'border-amber-400/50 bg-amber-500/15 text-amber-100'
                        : 'border-stone-700/60 bg-stone-900/50 text-stone-400'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2
                      className={`h-4 w-4 ${
                        done
                          ? 'text-emerald-300'
                          : active
                            ? 'text-amber-300'
                            : 'text-stone-600'
                      }`}
                    />
                    <div>
                      <div className="font-bold">{m.name}</div>
                      <div className="text-[11px] opacity-80">
                        {m.targetArea}
                      </div>
                    </div>
                  </div>
                  <span className="font-bold">+{m.points} pts</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Peer Mentor Tip */}
        <div className="glass-panel flex items-start gap-3.5 rounded-3xl p-4">
          <AvatarPortrait
            src={mentor.portrait}
            name={mentor.name}
            role="mentor"
            size="md"
            ringColor="ring-emerald-400/60"
          />
          <div>
            <div className="text-xs font-bold text-emerald-300">
              {mentor.name} (Peer Mentor)
            </div>
            <p className="mt-1 text-xs leading-relaxed text-stone-200">
              “{mentor.warmupTip}”
            </p>
          </div>
        </div>
      </div>

      {/* Right: Interactive Breathing & Hold Ring */}
      <div className="glass-panel relative flex flex-col items-center justify-center rounded-3xl p-7 text-center sm:p-10 lg:col-span-7">
        {floatBurst && (
          <div className="animate-float-points pointer-events-none absolute left-1/2 top-16 z-20 rounded-full bg-emerald-400 px-4 py-1.5 text-sm font-extrabold text-stone-950 shadow-lg">
            {floatBurst}
          </div>
        )}

        {!allDone ? (
          <>
            <span className="text-xs font-bold uppercase tracking-widest text-amber-300">
              Mobility Move {moveIdx + 1} of {WARMUP_MOVES.length}
              {isFollowAlong ? ' • Real-Time 20s Guided Stretch' : ''}
            </span>
            <h3 className="mt-1 font-display text-2xl font-semibold text-white sm:text-3xl">
              {currentMove.name}
            </h3>
            <p className="mt-2 max-w-md text-sm text-stone-300">
              {currentMove.cue}
            </p>

            {/* Real Live-Action Warm-Up Form Video */}
            <div className="mt-5 w-full max-w-lg">
              <ExerciseVideoPlayer
                src={currentMove.videoSrc}
                title={currentMove.name}
                subtitle={currentMove.videoLabel}
                badgeText="Warm-Up Form Video"
                compact
              />
            </div>

            {/* Interactive SVG Breathing Ring */}
            <div className="relative my-5 flex items-center justify-center">
              <div
                className="absolute rounded-full bg-emerald-400/15 blur-2xl transition-all duration-150"
                style={{
                  width: `${170 + progress * 90}px`,
                  height: `${170 + progress * 90}px`,
                  opacity: holding || handsFreeRunning ? 0.85 : 0.3,
                }}
              />
              <svg className="h-56 w-56 -rotate-90" viewBox="0 0 200 200">
                <circle
                  cx="100"
                  cy="100"
                  r={radius}
                  fill="none"
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth="12"
                />
                <circle
                  cx="100"
                  cy="100"
                  r={radius}
                  fill="none"
                  stroke="url(#warmupGrad)"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-[stroke-dashoffset] duration-75"
                />
                <defs>
                  <linearGradient id="warmupGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#34d399" />
                    <stop offset="100%" stopColor="#fbbf24" />
                  </linearGradient>
                </defs>
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display text-4xl font-bold tabular-nums text-amber-50">
                  {isFollowAlong ? `${remainingSec}s` : `${Math.round(progress * 100)}%`}
                </span>
                <span className="mt-1 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                  {isFollowAlong
                    ? handsFreeRunning
                      ? breathCue
                      : 'Stand Up & Ready'
                    : holding
                      ? 'Inhale • Open Up'
                      : 'Press & Hold'}
                </span>
              </div>
            </div>

            {isFollowAlong ? (
              <div className="flex w-full max-w-sm flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    studioAudio.playSoftClick();
                    setHandsFreeRunning((r) => !r);
                  }}
                  className={`flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-4 text-base font-extrabold transition ${
                    handsFreeRunning
                      ? 'bg-amber-400 text-stone-950 shadow-lg'
                      : 'bg-gradient-to-r from-teal-400 to-emerald-400 text-stone-950 shadow-xl hover:brightness-105'
                  }`}
                >
                  {handsFreeRunning ? (
                    <>
                      <Pause className="h-5 w-5" />
                      <span>Pause Guided Stretch</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-5 w-5" />
                      <span>
                        {progress > 0
                          ? 'Resume Guided Stretch'
                          : 'Start Hands-Free 20s Stretch (Space)'}
                      </span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={completeCurrentMove}
                  className="text-xs font-semibold text-stone-400 underline-offset-4 transition hover:text-amber-200 hover:underline"
                >
                  Finished early? Complete this stretch now →
                </button>
              </div>
            ) : (
              <button
                type="button"
                onMouseDown={() => setHolding(true)}
                onMouseUp={() => setHolding(false)}
                onMouseLeave={() => setHolding(false)}
                onTouchStart={(e) => {
                  e.preventDefault();
                  setHolding(true);
                }}
                onTouchEnd={() => setHolding(false)}
                className={`w-full max-w-sm select-none rounded-2xl px-6 py-4 text-base font-extrabold transition ${
                  holding
                    ? 'scale-[0.98] bg-emerald-400 text-stone-950 shadow-lg shadow-emerald-500/30'
                    : 'bg-gradient-to-r from-emerald-400 to-teal-300 text-stone-950 shadow-xl shadow-emerald-950/50 hover:brightness-105'
                }`}
              >
                {holding
                  ? 'Holding Mobility Stretch...'
                  : 'HOLD TO BREATHE & STRETCH (or Spacebar)'}
              </button>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center py-6">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-400/20 ring-2 ring-emerald-400">
              <Sparkles className="h-10 w-10 text-emerald-300" />
            </div>
            <span className="mt-4 rounded-full bg-emerald-500/20 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-emerald-200">
              1.25× Longevity Multiplier Unlocked!
            </span>
            <h3 className="mt-3 font-display text-3xl font-semibold text-amber-50">
              Joints Warm. Mind Clear.
            </h3>
            <p className="mt-2 max-w-md text-sm text-stone-200">
              Coach Bob gives you a nod—every single rep on the Pump Pods now earns{' '}
              <strong className="text-emerald-300">25% bonus Pump Points</strong>.
              Coach Jon, Coach Josh, and Coach Larry are waving your pod over!
            </p>
            <button
              type="button"
              onClick={() => {
                studioAudio.playSoftClick();
                onCompleteWarmup();
              }}
              className="pulse-ring-amber mt-7 flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 px-8 py-4 text-base font-extrabold text-stone-950 shadow-xl transition hover:brightness-105"
            >
              <span>Step Onto the Pump Pods Floor</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
