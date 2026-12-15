import { COACHES, MENTORS, TEAM_PODS } from './cast';
import { CIRCUIT_STATIONS } from './exercises';
import { MUNCH_MENU } from './munchMenu';
import type { CoachId, JointFlag, MentorId, TeamPodId } from './types';

export type FloorZoneId =
  | 'lobby'
  | 'turf'
  | 'pod1'
  | 'pod2'
  | 'pod3'
  | 'pod4'
  | 'munchbar'
  | 'oaktable';

export type CameraRoomId = 'lobby' | 'turf' | 'pods' | 'munchbar';

export type AgentActivity =
  | 'checking_in'
  | 'warming_up'
  | 'pumping'
  | 'ordering_munch'
  | 'oak_table_chat'
  | 'coaching'
  | 'mentoring';

export interface ZoneLayout {
  id: FloorZoneId;
  label: string;
  shortLabel: string;
  cameraRoom: CameraRoomId;
  x: number; // percentage 0..100
  y: number; // percentage 0..100
  w: number;
  h: number;
  accent: string;
  description: string;
}

export interface StudioAgent {
  id: string;
  kind: 'coach' | 'mentor' | 'member';
  name: string;
  age: number;
  portrait?: string;
  coachId?: CoachId;
  mentorId?: MentorId;
  teamPodId?: TeamPodId;
  jointFlag?: JointFlag;
  isNewcomer?: boolean;
  pairedMentorId?: MentorId;
  zone: FloorZoneId;
  activity: AgentActivity;
  activityLabel: string;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  stateTimer: number;
  pointsEarned: number;
  longevityUnlocked: boolean;
  swapsUsed: number;
  treatsOrdered: number;
  vibe: number; // 0..100
  bubble?: string;
  bubbleTimer: number;
}

export interface StudioFeedEvent {
  id: string;
  simTime: string;
  category: 'form' | 'swap' | 'mentor' | 'munch' | 'director' | 'arrival';
  text: string;
  actorName: string;
  pointsDelta?: number;
}

export interface LivingStudioState {
  simMinutes: number; // minutes since midnight (e.g. 480 = 8:00 AM)
  agents: StudioAgent[];
  feed: StudioFeedEvent[];
  podPoints: Record<TeamPodId, number>;
  totalPointsToday: number;
  swapsHonoredToday: number;
  treatsServedToday: number;
  highFivesToday: number;
  studioVibe: number; // 0..100
  huddleSurgeRemaining: number; // seconds
  bistroRushRemaining: number; // seconds
  nextMemberSeq: number;
}

export const FLOOR_ZONES: Record<FloorZoneId, ZoneLayout> = {
  lobby: {
    id: 'lobby',
    label: 'Sunlit Reception Lobby',
    shortLabel: 'Lobby',
    cameraRoom: 'lobby',
    x: 3,
    y: 6,
    w: 24,
    h: 38,
    accent: 'amber',
    description: 'Check-in kiosk & Peer Mentor welcomes',
  },
  turf: {
    id: 'turf',
    label: 'Warm-Up & Mobility Turf',
    shortLabel: 'Mobility Turf',
    cameraRoom: 'turf',
    x: 30,
    y: 6,
    w: 36,
    h: 36,
    accent: 'emerald',
    description: 'Coach Bob’s 1.25× Longevity joint-prep lane',
  },
  pod1: {
    id: 'pod1',
    label: 'Pod 1 • Goblet / Box Squat',
    shortLabel: 'Pod 1: Squat',
    cameraRoom: 'pods',
    x: 3,
    y: 50,
    w: 21,
    h: 44,
    accent: 'amber',
    description: 'Coach Jon’s controlled 3-1-2 strength rack',
  },
  pod2: {
    id: 'pod2',
    label: 'Pod 2 • TRX / Cable Row',
    shortLabel: 'Pod 2: Row',
    cameraRoom: 'pods',
    x: 26,
    y: 50,
    w: 21,
    h: 44,
    accent: 'amber',
    description: 'Upper-back posture & shoulder-friendly pulls',
  },
  pod3: {
    id: 'pod3',
    label: 'Pod 3 • Zone-2 SkiErg / Bike',
    shortLabel: 'Pod 3: Zone-2',
    cameraRoom: 'pods',
    x: 49,
    y: 50,
    w: 21,
    h: 44,
    accent: 'sky',
    description: 'Coach Josh’s aerobic sweet-spot ergs',
  },
  pod4: {
    id: 'pod4',
    label: 'Pod 4 • Carry & Balance',
    shortLabel: 'Pod 4: Balance',
    cameraRoom: 'pods',
    x: 72,
    y: 50,
    w: 25,
    h: 44,
    accent: 'orange',
    description: 'Coach Larry’s real-world core & grip zone',
  },
  munchbar: {
    id: 'munchbar',
    label: 'The Munch Bar Counter',
    shortLabel: 'Munch Bar',
    cameraRoom: 'munchbar',
    x: 69,
    y: 6,
    w: 28,
    h: 19,
    accent: 'orange',
    description: 'Brass espresso bar, sliders, croissants & mocktails',
  },
  oaktable: {
    id: 'oaktable',
    label: 'Communal Oak Table',
    shortLabel: 'Oak Table',
    cameraRoom: 'munchbar',
    x: 69,
    y: 27,
    w: 28,
    h: 17,
    accent: 'rose',
    description: 'Post-workout treats & neighborhood banter',
  },
};

export const FLOOR_ZONE_LIST = Object.values(FLOOR_ZONES);

const MEMBER_ROSTER_TEMPLATES: {
  name: string;
  age: number;
  teamPodId: TeamPodId;
  jointFlag?: JointFlag;
}[] = [
  { name: 'Diane', age: 64, teamPodId: 'silver-sleds', jointFlag: 'knees' },
  { name: 'Greg', age: 52, teamPodId: 'morning-movers' },
  { name: 'Patty', age: 59, teamPodId: 'iron-sprouts', jointFlag: 'shoulders' },
  { name: 'Carlos', age: 47, teamPodId: 'morning-movers', jointFlag: 'lower_back' },
  { name: 'Ray', age: 68, teamPodId: 'silver-sleds', jointFlag: 'knees' },
  { name: 'Simone', age: 45, teamPodId: 'iron-sprouts' },
  { name: 'Walter', age: 61, teamPodId: 'silver-sleds', jointFlag: 'lower_back' },
  { name: 'Nadia', age: 53, teamPodId: 'morning-movers', jointFlag: 'shoulders' },
  { name: 'Ken', age: 57, teamPodId: 'iron-sprouts' },
  { name: 'Brenda', age: 66, teamPodId: 'silver-sleds', jointFlag: 'knees' },
  { name: 'Victor', age: 49, teamPodId: 'morning-movers' },
  { name: 'Tessa', age: 43, teamPodId: 'iron-sprouts' },
];

const EXTRA_NEWCOMERS: {
  name: string;
  age: number;
  teamPodId: TeamPodId;
  jointFlag?: JointFlag;
}[] = [
  { name: 'Arthur', age: 63, teamPodId: 'silver-sleds', jointFlag: 'knees' },
  { name: 'Elena', age: 56, teamPodId: 'morning-movers', jointFlag: 'lower_back' },
  { name: 'Hector', age: 51, teamPodId: 'iron-sprouts', jointFlag: 'shoulders' },
  { name: 'Miriam', age: 60, teamPodId: 'silver-sleds' },
  { name: 'Sam', age: 54, teamPodId: 'morning-movers', jointFlag: 'knees' },
  { name: 'Lorraine', age: 65, teamPodId: 'iron-sprouts', jointFlag: 'lower_back' },
];

function randomPointInZone(zoneId: FloorZoneId): { x: number; y: number } {
  const z = FLOOR_ZONES[zoneId];
  const padX = Math.min(4, z.w * 0.22);
  const padY = Math.min(4, z.h * 0.24);
  return {
    x: z.x + padX + Math.random() * Math.max(2, z.w - padX * 2),
    y: z.y + padY + 3 + Math.random() * Math.max(2, z.h - padY * 2 - 3),
  };
}

export function formatSimClock(simMinutes: number): string {
  const wrapped = ((Math.floor(simMinutes) % 1440) + 1440) % 1440;
  const h24 = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${m.toString().padStart(2, '0')} ${period}`;
}

function makeFeedEvent(
  simMinutes: number,
  category: StudioFeedEvent['category'],
  actorName: string,
  text: string,
  pointsDelta?: number
): StudioFeedEvent {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    simTime: formatSimClock(simMinutes),
    category,
    actorName,
    text,
    pointsDelta,
  };
}

export function createInitialLivingStudio(): LivingStudioState {
  const startMinutes = 8 * 60 + 15; // 8:15 AM sunlit morning rush

  // 4 Team Coaches
  const coachSeeds: { id: CoachId; zone: FloorZoneId; label: string }[] = [
    { id: 'bob', zone: 'turf', label: 'Leading Hip & Shoulder Mobility' },
    { id: 'jon', zone: 'pod1', label: 'Spotting 3-1-2 Tempo Squats' },
    { id: 'josh', zone: 'pod3', label: 'Pacing Zone-2 SkiErg Pod' },
    { id: 'larry', zone: 'pod4', label: 'Coaching Balance & Carry' },
  ];

  const coachAgents: StudioAgent[] = coachSeeds.map((c) => {
    const data = COACHES[c.id];
    const pos = randomPointInZone(c.zone);
    return {
      id: `coach-${c.id}`,
      kind: 'coach',
      coachId: c.id,
      name: data.name,
      age: data.age,
      portrait: data.portrait,
      zone: c.zone,
      activity: 'coaching',
      activityLabel: c.label,
      x: pos.x,
      y: pos.y,
      targetX: pos.x,
      targetY: pos.y,
      stateTimer: 8 + Math.random() * 6,
      pointsEarned: 0,
      longevityUnlocked: true,
      swapsUsed: 0,
      treatsOrdered: 0,
      vibe: 96,
      bubble: data.tagline,
      bubbleTimer: 5,
    };
  });

  // 4 Peer Mentors
  const mentorSeeds: { id: MentorId; zone: FloorZoneId; label: string }[] = [
    { id: 'marla', zone: 'lobby', label: 'Greeting morning arrivals' },
    { id: 'brigitte', zone: 'turf', label: 'Guiding warm-up turf flow' },
    { id: 'katy', zone: 'pod2', label: 'Cheering on TRX Row pod' },
    { id: 'david', zone: 'oaktable', label: 'Hosting almond croissant chat' },
  ];

  const mentorAgents: StudioAgent[] = mentorSeeds.map((m) => {
    const data = MENTORS[m.id];
    const pos = randomPointInZone(m.zone);
    return {
      id: `mentor-${m.id}`,
      kind: 'mentor',
      mentorId: m.id,
      name: data.name,
      age: data.age,
      portrait: data.portrait,
      zone: m.zone,
      activity: 'mentoring',
      activityLabel: m.label,
      x: pos.x,
      y: pos.y,
      targetX: pos.x,
      targetY: pos.y,
      stateTimer: 7 + Math.random() * 6,
      pointsEarned: 180 + Math.floor(Math.random() * 140),
      longevityUnlocked: true,
      swapsUsed: 1,
      treatsOrdered: 1,
      vibe: 95,
      bubbleTimer: 0,
    };
  });

  // 10 Active 40+ Members distributed naturally across the studio
  const initialZones: FloorZoneId[] = [
    'lobby',
    'turf',
    'turf',
    'pod1',
    'pod2',
    'pod3',
    'pod3',
    'pod4',
    'munchbar',
    'oaktable',
  ];

  const memberAgents: StudioAgent[] = MEMBER_ROSTER_TEMPLATES.slice(0, 10).map(
    (tpl, idx) => {
      const zone = initialZones[idx];
      const pos = randomPointInZone(zone);
      const activity: AgentActivity =
        zone === 'lobby'
          ? 'checking_in'
          : zone === 'turf'
            ? 'warming_up'
            : zone === 'munchbar'
              ? 'ordering_munch'
              : zone === 'oaktable'
                ? 'oak_table_chat'
                : 'pumping';

      const basePts =
        zone === 'lobby'
          ? 0
          : zone === 'turf'
            ? 45
            : zone.startsWith('pod')
              ? 140 + Math.floor(Math.random() * 120)
              : 290 + Math.floor(Math.random() * 90);

      return {
        id: `member-${idx + 1}`,
        kind: 'member',
        name: tpl.name,
        age: tpl.age,
        teamPodId: tpl.teamPodId,
        jointFlag: tpl.jointFlag,
        zone,
        activity,
        activityLabel: describeMemberActivity(zone, tpl.jointFlag),
        x: pos.x,
        y: pos.y,
        targetX: pos.x,
        targetY: pos.y,
        stateTimer: 4 + Math.random() * 8,
        pointsEarned: basePts,
        longevityUnlocked: zone !== 'lobby',
        swapsUsed: tpl.jointFlag && zone.startsWith('pod') ? 1 : 0,
        treatsOrdered: zone === 'oaktable' ? 1 : 0,
        vibe: 86 + Math.floor(Math.random() * 12),
        bubbleTimer: 0,
      };
    }
  );

  const podPoints: Record<TeamPodId, number> = {
    'morning-movers': TEAM_PODS[0].baseWeeklyPoints,
    'silver-sleds': TEAM_PODS[1].baseWeeklyPoints,
    'iron-sprouts': TEAM_PODS[2].baseWeeklyPoints,
  };

  return {
    simMinutes: startMinutes,
    agents: [...coachAgents, ...mentorAgents, ...memberAgents],
    feed: [
      makeFeedEvent(
        startMinutes,
        'arrival',
        'Studio Doors Open',
        'Sunlit morning session humming — Coaches Bob, Jon, Josh & Larry and Mentors Marla, Brigitte, Katy & David are on the floor!'
      ),
      makeFeedEvent(
        startMinutes - 1,
        'swap',
        'Coach Jon',
        'Swapped Diane (64) to Supported Box Squat — zero penalty, +15 Joint-Smart bonus!',
        15
      ),
      makeFeedEvent(
        startMinutes - 2,
        'munch',
        'David',
        'Sharing Warm Almond Croissants & Espresso with Brenda at the Communal Oak Table.'
      ),
    ],
    podPoints,
    totalPointsToday: 1640,
    swapsHonoredToday: 7,
    treatsServedToday: 11,
    highFivesToday: 14,
    studioVibe: 93,
    huddleSurgeRemaining: 0,
    bistroRushRemaining: 0,
    nextMemberSeq: 11,
  };
}

function describeMemberActivity(
  zone: FloorZoneId,
  jointFlag?: JointFlag
): string {
  switch (zone) {
    case 'lobby':
      return 'Checking in at sunlit reception';
    case 'turf':
      return 'Hip & shoulder mobility with Coach Bob';
    case 'pod1':
      return jointFlag === 'knees'
        ? 'Supported Box Squats (Joint-Safe)'
        : '3-1-2 Kettlebell Goblet Squats';
    case 'pod2':
      return jointFlag === 'shoulders'
        ? 'Neutral-Grip Cable Rows (Joint-Safe)'
        : 'TRX Suspension Rows';
    case 'pod3':
      return jointFlag === 'lower_back'
        ? 'Seated Air Bike Zone-2 Groove'
        : 'Low-Impact SkiErg Zone-2';
    case 'pod4':
      return jointFlag === 'lower_back'
        ? 'Supported Farmer’s Hold'
        : 'Suitcase Carry & Single-Leg Balance';
    case 'munchbar':
      return 'Redeeming Pump Points at Munch Bar';
    case 'oaktable':
      return 'Enjoying earned treats at the Oak Table';
  }
}

const NEXT_ZONE_FLOW: Record<FloorZoneId, FloorZoneId> = {
  lobby: 'turf',
  turf: 'pod1',
  pod1: 'pod2',
  pod2: 'pod3',
  pod3: 'pod4',
  pod4: 'munchbar',
  munchbar: 'oaktable',
  oaktable: 'lobby',
};

export function stepLivingStudio(
  state: LivingStudioState,
  dtSeconds: number
): LivingStudioState {
  // 1 real second = 0.75 simulated studio minutes
  const simMinutes = state.simMinutes + dtSeconds * 0.75;
  const huddleSurgeRemaining = Math.max(0, state.huddleSurgeRemaining - dtSeconds);
  const bistroRushRemaining = Math.max(0, state.bistroRushRemaining - dtSeconds);
  const surgeMult = huddleSurgeRemaining > 0 ? 2 : 1;

  let totalPointsToday = state.totalPointsToday;
  let swapsHonoredToday = state.swapsHonoredToday;
  let treatsServedToday = state.treatsServedToday;
  let highFivesToday = state.highFivesToday;
  const podPoints = { ...state.podPoints };
  const newEvents: StudioFeedEvent[] = [];

  const updatedAgents = state.agents.map((agent) => {
    const next = { ...agent };

    // Smooth movement toward target
    const dx = next.targetX - next.x;
    const dy = next.targetY - next.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 0.3) {
      const moveStep = Math.min(dist, dtSeconds * 16);
      next.x += (dx / dist) * moveStep;
      next.y += (dy / dist) * moveStep;
    }

    // Decay speech bubble
    if (next.bubbleTimer > 0) {
      next.bubbleTimer = Math.max(0, next.bubbleTimer - dtSeconds);
      if (next.bubbleTimer === 0) {
        next.bubble = undefined;
      }
    }

    next.stateTimer -= dtSeconds;
    if (next.stateTimer > 0) {
      return next;
    }

    // State transitions by agent role
    if (next.kind === 'coach') {
      next.stateTimer = 8 + Math.random() * 7;
      if (next.coachId === 'jon') {
        next.zone = next.zone === 'pod1' ? 'pod2' : 'pod1';
        next.activityLabel =
          next.zone === 'pod1'
            ? 'Coaching Goblet / Box Squat tempo'
            : 'Cueing TRX / Cable Row squeeze';
      } else if (next.coachId === 'larry') {
        next.zone = next.zone === 'pod4' ? 'oaktable' : 'pod4';
        next.activityLabel =
          next.zone === 'pod4'
            ? 'Coaching Core Balance & Carries'
            : 'Bantering with regulars at the Oak Table';
      } else if (next.coachId === 'bob') {
        next.zone = Math.random() < 0.8 ? 'turf' : 'lobby';
        next.activityLabel =
          next.zone === 'turf'
            ? 'Leading 1.25× Longevity Warm-Up'
            : 'Welcoming arrivals to the turf';
      } else if (next.coachId === 'josh') {
        next.zone = Math.random() < 0.8 ? 'pod3' : 'pod2';
        next.activityLabel =
          next.zone === 'pod3'
            ? 'Holding Zone-2 Aerobic Groove'
            : 'Hyping up the Team Pod scoreboard';
      }

      const pos = randomPointInZone(next.zone);
      next.targetX = pos.x;
      next.targetY = pos.y;
      if (Math.random() < 0.45 && next.coachId) {
        const c = COACHES[next.coachId];
        next.bubble =
          c.perfectCallouts[Math.floor(Math.random() * c.perfectCallouts.length)];
        next.bubbleTimer = 4.5;
      }
      return next;
    }

    if (next.kind === 'mentor') {
      next.stateTimer = 7 + Math.random() * 7;
      const mentorZones: FloorZoneId[] = [
        'lobby',
        'turf',
        'pod1',
        'pod2',
        'pod3',
        'pod4',
        'munchbar',
        'oaktable',
      ];
      next.zone =
        bistroRushRemaining > 0 && Math.random() < 0.6
          ? 'oaktable'
          : mentorZones[Math.floor(Math.random() * mentorZones.length)];
      const pos = randomPointInZone(next.zone);
      next.targetX = pos.x;
      next.targetY = pos.y;

      if (next.zone === 'lobby') {
        next.activityLabel = 'Greeting newcomers with warm smile';
      } else if (next.zone === 'oaktable' || next.zone === 'munchbar') {
        next.activityLabel = 'Sharing espresso & stories at Bistro';
      } else {
        next.activityLabel = 'Cheering & handing out Buddy High-Fives';
        if (Math.random() < 0.5 && next.mentorId) {
          const pts = 20 * surgeMult;
          highFivesToday += 1;
          totalPointsToday += pts;
          next.pointsEarned += pts;
          const podIds: TeamPodId[] = [
            'morning-movers',
            'silver-sleds',
            'iron-sprouts',
          ];
          const chosenPod = podIds[Math.floor(Math.random() * podIds.length)];
          podPoints[chosenPod] += pts;
          next.bubble = `High-Five! +${pts} Buddy Bonus!`;
          next.bubbleTimer = 4;
          newEvents.push(
            makeFeedEvent(
              simMinutes,
              'mentor',
              next.name,
              `Handed out a Mentor Buddy High-Five on ${FLOOR_ZONES[next.zone].shortLabel}!`,
              pts
            )
          );
        }
      }
      return next;
    }

    // Member state machine
    let nextZone = NEXT_ZONE_FLOW[next.zone];
    if (
      bistroRushRemaining > 0 &&
      next.zone.startsWith('pod') &&
      next.pointsEarned >= 110 &&
      Math.random() < 0.5
    ) {
      nextZone = 'munchbar';
    }

    // Score points on completing current zone before moving
    if (next.zone === 'turf') {
      const pts = 80 * surgeMult;
      next.longevityUnlocked = true;
      next.pointsEarned += pts;
      totalPointsToday += pts;
      if (next.teamPodId) podPoints[next.teamPodId] += pts;
      next.bubble = '1.25× Longevity Unlocked!';
      next.bubbleTimer = 3.5;
      newEvents.push(
        makeFeedEvent(
          simMinutes,
          'form',
          next.name,
          `Finished Coach Bob’s Warm-Up Turf and unlocked 1.25× Longevity Multiplier.`,
          pts
        )
      );
    } else if (next.zone.startsWith('pod')) {
      const stationIndex = Number(next.zone.replace('pod', '')) - 1;
      const station = CIRCUIT_STATIONS[stationIndex] || CIRCUIT_STATIONS[0];
      const needsSwap =
        next.jointFlag && station.swapRecommendedFor.includes(next.jointFlag);
      const basePts = Math.round(
        (75 + Math.floor(Math.random() * 45)) *
          (next.longevityUnlocked ? 1.25 : 1) *
          surgeMult
      );

      next.pointsEarned += basePts;
      totalPointsToday += basePts;
      if (next.teamPodId) podPoints[next.teamPodId] += basePts;

      if (needsSwap) {
        swapsHonoredToday += 1;
        next.swapsUsed += 1;
        next.bubble = `Joint-Safe Swap! +${basePts} pts`;
        next.bubbleTimer = 4;
        newEvents.push(
          makeFeedEvent(
            simMinutes,
            'swap',
            next.name,
            `Crushed ${station.swapName} (zero-penalty swap with ${COACHES[station.coachId].name})!`,
            basePts
          )
        );
      } else {
        next.bubble = `Perfect Form! +${basePts} pts`;
        next.bubbleTimer = 3.5;
        if (Math.random() < 0.65) {
          newEvents.push(
            makeFeedEvent(
              simMinutes,
              'form',
              next.name,
              `Nailed ${station.name} under ${COACHES[station.coachId].name}.`,
              basePts
            )
          );
        }
      }
    } else if (next.zone === 'munchbar') {
      const treat = MUNCH_MENU[Math.floor(Math.random() * MUNCH_MENU.length)];
      treatsServedToday += 1;
      next.treatsOrdered += 1;
      next.pointsEarned = Math.max(0, next.pointsEarned - treat.pointsCost);
      next.vibe = Math.min(100, next.vibe + 6);
      next.bubble = `Ordered ${treat.name.split('&')[0].trim()}!`;
      next.bubbleTimer = 4.5;
      newEvents.push(
        makeFeedEvent(
          simMinutes,
          'munch',
          next.name,
          `Redeemed ${treat.pointsCost} pts for ${treat.name} at the Munch Bar!`
        )
      );
    } else if (next.zone === 'oaktable') {
      // Fresh rotation / new visit cycle
      next.pointsEarned = 0;
      next.longevityUnlocked = false;
      next.isNewcomer = false;
    }

    next.zone = nextZone;
    next.activity =
      nextZone === 'lobby'
        ? 'checking_in'
        : nextZone === 'turf'
          ? 'warming_up'
          : nextZone === 'munchbar'
            ? 'ordering_munch'
            : nextZone === 'oaktable'
              ? 'oak_table_chat'
              : 'pumping';
    next.activityLabel = describeMemberActivity(nextZone, next.jointFlag);
    const dest = randomPointInZone(nextZone);
    next.targetX = dest.x;
    next.targetY = dest.y;
    next.stateTimer = 6.5 + Math.random() * 6.5;

    return next;
  });

  const avgVibe = Math.round(
    updatedAgents.reduce((sum, a) => sum + a.vibe, 0) / updatedAgents.length
  );

  return {
    ...state,
    simMinutes,
    agents: updatedAgents,
    feed: [...newEvents, ...state.feed].slice(0, 28),
    podPoints,
    totalPointsToday,
    swapsHonoredToday,
    treatsServedToday,
    highFivesToday,
    studioVibe: Math.min(100, avgVibe + (huddleSurgeRemaining > 0 ? 4 : 0)),
    huddleSurgeRemaining,
    bistroRushRemaining,
  };
}

// Director Interactive Actions
export function triggerHuddleSurge(state: LivingStudioState): LivingStudioState {
  const agents = state.agents.map((a) => {
    if (a.kind === 'coach') {
      return {
        ...a,
        bubble: '2× Team Pod Huddle Surge — smooth tempo everyone!',
        bubbleTimer: 5,
      };
    }
    return { ...a, vibe: Math.min(100, a.vibe + 5) };
  });

  return {
    ...state,
    agents,
    huddleSurgeRemaining: 20,
    studioVibe: Math.min(100, state.studioVibe + 5),
    feed: [
      makeFeedEvent(
        state.simMinutes,
        'director',
        'Studio Director',
        'Rang the Team Pod Huddle Bell! All stations earn 2× Pump Points for 20 seconds!'
      ),
      ...state.feed,
    ].slice(0, 28),
  };
}

export function triggerBistroBatch(state: LivingStudioState): LivingStudioState {
  const agents = state.agents.map((a) => {
    if (a.coachId === 'larry' || a.mentorId === 'david') {
      const pos = randomPointInZone('munchbar');
      return {
        ...a,
        zone: 'munchbar' as FloorZoneId,
        targetX: pos.x,
        targetY: pos.y,
        bubble: 'Warm brioche sliders & almond croissants just hit the bar!',
        bubbleTimer: 5,
      };
    }
    return a;
  });

  return {
    ...state,
    agents,
    bistroRushRemaining: 18,
    feed: [
      makeFeedEvent(
        state.simMinutes,
        'munch',
        'Munch Bar Kitchen',
        'Fresh tray of Warm Almond Croissants & Smoky Turkey Brioche Sliders out now! Members heading to redeem points.'
      ),
      ...state.feed,
    ].slice(0, 28),
  };
}

export function spawnNewcomerMember(
  state: LivingStudioState
): LivingStudioState {
  const tpl =
    EXTRA_NEWCOMERS[(state.nextMemberSeq - 11) % EXTRA_NEWCOMERS.length];
  const mentorIds: MentorId[] = ['marla', 'brigitte', 'katy', 'david'];
  const pairedMentorId = mentorIds[state.nextMemberSeq % mentorIds.length];
  const lobbyPos = randomPointInZone('lobby');

  const newcomer: StudioAgent = {
    id: `member-${state.nextMemberSeq}`,
    kind: 'member',
    name: `${tpl.name}`,
    age: tpl.age,
    teamPodId: tpl.teamPodId,
    jointFlag: tpl.jointFlag,
    isNewcomer: true,
    pairedMentorId,
    zone: 'lobby',
    activity: 'checking_in',
    activityLabel: `Day-1 Welcome with Mentor ${MENTORS[pairedMentorId].name}`,
    x: 6,
    y: 12,
    targetX: lobbyPos.x,
    targetY: lobbyPos.y,
    stateTimer: 5.5,
    pointsEarned: 25,
    longevityUnlocked: false,
    swapsUsed: 0,
    treatsOrdered: 0,
    vibe: 94,
    bubble: 'First day at PumpNMunch!',
    bubbleTimer: 5,
  };

  // Pull paired mentor over to Lobby to greet the newcomer!
  const updatedAgents = state.agents.map((a) => {
    if (a.mentorId === pairedMentorId) {
      const greetPos = randomPointInZone('lobby');
      return {
        ...a,
        zone: 'lobby' as FloorZoneId,
        targetX: greetPos.x,
        targetY: greetPos.y,
        activityLabel: `Welcoming Day-1 member ${tpl.name}!`,
        bubble: `Welcome ${tpl.name}! Let’s hit Coach Bob’s turf!`,
        bubbleTimer: 5,
      };
    }
    return a;
  });

  // Cap max total members around 16 so map stays crisp & legible
  const members = updatedAgents.filter((a) => a.kind === 'member');
  const trimmedAgents =
    members.length >= 14
      ? updatedAgents.filter((a) => a.id !== members[0].id)
      : updatedAgents;

  return {
    ...state,
    agents: [...trimmedAgents, newcomer],
    nextMemberSeq: state.nextMemberSeq + 1,
    totalPointsToday: state.totalPointsToday + 25,
    feed: [
      makeFeedEvent(
        state.simMinutes,
        'arrival',
        MENTORS[pairedMentorId].name,
        `Welcomed Day-1 member ${tpl.name} (${tpl.age}) in the sunlit lobby and gifted +25 Starter Points!`,
        25
      ),
      ...state.feed,
    ].slice(0, 28),
  };
}

export function triggerHighFiveWave(
  state: LivingStudioState
): LivingStudioState {
  const bonusPerPod = 40;
  const podPoints = {
    'morning-movers': state.podPoints['morning-movers'] + bonusPerPod,
    'silver-sleds': state.podPoints['silver-sleds'] + bonusPerPod,
    'iron-sprouts': state.podPoints['iron-sprouts'] + bonusPerPod,
  };

  const agents = state.agents.map((a) => {
    if (a.kind === 'mentor') {
      return {
        ...a,
        bubble: 'Studio High-Five Wave! +40 to every Pod!',
        bubbleTimer: 4.5,
        vibe: 100,
      };
    }
    return {
      ...a,
      vibe: Math.min(100, a.vibe + 6),
      pointsEarned: a.kind === 'member' ? a.pointsEarned + 20 : a.pointsEarned,
    };
  });

  return {
    ...state,
    agents,
    podPoints,
    highFivesToday: state.highFivesToday + 4,
    totalPointsToday: state.totalPointsToday + 120,
    studioVibe: 99,
    feed: [
      makeFeedEvent(
        state.simMinutes,
        'mentor',
        'Marla, Brigitte, Katy & David',
        'Sent a Mentor High-Five Wave across every Pump Pod! +20 Buddy Bonus to all members.',
        120
      ),
      ...state.feed,
    ].slice(0, 28),
  };
}

export function spotlightAgentBonus(
  state: LivingStudioState,
  agentId: string
): LivingStudioState {
  const target = state.agents.find((a) => a.id === agentId);
  if (!target) return state;

  const bonus = 35;
  const podPoints = { ...state.podPoints };
  if (target.teamPodId) {
    podPoints[target.teamPodId] += bonus;
  }

  const agents = state.agents.map((a) =>
    a.id === agentId
      ? {
          ...a,
          pointsEarned: a.pointsEarned + bonus,
          vibe: 100,
          bubble: `Studio Form Star! +${bonus} pts!`,
          bubbleTimer: 4.5,
        }
      : a
  );

  return {
    ...state,
    agents,
    podPoints,
    totalPointsToday: state.totalPointsToday + bonus,
    feed: [
      makeFeedEvent(
        state.simMinutes,
        'director',
        target.name,
        `Awarded a Director Form Star Spotlight (+${bonus} Pump Points)!`,
        bonus
      ),
      ...state.feed,
    ].slice(0, 28),
  };
}
