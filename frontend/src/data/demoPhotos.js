// Sample kitchen photos for PlateWise.
//
// Each entry only supplies a photo and a cooking context (time, season,
// cuisine). The ingredients are read live from the photo by the vision API,
// exactly like a user upload. Nothing is hardcoded in the pantry.

export const DEMO_PHOTOS = [
  {
    id: 'stocked-fridge',
    file: '/demo/stocked-fridge.jpg',
    context: { timeOfDay: 'Dinner', season: 'Monsoon', culture: 'Continental' },
  },
  {
    id: 'countertop-prep',
    file: '/demo/countertop-prep.jpg',
    context: { timeOfDay: 'Dinner', season: 'Monsoon', culture: 'Indian Comfort' },
  },
  {
    id: 'market-basket',
    file: '/demo/market-basket.jpg',
    context: { timeOfDay: 'Dinner', season: 'Summer', culture: 'Continental' },
  },
];

export default DEMO_PHOTOS;
