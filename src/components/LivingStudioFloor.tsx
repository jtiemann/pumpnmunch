import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Film,
  Maximize2,
  Pause,
  Play,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { COACHES, MENTORS, TEAM_PODS } from '../engine/cast';
import { studioAudio, type VoiceSpeakerId } from '../engine/audioEngine';
import { AvatarPortrait } from './AvatarPortrait';
import type { CoachId, MentorId } from '../engine/types';

interface LivingStudioFloorProps {
  onJumpToMemberMode: () => void;
}

interface CinemaCamera {
  id: 'turf' | 'coaching' | 'conditioning' | 'munchbar';
  camNumber: string;
  zoneTitle: string;
  sceneHeadline: string;
  videoSrc: string;
  posterSrc: string;
  coachId: CoachId;
  mentorId: MentorId;
  durationHintSec: number;
  ambientNote: string;
  captions: {
    speaker: string;
    role: string;
    line: string;
    creditNote: string;
  }[];
}

const CINEMA_CAMERAS: CinemaCamera[] = [
  {
    id: 'coaching',
    camNumber: 'CAM 01',
    zoneTitle: 'Strength Floor • Guided Coaching',
    sceneHeadline: 'Controlled Strength & Form Supervision',
    videoSrc: '/videos/cam-coaching.mp4',
    posterSrc: '/assets/scene-pods.jpg',
    coachId: 'jon',
    mentorId: 'marla',
    durationHintSec: 12,
    ambientNote: 'Slow eccentric curls & posture cues • Zero-ego 40+ pacing',
    captions: [
      {
        speaker: 'Coach Jon',
        role: 'Strength & Form Coach',
        line: 'Easy on the lowering phase—three full seconds down. Keep your elbows quiet and shoulders relaxed.',
        creditNote: '+24 Form Credit • Smooth 3-1-2 Tempo',
      },
      {
        speaker: 'Coach Jon',
        role: 'Strength & Form Coach',
        line: 'That’s the posture we want. We lift so carrying every grocery bag in one trip feels effortless at 75.',
        creditNote: '+15 Joint-Care Bonus • Neutral Wrist Alignment',
      },
      {
        speaker: 'Marla',
        role: 'Peer Mentor (56)',
        line: 'Look how steady that rep was—zero rush, all control. Two more like that and the brioche sliders are yours.',
        creditNote: '+20 Mentor Buddy Credit • Silver Sleds Pod',
      },
    ],
  },
  {
    id: 'turf',
    camNumber: 'CAM 02',
    zoneTitle: 'Warm-Up & Mobility Studio',
    sceneHeadline: 'Morning Joint Prep & Dynamic Mobility',
    videoSrc: '/videos/cam-turf.mp4',
    posterSrc: '/assets/scene-turf.jpg',
    coachId: 'bob',
    mentorId: 'brigitte',
    durationHintSec: 14,
    ambientNote: 'Unhurried morning mobility • Unlocking 1.25× Longevity Credit',
    captions: [
      {
        speaker: 'Coach Bob',
        role: 'Mobility & Joint-Care Coach',
        line: 'No rushing on the warm-up floor. Breathe into the ribs, let the shoulders drop, and wake up the hips.',
        creditNote: '+25 Warm-Up Credit • Joint Prep Phase',
      },
      {
        speaker: 'Brigitte',
        role: 'Peer Mentor (61)',
        line: 'Five calm minutes here changes how your knees and back feel for the rest of the entire day.',
        creditNote: '1.25× Longevity Multiplier Active',
      },
      {
        speaker: 'Coach Bob',
        role: 'Mobility & Joint-Care Coach',
        line: 'Beautiful symmetry—smooth range of motion beats forcing a deep stretch every single morning.',
        creditNote: '+30 Mobility Mastery • Morning Movers Pod',
      },
    ],
  },
  {
    id: 'conditioning',
    camNumber: 'CAM 03',
    zoneTitle: 'Endurance & Zone-2 Conditioning',
    sceneHeadline: 'Low-Impact Erg & Conversational Cardio',
    videoSrc: '/videos/cam-conditioning.mp4',
    posterSrc: '/assets/scene-pods.jpg',
    coachId: 'josh',
    mentorId: 'katy',
    durationHintSec: 12,
    ambientNote: 'Steady Zone-2 rowing cadence • Joint-friendly aerobic longevity',
    captions: [
      {
        speaker: 'Coach Josh',
        role: 'Team Pod & Conditioning Coach',
        line: 'Legs first, then tall lean, then smooth pull to the ribs. Stay right in that conversational Zone-2 rhythm.',
        creditNote: '+35 Zone-2 Sweet Spot Credit',
      },
      {
        speaker: 'Katy',
        role: 'Peer Mentor (48)',
        line: 'Love this pace—steady heart rate, zero redlining, and our pod just crept ahead on the weekly board.',
        creditNote: '+20 Team Consistency Bonus • Iron Sprouts',
      },
      {
        speaker: 'Coach Josh',
        role: 'Team Pod & Conditioning Coach',
        line: 'Smooth recovery slide back in. Consistency wins every Tuesday—save the sprinting for the espresso line.',
        creditNote: '+28 Aerobic Cadence Credit',
      },
    ],
  },
  {
    id: 'munchbar',
    camNumber: 'CAM 04',
    zoneTitle: 'The Munch Bar & Sunlit Patio',
    sceneHeadline: 'Post-Workout Espresso, Pastries & Conversation',
    videoSrc: '/videos/cam-munchbar.mp4',
    posterSrc: '/assets/scene-lobby.jpg',
    coachId: 'larry',
    mentorId: 'david',
    durationHintSec: 11,
    ambientNote: 'Earned Pump Points redeemed for warm croissants, sliders & espresso',
    captions: [
      {
        speaker: 'David',
        role: 'Peer Mentor (54)',
        line: 'Honestly, half the reason my streak hit 142 sessions is sitting right here in the sun with fresh espresso afterward.',
        creditNote: 'Redeemed 130 pts • Almond Croissant & Espresso',
      },
      {
        speaker: 'Coach Larry',
        role: 'Balance & Comeback Coach',
        line: 'Show up, move well, earn your bite. Good company at this table keeps people coming back for years.',
        creditNote: 'Redeemed 180 pts • Turkey Brioche Sliders',
      },
      {
        speaker: 'David',
        role: 'Peer Mentor (54)',
        line: 'First round of recovery mocktails is on my mentor credits—see everyone back on the turf Thursday at eight.',
        creditNote: 'Community Table • 142-Session Streak',
      },
    ],
  },
];

export const LivingStudioFloor: React.FC<LivingStudioFloorProps> = ({
  onJumpToMemberMode,
}) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [autoCut, setAutoCut] = useState(true);
  const [cleanCinema, setCleanCinema] = useState(false);
  const [captionIdx, setCaptionIdx] = useState(0);
  const [cutProgress, setCutProgress] = useState(0);
  const [studioClockMin, setStudioClockMin] = useState(8 * 60 + 24);
  const [sessionPointsPool, setSessionPointsPool] = useState(2480);
  const [soundReady, setSoundReady] = useState(
    () => studioAudio.isUnlocked() && !studioAudio.isMuted()
  );

  const stageRef = useRef<HTMLDivElement | null>(null);
  const activeCam = CINEMA_CAMERAS[activeIdx];
  const coach = COACHES[activeCam.coachId];
  const mentor = MENTORS[activeCam.mentorId];
  const currentCaption =
    activeCam.captions[captionIdx % activeCam.captions.length];

  const captionSpeakerId: VoiceSpeakerId = (() => {
    const s = currentCaption.speaker.toLowerCase();
    if (s.includes('bob')) return 'bob';
    if (s.includes('jon')) return 'jon';
    if (s.includes('josh')) return 'josh';
    if (s.includes('larry')) return 'larry';
    if (s.includes('marla')) return 'marla';
    if (s.includes('brigitte')) return 'brigitte';
    if (s.includes('katy')) return 'katy';
    return 'david';
  })();

  useEffect(() => {
    return studioAudio.subscribe(() => {
      setSoundReady(studioAudio.isUnlocked() && !studioAudio.isMuted());
    });
  }, []);

  // Speak documentary coach/mentor caption aloud whenever unlocked & active
  useEffect(() => {
    if (soundReady && studioAudio.isVoiceEnabled()) {
      studioAudio.speak(currentCaption.line, captionSpeakerId);
    }
    return () => {
      studioAudio.stopSpeech();
    };
  }, [activeIdx, captionIdx, soundReady, currentCaption.line, captionSpeakerId]);

  const handleEnableSound = () => {
    studioAudio.unlockAndStartAmbience();
    setSoundReady(true);
    setTimeout(() => {
      studioAudio.speak(currentCaption.line, captionSpeakerId);
    }, 120);
  };

  // Documentary auto-cut timer + calm studio clock
  useEffect(() => {
    const tickMs = 150;
    const cutSeconds = activeCam.durationHintSec;

    const timer = window.setInterval(() => {
      if (autoCut) {
        setCutProgress((prev) => {
          const next = prev + tickMs / (cutSeconds * 1000);
          if (next >= 1) {
            setActiveIdx((i) => (i + 1) % CINEMA_CAMERAS.length);
            setCaptionIdx((c) => c + 1);
            setSessionPointsPool((p) => p + 25);
            return 0;
          }
          return next;
        });
      }
    }, tickMs);

    return () => window.clearInterval(timer);
  }, [activeCam.durationHintSec, autoCut]);

  // Subtle caption rotation when locked on a single camera
  useEffect(() => {
    const captionTimer = window.setInterval(() => {
      setCaptionIdx((c) => c + 1);
      setStudioClockMin((m) => m + 1);
      setSessionPointsPool((p) => p + 18);
    }, 6500);
    return () => window.clearInterval(captionTimer);
  }, []);

  const selectCamera = (idx: number) => {
    studioAudio.playSoftClick();
    setActiveIdx(idx);
    setCutProgress(0);
  };

  const handleFullscreen = () => {
    const el = stageRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
  };

  const formattedClock = (() => {
    const h24 = Math.floor(studioClockMin / 60) % 24;
    const m = studioClockMin % 60;
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return `${h12}:${m.toString().padStart(2, '0')} ${h24 >= 12 ? 'PM' : 'AM'}`;
  })();

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 pb-16 pt-4 sm:px-6">
      {/* Full-Bleed Cinema Documentary Stage */}
      <div
        ref={stageRef}
        className="relative overflow-hidden rounded-3xl border border-amber-200/15 bg-black shadow-2xl shadow-black/80"
      >
        <div className="relative aspect-[16/9] w-full max-h-[76vh] bg-black">
          {/* Cross-fading Real Full HD 1080p Live-Action Cameras */}
          {CINEMA_CAMERAS.map((cam, idx) => {
            const isActive = idx === activeIdx;
            return (
              <video
                key={cam.id}
                src={cam.videoSrc}
                poster={cam.posterSrc}
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ease-in-out ${
                  isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                }`}
                style={{
                  filter: 'contrast(1.04) saturate(1.06) brightness(0.95)',
                }}
              />
            );
          })}

          {/* Subtle Cinema Anamorphic Vignette (light touch so real people stay bright & crisp) */}
          <div
            className={`pointer-events-none absolute inset-0 z-20 transition-opacity duration-500 ${
              cleanCinema ? 'opacity-20' : 'opacity-100'
            }`}
            style={{
              background:
                'linear-gradient(180deg, rgba(10,8,7,0.52) 0%, rgba(10,8,7,0.04) 26%, rgba(10,8,7,0.08) 62%, rgba(10,8,7,0.78) 100%)',
            }}
          />

          {/* Top Cinema Bar: Live Camera Identity & Quiet Controls */}
          <div className="absolute left-4 right-4 top-4 z-30 flex flex-wrap items-center justify-between gap-2 sm:left-6 sm:right-6 sm:top-5">
            {!cleanCinema ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 rounded-full bg-black/55 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-stone-100 backdrop-blur-md ring-1 ring-white/15">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-rose-500" />
                  <span className="font-mono text-[11px] text-amber-200">
                    {activeCam.camNumber}
                  </span>
                  <span className="text-white/40">•</span>
                  <span>{activeCam.zoneTitle}</span>
                </div>

                <span className="hidden rounded-full bg-black/45 px-3 py-1.5 font-mono text-[11px] text-stone-200 backdrop-blur-md ring-1 ring-white/10 md:inline-block">
                  {formattedClock} • MORNING SESSION
                </span>
              </div>
            ) : (
              <div />
            )}

            {/* Minimal Film Controls */}
            <div className="flex items-center gap-1.5">
              {!soundReady && (
                <button
                  type="button"
                  onClick={handleEnableSound}
                  className="pulse-ring-amber flex items-center gap-1.5 rounded-full bg-amber-400 px-3.5 py-1.5 text-[11px] font-extrabold text-stone-950 shadow-lg transition hover:brightness-105"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>Turn On Studio Sound &amp; Voice</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  studioAudio.playSoftClick();
                  setAutoCut((a) => !a);
                }}
                className="flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1.5 text-[11px] font-semibold text-stone-100 backdrop-blur-md ring-1 ring-white/15 transition hover:bg-black/75"
                title={
                  autoCut
                    ? 'Pause automatic documentary camera cuts'
                    : 'Resume automatic documentary camera cuts'
                }
              >
                {autoCut ? (
                  <>
                    <Pause className="h-3.5 w-3.5 text-amber-300" />
                    <span className="hidden sm:inline">Auto-Cut On</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 text-emerald-300" />
                    <span className="hidden sm:inline">Locked Cam</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  studioAudio.playSoftClick();
                  setCleanCinema((c) => !c);
                }}
                className="flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1.5 text-[11px] font-semibold text-stone-100 backdrop-blur-md ring-1 ring-white/15 transition hover:bg-black/75"
                title={
                  cleanCinema ? 'Show documentary captions' : 'Pure cinema view'
                }
              >
                {cleanCinema ? (
                  <>
                    <Eye className="h-3.5 w-3.5 text-amber-300" />
                    <span className="hidden sm:inline">Show Captions</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="h-3.5 w-3.5 text-stone-300" />
                    <span className="hidden sm:inline">Pure Film</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleFullscreen}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-black/55 text-stone-100 backdrop-blur-md ring-1 ring-white/15 transition hover:bg-black/75"
                title="Fullscreen cinema view"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Bottom Documentary Lower-Third Caption (subtle movie style, hidden in Pure Film mode) */}
          {!cleanCinema && (
            <div className="absolute bottom-5 left-4 right-4 z-30 flex flex-col justify-between gap-4 sm:bottom-7 sm:left-7 sm:right-7 md:flex-row md:items-end">
              {/* Film-style Coach/Mentor Documentary Subtitle */}
              <div className="max-w-2xl space-y-1.5">
                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-300/95">
                  <Film className="h-3.5 w-3.5" />
                  <span>{activeCam.sceneHeadline}</span>
                </div>
                <p className="font-display text-lg font-medium leading-snug text-white drop-shadow-md sm:text-2xl">
                  “{currentCaption.line}”
                </p>
                <div className="flex flex-wrap items-center gap-2.5 pt-0.5 text-xs text-stone-200/90">
                  <span className="font-semibold text-amber-100">
                    {currentCaption.speaker}
                  </span>
                  <span className="text-white/35">—</span>
                  <span className="text-stone-300">{currentCaption.role}</span>
                  <span className="hidden text-white/30 sm:inline">•</span>
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-200 backdrop-blur-sm">
                    {currentCaption.creditNote}
                  </span>
                </div>
              </div>

              {/* Quiet Studio Telemetry Corner */}
              <div className="hidden shrink-0 rounded-2xl bg-black/50 px-4 py-3 text-right backdrop-blur-md ring-1 ring-white/12 lg:block">
                <div className="text-[10px] font-semibold uppercase tracking-widest text-stone-400">
                  Morning Studio Pool
                </div>
                <div className="mt-0.5 font-display text-2xl font-semibold tabular-nums text-amber-200">
                  {sessionPointsPool.toLocaleString()}{' '}
                  <span className="font-sans text-xs font-medium text-stone-300">
                    pts
                  </span>
                </div>
                <div className="text-[11px] text-stone-300/80">
                  {activeCam.ambientNote}
                </div>
              </div>
            </div>
          )}

          {/* Ultra-thin Documentary Auto-Cut Progress Hairline */}
          <div className="absolute bottom-0 left-0 right-0 z-30 h-[2px] bg-white/10">
            <div
              className="h-full bg-amber-400/85 transition-all duration-150 ease-linear"
              style={{ width: autoCut ? `${cutProgress * 100}%` : '0%' }}
            />
          </div>
        </div>
      </div>

      {/* Multi-Camera Cinema Switcher Strip (4 Live Real-Video Thumbnails) */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        {CINEMA_CAMERAS.map((cam, idx) => {
          const isSelected = idx === activeIdx;
          const camCoach = COACHES[cam.coachId];
          return (
            <button
              key={cam.id}
              type="button"
              onClick={() => selectCamera(idx)}
              className={`group relative overflow-hidden rounded-2xl border text-left transition ${
                isSelected
                  ? 'border-amber-400/80 ring-2 ring-amber-400/30'
                  : 'border-stone-700/70 opacity-80 hover:border-amber-200/40 hover:opacity-100'
              }`}
            >
              <div className="relative aspect-[16/9] w-full bg-stone-950">
                <video
                  src={cam.videoSrc}
                  poster={cam.posterSrc}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="metadata"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/35" />

                <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5 rounded-full bg-black/65 px-2 py-0.5 text-[10px] font-mono font-semibold text-stone-100 backdrop-blur">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isSelected ? 'animate-pulse bg-rose-500' : 'bg-stone-400'
                    }`}
                  />
                  <span>{cam.camNumber}</span>
                </div>

                <div className="absolute bottom-2.5 left-2.5 right-2.5">
                  <div className="truncate text-xs font-bold text-white">
                    {cam.zoneTitle}
                  </div>
                  <div className="truncate text-[11px] text-amber-200/90">
                    {camCoach.name} on floor
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Editorial Studio Notes Below the Film (Clean, Magazine-Like, Non-Gamey) */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* On-Camera Coach & Peer Mentor Pair */}
        <div className="glass-panel rounded-3xl p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-amber-300">
              On Camera Right Now • {activeCam.zoneTitle}
            </span>
            <span className="text-xs text-stone-400">
              40+ Form-First Club
            </span>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="flex items-start gap-3.5 rounded-2xl border border-stone-700/50 bg-stone-900/60 p-4">
              <AvatarPortrait
                src={coach.portrait}
                name={coach.name}
                role="coach"
                size="md"
                ringColor="ring-amber-400/60"
              />
              <div className="min-w-0">
                <div className="font-display text-base font-semibold text-amber-50">
                  {coach.name}
                </div>
                <div className="text-[11px] font-semibold text-amber-300">
                  {coach.title}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-stone-300">
                  {coach.bio}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-2xl border border-stone-700/50 bg-stone-900/60 p-4">
              <AvatarPortrait
                src={mentor.portrait}
                name={mentor.name}
                role="mentor"
                size="md"
                ringColor="ring-emerald-400/60"
              />
              <div className="min-w-0">
                <div className="font-display text-base font-semibold text-stone-50">
                  {mentor.name}{' '}
                  <span className="text-xs font-normal text-stone-400">
                    (Age {mentor.age})
                  </span>
                </div>
                <div className="text-[11px] font-semibold text-emerald-300">
                  Peer Mentor • {mentor.badge}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-stone-300">
                  “{mentor.bistroQuote}”
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Quiet Studio Consistency Board + Join Floor CTA */}
        <div className="glass-panel flex flex-col justify-between rounded-3xl p-6 lg:col-span-5">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-stone-300">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              <span>Weekly Community Consistency Board</span>
            </div>
            <div className="mt-3.5 space-y-2.5">
              {TEAM_PODS.map((pod, idx) => (
                <div
                  key={pod.id}
                  className="flex items-center justify-between border-b border-stone-800 pb-2 text-xs last:border-b-0 last:pb-0"
                >
                  <div>
                    <span className="font-semibold text-stone-100">
                      {pod.name}
                    </span>
                    <span className="ml-2 text-stone-400">
                      ({pod.membersCount} regulars)
                    </span>
                  </div>
                  <span className="font-mono font-semibold text-amber-200">
                    {(
                      pod.baseWeeklyPoints +
                      (idx === 0 ? Math.round(sessionPointsPool * 0.15) : 0)
                    ).toLocaleString()}{' '}
                    pts
                  </span>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              studioAudio.playSoftClick();
              onJumpToMemberMode();
            }}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 px-5 py-3.5 text-sm font-extrabold text-stone-950 shadow-lg transition hover:brightness-105"
          >
            <span>Step Onto the Floor Yourself (Guided Session)</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
