import React, { useState } from 'react';
import { RefreshCw, ShieldCheck, Video, X } from 'lucide-react';
import { CIRCUIT_STATIONS, WARMUP_MOVES } from '../engine/exercises';
import { COACHES } from '../engine/cast';
import { studioAudio } from '../engine/audioEngine';
import { ExerciseVideoPlayer } from './ExerciseVideoPlayer';

interface ExerciseLibraryModalProps {
  open: boolean;
  onClose: () => void;
}

interface VideoEntry {
  id: string;
  section: 'Warm-Up Turf' | 'Pump Pods' | 'Joint-Safe Swaps';
  title: string;
  subtitle: string;
  coachName: string;
  cue: string;
  videoSrc: string;
  isSwap?: boolean;
}

const ALL_ENTRIES: VideoEntry[] = [
  ...WARMUP_MOVES.map((m) => ({
    id: `warmup-${m.id}`,
    section: 'Warm-Up Turf' as const,
    title: m.name,
    subtitle: m.targetArea,
    coachName: COACHES.bob.name,
    cue: m.cue,
    videoSrc: m.videoSrc,
  })),
  ...CIRCUIT_STATIONS.map((s) => ({
    id: `main-${s.id}`,
    section: 'Pump Pods' as const,
    title: s.name,
    subtitle: s.muscleFocus,
    coachName: COACHES[s.coachId].name,
    cue: s.subtitle,
    videoSrc: s.videoSrc,
  })),
  ...CIRCUIT_STATIONS.map((s) => ({
    id: `swap-${s.id}`,
    section: 'Joint-Safe Swaps' as const,
    title: s.swapName,
    subtitle: `Zero-Penalty Swap for ${s.name}`,
    coachName: COACHES[s.coachId].name,
    cue: s.swapReason,
    videoSrc: s.swapVideoSrc,
    isSwap: true,
  })),
];

export const ExerciseLibraryModal: React.FC<ExerciseLibraryModalProps> = ({
  open,
  onClose,
}) => {
  const [selectedId, setSelectedId] = useState<string>(ALL_ENTRIES[3].id); // Default to Goblet Squat
  const [filter, setFilter] = useState<
    'All' | 'Warm-Up Turf' | 'Pump Pods' | 'Joint-Safe Swaps'
  >('All');

  if (!open) return null;

  const visibleEntries =
    filter === 'All'
      ? ALL_ENTRIES
      : ALL_ENTRIES.filter((e) => e.section === filter);

  const active =
    ALL_ENTRIES.find((e) => e.id === selectedId) ?? visibleEntries[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="glass-panel relative max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-3xl p-6 sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close exercise video library"
          className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full bg-stone-800/80 text-stone-300 transition hover:bg-stone-700 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-5 pr-10">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-200">
            <Video className="h-3.5 w-3.5" />
            <span>Real-Action Exercise Video Library</span>
          </span>
          <h2 className="mt-2 font-display text-2xl font-semibold text-amber-50 sm:text-3xl">
            Watch Every Movement &amp; Joint-Safe Swap
          </h2>
          <p className="mt-1 text-xs text-stone-300 sm:text-sm">
            Study real HD human demonstrations at normal speed or 0.65× slow-motion before stepping onto the floor.
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div className="mb-5 flex flex-wrap gap-2">
          {(
            ['All', 'Warm-Up Turf', 'Pump Pods', 'Joint-Safe Swaps'] as const
          ).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                studioAudio.playSoftClick();
                setFilter(tab);
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                filter === tab
                  ? 'bg-amber-400 text-stone-950'
                  : 'border border-stone-700 bg-stone-900/70 text-stone-300 hover:border-amber-300/40'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="grid gap-5 lg:grid-cols-12">
          {/* Featured Large Video Player */}
          <div className="space-y-3 lg:col-span-7">
            <ExerciseVideoPlayer
              src={active.videoSrc}
              title={active.title}
              subtitle={`${active.coachName} • ${active.subtitle}`}
              badgeText={
                active.isSwap ? 'Joint-Safe Swap Video' : `${active.section} Demo`
              }
            />
            <div className="rounded-2xl border border-stone-700/60 bg-stone-900/70 p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-lg font-semibold text-white">
                  {active.title}
                </h3>
                <span className="rounded-full bg-stone-800 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200">
                  {active.coachName}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-stone-200">
                {active.cue}
              </p>
            </div>
          </div>

          {/* Selectable Video List */}
          <div className="max-h-[420px] space-y-2 overflow-y-auto pr-1 lg:col-span-5">
            {visibleEntries.map((entry) => {
              const isSelected = entry.id === active.id;
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => {
                    studioAudio.playSoftClick();
                    setSelectedId(entry.id);
                  }}
                  className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-3 text-left transition ${
                    isSelected
                      ? 'border-amber-400 bg-amber-500/15'
                      : 'border-stone-700/60 bg-stone-900/60 hover:border-stone-500'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      {entry.isSwap ? (
                        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
                      ) : (
                        <RefreshCw className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                      )}
                      <span className="truncate text-xs font-bold text-stone-100">
                        {entry.title}
                      </span>
                    </div>
                    <div className="mt-0.5 truncate text-[11px] text-stone-400">
                      {entry.section} • {entry.coachName}
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-stone-800 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                    Watch
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
