import type { MemberProfile, PointEvent, SessionStats } from './types';

export const DEFAULT_PROFILE: MemberProfile = {
  name: 'Alex',
  ageBracket: '50-59',
  focus: 'strength',
  jointFlags: ['knees'],
  teamPodId: 'morning-movers',
  mentorId: 'marla',
  followAlongMode: false,
};

export const INITIAL_SESSION_STATS: SessionStats = {
  totalPointsEarned: 0,
  pointsSpent: 0,
  longevityMultiplier: 1.0,
  perfectReps: 0,
  totalReps: 0,
  jointSwapsUsed: 0,
  mentorHighFives: 0,
  mentorBondLevel: 1,
  boughtMentorTreat: false,
  orderedItemIds: [],
  pointEvents: [],
};

export function createPointEvent(
  label: string,
  rawPoints: number,
  multiplier: number,
  category: PointEvent['category']
): PointEvent {
  const scaled = Math.round(rawPoints * multiplier);
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    label,
    points: scaled,
    category,
    timestamp: Date.now(),
  };
}

export function getAvailableCredits(stats: SessionStats): number {
  return Math.max(0, stats.totalPointsEarned - stats.pointsSpent);
}

export function getFormAccuracy(stats: SessionStats): number {
  if (stats.totalReps === 0) return 100;
  return Math.round((stats.perfectReps / stats.totalReps) * 100);
}
