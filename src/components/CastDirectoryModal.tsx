import React from 'react';
import { Award, Heart, X } from 'lucide-react';
import { COACH_LIST, MENTOR_LIST } from '../engine/cast';
import { AvatarPortrait } from './AvatarPortrait';

interface CastDirectoryModalProps {
  open: boolean;
  onClose: () => void;
  selectedMentorId: string;
}

export const CastDirectoryModal: React.FC<CastDirectoryModalProps> = ({
  open,
  onClose,
  selectedMentorId,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/75 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="glass-panel relative max-h-[88vh] w-full max-w-4xl overflow-y-auto rounded-3xl p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close cast directory"
          className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full bg-stone-800/80 text-stone-300 transition hover:bg-stone-700 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-6">
          <span className="inline-block rounded-full border border-amber-400/30 bg-amber-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-amber-200">
            PumpNMunch Studio Roster
          </span>
          <h2 className="mt-2 font-display text-2xl font-semibold text-amber-50 sm:text-3xl">
            Team Coaches &amp; Peer Mentors
          </h2>
          <p className="mt-1 text-sm text-stone-300">
            Real people, zero intimidation. Our coaches tune every move for 40+ longevity, and our peer mentors make Day 1 feel like Day 100.
          </p>
        </div>

        {/* Team Coaches */}
        <section className="mb-8">
          <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-300">
            <Award className="h-4 w-4" />
            <span>Team Coaches — Bob, Jon, Josh &amp; Larry</span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {COACH_LIST.map((coach) => (
              <div
                key={coach.id}
                className="flex gap-4 rounded-2xl border border-stone-700/60 bg-stone-900/65 p-4"
              >
                <AvatarPortrait
                  src={coach.portrait}
                  name={coach.name}
                  role="coach"
                  size="lg"
                  ringColor="ring-amber-400/60"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-1">
                    <h3 className="font-display text-lg font-semibold text-amber-50">
                      {coach.name}
                    </h3>
                    <span className="text-xs font-medium text-stone-400">
                      Age {coach.age}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-amber-300">
                    {coach.title}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-stone-300">
                    {coach.bio}
                  </p>
                  <p className="mt-2 border-l-2 border-amber-400/50 pl-2.5 text-xs italic text-amber-100/90">
                    “{coach.tagline}”
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Peer Mentors */}
        <section>
          <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-300">
            <Heart className="h-4 w-4" />
            <span>Peer Mentors — Marla, Brigitte, Katy &amp; David</span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {MENTOR_LIST.map((mentor) => {
              const isMine = mentor.id === selectedMentorId;
              return (
                <div
                  key={mentor.id}
                  className={`flex gap-4 rounded-2xl border p-4 transition ${
                    isMine
                      ? 'border-emerald-400/50 bg-emerald-950/35'
                      : 'border-stone-700/60 bg-stone-900/65'
                  }`}
                >
                  <AvatarPortrait
                    src={mentor.portrait}
                    name={mentor.name}
                    role="mentor"
                    size="lg"
                    ringColor={
                      isMine ? 'ring-emerald-400' : 'ring-emerald-400/40'
                    }
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <h3 className="font-display text-lg font-semibold text-stone-50">
                        {mentor.name}{' '}
                        <span className="text-xs font-normal text-stone-400">
                          ({mentor.age})
                        </span>
                      </h3>
                      {isMine && (
                        <span className="rounded-full bg-emerald-400/20 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-300">
                          Your Mentor
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-emerald-300">
                      {mentor.badge} • {mentor.streakSessions} Sessions
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-stone-300">
                      “{mentor.bistroQuote}”
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
