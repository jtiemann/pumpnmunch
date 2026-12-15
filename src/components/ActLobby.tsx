import React from 'react';
import {
  Activity,
  ArrowRight,
  Check,
  Dumbbell,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import type {
  FocusGoal,
  JointFlag,
  MemberProfile,
  MentorId,
  TeamPodId,
} from '../engine/types';
import { COACHES, MENTOR_LIST, MENTORS, TEAM_PODS } from '../engine/cast';
import { studioAudio } from '../engine/audioEngine';
import { AvatarPortrait } from './AvatarPortrait';

interface ActLobbyProps {
  profile: MemberProfile;
  onUpdateProfile: (patch: Partial<MemberProfile>) => void;
  onBeginSession: () => void;
  onOpenLivingStudio: () => void;
}

const FOCUS_OPTIONS: { id: FocusGoal; label: string; desc: string }[] = [
  {
    id: 'strength',
    label: 'Strength & Bone Health',
    desc: 'Controlled kettlebells & posture',
  },
  {
    id: 'mobility',
    label: 'Mobility & Daily Energy',
    desc: 'Fluid joints & brisk Zone-2 glow',
  },
  {
    id: 'comeback',
    label: 'Comeback Conditioning',
    desc: 'Gentle pace, steady confidence',
  },
];

const JOINT_OPTIONS: { id: JointFlag; label: string }[] = [
  { id: 'knees', label: 'Protect Knees' },
  { id: 'shoulders', label: 'Easy on Shoulders' },
  { id: 'lower_back', label: 'Lower Back Care' },
];

const AGE_BRACKETS: MemberProfile['ageBracket'][] = [
  '40-49',
  '50-59',
  '60-69',
  '70+',
];

export const ActLobby: React.FC<ActLobbyProps> = ({
  profile,
  onUpdateProfile,
  onBeginSession,
  onOpenLivingStudio,
}) => {
  const selectedMentor = MENTORS[profile.mentorId];

  const toggleJoint = (flag: JointFlag) => {
    studioAudio.playSoftClick();
    const exists = profile.jointFlags.includes(flag);
    onUpdateProfile({
      jointFlags: exists
        ? profile.jointFlags.filter((f) => f !== flag)
        : [...profile.jointFlags, flag],
    });
  };

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 pb-12 pt-5 sm:px-6 lg:grid-cols-12 lg:items-start">
      {/* Left Hero & Live Mentor Greeting */}
      <div className="space-y-5 lg:col-span-5">
        <div className="glass-panel rounded-3xl p-6 sm:p-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-200">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            <span>Act 1 of 5 • Sunlit Reception</span>
          </div>

          <h1 className="mt-4 font-display text-3xl font-semibold leading-tight text-amber-50 sm:text-4xl">
            Welcome to{' '}
            <span className="bg-gradient-to-r from-amber-200 via-amber-400 to-orange-300 bg-clip-text text-transparent">
              PumpNMunch
            </span>
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-stone-200/90 sm:text-[15px]">
            A sunlit 40+ workout club and neighborhood bistro where smart form,
            warm joints, and good company earn real <strong>Pump Points</strong>{' '}
            you can spend at the Munch Bar right after class.
          </p>

          {/* How it works mini pills */}
          <div className="mt-5 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-2xl border border-stone-700/60 bg-stone-900/60 p-2.5">
              <div className="text-xs font-bold text-emerald-300">1. Turf</div>
              <div className="mt-0.5 text-[11px] text-stone-300">
                1.25× Multiplier
              </div>
            </div>
            <div className="rounded-2xl border border-stone-700/60 bg-stone-900/60 p-2.5">
              <div className="text-xs font-bold text-amber-300">2. Pump</div>
              <div className="mt-0.5 text-[11px] text-stone-300">
                Form &amp; Team Pts
              </div>
            </div>
            <div className="rounded-2xl border border-stone-700/60 bg-stone-900/60 p-2.5">
              <div className="text-xs font-bold text-orange-300">3. Munch</div>
              <div className="mt-0.5 text-[11px] text-stone-300">
                Earn Your Bite
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              studioAudio.playSoftClick();
              onOpenLivingStudio();
            }}
            className="mt-4 flex w-full items-center justify-between rounded-2xl border border-emerald-400/35 bg-emerald-500/15 px-4 py-3 text-left text-xs font-bold text-emerald-100 transition hover:bg-emerald-500/25"
          >
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              <span>Watch Live Studio Cameras • Real People &amp; Coaches on Floor</span>
            </span>
            <ArrowRight className="h-4 w-4 text-emerald-300" />
          </button>
        </div>

        {/* Selected Peer Mentor Live Greeting Card */}
        <div className="glass-panel rounded-3xl border-emerald-400/30 p-5 sm:p-6">
          <div className="flex items-start gap-4">
            <AvatarPortrait
              src={selectedMentor.portrait}
              name={selectedMentor.name}
              role="mentor"
              size="lg"
              ringColor="ring-emerald-400/75"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-lg font-semibold text-stone-50">
                  {selectedMentor.name}
                </span>
                <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200">
                  Your Peer Mentor • {selectedMentor.badge}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-stone-200">
                “{selectedMentor.greeting}”
              </p>
            </div>
          </div>

          {/* Coaches waiting on the floor preview */}
          <div className="mt-4 flex items-center justify-between border-t border-stone-700/60 pt-3.5">
            <span className="text-xs font-medium text-stone-300">
              Coaches on floor today:
            </span>
            <div className="flex items-center gap-1.5">
              {(['bob', 'jon', 'josh', 'larry'] as const).map((cid) => (
                <div
                  key={cid}
                  className="flex items-center gap-1 rounded-full bg-stone-800/80 py-0.5 pl-0.5 pr-2"
                >
                  <AvatarPortrait
                    src={COACHES[cid].portrait}
                    name={COACHES[cid].name}
                    role="coach"
                    size="sm"
                    ringColor="ring-amber-400/40"
                    className="!h-6 !w-6 !text-[10px]"
                  />
                  <span className="text-[11px] font-medium text-stone-200">
                    {COACHES[cid].name.replace('Coach ', '')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Right Interactive Check-In Tablet */}
      <div className="glass-panel rounded-3xl p-6 sm:p-7 lg:col-span-7">
        <div className="flex items-center justify-between border-b border-stone-700/60 pb-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-amber-50">
              Morning Check-In Kiosk
            </h2>
            <p className="text-xs text-stone-300">
              Customize your 40+ profile so Bob, Jon, Josh &amp; Larry tailor every station.
            </p>
          </div>
          <span className="rounded-full bg-stone-800/90 px-3 py-1 text-xs font-semibold text-amber-200">
            Day 1 Pass
          </span>
        </div>

        <div className="mt-5 space-y-5">
          {/* Name & Age Bracket */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="member-name"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-300"
              >
                Your First Name
              </label>
              <input
                id="member-name"
                type="text"
                maxLength={24}
                value={profile.name}
                onChange={(e) => onUpdateProfile({ name: e.target.value })}
                placeholder="Alex"
                className="w-full rounded-xl border border-stone-600/70 bg-stone-900/80 px-3.5 py-2.5 text-sm font-medium text-white outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20"
              />
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-300">
                Age Bracket (40+ Studio)
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {AGE_BRACKETS.map((bracket) => {
                  const active = profile.ageBracket === bracket;
                  return (
                    <button
                      key={bracket}
                      type="button"
                      onClick={() => {
                        studioAudio.playSoftClick();
                        onUpdateProfile({ ageBracket: bracket });
                      }}
                      className={`rounded-xl py-2.5 text-xs font-bold transition ${
                        active
                          ? 'bg-amber-400 text-stone-950 shadow-md shadow-amber-500/20'
                          : 'border border-stone-700/70 bg-stone-900/70 text-stone-300 hover:border-amber-400/40'
                      }`}
                    >
                      {bracket}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Focus Goal */}
          <div>
            <span className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-300">
              <Dumbbell className="h-3.5 w-3.5 text-amber-300" />
              Today’s Training Focus
            </span>
            <div className="grid gap-2 sm:grid-cols-3">
              {FOCUS_OPTIONS.map((opt) => {
                const active = profile.focus === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      studioAudio.playSoftClick();
                      onUpdateProfile({ focus: opt.id });
                    }}
                    className={`rounded-2xl border p-3 text-left transition ${
                      active
                        ? 'border-amber-400 bg-amber-500/15 text-amber-50'
                        : 'border-stone-700/70 bg-stone-900/60 text-stone-300 hover:border-stone-500'
                    }`}
                  >
                    <div className="text-xs font-bold">{opt.label}</div>
                    <div className="mt-0.5 text-[11px] text-stone-300/80">
                      {opt.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Joint-Care Flags */}
          <div>
            <span className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-300">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
              Joint-Care Notes{' '}
              <span className="font-normal normal-case text-stone-400">
                (Zero-penalty coach swaps highlighted automatically)
              </span>
            </span>
            <div className="flex flex-wrap gap-2">
              {JOINT_OPTIONS.map((j) => {
                const active = profile.jointFlags.includes(j.id);
                return (
                  <button
                    key={j.id}
                    type="button"
                    onClick={() => toggleJoint(j.id)}
                    className={`flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                        : 'border-stone-700 bg-stone-900/60 text-stone-300 hover:border-stone-500'
                    }`}
                  >
                    {active && <Check className="h-3.5 w-3.5" />}
                    <span>{j.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Choose Your Peer Mentor */}
          <div>
            <span className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-300">
              <HeartHandshake className="h-3.5 w-3.5 text-emerald-300" />
              Pick Your Peer Mentor Buddy
            </span>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {MENTOR_LIST.map((m) => {
                const active = profile.mentorId === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      studioAudio.playSoftClick();
                      onUpdateProfile({ mentorId: m.id as MentorId });
                    }}
                    className={`flex flex-col items-center rounded-2xl border p-2.5 text-center transition ${
                      active
                        ? 'border-emerald-400 bg-emerald-500/20 shadow-lg shadow-emerald-950/50'
                        : 'border-stone-700/70 bg-stone-900/60 hover:border-stone-500'
                    }`}
                  >
                    <AvatarPortrait
                      src={m.portrait}
                      name={m.name}
                      role="mentor"
                      size="md"
                      ringColor={
                        active ? 'ring-emerald-300' : 'ring-stone-600'
                      }
                    />
                    <span className="mt-2 text-xs font-bold text-stone-100">
                      {m.name}
                    </span>
                    <span className="text-[10px] text-stone-300/80">
                      Age {m.age}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Choose Team Pod */}
          <div>
            <span className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-300">
              <Users className="h-3.5 w-3.5 text-amber-300" />
              Join a Studio Team Pod
            </span>
            <div className="grid gap-2 sm:grid-cols-3">
              {TEAM_PODS.map((pod) => {
                const active = profile.teamPodId === pod.id;
                return (
                  <button
                    key={pod.id}
                    type="button"
                    onClick={() => {
                      studioAudio.playSoftClick();
                      onUpdateProfile({ teamPodId: pod.id as TeamPodId });
                    }}
                    className={`rounded-2xl border p-3 text-left transition ${
                      active
                        ? 'border-amber-400 bg-amber-500/15'
                        : 'border-stone-700/70 bg-stone-900/60 hover:border-stone-500'
                    }`}
                  >
                    <div className="text-xs font-bold text-amber-100">
                      {pod.name}
                    </div>
                    <div className="mt-0.5 text-[11px] text-stone-300/85">
                      {pod.baseWeeklyPoints.toLocaleString()} weekly pts
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Real-World Follow-Along Mode */}
          <button
            type="button"
            onClick={() => {
              studioAudio.playSoftClick();
              onUpdateProfile({ followAlongMode: !profile.followAlongMode });
            }}
            className={`flex w-full items-center justify-between gap-4 rounded-2xl border p-3.5 text-left transition ${
              profile.followAlongMode
                ? 'border-teal-400/70 bg-teal-500/15'
                : 'border-stone-700/70 bg-stone-900/55 hover:border-teal-400/40'
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  profile.followAlongMode
                    ? 'bg-teal-400 text-stone-950'
                    : 'bg-stone-800 text-teal-300'
                }`}
              >
                <Activity className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-stone-100">
                    Real-World Follow-Along Mode
                  </span>
                  <span className="rounded-full bg-teal-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-teal-200">
                    Optional
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] leading-snug text-stone-300">
                  Want to stand up and actually move along? Switches to hands-free
                  real-time coaching timers (20s mobility, 3-1-2 strength pacing,
                  45s Zone-2, 30s balance).
                </p>
              </div>
            </div>

            <div
              className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                profile.followAlongMode ? 'bg-teal-400' : 'bg-stone-700'
              }`}
            >
              <div
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  profile.followAlongMode ? 'translate-x-5' : 'translate-x-0.5'
                }`}
              />
            </div>
          </button>

          {/* Primary CTA */}
          <button
            type="button"
            onClick={() => {
              studioAudio.unlockAndStartAmbience();
              studioAudio.playCelebration();
              onBeginSession();
            }}
            className="pulse-ring-amber flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 px-6 py-4 text-base font-extrabold text-stone-950 shadow-xl shadow-amber-500/20 transition hover:brightness-105 active:scale-[0.99]"
          >
            <span>
              Check In &amp; Walk to Warm-Up Turf with {selectedMentor.name}
            </span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
