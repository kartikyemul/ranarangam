// Bot difficulty: only changes how well the bot aims (see bot.js `skill`).
export const DIFFICULTIES = [
  { id: 'easy', name: 'Easy', skill: 0.25, blurb: 'Sloppy aim, good for warming up' },
  { id: 'normal', name: 'Normal', skill: 0.55, blurb: 'A fair fight' },
  { id: 'hard', name: 'Hard', skill: 0.95, blurb: 'Sharp aim, no mercy' },
];

export const getDifficulty = (id) => DIFFICULTIES.find((d) => d.id === id) ?? DIFFICULTIES[1];
