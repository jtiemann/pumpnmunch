import React, { useEffect, useRef, useState } from 'react';
import { Activity, Pause, Play } from 'lucide-react';
import type { CircuitStation } from '../engine/types';
import { studioAudio } from '../engine/audioEngine';

interface FollowAlongStationPacerProps {
  station: CircuitStation;
  isSwapped: boolean;
  repsDone: number;
  onCompleteRep: () => void;
}

export const FollowAlongStationPacer: React.FC<
  FollowAlongStationPacerProps
> = ({ station, isSwapped, repsDone, onCompleteRep }) => {
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const lastCueRef = useRef(-1);

  const isRepBased =
    station.mechanic === 'tempo-pendulum' ||
    station.mechanic === 'squeeze-hold';
  const durationSec = isRepBased
    ? 6 // 3s lower/pull, 1s pause, 2s return
    : station.mechanic === 'zone2-cadence'
      ? 45
      : 30; // 15s left + 15s right balance

  useEffect(() => {
    setRunning(false);
    setElapsed(0);
    lastCueRef.current = -1;
  }, [station.id]);

  useEffect(() => {
    if (!running) return;
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.08, (now - last) / 1000);
      last = now;

      setElapsed((prev) => {
        const next = prev + dt;

        // Gentle coaching audio cues
        if (isRepBased) {
          const secMark = Math.floor(next);
          if (secMark > lastCueRef.current && next < durationSec) {
            lastCueRef.current = secMark;
            if (secMark === 0) {
              studioAudio.playCadenceTick();
              studioAudio.speak('Lower slowly, three, two, one.', station.coachId);
            } else if (secMark === 3) {
              studioAudio.playCadenceTick();
              studioAudio.speak('Hold.', station.coachId);
            } else if (secMark === 4) {
              studioAudio.playCadenceTick();
              studioAudio.speak('Drive up smoothly.', station.coachId);
            }
          }
        } else if (station.mechanic === 'core-balance') {
          if (prev < 15 && next >= 15) {
            studioAudio.playSwapChime();
            studioAudio.speak('Halfway there! Switch sides smoothly.', station.coachId);
          }
        } else if (station.mechanic === 'zone2-cadence') {
          const beat = Math.floor(next / 3);
          if (beat > lastCueRef.current && next < durationSec) {
            lastCueRef.current = beat;
            studioAudio.playCadenceTick();
          }
        }

        if (next >= durationSec) {
          lastCueRef.current = -1;
          onCompleteRep();
          // Keep running automatically for next rep if rep-based
          if (!isRepBased) {
            setRunning(false);
          }
          return 0;
        }
        return next;
      });

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [durationSec, isRepBased, onCompleteRep, running, station.mechanic]);

  const progress = Math.min(1, elapsed / durationSec);
  const remaining = Math.max(0, Math.ceil(durationSec - elapsed));

  let phaseLabel = 'Stand Tall & Ready';
  let movementTip = '';

  if (station.mechanic === 'tempo-pendulum') {
    movementTip = isSwapped
      ? 'Stand in front of a sturdy chair — gently tap hips down for 3s, pause, stand tall!'
      : 'Bodyweight or light-weight squat — smooth 3s lower, 1s pause, 2s drive up!';
    if (running) {
      phaseLabel =
        elapsed < 3
          ? 'Lower Slowly (3-2-1)...'
          : elapsed < 4
            ? 'Hold Bottom — Chest Proud!'
            : 'Drive Up Smoothly!';
    }
  } else if (station.mechanic === 'squeeze-hold') {
    movementTip = isSwapped
      ? 'Seated or standing neutral row — pull elbows back and squeeze shoulder blades!'
      : 'Band/doorway row or upright Y-W squeeze — draw shoulder blades down & together!';
    if (running) {
      phaseLabel =
        elapsed < 2.5
          ? 'Pull & Open Chest...'
          : elapsed < 4.5
            ? 'Hold Scapular Squeeze!'
            : 'Release With Control!';
    }
  } else if (station.mechanic === 'zone2-cadence') {
    movementTip = isSwapped
      ? 'Brisk seated knee-lifts or gentle step-jacks — conversational Zone-2 pace!'
      : 'Brisk march in place or rhythmic air-ski arms — breathe through your nose!';
    if (running) {
      phaseLabel =
        remaining > 15
          ? 'Steady Zone-2 Rhythm — Could Hold a Chat!'
          : 'Final 15s — Smooth Finish!';
    }
  } else {
    movementTip = isSwapped
      ? 'Tandem stance (heel-to-toe) near a wall/chair — tall crown, quiet ribs!'
      : 'Single-leg balance (hold a chair lightly if needed) — switch legs at halfway!';
    if (running) {
      phaseLabel =
        elapsed < 15
          ? 'Left Side Steady — Tall Posture!'
          : 'Switch Sides! Right Side Steady!';
    }
  }

  return (
    <div className="w-full max-w-lg space-y-5 text-center">
      <div className="inline-flex items-center gap-2 rounded-full border border-teal-400/40 bg-teal-500/15 px-3 py-1 text-xs font-bold text-teal-200">
        <Activity className="h-3.5 w-3.5" />
        <span>
          Hands-Free Follow-Along •{' '}
          {isRepBased
            ? `Rep ${Math.min(repsDone + 1, station.targetReps)} of ${station.targetReps} (6s Tempo)`
            : `${durationSec}s Guided Interval`}
        </span>
      </div>

      <p className="text-xs leading-relaxed text-stone-200">{movementTip}</p>

      {/* Big Readable Room-Distance Cue */}
      <div className="rounded-2xl border border-teal-400/30 bg-stone-900/80 px-5 py-6">
        <div className="font-display text-4xl font-bold tabular-nums text-teal-200">
          {remaining}s
        </div>
        <div className="mt-1.5 text-sm font-bold text-amber-200">
          {phaseLabel}
        </div>
        <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-stone-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-teal-400 via-emerald-400 to-amber-300 transition-all duration-100"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        <button
          type="button"
          onClick={() => {
            studioAudio.playSoftClick();
            setRunning((r) => !r);
          }}
          className={`flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-base font-extrabold transition ${
            running
              ? 'bg-amber-400 text-stone-950 shadow-lg'
              : 'bg-gradient-to-r from-teal-400 to-emerald-400 text-stone-950 shadow-xl hover:brightness-105'
          }`}
        >
          {running ? (
            <>
              <Pause className="h-5 w-5" />
              <span>Pause Real-Time Pacer</span>
            </>
          ) : (
            <>
              <Play className="h-5 w-5" />
              <span>
                {elapsed > 0 || repsDone > 0
                  ? 'Resume Guided Pacer'
                  : 'Start Hands-Free Coaching Pacer'}
              </span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            setRunning(false);
            setElapsed(0);
            onCompleteRep();
          }}
          className="text-xs font-semibold text-stone-400 underline-offset-4 transition hover:text-amber-200 hover:underline"
        >
          {isRepBased
            ? 'Mark this rep done now →'
            : 'Finished early? Complete station now →'}
        </button>
      </div>
    </div>
  );
};
