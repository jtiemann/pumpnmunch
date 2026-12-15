export type ActId = 'lobby' | 'warmup' | 'circuit' | 'milestone' | 'munchbar';

export type StudioZone = 'lobby' | 'turf' | 'pods' | 'munchbar';

export type FocusGoal = 'strength' | 'mobility' | 'comeback';

export type JointFlag = 'knees' | 'shoulders' | 'lower_back';

export type TeamPodId = 'morning-movers' | 'silver-sleds' | 'iron-sprouts';

export type CoachId = 'bob' | 'jon' | 'josh' | 'larry';

export type MentorId = 'david' | 'marla' | 'brigitte' | 'katy';

export type StationMechanic =
  | 'tempo-pendulum'
  | 'squeeze-hold'
  | 'zone2-cadence'
  | 'core-balance';

export interface MemberProfile {
  name: string;
  ageBracket: '40-49' | '50-59' | '60-69' | '70+';
  focus: FocusGoal;
  jointFlags: JointFlag[];
  teamPodId: TeamPodId;
  mentorId: MentorId;
  followAlongMode: boolean;
}

export interface Coach {
  id: CoachId;
  name: string;
  age: number;
  title: string;
  zone: StudioZone;
  portrait: string;
  accentColor: string;
  tagline: string;
  bio: string;
  perfectCallouts: string[];
  goodCallouts: string[];
  swapCallout: string;
  bistroLine: string;
}

export interface Mentor {
  id: MentorId;
  name: string;
  age: number;
  streakSessions: number;
  favoriteTreatId: string;
  portrait: string;
  badge: string;
  greeting: string;
  warmupTip: string;
  highFiveLines: string[];
  bistroQuote: string;
  thankYouQuote: string;
}

export interface TeamPod {
  id: TeamPodId;
  name: string;
  motto: string;
  baseWeeklyPoints: number;
  membersCount: number;
  accent: string;
}

export interface WarmupMove {
  id: string;
  name: string;
  targetArea: string;
  cue: string;
  holdSeconds: number;
  points: number;
  videoSrc: string;
  videoLabel: string;
}

export interface CircuitStation {
  id: string;
  coachId: CoachId;
  name: string;
  swapName: string;
  swapRecommendedFor: JointFlag[];
  swapReason: string;
  mechanic: StationMechanic;
  targetReps: number;
  basePointsPerRep: number;
  perfectBonusPerRep: number;
  subtitle: string;
  instruction: string;
  swapInstruction: string;
  muscleFocus: string;
  videoSrc: string;
  swapVideoSrc: string;
}

export interface MunchItem {
  id: string;
  name: string;
  category: 'Bistro Bite' | 'Pastry & Brew' | 'Recovery Sip';
  pointsCost: number;
  image: string;
  description: string;
  proteinGrams: number;
  vibeTag: string;
  coachNote: string;
}

export interface PointEvent {
  id: string;
  label: string;
  points: number;
  category: 'warmup' | 'effort' | 'form' | 'mentor' | 'joint-care';
  timestamp: number;
}

export interface SessionStats {
  totalPointsEarned: number;
  pointsSpent: number;
  longevityMultiplier: number;
  perfectReps: number;
  totalReps: number;
  jointSwapsUsed: number;
  mentorHighFives: number;
  mentorBondLevel: number;
  boughtMentorTreat: boolean;
  orderedItemIds: string[];
  pointEvents: PointEvent[];
}
