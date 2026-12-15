import type { MunchItem } from './types';

export const MUNCH_MENU: MunchItem[] = [
  {
    id: 'sliders',
    name: 'Smoky Turkey & Avocado Brioche Sliders',
    category: 'Bistro Bite',
    pointsCost: 180,
    image: '/assets/munch-sliders.jpg',
    description:
      'Two toasted artisan brioche sliders stacked with herb-roasted turkey, ripe sliced avocado, peppery arugula, and lemon-dill aioli.',
    proteinGrams: 32,
    vibeTag: 'Coach Larry’s #1 Pick',
    coachNote: 'High protein meets weekend bistro indulgence—earned fair and square.',
  },
  {
    id: 'croissant',
    name: 'Warm Almond Croissant & Double Espresso',
    category: 'Pastry & Brew',
    pointsCost: 130,
    image: '/assets/munch-croissant.jpg',
    description:
      'Flaky golden bakery croissant filled with toasted almond frangipane, paired with a velvety double shot pulled on our brass machine.',
    proteinGrams: 11,
    vibeTag: 'Earn Your Treat Classic',
    coachNote: 'Because life after 40 is too short to pretend you don’t love flaky butter pastry.',
  },
  {
    id: 'mocktail',
    name: 'Tart Cherry & Ginger Recovery Mocktail',
    category: 'Recovery Sip',
    pointsCost: 110,
    image: '/assets/munch-mocktail.jpg',
    description:
      'Montmorency tart cherry (natural joint-recovery hero), cold-pressed ginger, sparkling mineral water, lime, and fresh rosemary over clear ice.',
    proteinGrams: 2,
    vibeTag: 'Anti-Inflammatory Fizz',
    coachNote: 'Tastes like a craft cocktail; acts like a love letter to your muscles.',
  },
  {
    id: 'bites',
    name: 'Crispy Sweet Potato & Herb Ricotta Bites',
    category: 'Bistro Bite',
    pointsCost: 140,
    image: '/assets/munch-bites.jpg',
    description:
      'Caramelized herb-roasted sweet potato medallions topped with whipped lemon-ricotta, toasted pumpkin seeds, and fresh microgreens.',
    proteinGrams: 18,
    vibeTag: 'Smart Carb Refuel',
    coachNote: 'Savory, crunchy, and balanced—zero afternoon energy crash.',
  },
];

export const MENTOR_TREAT_COST = 40;
