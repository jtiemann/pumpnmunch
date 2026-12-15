import type { CircuitStation, WarmupMove } from './types';

export const WARMUP_MOVES: WarmupMove[] = [
  {
    id: 'thoracic-opener',
    name: 'Sunlit Thoracic Openers',
    targetArea: 'Upper Back & Shoulders',
    cue: 'Hold steady as the golden ring expands—open your chest toward the morning windows.',
    holdSeconds: 3.2,
    points: 25,
  },
  {
    id: 'hip-circles',
    name: '90/90 Hip Mobility Flow',
    targetArea: 'Hips & Lower Back',
    cue: 'Smooth, unhurried hip rotations. Grease the hinges before the Pump Pods.',
    holdSeconds: 3.2,
    points: 25,
  },
  {
    id: 'band-pullapart',
    name: 'Light Band Pull-Aparts',
    targetArea: 'Posture & Rotator Cuffs',
    cue: 'Gentle shoulder-blade squeeze—wake up your posture muscles without strain.',
    holdSeconds: 3.2,
    points: 30,
  },
];

export const CIRCUIT_STATIONS: CircuitStation[] = [
  {
    id: 'goblet-squat',
    coachId: 'jon',
    name: 'Kettlebell Goblet Squat',
    swapName: 'Supported Box Squat',
    swapRecommendedFor: ['knees', 'lower_back'],
    swapReason: 'Reduces deep knee shear while building full glute & leg power.',
    mechanic: 'tempo-pendulum',
    targetReps: 4,
    basePointsPerRep: 22,
    perfectBonusPerRep: 14,
    subtitle: 'Controlled 3-1-2 Tempo Strength',
    instruction:
      'Tap "LOCK REP" (or press Space) when the smooth tempo orb glides into the golden sweet spot.',
    swapInstruction:
      'Sit smoothly to the oak plyo box—tap "LOCK REP" (or Space) right inside the golden sweet spot.',
    muscleFocus: 'Legs, Glutes & Bone Density',
  },
  {
    id: 'trx-row',
    coachId: 'jon',
    name: 'TRX Suspension Row',
    swapName: 'Neutral-Grip Cable Row',
    swapRecommendedFor: ['shoulders', 'lower_back'],
    swapReason: 'Keeps wrists & shoulders in an ergonomic neutral plane with seated support.',
    mechanic: 'squeeze-hold',
    targetReps: 4,
    basePointsPerRep: 22,
    perfectBonusPerRep: 14,
    subtitle: 'Upper-Back Posture & Scapular Squeeze',
    instruction:
      'Press & HOLD "PULL & SQUEEZE" (or Space) until the tension meter enters the amber zone, then release cleanly!',
    swapInstruction:
      'Draw the neutral handles to your ribs—HOLD until tension hits the amber sweet spot, then release smoothly.',
    muscleFocus: 'Posture, Upper Back & Grip',
  },
  {
    id: 'skierg',
    coachId: 'josh',
    name: 'Low-Impact SkiErg',
    swapName: 'Seated Assault Air Bike',
    swapRecommendedFor: ['knees', 'shoulders', 'lower_back'],
    swapReason: 'Zero impact, seated lumbar support, and smooth rhythmic cardio pacing.',
    mechanic: 'zone2-cadence',
    targetReps: 1,
    basePointsPerRep: 85,
    perfectBonusPerRep: 45,
    subtitle: 'Zone-2 Aerobic Sweet Spot (12s Burst)',
    instruction:
      'Tap "STROKE" (or Space) rhythmically to float inside the golden Zone-2 band—don’t under-pace or redline!',
    swapInstruction:
      'Tap "PEDAL" (or Space) smoothly to glide inside the golden Zone-2 heart-rate pocket—steady beats frantic!',
    muscleFocus: 'Heart Longevity & Stamina',
  },
  {
    id: 'suitcase-carry',
    coachId: 'larry',
    name: 'Suitcase Carry & Balance',
    swapName: 'Supported Farmer’s Hold',
    swapRecommendedFor: ['lower_back', 'knees'],
    swapReason: 'Even bilateral weight distribution builds deep core & grip strength safely.',
    mechanic: 'core-balance',
    targetReps: 1,
    basePointsPerRep: 85,
    perfectBonusPerRep: 50,
    subtitle: 'Anti-Tilt Core & Real-World Stability (10s)',
    instruction:
      'Keep your core centered against natural sway using Left / Right buttons (or Arrow Keys) to earn Form Stars!',
    swapInstruction:
      'Tall shoulders, quiet ribs—keep the grounded balance marker inside the emerald center band!',
    muscleFocus: 'Core Stability, Grip & Balance',
  },
];
