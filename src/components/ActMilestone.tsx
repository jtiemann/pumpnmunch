import React from 'react';
import {
  ArrowRight,
  Award,
  Flame,
  Heart,
  ShieldCheck,
  Sparkles,
  Trophy,
  UtensilsCrossed,
} from 'lucide-react';
import type { MemberProfile, SessionStats } from '../engine/types';
import { COACH_LIST, MENTORS, TEAM_PODS } from '../engine/cast';
import { getFormAccuracy } from '../engine/studioState';
import { studioAudio } from '../engine/audioEngine';
import { AvatarPortrait } from './AvatarPortrait';

interface ActMilestoneProps {
  profile: MemberProfile;
  stats: SessionStats;
  onGoToMunchBar: () => void;
}

export const ActMilestone: React.FC<ActMilestoneProps> = ({
  profile,
  stats,
  onGoToMunchBar,
}) => {
  const mentor = MENTORS[profile.mentorId];
  const formAccuracy = getFormAccuracy(stats);

  const rankedPods = TEAM_PODS.map((pod) => ({
    ...pod,
    finalPoints:
      pod.baseWeeklyPoints +
      (pod.id === profile.teamPodId ? stats.totalPointsEarned : 0),
  })).sort((a, b) => b.finalPoints - a.finalPoints);

  const myPodRank =
    rankedPods.findIndex((p) => p.id === profile.teamPodId) + 1;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 pb-12 pt-5 sm:px-6">
      {/* Top Celebration Hero */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-200">
              <Sparkles className="h-3.5 w-3.5" />
              Act 4 of 5 • Cooldown &amp; Studio Milestone Wall
            </span>
            <h2 className="mt-2 font-display text-3xl font-semibold text-amber-50 sm:text-4xl">
              Way to Move, {profile.name || 'Friend'}!
            </h2>
            <p className="mt-1 text-sm text-stone-300">
              Smart pace, happy joints, and a serious stack of{' '}
              <strong className="text-amber-200">Munch Credits</strong> ready to
              spend at the bistro bar.
            </p>
          </div>

          <div className="rounded-3xl border border-amber-400/40 bg-gradient-to-br from-amber-500/20 to-orange-600/20 px-6 py-4 text-center">
            <div className="text-xs font-bold uppercase tracking-widest text-amber-200">
              Total Pump Points
            </div>
            <div className="mt-1 flex items-center justify-center gap-2 font-display text-4xl font-bold text-amber-300">
              <Flame className="h-8 w-8 text-amber-400" />
              <span>{stats.totalPointsEarned}</span>
            </div>
          </div>
        </div>

        {/* 4 Metric Tiles */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-stone-700/60 bg-stone-900/65 p-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
              <Award className="h-4 w-4" />
              <span>Form Quality</span>
            </div>
            <div className="mt-1 font-display text-2xl font-bold text-white">
              {formAccuracy}%
            </div>
            <div className="text-[11px] text-stone-400">
              {stats.perfectReps} of {stats.totalReps} perfect cues
            </div>
          </div>

          <div className="rounded-2xl border border-stone-700/60 bg-stone-900/65 p-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
              <Sparkles className="h-4 w-4" />
              <span>Longevity Bonus</span>
            </div>
            <div className="mt-1 font-display text-2xl font-bold text-white">
              {stats.longevityMultiplier}×
            </div>
            <div className="text-[11px] text-stone-400">
              Coach Bob Turf Mastery
            </div>
          </div>

          <div className="rounded-2xl border border-stone-700/60 bg-stone-900/65 p-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-300">
              <ShieldCheck className="h-4 w-4" />
              <span>Joint-Smart Swaps</span>
            </div>
            <div className="mt-1 font-display text-2xl font-bold text-white">
              {stats.jointSwapsUsed}
            </div>
            <div className="text-[11px] text-stone-400">
              Zero penalty • Full points
            </div>
          </div>

          <div className="rounded-2xl border border-stone-700/60 bg-stone-900/65 p-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-300">
              <Heart className="h-4 w-4" />
              <span>Mentor High-Fives</span>
            </div>
            <div className="mt-1 font-display text-2xl font-bold text-white">
              {stats.mentorHighFives}
            </div>
            <div className="text-[11px] text-stone-400">
              Buddy: {mentor.name}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom 2-Column: Weekly Squad Wall + Coach Bistro Shoutouts */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-panel rounded-3xl p-6 lg:col-span-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-300">
              <Trophy className="h-4 w-4" />
              <span>Weekly Team Pod Leaderboard</span>
            </div>
            <span className="rounded-full bg-amber-400/20 px-2.5 py-0.5 text-xs font-bold text-amber-200">
              Your Pod: #{myPodRank}
            </span>
          </div>

          <div className="mt-4 space-y-3">
            {rankedPods.map((pod, idx) => {
              const isMine = pod.id === profile.teamPodId;
              return (
                <div
                  key={pod.id}
                  className={`flex items-center justify-between rounded-2xl border p-4 ${
                    isMine
                      ? 'border-amber-400/60 bg-amber-500/15'
                      : 'border-stone-700/60 bg-stone-900/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-full font-display text-lg font-bold ${
                        idx === 0
                          ? 'bg-amber-400 text-stone-950'
                          : 'bg-stone-800 text-stone-200'
                      }`}
                    >
                      #{idx + 1}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">
                        {pod.name}{' '}
                        {isMine && (
                          <span className="ml-1 rounded bg-emerald-500/25 px-1.5 py-0.5 text-[10px] font-bold text-emerald-200">
                            +{stats.totalPointsEarned} from you!
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-stone-400">{pod.motto}</div>
                    </div>
                  </div>
                  <div className="text-right font-mono text-sm font-extrabold text-amber-200">
                    {pod.finalPoints.toLocaleString()}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Coaches Sending You to the Munch Bar */}
        <div className="glass-panel flex flex-col justify-between rounded-3xl p-6 lg:col-span-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-orange-300">
              <UtensilsCrossed className="h-4 w-4" />
              <span>Coach Notes Before the Munch Bar</span>
            </div>
            <div className="mt-4 space-y-3">
              {COACH_LIST.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center gap-3 rounded-2xl border border-stone-700/50 bg-stone-900/60 p-3"
                >
                  <AvatarPortrait
                    src={c.portrait}
                    name={c.name}
                    role="coach"
                    size="sm"
                    ringColor="ring-amber-400/50"
                  />
                  <div className="min-w-0 flex-1 text-xs">
                    <span className="font-bold text-amber-200">{c.name}: </span>
                    <span className="text-stone-200">“{c.bistroLine}”</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              studioAudio.playBistroBell();
              onGoToMunchBar();
            }}
            className="pulse-ring-amber mt-6 flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 px-6 py-4 text-base font-extrabold text-stone-950 shadow-xl transition hover:brightness-105"
          >
            <UtensilsCrossed className="h-5 w-5" />
            <span>Walk Over to the Munch Bar ({stats.totalPointsEarned} pts to spend)</span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
