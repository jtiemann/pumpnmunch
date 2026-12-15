import type { Coach, CoachId, Mentor, MentorId, TeamPod } from './types';

export const COACHES: Record<CoachId, Coach> = {
  bob: {
    id: 'bob',
    name: 'Coach Bob',
    age: 58,
    title: 'Mobility & Joint-Care Coach',
    zone: 'turf',
    portrait: '/assets/coach-bob.jpg',
    accentColor: 'emerald',
    tagline: 'Five minutes on the turf buys you ten years of comfort.',
    bio: 'Former track coach who knows every creaky knee in the zip code. Believes warm joints are the secret weapon of every 40+ athlete.',
    perfectCallouts: [
      'Silky smooth hip opening! Your knees just wrote you a thank-you note.',
      'Textbook breathing cadence. That’s longevity in motion!',
      'Look at that range of motion—not a single rush or hitch.',
    ],
    goodCallouts: [
      'Nice and steady. Let the exhale do the stretching.',
      'Good control! Keep the shoulders soft and easy.',
    ],
    swapCallout: 'Smart listening to your body—same full points, zero joint drama.',
    bistroLine: 'Hydrate first, croissant second. That is the Bob Doctrine.',
  },
  jon: {
    id: 'jon',
    name: 'Coach Jon',
    age: 46,
    title: 'Strength & Form Coach',
    zone: 'pods',
    portrait: '/assets/coach-jon.jpg',
    accentColor: 'amber',
    tagline: 'We train so we can carry all the groceries in one trip at 75.',
    bio: 'Former physical therapist with dry wit and eagle eyes for tempo. Hands out Form Bonuses like candy—and swaps moves with zero point penalty.',
    perfectCallouts: [
      'Butter-smooth eccentric! +Form Bonus locked in.',
      'That 3-second control is pure bone-density gold.',
      'Textbook posture—shoulder blades tucked, zero ego lifting!',
      'Chef’s kiss on that squeeze. Your upper back loves you.',
    ],
    goodCallouts: [
      'Solid rep! Ride the tempo orb right into the golden center.',
      'Clean work! Keep the chest proud and ribs stacked.',
    ],
    swapCallout: 'Zero-penalty joint swap activated! Full Pump Points, happiest joints in the room.',
    bistroLine: 'Strong hinge, stronger appetite. Grab the turkey brioche sliders—my treat in spirit.',
  },
  josh: {
    id: 'josh',
    name: 'Coach Josh',
    age: 43,
    title: 'Team Pod & Conditioning Coach',
    zone: 'pods',
    portrait: '/assets/coach-josh.jpg',
    accentColor: 'sky',
    tagline: 'Smooth pace wins the Tuesday board—save the sprinting for the bistro line.',
    bio: 'Upbeat small-group captain obsessed with Zone-2 aerobic magic. Keeps the whole pod laughing while stacking effortless endurance points.',
    perfectCallouts: [
      'Right in the golden Zone-2 pocket! Heart is smiling.',
      'Your pod just jumped up the studio wall—keep that rhythm!',
      'Conversational power! You could tell a joke at this pace.',
    ],
    goodCallouts: [
      'Steady cadence! Don’t redline—float right inside the amber zone.',
      'Nice rhythm! Easy shoulders, smooth pull.',
    ],
    swapCallout: 'Seated Air Bike dialed in—same Zone-2 burn, super gentle on the back and knees.',
    bistroLine: 'Cardio points are basically pre-paid tart cherry mocktails. Go collect!',
  },
  larry: {
    id: 'larry',
    name: 'Coach Larry',
    age: 62,
    title: 'Balance, Core & Comeback Coach',
    zone: 'munchbar',
    portrait: '',
    accentColor: 'orange',
    tagline: 'Show up, move well, earn the brioche sliders. Everything else is overthinking.',
    bio: 'Studio legend, 6-year member turned coach, and official connoisseur of the Munch Bar. Champions balance, core stability, and showing up consistently.',
    perfectCallouts: [
      'Rock-solid core! You didn’t wobble an inch.',
      'That’s real-world suitcase strength right there. +Form Bonus!',
      'Balance like a statue—airport luggage doesn’t stand a chance.',
    ],
    goodCallouts: [
      'Steady ribs, tall crown! Gently nudge back to center.',
      'Nice save! Every wobble you catch builds ankle and hip resilience.',
    ],
    swapCallout: 'Supported Farmer’s Hold locked in—all the grip & core points with grounded stability.',
    bistroLine: 'I’ve already told the barista you crushed Station 4. Pull up a chair at the oak table!',
  },
};

export const MENTORS: Record<MentorId, Mentor> = {
  marla: {
    id: 'marla',
    name: 'Marla',
    age: 56,
    streakSessions: 118,
    favoriteTreatId: 'sliders',
    portrait: '/assets/mentor-marla.jpg',
    badge: 'Knee-Friendly Pro',
    greeting:
      'Hey there—so glad we paired up! I started after a stubborn knee injury, and Coach Jon’s zero-penalty swaps changed everything for me. Ready to rack up some points?',
    warmupTip:
      'Never skip the turf! Coach Bob’s warm-up wakes up your hips and triggers the 1.25× Longevity Multiplier before we touch a single kettlebell.',
    highFiveLines: [
      'Marla high-fives you: "Look at that tempo! +20 Buddy Bonus!"',
      'Marla winks: "Coach Jon is definitely giving you the Form Star!"',
      'Marla laughs: "Those turkey brioche sliders are calling our names!"',
    ],
    bistroQuote:
      'Best feeling in the world: zero knee ache, glowing shoulders, and smoky turkey sliders paid for purely in good form.',
    thankYouQuote:
      'Aww, thank you! Nothing beats post-circuit café banter. Welcome to the PumpNMunch family!',
  },
  brigitte: {
    id: 'brigitte',
    name: 'Brigitte',
    age: 61,
    streakSessions: 204,
    favoriteTreatId: 'mocktail',
    portrait: '/assets/mentor-brigitte.jpg',
    badge: '200 Club Legend',
    greeting:
      'Bonjour and welcome! I’m Brigitte—204 sessions strong and still refuse to do burpees. Around here we lift smart, laugh loud, and toast with tart cherry mocktails.',
    warmupTip:
      'Breathe into every second of Coach Bob’s warm-up ring. It feels like a spa—and it boosts every point you earn on the Pump Pods!',
    highFiveLines: [
      'Brigitte cheers: "Magnifique form! +20 Buddy Bonus!"',
      'Brigitte grins: "Our Team Pod is going to love your score!"',
      'Brigitte claps: "Poise, power, and zero rushing—bravo!"',
    ],
    bistroQuote:
      'A chilled tart cherry ginger mocktail after Coach Larry’s balance station? Pure civilized luxury.',
    thankYouQuote:
      'Merci! You’ve officially mastered both the Pump AND the Munch. Same time Thursday?',
  },
  katy: {
    id: 'katy',
    name: 'Katy',
    age: 48,
    streakSessions: 89,
    favoriteTreatId: 'bites',
    portrait: '/assets/mentor-katy.jpg',
    badge: 'Pod Hype Captain',
    greeting:
      'Hi! I’m Katy—I joined for the energy boost and stayed for the sweet potato bites and the people. No intimidation here, just great music, kind coaches, and fun points!',
    warmupTip:
      'Match the golden breathing ring with Coach Bob—it’s weirdly relaxing and locks in your 1.25× Longevity Multiplier right out of the gate.',
    highFiveLines: [
      'Katy bumps fists: "Boom! Crushed it! +20 Buddy Bonus!"',
      'Katy beams: "Look at our Team Pod climbing the leaderboard!"',
      'Katy cheers: "Coach Josh is loving that Zone-2 groove!"',
    ],
    bistroQuote:
      'Crispy herb sweet potato medallions after a lively pod circuit = peak Saturday morning energy.',
    thankYouQuote:
      'Wait, for me?! You are literally the best Day-1 buddy I’ve ever mentored. Cheers!',
  },
  david: {
    id: 'david',
    name: 'David',
    age: 54,
    streakSessions: 142,
    favoriteTreatId: 'croissant',
    portrait: '',
    badge: '142-Session Streak',
    greeting:
      'Welcome to PumpNMunch! I wandered in here two years ago barely able to touch my shins—now I practically own the almond croissant queue. Stick with me today!',
    warmupTip:
      'Take your time on Coach Bob’s mobility ring—unlocking that 1.25× Longevity Multiplier makes your whole circuit rain Munch Credits.',
    highFiveLines: [
      'David taps your elbow: "Smooth rep! +20 Buddy Bonus!"',
      'David grins from the next rack: "We’re carrying the pod today!"',
      'David cheers: "Zero ego, all points. High five!"',
    ],
    bistroQuote:
      'Honestly, half the reason my streak hit 142 is knowing a warm almond croissant and double espresso are waiting at the finish line.',
    thankYouQuote:
      'You bought me an espresso?! Official favorite workout partner of the week. Next Tuesday’s warm-up turf spot is yours.',
  },
};

export const TEAM_PODS: TeamPod[] = [
  {
    id: 'morning-movers',
    name: 'The Morning Movers',
    motto: 'Coffee after kettlebells, never before.',
    baseWeeklyPoints: 4120,
    membersCount: 14,
    accent: 'amber',
  },
  {
    id: 'silver-sleds',
    name: 'The Silver Sleds',
    motto: 'Smooth joints, unstoppable momentum.',
    baseWeeklyPoints: 4290,
    membersCount: 12,
    accent: 'emerald',
  },
  {
    id: 'iron-sprouts',
    name: 'The Iron Sprouts',
    motto: 'Stronger at 55 than we were at 35.',
    baseWeeklyPoints: 3980,
    membersCount: 15,
    accent: 'orange',
  },
];

export const COACH_LIST = Object.values(COACHES);
export const MENTOR_LIST = Object.values(MENTORS);
