import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Flame,
  Hand,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trophy,
} from 'lucide-react';
import type { MemberProfile, SessionStats } from '../engine/types';
import { COACHES, MENTORS, TEAM_PODS } from '../engine/cast';
import { CIRCUIT_STATIONS } from '../engine/exercises';
import { studioAudio } from '../engine/audioEngine';
import { AvatarPortrait } from './AvatarPortrait';
import { ExerciseVideoPlayer } from './ExerciseVideoPlayer';
import { FollowAlongStationPacer } from './FollowAlongStationPacer';

interface ActCircuitProps {
  profile: MemberProfile;
  stats: SessionStats;
  onRecordRep: (
    label: string,
    basePoints: number,
    perfectBonus: number,
    isPerfect: boolean
  ) => void;
  onUseJointSwap: (stationName: string) => void;
  onMentorHighFive: () => void;
  onCompleteCircuit: () => void;
}

export const ActCircuit: React.FC<ActCircuitProps> = ({
  profile,
  stats,
  onRecordRep,
  onUseJointSwap,
  onMentorHighFive,
  onCompleteCircuit,
}) => {
  const [stationIdx, setStationIdx] = useState(0);
  const [swappedStations, setSwappedStations] = useState<Record<string, boolean>>({});
  const [repsDone, setRepsDone] = useState(0);
  const [stationDone, setStationDone] = useState(false);

  const station = CIRCUIT_STATIONS[stationIdx];
  const coach = COACHES[station.coachId];
  const mentor = MENTORS[profile.mentorId];
  const isSwapped = !!swappedStations[station.id];

  const swapRecommended = station.swapRecommendedFor.some((f) =>
    profile.jointFlags.includes(f)
  );

  const [coachBanner, setCoachBanner] = useState(
    `${coach.name}: "${coach.tagline}"`
  );
  const [floatText, setFloatText] = useState<{
    id: number;
    text: string;
    perfect: boolean;
  } | null>(null);

  // Mentor High-Five clickable burst
  const [highFiveOffer, setHighFiveOffer] = useState(false);
  const [mentorLine, setMentorLine] = useState<string | null>(null);

  // Mechanic 1: Tempo Pendulum (0..100, sweet spot 38..62)
  const [pendulumPos, setPendulumPos] = useState(50);
  const pendulumPosRef = useRef(50);

  // Mechanic 2: Squeeze & Hold (0..100, sweet spot 68..88)
  const [holdingSqueeze, setHoldingSqueeze] = useState(false);
  const [squeezeVal, setSqueezeVal] = useState(0);
  const squeezeValRef = useRef(0);
  const holdingSqueezeRef = useRef(false);

  // Mechanic 3: Zone-2 Cadence (12s timer, gauge 0..100, sweet spot 45..76)
  const [cardioActive, setCardioActive] = useState(false);
  const [cardioTimeLeft, setCardioTimeLeft] = useState(12.0);
  const [cardioGauge, setCardioGauge] = useState(32);
  const cardioGaugeRef = useRef(32);
  const cardioInZoneTicksRef = useRef(0);
  const cardioTotalTicksRef = useRef(0);

  // Mechanic 4: Core Balance (10s timer, pos -100..100, sweet spot -32..32)
  const [balanceActive, setBalanceActive] = useState(false);
  const [balanceTimeLeft, setBalanceTimeLeft] = useState(10.0);
  const [balancePos, setBalancePos] = useState(0);
  const balancePosRef = useRef(0);
  const balanceVelRef = useRef(0);
  const balanceInZoneTicksRef = useRef(0);
  const balanceTotalTicksRef = useRef(0);

  const burstIdRef = useRef(0);

  const triggerBurst = useCallback((text: string, perfect: boolean) => {
    burstIdRef.current += 1;
    setFloatText({ id: burstIdRef.current, text, perfect });
  }, []);

  // Reset per-station state
  useEffect(() => {
    setRepsDone(0);
    setStationDone(false);
    setHoldingSqueeze(false);
    holdingSqueezeRef.current = false;
    setSqueezeVal(0);
    squeezeValRef.current = 0;

    setCardioActive(false);
    setCardioTimeLeft(12.0);
    setCardioGauge(35);
    cardioGaugeRef.current = 35;
    cardioInZoneTicksRef.current = 0;
    cardioTotalTicksRef.current = 0;

    setBalanceActive(false);
    setBalanceTimeLeft(10.0);
    setBalancePos(0);
    balancePosRef.current = 0;
    balanceVelRef.current = 0;
    balanceInZoneTicksRef.current = 0;
    balanceTotalTicksRef.current = 0;

    const c = COACHES[CIRCUIT_STATIONS[stationIdx].coachId];
    setCoachBanner(`${c.name}: "${c.tagline}"`);
    setHighFiveOffer(false);
    setMentorLine(null);
    studioAudio.speak(
      `${CIRCUIT_STATIONS[stationIdx].name}. ${c.tagline}`,
      CIRCUIT_STATIONS[stationIdx].coachId
    );
    return () => studioAudio.stopSpeech();
  }, [stationIdx]);

  const finishRep = useCallback(
    (isPerfect: boolean, customLabel?: string) => {
      const moveLabel = customLabel || (isSwapped ? station.swapName : station.name);
      const ptsEarned = Math.round(
        (station.basePointsPerRep + (isPerfect ? station.perfectBonusPerRep : 0)) *
          stats.longevityMultiplier
      );

      onRecordRep(
        moveLabel,
        station.basePointsPerRep,
        station.perfectBonusPerRep,
        isPerfect
      );

      if (isPerfect) {
        studioAudio.playPerfectRep();
        triggerBurst(`+${ptsEarned} PERFECT FORM!`, true);
        const line =
          coach.perfectCallouts[
            Math.floor(Math.random() * coach.perfectCallouts.length)
          ];
        setCoachBanner(`${coach.name}: "${line}"`);
      } else {
        studioAudio.playGoodRep();
        triggerBurst(`+${ptsEarned} SOLID REP`, false);
        const line =
          coach.goodCallouts[
            Math.floor(Math.random() * coach.goodCallouts.length)
          ];
        setCoachBanner(`${coach.name}: "${line}"`);
      }

      setRepsDone((prev) => {
        const next = prev + 1;
        if (next === 2 && station.targetReps >= 4) {
          setHighFiveOffer(true);
        }
        if (next >= station.targetReps) {
          setStationDone(true);
          if (stationIdx === 2 || stationIdx === 3) {
            setHighFiveOffer(true);
          }
        }
        return next;
      });
    },
    [
      coach,
      isSwapped,
      onRecordRep,
      station,
      stationIdx,
      stats.longevityMultiplier,
      triggerBurst,
    ]
  );

  // Loop for Mechanic 1: Tempo Pendulum
  useEffect(() => {
    if (station.mechanic !== 'tempo-pendulum' || stationDone) return;
    let raf = 0;
    const start = performance.now();
    const animate = (now: number) => {
      const elapsed = (now - start) / 1000;
      // Smooth 3-1-2 feeling sine wave (gentle, readable speed)
      const val = 50 + Math.sin(elapsed * 2.15) * 44;
      pendulumPosRef.current = val;
      setPendulumPos(val);
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, [station.mechanic, stationDone]);

  const handlePendulumLock = useCallback(() => {
    if (stationDone || station.mechanic !== 'tempo-pendulum') return;
    const pos = pendulumPosRef.current;
    const isPerfect = pos >= 36 && pos <= 64;
    finishRep(isPerfect);
  }, [finishRep, station.mechanic, stationDone]);

  // Loop for Mechanic 2: Squeeze & Hold
  useEffect(() => {
    if (station.mechanic !== 'squeeze-hold' || stationDone) return;
    let raf = 0;
    let last = performance.now();
    const animate = (now: number) => {
      const dt = Math.min(0.06, (now - last) / 1000);
      last = now;
      if (holdingSqueezeRef.current) {
        const next = Math.min(100, squeezeValRef.current + dt * 62);
        squeezeValRef.current = next;
        setSqueezeVal(next);
      } else if (squeezeValRef.current > 0) {
        const next = Math.max(0, squeezeValRef.current - dt * 110);
        squeezeValRef.current = next;
        setSqueezeVal(next);
      }
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, [station.mechanic, stationDone]);

  const startSqueeze = useCallback(() => {
    if (stationDone || station.mechanic !== 'squeeze-hold') return;
    holdingSqueezeRef.current = true;
    setHoldingSqueeze(true);
  }, [station.mechanic, stationDone]);

  const releaseSqueeze = useCallback(() => {
    if (!holdingSqueezeRef.current || stationDone) return;
    holdingSqueezeRef.current = false;
    setHoldingSqueeze(false);
    const val = squeezeValRef.current;
    if (val < 18) return; // Accidental micro-tap
    const isPerfect = val >= 64 && val <= 90;
    squeezeValRef.current = 0;
    setSqueezeVal(0);
    finishRep(isPerfect);
  }, [finishRep, stationDone]);

  // Loop for Mechanic 3: Zone-2 Cadence
  useEffect(() => {
    if (station.mechanic !== 'zone2-cadence' || !cardioActive || stationDone)
      return;
    let raf = 0;
    let last = performance.now();
    let remaining = 12.0;

    const animate = (now: number) => {
      const dt = Math.min(0.06, (now - last) / 1000);
      last = now;

      remaining = Math.max(0, remaining - dt);
      setCardioTimeLeft(remaining);

      // Gentle decay
      const nextGauge = Math.max(8, cardioGaugeRef.current - dt * 24);
      cardioGaugeRef.current = nextGauge;
      setCardioGauge(nextGauge);

      cardioTotalTicksRef.current += 1;
      if (nextGauge >= 44 && nextGauge <= 78) {
        cardioInZoneTicksRef.current += 1;
      }

      if (remaining <= 0) {
        setCardioActive(false);
        const ratio =
          cardioTotalTicksRef.current > 0
            ? cardioInZoneTicksRef.current / cardioTotalTicksRef.current
            : 0;
        finishRep(ratio >= 0.55);
        return;
      }

      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, [cardioActive, finishRep, station.mechanic, stationDone]);

  const handleCardioStroke = useCallback(() => {
    if (stationDone || station.mechanic !== 'zone2-cadence') return;
    if (!cardioActive) {
      setCardioActive(true);
      cardioGaugeRef.current = 56;
      setCardioGauge(56);
      studioAudio.playCadenceTick();
      return;
    }
    studioAudio.playCadenceTick();
    const next = Math.min(98, cardioGaugeRef.current + 14.5);
    cardioGaugeRef.current = next;
    setCardioGauge(next);
  }, [cardioActive, station.mechanic, stationDone]);

  // Loop for Mechanic 4: Core Balance
  useEffect(() => {
    if (station.mechanic !== 'core-balance' || !balanceActive || stationDone)
      return;
    let raf = 0;
    let last = performance.now();
    let remaining = 10.0;
    const start = performance.now();

    const animate = (now: number) => {
      const dt = Math.min(0.06, (now - last) / 1000);
      last = now;
      const elapsed = (now - start) / 1000;

      remaining = Math.max(0, remaining - dt);
      setBalanceTimeLeft(remaining);

      // Gentle organic sway + slight gravity drift
      const swayForce =
        Math.sin(elapsed * 1.9) * 34 + Math.cos(elapsed * 3.1) * 18;
      balanceVelRef.current =
        (balanceVelRef.current + swayForce * dt) * Math.pow(0.28, dt);
      const nextPos = Math.max(
        -92,
        Math.min(92, balancePosRef.current + balanceVelRef.current * dt)
      );
      balancePosRef.current = nextPos;
      setBalancePos(nextPos);

      balanceTotalTicksRef.current += 1;
      if (Math.abs(nextPos) <= 34) {
        balanceInZoneTicksRef.current += 1;
      }

      if (remaining <= 0) {
        setBalanceActive(false);
        const ratio =
          balanceTotalTicksRef.current > 0
            ? balanceInZoneTicksRef.current / balanceTotalTicksRef.current
            : 0;
        finishRep(ratio >= 0.58);
        return;
      }

      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, [balanceActive, finishRep, station.mechanic, stationDone]);

  const nudgeBalance = useCallback(
    (dir: -1 | 1) => {
      if (stationDone || station.mechanic !== 'core-balance') return;
      if (!balanceActive) {
        setBalanceActive(true);
      }
      studioAudio.playSoftClick();
      balancePosRef.current = Math.max(
        -92,
        Math.min(92, balancePosRef.current + dir * 20)
      );
      balanceVelRef.current += dir * 28;
      setBalancePos(balancePosRef.current);
    },
    [balanceActive, station.mechanic, stationDone]
  );

  // Keyboard shortcuts (Space, ArrowLeft, ArrowRight)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (stationDone || profile.followAlongMode) return;
      if (e.code === 'Space') {
        e.preventDefault();
        if (station.mechanic === 'tempo-pendulum' && !e.repeat) {
          handlePendulumLock();
        } else if (station.mechanic === 'squeeze-hold' && !e.repeat) {
          startSqueeze();
        } else if (station.mechanic === 'zone2-cadence' && !e.repeat) {
          handleCardioStroke();
        }
      } else if (station.mechanic === 'core-balance') {
        if (e.code === 'ArrowLeft') {
          e.preventDefault();
          nudgeBalance(-1);
        } else if (e.code === 'ArrowRight') {
          e.preventDefault();
          nudgeBalance(1);
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' && station.mechanic === 'squeeze-hold') {
        e.preventDefault();
        releaseSqueeze();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [
    handleCardioStroke,
    handlePendulumLock,
    nudgeBalance,
    releaseSqueeze,
    startSqueeze,
    station.mechanic,
    stationDone,
    profile.followAlongMode,
  ]);

  const handleToggleSwap = () => {
    if (isSwapped) return;
    studioAudio.playSwapChime();
    setSwappedStations((prev) => ({ ...prev, [station.id]: true }));
    onUseJointSwap(station.swapName);
    setCoachBanner(`${coach.name}: "${coach.swapCallout}"`);
    studioAudio.speak(coach.swapCallout, station.coachId);
  };

  const handleAcceptHighFive = () => {
    setHighFiveOffer(false);
    studioAudio.playHighFive();
    onMentorHighFive();
    const line =
      mentor.highFiveLines[
        Math.floor(Math.random() * mentor.highFiveLines.length)
      ];
    setMentorLine(line);
    triggerBurst('+20 MENTOR HIGH-FIVE!', true);
  };

  const handleNextStation = () => {
    studioAudio.playSoftClick();
    if (stationIdx < CIRCUIT_STATIONS.length - 1) {
      setStationIdx((i) => i + 1);
    } else {
      studioAudio.playCelebration();
      onCompleteCircuit();
    }
  };

  // Live team leaderboard preview
  const livePods = TEAM_PODS.map((pod) => ({
    ...pod,
    livePoints:
      pod.baseWeeklyPoints +
      (pod.id === profile.teamPodId ? stats.totalPointsEarned : 0),
  })).sort((a, b) => b.livePoints - a.livePoints);

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 pb-12 pt-5 sm:px-6 lg:grid-cols-12">
      {/* Left Column: Coach Callout, Station Tracker & Live Squad Wall */}
      <div className="space-y-4 lg:col-span-4">
        {/* Coach Live Card */}
        <div className="glass-panel rounded-3xl p-5">
          <div className="flex items-center justify-between">
            <span className="rounded-full border border-amber-400/35 bg-amber-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-200">
              Station {stationIdx + 1} of {CIRCUIT_STATIONS.length}
            </span>
            <span className="text-xs font-semibold text-stone-300">
              {station.muscleFocus}
            </span>
          </div>

          <div className="mt-4 flex items-center gap-3.5">
            <AvatarPortrait
              src={coach.portrait}
              name={coach.name}
              role="coach"
              size="lg"
              ringColor="ring-amber-400/75"
            />
            <div>
              <h2 className="font-display text-xl font-semibold text-amber-50">
                {coach.name}
              </h2>
              <p className="text-xs font-semibold text-amber-300">
                {coach.title}
              </p>
            </div>
          </div>

          <div className="mt-3.5 rounded-2xl border border-amber-400/25 bg-stone-900/75 p-3.5 text-xs leading-relaxed text-stone-100">
            {coachBanner}
          </div>

          {/* 4-Station Stepper */}
          <div className="mt-4 grid grid-cols-4 gap-1.5">
            {CIRCUIT_STATIONS.map((st, idx) => {
              const done = idx < stationIdx || (idx === stationIdx && stationDone);
              const active = idx === stationIdx && !stationDone;
              return (
                <div
                  key={st.id}
                  className={`rounded-xl px-2 py-1.5 text-center text-[10px] font-bold transition ${
                    done
                      ? 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/40'
                      : active
                        ? 'bg-amber-400 text-stone-950'
                        : 'bg-stone-800/70 text-stone-400'
                  }`}
                >
                  Pod {idx + 1}
                </div>
              );
            })}
          </div>
        </div>

        {/* Clickable Mentor High-Five Burst */}
        {highFiveOffer && (
          <button
            type="button"
            onClick={handleAcceptHighFive}
            className="pulse-ring-amber glass-panel flex w-full items-center gap-3.5 rounded-3xl border-emerald-400/60 bg-emerald-950/50 p-4 text-left transition hover:scale-[1.01]"
          >
            <AvatarPortrait
              src={mentor.portrait}
              name={mentor.name}
              role="mentor"
              size="md"
              ringColor="ring-emerald-300"
            />
            <div className="flex-1">
              <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-300">
                <Hand className="h-4 w-4" />
                <span>Tap to High-Five {mentor.name}!</span>
              </div>
              <p className="mt-0.5 text-xs text-stone-100">
                Claim +20 Mentor Buddy Bonus points right now!
              </p>
            </div>
          </button>
        )}

        {mentorLine && !highFiveOffer && (
          <div className="glass-panel flex items-center gap-3 rounded-2xl border-emerald-400/30 p-3.5">
            <AvatarPortrait
              src={mentor.portrait}
              name={mentor.name}
              role="mentor"
              size="sm"
              ringColor="ring-emerald-400/60"
            />
            <p className="text-xs text-emerald-100">{mentorLine}</p>
          </div>
        )}

        {/* Live Studio Team Pod Wall */}
        <div className="glass-panel rounded-3xl p-4">
          <div className="mb-2.5 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
              <Trophy className="h-3.5 w-3.5" />
              <span>Live Studio Pod Wall</span>
            </div>
            <span className="text-[11px] text-stone-400">Weekly Board</span>
          </div>
          <div className="space-y-2">
            {livePods.map((pod, idx) => {
              const isMine = pod.id === profile.teamPodId;
              return (
                <div
                  key={pod.id}
                  className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs ${
                    isMine
                      ? 'border border-amber-400/40 bg-amber-500/15 font-bold text-amber-100'
                      : 'bg-stone-900/55 text-stone-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="w-4 text-center font-extrabold text-amber-300">
                      #{idx + 1}
                    </span>
                    <span>
                      {pod.name}
                      {isMine ? ' (You)' : ''}
                    </span>
                  </div>
                  <span className="tabular-nums">
                    {pod.livePoints.toLocaleString()} pts
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right Column: Interactive Pump Pod Station */}
      <div className="glass-panel relative flex flex-col justify-between rounded-3xl p-6 sm:p-8 lg:col-span-8">
        {/* Floating Points Feedback */}
        {floatText && (
          <div
            key={floatText.id}
            className={`animate-float-points pointer-events-none absolute left-1/2 top-16 z-20 rounded-full px-4 py-1.5 text-sm font-extrabold shadow-xl ${
              floatText.perfect
                ? 'bg-gradient-to-r from-amber-300 to-orange-400 text-stone-950'
                : 'bg-stone-100 text-stone-950'
            }`}
          >
            {floatText.text}
          </div>
        )}

        {/* Header + Zero-Penalty Joint Swap */}
        <div>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-widest text-amber-300">
                  {station.subtitle}
                </span>
                {isSwapped && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                    <ShieldCheck className="h-3 w-3" />
                    Joint-Safe Active (Full Pts)
                  </span>
                )}
              </div>
              <h3 className="mt-1 font-display text-2xl font-semibold text-white sm:text-3xl">
                {isSwapped ? station.swapName : station.name}
              </h3>
              <p className="mt-1.5 text-sm text-stone-300">
                {isSwapped ? station.swapInstruction : station.instruction}
              </p>
            </div>

            {!isSwapped && !stationDone && (
              <button
                type="button"
                onClick={handleToggleSwap}
                className={`flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-bold transition ${
                  swapRecommended
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100 shadow-lg shadow-emerald-950/40 hover:bg-emerald-500/30'
                    : 'border-stone-600 bg-stone-900/70 text-stone-200 hover:border-emerald-400/60 hover:text-emerald-200'
                }`}
              >
                <RefreshCw className="h-3.5 w-3.5 text-emerald-300" />
                <div className="text-left">
                  <div>
                    {swapRecommended ? 'Coach Recommended Swap' : 'Joint-Safe Swap'}
                  </div>
                  <div className="text-[10px] font-normal opacity-85">
                    Switch to {station.swapName} • Zero Penalty
                  </div>
                </div>
              </button>
            )}
          </div>

          {swapRecommended && !isSwapped && !stationDone && (
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-2 text-xs text-emerald-200">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-300" />
              <span>
                Based on your Lobby joint notes: <strong>{station.swapReason}</strong>
              </span>
            </div>
          )}

          {/* Real Live-Action Exercise Video Demo (switches immediately on Joint-Safe Swap) */}
          {!stationDone && (
            <div className="mt-4">
              <ExerciseVideoPlayer
                src={isSwapped ? station.swapVideoSrc : station.videoSrc}
                title={isSwapped ? station.swapName : station.name}
                subtitle={`${coach.name} • ${station.muscleFocus}`}
                badgeText={
                  isSwapped ? 'Joint-Safe Swap Demo' : 'Real Exercise Video'
                }
                compact
              />
            </div>
          )}
        </div>

        {/* Center Tactile Gameplay Stage */}
        <div className="my-5 flex flex-col items-center justify-center rounded-3xl border border-stone-700/60 bg-stone-950/60 px-5 py-6 sm:px-8">
          {!stationDone ? (
            profile.followAlongMode ? (
              <FollowAlongStationPacer
                station={station}
                isSwapped={isSwapped}
                repsDone={repsDone}
                onCompleteRep={() => finishRep(true)}
              />
            ) : (
            <>
              {/* MECHANIC 1: TEMPO PENDULUM */}
              {station.mechanic === 'tempo-pendulum' && (
                <div className="w-full max-w-lg space-y-6 text-center">
                  <div className="flex items-center justify-between text-xs font-bold text-stone-300">
                    <span>Controlled Reps</span>
                    <span className="text-amber-300">
                      {repsDone} / {station.targetReps}
                    </span>
                  </div>

                  {/* Pendulum Track */}
                  <div className="relative h-14 w-full overflow-hidden rounded-2xl border border-stone-700 bg-stone-900">
                    {/* Golden Sweet Spot */}
                    <div
                      className="absolute bottom-0 top-0 border-x-2 border-amber-300/80 bg-gradient-to-r from-amber-500/20 via-amber-400/35 to-amber-500/20"
                      style={{ left: '36%', width: '28%' }}
                    />
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-[10px] font-extrabold uppercase tracking-widest text-amber-200/80">
                      Golden Tempo Window
                    </div>
                    {/* Gliding Orb */}
                    <div
                      className="absolute top-1/2 h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-gradient-to-br from-amber-300 to-orange-500 shadow-lg shadow-amber-400/50"
                      style={{ left: `${pendulumPos}%` }}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handlePendulumLock}
                    className="w-full rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 py-4 text-base font-extrabold text-stone-950 shadow-xl transition hover:brightness-105 active:scale-[0.98]"
                  >
                    LOCK REP IN TEMPO (or Spacebar)
                  </button>
                </div>
              )}

              {/* MECHANIC 2: SQUEEZE & HOLD */}
              {station.mechanic === 'squeeze-hold' && (
                <div className="w-full max-w-lg space-y-6 text-center">
                  <div className="flex items-center justify-between text-xs font-bold text-stone-300">
                    <span>Scapular Squeeze Reps</span>
                    <span className="text-amber-300">
                      {repsDone} / {station.targetReps}
                    </span>
                  </div>

                  {/* Horizontal Tension Gauge */}
                  <div className="relative h-14 w-full overflow-hidden rounded-2xl border border-stone-700 bg-stone-900">
                    {/* Target Squeeze Band 64%..90% */}
                    <div
                      className="absolute bottom-0 top-0 border-x-2 border-emerald-300/80 bg-emerald-400/25"
                      style={{ left: '64%', width: '26%' }}
                    />
                    {/* Live Fill */}
                    <div
                      className={`h-full transition-colors ${
                        squeezeVal >= 64 && squeezeVal <= 90
                          ? 'bg-gradient-to-r from-emerald-400 to-amber-300'
                          : squeezeVal > 90
                            ? 'bg-rose-500/80'
                            : 'bg-amber-500/75'
                      }`}
                      style={{ width: `${squeezeVal}%` }}
                    />
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-between px-4 text-[11px] font-bold uppercase tracking-wider text-white drop-shadow">
                      <span>Tension: {Math.round(squeezeVal)}%</span>
                      <span className="text-emerald-200">Release Here →</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onMouseDown={startSqueeze}
                    onMouseUp={releaseSqueeze}
                    onMouseLeave={releaseSqueeze}
                    onTouchStart={(e) => {
                      e.preventDefault();
                      startSqueeze();
                    }}
                    onTouchEnd={releaseSqueeze}
                    className={`w-full select-none rounded-2xl py-4 text-base font-extrabold transition ${
                      holdingSqueeze
                        ? 'scale-[0.98] bg-emerald-400 text-stone-950 shadow-lg shadow-emerald-400/30'
                        : 'bg-gradient-to-r from-amber-400 to-orange-500 text-stone-950 shadow-xl hover:brightness-105'
                    }`}
                  >
                    {holdingSqueeze
                      ? 'SQUEEZING... RELEASE IN GREEN ZONE!'
                      : 'HOLD TO PULL & SQUEEZE (or Spacebar)'}
                  </button>
                </div>
              )}

              {/* MECHANIC 3: ZONE-2 CARDIO SWEET SPOT */}
              {station.mechanic === 'zone2-cadence' && (
                <div className="w-full max-w-lg space-y-6 text-center">
                  <div className="flex items-center justify-between text-xs font-bold text-stone-300">
                    <span>Zone-2 Aerobic Pocket</span>
                    <span className="font-mono text-base text-sky-300">
                      {cardioTimeLeft.toFixed(1)}s
                    </span>
                  </div>

                  <div className="relative h-14 w-full overflow-hidden rounded-2xl border border-stone-700 bg-stone-900">
                    {/* Too Slow */}
                    <div
                      className="absolute bottom-0 left-0 top-0 bg-stone-800/60"
                      style={{ width: '44%' }}
                    />
                    {/* Golden Zone-2 Pocket 44..78 */}
                    <div
                      className="absolute bottom-0 top-0 border-x-2 border-amber-300 bg-amber-400/25"
                      style={{ left: '44%', width: '34%' }}
                    />
                    {/* Redline Warning */}
                    <div
                      className="absolute bottom-0 right-0 top-0 bg-rose-500/20"
                      style={{ width: '22%' }}
                    />

                    {/* Needle */}
                    <div
                      className="absolute top-1/2 h-10 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-lg shadow-amber-300/60"
                      style={{ left: `${cardioGauge}%` }}
                    />

                    <div className="pointer-events-none absolute inset-0 flex items-center justify-between px-3 text-[10px] font-bold uppercase tracking-wider">
                      <span className="text-stone-400">Warm</span>
                      <span className="text-amber-200">
                        ★ Golden Zone-2 ★
                      </span>
                      <span className="text-rose-300">Redline</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleCardioStroke}
                    className="w-full rounded-2xl bg-gradient-to-r from-sky-400 via-amber-300 to-amber-400 py-4 text-base font-extrabold text-stone-950 shadow-xl transition hover:brightness-105 active:scale-[0.98]"
                  >
                    {cardioActive
                      ? isSwapped
                        ? 'TAP SMOOTH PEDAL STROKE (or Space)'
                        : 'TAP SMOOTH SKI PULL (or Space)'
                      : 'TAP TO START 12s ZONE-2 GROOVE'}
                  </button>
                </div>
              )}

              {/* MECHANIC 4: CORE BALANCE */}
              {station.mechanic === 'core-balance' && (
                <div className="w-full max-w-lg space-y-6 text-center">
                  <div className="flex items-center justify-between text-xs font-bold text-stone-300">
                    <span>Anti-Tilt Core Stability</span>
                    <span className="font-mono text-base text-orange-300">
                      {balanceTimeLeft.toFixed(1)}s
                    </span>
                  </div>

                  <div className="relative h-14 w-full overflow-hidden rounded-2xl border border-stone-700 bg-stone-900">
                    {/* Center Stability Band (-34..+34 mapped to 33%..67%) */}
                    <div
                      className="absolute bottom-0 top-0 border-x-2 border-emerald-400/80 bg-emerald-500/25"
                      style={{ left: '33%', width: '34%' }}
                    />
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-[10px] font-extrabold uppercase tracking-widest text-emerald-200/85">
                      Tall &amp; Centered
                    </div>
                    {/* Core Marker */}
                    <div
                      className={`absolute top-1/2 h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-lg ${
                        Math.abs(balancePos) <= 34
                          ? 'bg-emerald-400 shadow-emerald-400/60'
                          : 'bg-orange-500 shadow-orange-500/60'
                      }`}
                      style={{ left: `${50 + balancePos * 0.48}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => nudgeBalance(-1)}
                      className="flex items-center justify-center gap-2 rounded-2xl border border-stone-600 bg-stone-800/90 py-4 text-sm font-extrabold text-white transition hover:border-emerald-400 hover:bg-stone-700 active:scale-[0.98]"
                    >
                      <ArrowLeft className="h-5 w-5 text-emerald-300" />
                      <span>Nudge Left (←)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => nudgeBalance(1)}
                      className="flex items-center justify-center gap-2 rounded-2xl border border-stone-600 bg-stone-800/90 py-4 text-sm font-extrabold text-white transition hover:border-emerald-400 hover:bg-stone-700 active:scale-[0.98]"
                    >
                      <span>Nudge Right (→)</span>
                      <ArrowRight className="h-5 w-5 text-emerald-300" />
                    </button>
                  </div>
                </div>
              )}
            </>
            )
          ) : (
            <div className="flex flex-col items-center py-4 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 ring-2 ring-emerald-400">
                <CheckCircle2 className="h-9 w-9 text-emerald-300" />
              </div>
              <h4 className="mt-3 font-display text-2xl font-semibold text-amber-50">
                Station {stationIdx + 1} Complete!
              </h4>
              <p className="mt-1.5 max-w-md text-sm text-stone-300">
                {coach.name} marks your form card and adds your points straight to
                your Munch Credits and Team Pod score.
              </p>
              <button
                type="button"
                onClick={handleNextStation}
                className="pulse-ring-amber mt-6 flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 px-8 py-4 text-base font-extrabold text-stone-950 shadow-xl transition hover:brightness-105"
              >
                <span>
                  {stationIdx < CIRCUIT_STATIONS.length - 1
                    ? `Rotate to Station ${stationIdx + 2}: ${CIRCUIT_STATIONS[stationIdx + 1].name}`
                    : 'Cooldown & Check the Squad Milestone Wall'}
                </span>
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>

        {/* Bottom Live Stats Ribbon */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-700/60 pt-4 text-xs text-stone-300">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 font-semibold text-amber-200">
              <Flame className="h-4 w-4 text-amber-400" />
              Session Total: {stats.totalPointsEarned} pts
            </span>
            <span className="flex items-center gap-1.5 font-semibold text-emerald-200">
              <Sparkles className="h-4 w-4 text-emerald-300" />
              Multiplier: {stats.longevityMultiplier}×
            </span>
          </div>
          <span className="text-[11px] text-stone-400">
            Zero-ego 40+ pacing • Every clean rep counts
          </span>
        </div>
      </div>
    </div>
  );
};
