import React from 'react';
import {
  Activity,
  AudioLines,
  Flame,
  Heart,
  Radio,
  Sparkles,
  Users,
  Video,
  Volume2,
  VolumeX,
  UtensilsCrossed,
} from 'lucide-react';
import type { ActId, MemberProfile, SessionStats } from '../engine/types';
import { MENTORS } from '../engine/cast';
import { getAvailableCredits } from '../engine/studioState';
import { AvatarPortrait } from './AvatarPortrait';

interface StudioHUDProps {
  mode: 'member' | 'living';
  onChangeMode: (mode: 'member' | 'living') => void;
  act: ActId;
  profile: MemberProfile;
  stats: SessionStats;
  muted: boolean;
  voiceEnabled: boolean;
  onToggleMute: () => void;
  onToggleVoice: () => void;
  onToggleFollowAlong: () => void;
  onOpenCast: () => void;
  onOpenExerciseLibrary: () => void;
  onJumpAct?: (act: ActId) => void;
}

const STEPS: { id: ActId; label: string; short: string }[] = [
  { id: 'lobby', label: 'Lobby', short: '1' },
  { id: 'warmup', label: 'Warm-Up Turf', short: '2' },
  { id: 'circuit', label: 'Pump Pods', short: '3' },
  { id: 'milestone', label: 'Squad Wall', short: '4' },
  { id: 'munchbar', label: 'Munch Bar', short: '5' },
];

export const StudioHUD: React.FC<StudioHUDProps> = ({
  mode,
  onChangeMode,
  act,
  profile,
  stats,
  muted,
  voiceEnabled,
  onToggleMute,
  onToggleVoice,
  onToggleFollowAlong,
  onOpenCast,
  onOpenExerciseLibrary,
}) => {
  const mentor = MENTORS[profile.mentorId];
  const credits = getAvailableCredits(stats);
  const currentIndex = STEPS.findIndex((s) => s.id === act);

  return (
    <header className="sticky top-0 z-30 w-full px-4 pt-3 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 rounded-2xl glass-panel px-4 py-2.5">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 text-stone-950 shadow-lg shadow-amber-500/20">
            <UtensilsCrossed className="h-5 w-5 stroke-[2.4]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-lg font-semibold tracking-tight text-amber-50">
                PumpNMunch
              </span>
              <span className="hidden rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300 sm:inline-block">
                40+ Club
              </span>
            </div>
            <p className="text-[11px] text-stone-300/80">
              Move Well. Earn Your Bite.
            </p>
          </div>
        </div>

        {/* Mode Switcher + 5-Act Stepper */}
        <div className="flex items-center gap-2.5">
          <div className="flex items-center rounded-full border border-stone-700/80 bg-stone-900/80 p-0.5">
            <button
              type="button"
              onClick={() => onChangeMode('member')}
              className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                mode === 'member'
                  ? 'bg-amber-400 text-stone-950 shadow'
                  : 'text-stone-300 hover:text-white'
              }`}
            >
              My Session
            </button>
            <button
              type="button"
              onClick={() => onChangeMode('living')}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition ${
                mode === 'living'
                  ? 'bg-emerald-400 text-stone-950 shadow'
                  : 'text-stone-300 hover:text-white'
              }`}
            >
              <Radio className="h-3 w-3" />
              <span>Live Studio</span>
            </button>
          </div>

          {mode === 'member' && (
            <nav
              aria-label="Session progress"
              className="hidden items-center gap-1 xl:flex"
            >
              {STEPS.map((step, idx) => {
                const isActive = step.id === act;
                const isDone = idx < currentIndex;
                return (
                  <div
                    key={step.id}
                    className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-all ${
                      isActive
                        ? 'bg-amber-400/20 text-amber-200 ring-1 ring-amber-400/40'
                        : isDone
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'text-stone-400'
                    }`}
                  >
                    <span
                      className={`flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold ${
                        isActive
                          ? 'bg-amber-400 text-stone-950'
                          : isDone
                            ? 'bg-emerald-400 text-stone-950'
                            : 'bg-stone-700 text-stone-300'
                      }`}
                    >
                      {isDone ? '✓' : step.short}
                    </span>
                    <span>{step.label}</span>
                  </div>
                );
              })}
            </nav>
          )}
        </div>

        {/* Right Controls: Points, Multiplier, Mentor, Cast & Sound */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {stats.longevityMultiplier > 1 && (
            <div
              className="hidden items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/20 px-2.5 py-1 text-xs font-bold text-emerald-200 sm:flex"
              title="Unlocked by completing Coach Bob's Warm-Up Turf!"
            >
              <Sparkles className="h-3.5 w-3.5 text-emerald-300" />
              <span>{stats.longevityMultiplier}× Longevity</span>
            </div>
          )}

          {/* Pump Points Pill */}
          <div className="flex items-center gap-2 rounded-full border border-amber-400/35 bg-amber-500/15 px-3.5 py-1.5 shadow-inner">
            <Flame className="h-4 w-4 text-amber-400" />
            <div className="flex items-baseline gap-1">
              <span className="text-base font-extrabold tabular-nums text-amber-200">
                {credits}
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-wide text-amber-200/75">
                pts
              </span>
            </div>
          </div>

          {/* Mentor Buddy Mini Pill */}
          {act !== 'lobby' && (
            <button
              onClick={onOpenCast}
              className="hidden items-center gap-2 rounded-full glass-pill py-1 pl-1 pr-3 text-left transition hover:border-amber-300/40 md:flex"
              title={`Your Peer Mentor: ${mentor.name}`}
            >
              <AvatarPortrait
                src={mentor.portrait}
                name={mentor.name}
                role="mentor"
                size="sm"
                ringColor="ring-emerald-400/60"
                className="!h-7 !w-7"
              />
              <div className="leading-tight">
                <div className="text-[11px] font-semibold text-stone-100">
                  {mentor.name}
                </div>
                <div className="flex items-center gap-0.5 text-[10px] text-rose-300">
                  <Heart className="h-2.5 w-2.5 fill-rose-400 text-rose-400" />
                  <span>Bond Lv.{stats.mentorBondLevel}</span>
                </div>
              </div>
            </button>
          )}

          {/* Follow-Along Toggle Pill */}
          <button
            type="button"
            onClick={onToggleFollowAlong}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              profile.followAlongMode
                ? 'border border-teal-300/60 bg-teal-500/25 text-teal-100 shadow-sm shadow-teal-500/20'
                : 'glass-pill text-stone-300 hover:border-teal-300/40 hover:text-teal-100'
            }`}
            title="Toggle Real-World Follow-Along Mode (hands-free real-time timers so you can move along)"
          >
            <Activity
              className={`h-3.5 w-3.5 ${
                profile.followAlongMode ? 'text-teal-300' : 'text-stone-400'
              }`}
            />
            <span className="hidden md:inline">
              {profile.followAlongMode ? 'Follow-Along ON' : 'Follow-Along'}
            </span>
          </button>

          {/* Exercise Video Library */}
          <button
            type="button"
            onClick={onOpenExerciseLibrary}
            className="flex items-center gap-1.5 rounded-full glass-pill px-3 py-1.5 text-xs font-semibold text-stone-200 transition hover:border-amber-300/40 hover:text-amber-100"
            title="Watch real HD demo videos for every exercise and joint-safe swap"
          >
            <Video className="h-3.5 w-3.5 text-amber-300" />
            <span className="hidden sm:inline">Videos</span>
          </button>

          {/* Meet the Cast */}
          <button
            onClick={onOpenCast}
            className="flex items-center gap-1.5 rounded-full glass-pill px-3 py-1.5 text-xs font-semibold text-stone-200 transition hover:border-amber-300/40 hover:text-amber-100"
            title="Meet Team Coaches & Peer Mentors"
          >
            <Users className="h-3.5 w-3.5 text-amber-300" />
            <span className="hidden sm:inline">Cast</span>
          </button>

          {/* Coach Voice Toggle */}
          <button
            type="button"
            onClick={onToggleVoice}
            aria-label={voiceEnabled ? 'Mute coach voices' : 'Enable coach voices'}
            className={`flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-semibold transition ${
              voiceEnabled && !muted
                ? 'border border-amber-300/45 bg-amber-500/20 text-amber-100'
                : 'glass-pill text-stone-400 hover:text-stone-200'
            }`}
            title={
              voiceEnabled
                ? 'Coach & Mentor Voice Narration ON (click to turn off)'
                : 'Turn ON Spoken Coach & Mentor Voices'
            }
          >
            <AudioLines
              className={`h-3.5 w-3.5 ${
                voiceEnabled && !muted ? 'text-amber-300' : 'text-stone-500'
              }`}
            />
            <span className="hidden lg:inline">Voice</span>
          </button>

          {/* Audio Toggle */}
          <button
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute studio audio' : 'Mute studio audio'}
            className="flex h-8 w-8 items-center justify-center rounded-full glass-pill text-stone-200 transition hover:border-amber-300/40 hover:text-amber-200"
            title={muted ? 'Unmute Studio Sound & Lounge Music' : 'Mute Studio Sound'}
          >
            {muted ? (
              <VolumeX className="h-4 w-4 text-stone-400" />
            ) : (
              <Volume2 className="h-4 w-4 text-amber-300" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
