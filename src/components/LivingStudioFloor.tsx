import React, { useEffect, useState } from 'react';
import {
  Activity,
  Award,
  Bell,
  Camera,
  Clock,
  Coffee,
  Flame,
  Hand,
  Map as MapIcon,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
  Trophy,
  UserPlus,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import {
  FLOOR_ZONES,
  FLOOR_ZONE_LIST,
  createInitialLivingStudio,
  formatSimClock,
  spawnNewcomerMember,
  spotlightAgentBonus,
  stepLivingStudio,
  triggerBistroBatch,
  triggerHighFiveWave,
  triggerHuddleSurge,
  type CameraRoomId,
  type LivingStudioState,
  type StudioAgent,
} from '../engine/livingStudioEngine';
import { TEAM_PODS } from '../engine/cast';
import { studioAudio } from '../engine/audioEngine';
import { AvatarPortrait } from './AvatarPortrait';

interface LivingStudioFloorProps {
  onJumpToMemberMode: () => void;
}

const CAMERA_ROOMS: {
  id: CameraRoomId;
  label: string;
  src: string;
  objectPosition: string;
  subtitle: string;
}[] = [
  {
    id: 'lobby',
    label: 'Cam 1 • Reception Lobby',
    src: '/assets/scene-lobby.jpg',
    objectPosition: 'center center',
    subtitle: 'Sunlit welcome desk & Peer Mentor greetings',
  },
  {
    id: 'turf',
    label: 'Cam 2 • Mobility Turf',
    src: '/assets/scene-turf.jpg',
    objectPosition: 'center center',
    subtitle: 'Coach Bob’s 1.25× Longevity Warm-Up lane',
  },
  {
    id: 'pods',
    label: 'Cam 3 • Pump Pods Floor',
    src: '/assets/scene-pods.jpg',
    objectPosition: 'center center',
    subtitle: 'Coaches Jon, Josh & Larry running 4 functional stations',
  },
  {
    id: 'munchbar',
    label: 'Cam 4 • Munch Bar & Table',
    src: '/assets/scene-lobby.jpg',
    objectPosition: '88% 45%',
    subtitle: 'Brass espresso counter, brioche sliders & oak table chats',
  },
];

const POD_COLORS: Record<string, string> = {
  'morning-movers': 'bg-amber-400 text-stone-950 ring-amber-200/70',
  'silver-sleds': 'bg-emerald-400 text-stone-950 ring-emerald-200/70',
  'iron-sprouts': 'bg-orange-400 text-stone-950 ring-orange-200/70',
};

const ZONE_STYLE: Record<string, string> = {
  lobby: 'border-amber-300/35 bg-amber-950/35 hover:border-amber-300/60',
  turf: 'border-emerald-400/40 bg-emerald-950/45 hover:border-emerald-300/65',
  pod1: 'border-amber-400/35 bg-stone-900/60 hover:border-amber-300/60',
  pod2: 'border-amber-400/35 bg-stone-900/60 hover:border-amber-300/60',
  pod3: 'border-sky-400/35 bg-sky-950/35 hover:border-sky-300/60',
  pod4: 'border-orange-400/35 bg-orange-950/35 hover:border-orange-300/60',
  munchbar: 'border-orange-400/45 bg-orange-950/45 hover:border-orange-300/70',
  oaktable: 'border-rose-300/35 bg-stone-900/65 hover:border-rose-300/60',
};

const JOINT_LABELS: Record<string, string> = {
  knees: 'Protect Knees',
  shoulders: 'Easy on Shoulders',
  lower_back: 'Lower Back Care',
};

export const LivingStudioFloor: React.FC<LivingStudioFloorProps> = ({
  onJumpToMemberMode,
}) => {
  const [sim, setSim] = useState<LivingStudioState>(() =>
    createInitialLivingStudio()
  );
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState<1 | 2 | 4>(1);
  const [viewMode, setViewMode] = useState<'floorplan' | 'cameras'>('floorplan');
  const [activeCam, setActiveCam] = useState<CameraRoomId>('pods');
  const [selectedAgentId, setSelectedAgentId] = useState<string>('coach-jon');

  // Real-time simulation loop (10 Hz smooth tick)
  useEffect(() => {
    if (paused) return;
    const interval = window.setInterval(() => {
      setSim((prev) => stepLivingStudio(prev, 0.12 * speed));
    }, 120);
    return () => window.clearInterval(interval);
  }, [paused, speed]);

  const selectedAgent: StudioAgent | undefined =
    sim.agents.find((a) => a.id === selectedAgentId) ?? sim.agents[0];

  const memberCount = sim.agents.filter((a) => a.kind === 'member').length;

  const rankedPods = TEAM_PODS.map((pod) => ({
    ...pod,
    points: sim.podPoints[pod.id],
  })).sort((a, b) => b.points - a.points);
  const topPodPoints = Math.max(1, rankedPods[0]?.points ?? 1);

  const camConfig =
    CAMERA_ROOMS.find((c) => c.id === activeCam) ?? CAMERA_ROOMS[2];
  const agentsInActiveCam = sim.agents.filter(
    (a) => FLOOR_ZONES[a.zone].cameraRoom === activeCam
  );

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5 px-4 pb-14 pt-4 sm:px-6">
      {/* Top Studio Director Header & KPIs */}
      <div className="glass-panel rounded-3xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-200">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                Phase 2 • Living Studio Simulation
              </span>
              {sim.huddleSurgeRemaining > 0 && (
                <span className="rounded-full bg-amber-400 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-stone-950">
                  🔥 2× Pod Huddle Surge ({Math.ceil(sim.huddleSurgeRemaining)}s)
                </span>
              )}
              {sim.bistroRushRemaining > 0 && (
                <span className="rounded-full bg-orange-400 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-stone-950">
                  🥐 Fresh Bistro Batch ({Math.ceil(sim.bistroRushRemaining)}s)
                </span>
              )}
            </div>
            <h1 className="mt-2 font-display text-2xl font-semibold text-amber-50 sm:text-3xl">
              PumpNMunch Live Floor &amp; Director Deck
            </h1>
            <p className="mt-0.5 text-xs text-stone-300">
              Watch Coaches Bob, Jon, Josh &amp; Larry and Peer Mentors Marla,
              Brigitte, Katy &amp; David run the morning session—or jump in as
              Studio Director.
            </p>
          </div>

          {/* Clock + Speed + Jump to Phase 1 */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 rounded-2xl border border-stone-700/70 bg-stone-900/80 px-3.5 py-2 text-xs font-bold text-amber-200">
              <Clock className="h-4 w-4 text-amber-400" />
              <span className="font-mono">{formatSimClock(sim.simMinutes)}</span>
            </div>

            <div className="flex items-center rounded-2xl border border-stone-700/70 bg-stone-900/80 p-1">
              <button
                type="button"
                onClick={() => {
                  studioAudio.playSoftClick();
                  setPaused((p) => !p);
                }}
                className="flex h-8 w-8 items-center justify-center rounded-xl text-stone-200 transition hover:bg-stone-800 hover:text-amber-300"
                title={paused ? 'Resume simulation' : 'Pause simulation'}
              >
                {paused ? (
                  <Play className="h-4 w-4" />
                ) : (
                  <Pause className="h-4 w-4" />
                )}
              </button>
              {([1, 2, 4] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    studioAudio.playSoftClick();
                    setSpeed(s);
                    setPaused(false);
                  }}
                  className={`rounded-xl px-2.5 py-1 text-xs font-bold transition ${
                    !paused && speed === s
                      ? 'bg-amber-400 text-stone-950'
                      : 'text-stone-300 hover:text-white'
                  }`}
                >
                  {s}×
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                studioAudio.playSoftClick();
                onJumpToMemberMode();
              }}
              className="rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-2.5 text-xs font-extrabold text-stone-950 shadow-lg transition hover:brightness-105"
            >
              Play My Own Session →
            </button>
          </div>
        </div>

        {/* Live Studio KPI Ribbon */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
          <div className="rounded-2xl border border-stone-700/60 bg-stone-900/65 px-3.5 py-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-stone-400">
              <Users className="h-3.5 w-3.5 text-amber-300" />
              <span>Members on Floor</span>
            </div>
            <div className="mt-0.5 font-display text-xl font-bold text-white">
              {memberCount}{' '}
              <span className="text-xs font-normal text-stone-400">
                + 8 Staff/Mentors
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-stone-700/60 bg-stone-900/65 px-3.5 py-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-stone-400">
              <Flame className="h-3.5 w-3.5 text-amber-400" />
              <span>Studio Points Today</span>
            </div>
            <div className="mt-0.5 font-display text-xl font-bold tabular-nums text-amber-300">
              {sim.totalPointsToday.toLocaleString()}
            </div>
          </div>

          <div className="rounded-2xl border border-stone-700/60 bg-stone-900/65 px-3.5 py-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-stone-400">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span>Joint Swaps Honored</span>
            </div>
            <div className="mt-0.5 font-display text-xl font-bold tabular-nums text-emerald-300">
              {sim.swapsHonoredToday}
            </div>
          </div>

          <div className="rounded-2xl border border-stone-700/60 bg-stone-900/65 px-3.5 py-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-stone-400">
              <UtensilsCrossed className="h-3.5 w-3.5 text-orange-400" />
              <span>Munch Treats Served</span>
            </div>
            <div className="mt-0.5 font-display text-xl font-bold tabular-nums text-orange-300">
              {sim.treatsServedToday}
            </div>
          </div>

          <div className="col-span-2 rounded-2xl border border-stone-700/60 bg-stone-900/65 px-3.5 py-2.5 sm:col-span-1">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-stone-400">
              <Sparkles className="h-3.5 w-3.5 text-rose-300" />
              <span>Studio Vibe</span>
            </div>
            <div className="mt-0.5 font-display text-xl font-bold tabular-nums text-rose-200">
              {sim.studioVibe}%
            </div>
          </div>
        </div>

        {/* Director Action Triggers */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-stone-700/60 pt-3.5">
          <span className="mr-1 text-[11px] font-bold uppercase tracking-widest text-stone-400">
            Director Controls:
          </span>
          <button
            type="button"
            onClick={() => {
              studioAudio.playCelebration();
              setSim((s) => triggerHuddleSurge(s));
            }}
            className="flex items-center gap-1.5 rounded-xl border border-amber-400/40 bg-amber-500/15 px-3.5 py-2 text-xs font-bold text-amber-100 transition hover:bg-amber-500/25 active:scale-[0.98]"
          >
            <Bell className="h-3.5 w-3.5 text-amber-300" />
            <span>Ring Pod Huddle (2× Pts)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              studioAudio.playBistroBell();
              setSim((s) => triggerBistroBatch(s));
            }}
            className="flex items-center gap-1.5 rounded-xl border border-orange-400/40 bg-orange-500/15 px-3.5 py-2 text-xs font-bold text-orange-100 transition hover:bg-orange-500/25 active:scale-[0.98]"
          >
            <Coffee className="h-3.5 w-3.5 text-orange-300" />
            <span>Fresh Croissant &amp; Slider Batch</span>
          </button>

          <button
            type="button"
            onClick={() => {
              studioAudio.playSwapChime();
              setSim((s) => spawnNewcomerMember(s));
            }}
            className="flex items-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-bold text-emerald-100 transition hover:bg-emerald-500/25 active:scale-[0.98]"
          >
            <UserPlus className="h-3.5 w-3.5 text-emerald-300" />
            <span>Welcome New 40+ Member</span>
          </button>

          <button
            type="button"
            onClick={() => {
              studioAudio.playHighFive();
              setSim((s) => triggerHighFiveWave(s));
            }}
            className="flex items-center gap-1.5 rounded-xl border border-sky-400/40 bg-sky-500/15 px-3.5 py-2 text-xs font-bold text-sky-100 transition hover:bg-sky-500/25 active:scale-[0.98]"
          >
            <Hand className="h-3.5 w-3.5 text-sky-300" />
            <span>Send Mentor High-Five Wave</span>
          </button>
        </div>
      </div>

      {/* Main Split: Left Studio Floor / Live Cameras, Right Inspector + Leaderboard + Feed */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left Interactive Canvas / Cameras */}
        <div className="glass-panel flex flex-col rounded-3xl p-4 sm:p-5 lg:col-span-8">
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 rounded-2xl border border-stone-700/70 bg-stone-900/80 p-1">
              <button
                type="button"
                onClick={() => {
                  studioAudio.playSoftClick();
                  setViewMode('floorplan');
                }}
                className={`flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                  viewMode === 'floorplan'
                    ? 'bg-amber-400 text-stone-950 shadow'
                    : 'text-stone-300 hover:text-white'
                }`}
              >
                <MapIcon className="h-3.5 w-3.5" />
                <span>Live Architectural Floorplan</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  studioAudio.playSoftClick();
                  setViewMode('cameras');
                }}
                className={`flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                  viewMode === 'cameras'
                    ? 'bg-amber-400 text-stone-950 shadow'
                    : 'text-stone-300 hover:text-white'
                }`}
              >
                <Camera className="h-3.5 w-3.5" />
                <span>Live Studio Cams</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-[11px] text-stone-300">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400 ring-2 ring-amber-200/60" />
                Coaches
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-emerald-200/60" />
                Mentors
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-stone-200" />
                40+ Members (click anyone!)
              </span>
            </div>
          </div>

          {viewMode === 'floorplan' ? (
            <div className="relative aspect-[16/10] w-full min-h-[430px] overflow-hidden rounded-2xl border border-amber-200/15 bg-stone-950/90 shadow-inner">
              {/* Subtle sunlit studio texture behind floorplan */}
              <img
                src="/assets/scene-pods.jpg"
                alt="PumpNMunch Studio Architecture"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 blur-[2px]"
              />

              {/* Architectural Zones */}
              {FLOOR_ZONE_LIST.map((zone) => {
                const countHere = sim.agents.filter(
                  (a) => a.zone === zone.id
                ).length;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => {
                      studioAudio.playSoftClick();
                      setActiveCam(zone.cameraRoom);
                    }}
                    style={{
                      left: `${zone.x}%`,
                      top: `${zone.y}%`,
                      width: `${zone.w}%`,
                      height: `${zone.h}%`,
                    }}
                    className={`absolute flex flex-col justify-between rounded-2xl border p-2.5 text-left backdrop-blur-[2px] transition ${ZONE_STYLE[zone.id]}`}
                    title={`${zone.label} — ${zone.description}`}
                  >
                    <div className="flex items-start justify-between gap-1">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-100/95">
                        {zone.shortLabel}
                      </span>
                      <span className="rounded-full bg-stone-950/75 px-1.5 py-0.5 text-[10px] font-bold text-stone-200">
                        {countHere}
                      </span>
                    </div>
                    <span className="hidden text-[10px] leading-tight text-stone-300/75 sm:block">
                      {zone.description}
                    </span>
                  </button>
                );
              })}

              {/* Autonomous Moving Agents */}
              {sim.agents.map((agent) => {
                const isSelected = agent.id === selectedAgent?.id;
                return (
                  <div
                    key={agent.id}
                    style={{
                      left: `${agent.x}%`,
                      top: `${agent.y}%`,
                    }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-150 ease-linear ${
                      isSelected ? 'z-30' : agent.kind === 'member' ? 'z-10' : 'z-20'
                    }`}
                  >
                    {/* Live speech bubble */}
                    {agent.bubble && (
                      <div className="pointer-events-none absolute bottom-full left-1/2 mb-1.5 w-max max-w-[190px] -translate-x-1/2 rounded-xl border border-amber-300/40 bg-stone-950/92 px-2.5 py-1 text-center text-[10px] font-semibold leading-snug text-amber-100 shadow-xl">
                        {agent.bubble}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        studioAudio.playSoftClick();
                        setSelectedAgentId(agent.id);
                      }}
                      className={`group relative flex flex-col items-center focus:outline-none ${
                        isSelected ? 'scale-110' : 'hover:scale-110'
                      } transition-transform`}
                    >
                      {agent.kind === 'coach' || agent.kind === 'mentor' ? (
                        <div className="relative">
                          <AvatarPortrait
                            src={agent.portrait}
                            name={agent.name}
                            role={agent.kind}
                            size="sm"
                            ringColor={
                              isSelected
                                ? 'ring-white ring-[3px]'
                                : agent.kind === 'coach'
                                  ? 'ring-amber-400'
                                  : 'ring-emerald-400'
                            }
                            className="!h-9 !w-9 shadow-xl"
                          />
                          <span
                            className={`absolute -bottom-1.5 left-1/2 -translate-x-1/2 rounded-full px-1.5 py-[1px] text-[8px] font-extrabold uppercase tracking-wider shadow ${
                              agent.kind === 'coach'
                                ? 'bg-amber-400 text-stone-950'
                                : 'bg-emerald-400 text-stone-950'
                            }`}
                          >
                            {agent.name.replace('Coach ', '')}
                          </span>
                        </div>
                      ) : (
                        <div className="relative">
                          <div
                            className={`flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-extrabold shadow-md ring-2 ${
                              isSelected
                                ? 'ring-white ring-[3px]'
                                : ''
                            } ${
                              POD_COLORS[agent.teamPodId ?? 'morning-movers']
                            }`}
                          >
                            {agent.name.slice(0, 2).toUpperCase()}
                          </div>
                          {agent.jointFlag && (
                            <span
                              className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border border-stone-950 bg-emerald-400"
                              title={`Joint care: ${JOINT_LABELS[agent.jointFlag]}`}
                            />
                          )}
                          <span className="pointer-events-none absolute -bottom-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-stone-950/80 px-1 text-[9px] font-semibold text-stone-200">
                            {agent.name}
                          </span>
                        </div>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            /* Live Photorealistic Studio Camera Feed */
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {CAMERA_ROOMS.map((cam) => (
                  <button
                    key={cam.id}
                    type="button"
                    onClick={() => {
                      studioAudio.playSoftClick();
                      setActiveCam(cam.id);
                    }}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                      activeCam === cam.id
                        ? 'border-amber-400 bg-amber-500/20 text-amber-100'
                        : 'border-stone-700 bg-stone-900/70 text-stone-300 hover:border-stone-500'
                    }`}
                  >
                    {cam.label}
                  </button>
                ))}
              </div>

              <div className="relative min-h-[390px] overflow-hidden rounded-2xl border border-amber-200/20 bg-stone-950">
                <img
                  src={camConfig.src}
                  alt={camConfig.label}
                  className="h-[390px] w-full object-cover"
                  style={{ objectPosition: camConfig.objectPosition }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/92 via-stone-950/25 to-stone-950/55" />

                {/* Top Camera Overlay */}
                <div className="absolute left-4 right-4 top-4 flex items-center justify-between">
                  <div className="flex items-center gap-2 rounded-full bg-stone-950/80 px-3 py-1 text-xs font-bold text-amber-100 backdrop-blur">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-rose-500" />
                    <span>LIVE • {camConfig.label}</span>
                  </div>
                  <span className="rounded-full bg-stone-950/80 px-3 py-1 font-mono text-xs text-stone-200 backdrop-blur">
                    {formatSimClock(sim.simMinutes)} • {agentsInActiveCam.length}{' '}
                    in room
                  </span>
                </div>

                {/* Bottom Room Roster Overlay */}
                <div className="absolute bottom-4 left-4 right-4 space-y-2">
                  <p className="text-xs font-semibold text-amber-200">
                    {camConfig.subtitle}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {agentsInActiveCam.length === 0 ? (
                      <span className="rounded-xl bg-stone-950/80 px-3 py-2 text-xs text-stone-300 backdrop-blur">
                        Quiet sunlit moment in this zone — click another camera or
                        watch members rotate in!
                      </span>
                    ) : (
                      agentsInActiveCam.map((agent) => (
                        <button
                          key={agent.id}
                          type="button"
                          onClick={() => {
                            studioAudio.playSoftClick();
                            setSelectedAgentId(agent.id);
                          }}
                          className={`flex items-center gap-2 rounded-2xl border px-3 py-2 text-left backdrop-blur transition ${
                            agent.id === selectedAgent?.id
                              ? 'border-amber-400 bg-stone-900/95'
                              : 'border-stone-700/70 bg-stone-950/80 hover:border-amber-300/50'
                          }`}
                        >
                          {agent.kind !== 'member' ? (
                            <AvatarPortrait
                              src={agent.portrait}
                              name={agent.name}
                              role={agent.kind}
                              size="sm"
                              className="!h-8 !w-8"
                            />
                          ) : (
                            <div
                              className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-extrabold ${
                                POD_COLORS[agent.teamPodId ?? 'morning-movers']
                              }`}
                            >
                              {agent.name.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div className="leading-tight">
                            <div className="text-xs font-bold text-white">
                              {agent.name}{' '}
                              <span className="font-normal text-stone-400">
                                ({agent.age})
                              </span>
                            </div>
                            <div className="max-w-[180px] truncate text-[10px] text-amber-200/90">
                              {agent.bubble ?? agent.activityLabel}
                            </div>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Live Entity Inspector + Team Pod Race + Activity Feed */}
        <div className="space-y-4 lg:col-span-4">
          {/* Live Entity Inspector */}
          {selectedAgent && (
            <div className="glass-panel rounded-3xl p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  {selectedAgent.kind !== 'member' ? (
                    <AvatarPortrait
                      src={selectedAgent.portrait}
                      name={selectedAgent.name}
                      role={selectedAgent.kind}
                      size="md"
                      ringColor={
                        selectedAgent.kind === 'coach'
                          ? 'ring-amber-400'
                          : 'ring-emerald-400'
                      }
                    />
                  ) : (
                    <div
                      className={`flex h-14 w-14 items-center justify-center rounded-full font-display text-lg font-bold ring-2 ${
                        POD_COLORS[selectedAgent.teamPodId ?? 'morning-movers']
                      }`}
                    >
                      {selectedAgent.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-lg font-semibold text-white">
                        {selectedAgent.name}
                      </h3>
                      <span className="rounded-full bg-stone-800 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-200">
                        {selectedAgent.kind === 'coach'
                          ? 'Team Coach'
                          : selectedAgent.kind === 'mentor'
                            ? 'Peer Mentor'
                            : `Age ${selectedAgent.age}`}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-emerald-300">
                      {FLOOR_ZONES[selectedAgent.zone].label}
                    </p>
                  </div>
                </div>
              </div>

              <p className="mt-3 rounded-xl bg-stone-900/75 px-3 py-2 text-xs text-stone-200">
                <Activity className="mr-1.5 inline h-3.5 w-3.5 text-amber-300" />
                {selectedAgent.activityLabel}
              </p>

              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-xl bg-stone-900/65 p-2">
                  <div className="text-[10px] text-stone-400">Points</div>
                  <div className="font-bold text-amber-300">
                    {selectedAgent.pointsEarned}
                  </div>
                </div>
                <div className="rounded-xl bg-stone-900/65 p-2">
                  <div className="text-[10px] text-stone-400">Vibe</div>
                  <div className="font-bold text-emerald-300">
                    {selectedAgent.vibe}%
                  </div>
                </div>
                <div className="rounded-xl bg-stone-900/65 p-2">
                  <div className="text-[10px] text-stone-400">Joint Swaps</div>
                  <div className="font-bold text-sky-300">
                    {selectedAgent.swapsUsed}
                  </div>
                </div>
              </div>

              {selectedAgent.jointFlag && (
                <div className="mt-2.5 flex items-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-1.5 text-[11px] font-semibold text-emerald-200">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>
                    Active Joint Profile: {JOINT_LABELS[selectedAgent.jointFlag]}
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  studioAudio.playPerfectRep();
                  setSim((s) => spotlightAgentBonus(s, selectedAgent.id));
                }}
                className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-400/20 py-2.5 text-xs font-extrabold text-amber-200 ring-1 ring-amber-400/40 transition hover:bg-amber-400/30"
              >
                <Award className="h-4 w-4" />
                <span>Award Director Form Star (+35 pts)</span>
              </button>
            </div>
          )}

          {/* Real-Time Weekly Team Pod Race */}
          <div className="glass-panel rounded-3xl p-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
                <Trophy className="h-3.5 w-3.5" />
                <span>Live Team Pod Race</span>
              </div>
              <span className="text-[10px] font-semibold uppercase text-emerald-300">
                Real-Time
              </span>
            </div>
            <div className="space-y-2.5">
              {rankedPods.map((pod, idx) => {
                const widthPct = Math.max(
                  25,
                  Math.round((pod.points / topPodPoints) * 100)
                );
                return (
                  <div key={pod.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-stone-100">
                        #{idx + 1} {pod.name}
                      </span>
                      <span className="font-mono font-bold text-amber-200">
                        {pod.points.toLocaleString()} pts
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-stone-800">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          idx === 0
                            ? 'bg-gradient-to-r from-amber-400 to-orange-400'
                            : idx === 1
                              ? 'bg-emerald-400/80'
                              : 'bg-stone-500'
                        }`}
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Studio Activity Feed */}
          <div className="glass-panel rounded-3xl p-4">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-200">
                Live Studio Pulse
              </span>
              <span className="text-[10px] text-stone-400">
                Auto-updating
              </span>
            </div>
            <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
              {sim.feed.map((ev) => (
                <div
                  key={ev.id}
                  className="rounded-xl border border-stone-800 bg-stone-900/70 px-3 py-2 text-[11px] leading-snug"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-bold ${
                        ev.category === 'swap'
                          ? 'text-emerald-300'
                          : ev.category === 'munch'
                            ? 'text-orange-300'
                            : ev.category === 'mentor'
                              ? 'text-sky-300'
                              : ev.category === 'director'
                                ? 'text-rose-300'
                                : 'text-amber-300'
                      }`}
                    >
                      {ev.actorName}
                    </span>
                    <span className="font-mono text-[10px] text-stone-500">
                      {ev.simTime}
                    </span>
                  </div>
                  <p className="mt-0.5 text-stone-200">{ev.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
