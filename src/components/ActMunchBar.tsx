import React, { useState } from 'react';
import {
  Check,
  Coffee,
  Flame,
  Heart,
  RotateCcw,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import type { MemberProfile, SessionStats } from '../engine/types';
import { COACHES, MENTORS } from '../engine/cast';
import { MENTOR_TREAT_COST, MUNCH_MENU } from '../engine/munchMenu';
import { getAvailableCredits } from '../engine/studioState';
import { studioAudio } from '../engine/audioEngine';
import { AvatarPortrait } from './AvatarPortrait';

interface ActMunchBarProps {
  profile: MemberProfile;
  stats: SessionStats;
  onOrderItem: (itemId: string, cost: number) => void;
  onBuyMentorTreat: () => void;
  onRestartSession: () => void;
  onOpenLivingStudio: () => void;
}

export const ActMunchBar: React.FC<ActMunchBarProps> = ({
  profile,
  stats,
  onOrderItem,
  onBuyMentorTreat,
  onRestartSession,
  onOpenLivingStudio,
}) => {
  const mentor = MENTORS[profile.mentorId];
  const larry = COACHES.larry;
  const credits = getAvailableCredits(stats);

  const [seatedAtTable, setSeatedAtTable] = useState(false);

  const orderedItems = stats.orderedItemIds
    .map((id) => MUNCH_MENU.find((m) => m.id === id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 pb-14 pt-5 sm:px-6">
      {/* Bistro Header Banner */}
      <div className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-3xl p-6 sm:p-7">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-400/35 bg-orange-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-orange-200">
            <UtensilsCrossed className="h-3.5 w-3.5" />
            Act 5 of 5 • The Munch Bar &amp; Bistro Lounge
          </span>
          <h2 className="mt-2 font-display text-3xl font-semibold text-amber-50 sm:text-4xl">
            {seatedAtTable
              ? 'Pull Up a Chair at the Sunlit Oak Table'
              : 'You Earned Every Bite — Order Your Spread'}
          </h2>
          <p className="mt-1 text-sm text-stone-200/90">
            {seatedAtTable
              ? `Enjoying post-workout fuel and laughs with ${mentor.name} and Coach Larry.`
              : 'Trade your Pump Points for freshly made bistro bites, bakery classics, and craft recovery sips.'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-2xl border border-amber-400/40 bg-stone-900/80 px-5 py-3 text-center">
            <div className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
              Munch Credits Left
            </div>
            <div className="flex items-center justify-center gap-1.5 font-display text-3xl font-bold text-amber-300">
              <Flame className="h-6 w-6 text-amber-400" />
              <span>{credits}</span>
            </div>
          </div>

          {!seatedAtTable && orderedItems.length > 0 && (
            <button
              type="button"
              onClick={() => {
                studioAudio.playCelebration();
                setSeatedAtTable(true);
              }}
              className="pulse-ring-amber rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 px-5 py-3.5 text-sm font-extrabold text-stone-950 shadow-xl transition hover:brightness-105"
            >
              Sit at Oak Table →
            </button>
          )}
        </div>
      </div>

      {!seatedAtTable ? (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Menu Grid */}
          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-8">
            {MUNCH_MENU.map((item) => {
              const count = stats.orderedItemIds.filter(
                (id) => id === item.id
              ).length;
              const canAfford = credits >= item.pointsCost;
              const isMentorFav = mentor.favoriteTreatId === item.id;

              return (
                <div
                  key={item.id}
                  className="glass-panel group flex flex-col overflow-hidden rounded-3xl transition hover:border-amber-300/40"
                >
                  <div className="relative h-48 w-full overflow-hidden bg-stone-900">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-950/85 via-transparent to-stone-950/25" />

                    <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                      <span className="rounded-full bg-stone-950/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-200 backdrop-blur">
                        {item.vibeTag}
                      </span>
                      {isMentorFav && (
                        <span className="rounded-full bg-emerald-500/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-stone-950">
                          ★ {mentor.name}’s Fav
                        </span>
                      )}
                    </div>

                    <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
                      <span className="rounded-full bg-amber-400 px-3 py-1 text-xs font-extrabold text-stone-950 shadow">
                        {item.pointsCost} pts
                      </span>
                      <span className="rounded-full bg-stone-900/85 px-2.5 py-1 text-[11px] font-semibold text-stone-200 backdrop-blur">
                        {item.proteinGrams}g protein
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <h3 className="font-display text-lg font-semibold leading-snug text-amber-50">
                        {item.name}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-stone-300">
                        {item.description}
                      </p>
                      <p className="mt-2.5 border-l-2 border-amber-400/40 pl-2.5 text-[11px] italic text-amber-100/85">
                        {item.coachNote}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => {
                        studioAudio.playBistroBell();
                        onOrderItem(item.id, item.pointsCost);
                      }}
                      className={`mt-4 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-extrabold transition ${
                        canAfford
                          ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-stone-950 shadow-lg hover:brightness-105 active:scale-[0.98]'
                          : 'cursor-not-allowed border border-stone-700 bg-stone-900/70 text-stone-500'
                      }`}
                    >
                      {count > 0 ? (
                        <>
                          <Check className="h-4 w-4" />
                          <span>
                            Ordered ({count}) • Order Another ({item.pointsCost} pts)
                          </span>
                        </>
                      ) : canAfford ? (
                        <span>Redeem for {item.pointsCost} Pump Points</span>
                      ) : (
                        <span>Need {item.pointsCost - credits} more pts</span>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Sidebar: Social Mentor Treat + Your Tray */}
          <div className="space-y-5 lg:col-span-4">
            {/* Buy Your Mentor an Espresso! */}
            <div className="glass-panel rounded-3xl border-emerald-400/35 p-5">
              <div className="flex items-center gap-3.5">
                <AvatarPortrait
                  src={mentor.portrait}
                  name={mentor.name}
                  role="mentor"
                  size="lg"
                  ringColor="ring-emerald-400/70"
                />
                <div>
                  <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                    Social Bistro Perk
                  </span>
                  <h3 className="mt-1 font-display text-lg font-semibold text-white">
                    Treat {mentor.name} to Espresso
                  </h3>
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-stone-200">
                “
                {stats.boughtMentorTreat
                  ? mentor.thankYouQuote
                  : mentor.bistroQuote}
                ”
              </p>

              <button
                type="button"
                disabled={stats.boughtMentorTreat || credits < MENTOR_TREAT_COST}
                onClick={() => {
                  studioAudio.playCelebration();
                  onBuyMentorTreat();
                }}
                className={`mt-4 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-extrabold transition ${
                  stats.boughtMentorTreat
                    ? 'border border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                    : credits >= MENTOR_TREAT_COST
                      ? 'bg-emerald-400 text-stone-950 shadow-lg hover:brightness-105'
                      : 'cursor-not-allowed bg-stone-800 text-stone-500'
                }`}
              >
                {stats.boughtMentorTreat ? (
                  <>
                    <Heart className="h-4 w-4 fill-emerald-300 text-emerald-300" />
                    <span>Mentor Bond Leveled Up! (Lv.{stats.mentorBondLevel})</span>
                  </>
                ) : (
                  <>
                    <Coffee className="h-4 w-4" />
                    <span>
                      Buy {mentor.name} a Double Espresso ({MENTOR_TREAT_COST} pts)
                    </span>
                  </>
                )}
              </button>
            </div>

            {/* Your Bistro Tray */}
            <div className="glass-panel rounded-3xl p-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold text-amber-50">
                  Your Bistro Tray
                </h3>
                <span className="text-xs font-semibold text-stone-400">
                  {orderedItems.length} item{orderedItems.length === 1 ? '' : 's'}
                </span>
              </div>

              {orderedItems.length === 0 ? (
                <p className="mt-3 text-xs text-stone-400">
                  Pick at least one earned treat from the Munch Bar menu to bring
                  over to the communal oak table!
                </p>
              ) : (
                <div className="mt-3 space-y-2">
                  {orderedItems.map((it, idx) => (
                    <div
                      key={`${it.id}-${idx}`}
                      className="flex items-center gap-2.5 rounded-xl bg-stone-900/70 p-2"
                    >
                      <img
                        src={it.image}
                        alt={it.name}
                        className="h-10 w-10 rounded-lg object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-xs font-bold text-stone-100">
                          {it.name}
                        </div>
                        <div className="text-[11px] text-amber-300">
                          Paid • {it.pointsCost} pts
                        </div>
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() => {
                      studioAudio.playCelebration();
                      setSeatedAtTable(true);
                    }}
                    className="mt-3 w-full rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 py-3 text-xs font-extrabold text-stone-950 shadow-lg hover:brightness-105"
                  >
                    Carry Tray to the Oak Table →
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Post-Order Communal Oak Table Hangout */
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="glass-panel rounded-3xl p-6 sm:p-8 lg:col-span-7">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-300">
              <Sparkles className="h-4 w-4" />
              <span>Your Earned Post-Workout Spread</span>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {orderedItems.map((item, idx) => (
                <div
                  key={`${item.id}-${idx}`}
                  className="overflow-hidden rounded-2xl border border-amber-400/25 bg-stone-900/70"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-36 w-full object-cover"
                  />
                  <div className="p-3.5">
                    <div className="font-display text-base font-semibold text-amber-50">
                      {item.name}
                    </div>
                    <div className="mt-0.5 text-xs text-emerald-300">
                      {item.proteinGrams}g protein • Earned with {item.pointsCost} pts
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Table Banter */}
            <div className="mt-6 space-y-3">
              <div className="flex items-start gap-3.5 rounded-2xl border border-emerald-400/30 bg-emerald-950/35 p-4">
                <AvatarPortrait
                  src={mentor.portrait}
                  name={mentor.name}
                  role="mentor"
                  size="md"
                  ringColor="ring-emerald-400"
                />
                <div className="text-sm">
                  <div className="font-bold text-emerald-200">
                    {mentor.name} (Your Peer Mentor)
                  </div>
                  <p className="mt-1 text-stone-200">
                    “
                    {stats.boughtMentorTreat
                      ? mentor.thankYouQuote
                      : `First session in the books, ${profile.name || 'friend'}! You nailed ${stats.totalPointsEarned} Pump Points and kept your joints smiling the whole time.`}
                    ”
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-2xl border border-amber-400/30 bg-stone-900/70 p-4">
                <AvatarPortrait
                  src={larry.portrait}
                  name={larry.name}
                  role="coach"
                  size="md"
                  ringColor="ring-amber-400"
                />
                <div className="text-sm">
                  <div className="font-bold text-amber-200">
                    {larry.name} (Balance &amp; Comeback Coach)
                  </div>
                  <p className="mt-1 text-stone-200">
                    “See what I told you? Show up, move well, earn the bite. Bob,
                    Jon, Josh, and I already saved you a kettlebell for Thursday
                    morning.”
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Summary & Phase 2 Preview */}
          <div className="space-y-5 lg:col-span-5">
            <div className="glass-panel rounded-3xl p-6">
              <h3 className="font-display text-2xl font-semibold text-amber-50">
                Session Complete!
              </h3>
              <p className="mt-1 text-xs text-stone-300">
                Here’s your Day 1 PumpNMunch receipt:
              </p>

              <div className="mt-4 space-y-2.5 text-sm">
                <div className="flex justify-between border-b border-stone-700/60 pb-2">
                  <span className="text-stone-300">Points Earned</span>
                  <span className="font-bold text-amber-300">
                    {stats.totalPointsEarned} pts
                  </span>
                </div>
                <div className="flex justify-between border-b border-stone-700/60 pb-2">
                  <span className="text-stone-300">Points Redeemed</span>
                  <span className="font-bold text-orange-300">
                    {stats.pointsSpent} pts
                  </span>
                </div>
                <div className="flex justify-between border-b border-stone-700/60 pb-2">
                  <span className="text-stone-300">Banked for Next Visit</span>
                  <span className="font-bold text-emerald-300">
                    {credits} pts
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-300">Mentor Bond</span>
                  <span className="font-bold text-rose-300">
                    {mentor.name} • Lv.{stats.mentorBondLevel}
                  </span>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => setSeatedAtTable(false)}
                  className="w-full rounded-xl border border-stone-600 bg-stone-900/75 py-3 text-xs font-bold text-stone-200 transition hover:border-amber-400/50"
                >
                  Back to Munch Bar Counter
                </button>
                <button
                  type="button"
                  onClick={() => {
                    studioAudio.playSoftClick();
                    onRestartSession();
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 py-3.5 text-sm font-extrabold text-stone-950 shadow-lg transition hover:brightness-105"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Play Another Session (Try a New Mentor!)</span>
                </button>
              </div>
            </div>

            {/* Phase 2 Live Cinema Launcher */}
            <div className="glass-panel rounded-3xl border-emerald-400/35 p-5">
              <span className="rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-200">
                Live Studio • Multi-Cam Film
              </span>
              <h4 className="mt-2 font-display text-lg font-semibold text-white">
                Watch the Studio Live Cameras
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-stone-300">
                Step into our full-bleed multi-camera cinema view of real 40+
                members stretching, lifting with coaches, rowing in Zone-2, and
                relaxing over espresso.
              </p>
              <button
                type="button"
                onClick={() => {
                  studioAudio.playSoftClick();
                  onOpenLivingStudio();
                }}
                className="mt-4 w-full rounded-xl bg-gradient-to-r from-emerald-400 to-teal-300 py-3 text-xs font-extrabold text-stone-950 shadow-lg transition hover:brightness-105"
              >
                Watch Live Studio Cameras →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
