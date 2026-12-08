// Buy phase data: what you can buy between rounds and how it changes a fighter.

export const BUY_TIME = 12; // seconds before the next round starts on its own
export const CREDITS = { base: 300, winBonus: 100 }; // earned after every round

export const PERKS = [
  { id: 'dmg', name: 'Heavy Rounds', desc: '+25% bullet damage', cost: 350 },
  { id: 'hp', name: 'Plated Vest', desc: '+30 max HP', cost: 200 },
  { id: 'speed', name: 'Quick Boots', desc: '+15% move speed', cost: 250 },
  { id: 'rapid', name: 'Rapid Trigger', desc: 'Fire 25% faster', cost: 300 },
  { id: 'cool', name: 'Ability Core', desc: 'Ability cooldown -30%, starts ready', cost: 250 },
];

export const perkById = (id) => PERKS.find((p) => p.id === id);

export const defaultMods = () => ({ dmg: 1, hp: 0, speed: 1, fireCd: 1, abilityCd: 1, startReady: false });

// Turn a list of owned perk ids into the numbers the sim reads.
export function buildMods(ids) {
  const m = defaultMods();
  for (const id of ids) {
    if (id === 'dmg') m.dmg = 1.25;
    if (id === 'hp') m.hp = 30;
    if (id === 'speed') m.speed = 1.15;
    if (id === 'rapid') m.fireCd = 0.75;
    if (id === 'cool') { m.abilityCd = 0.7; m.startReady = true; }
  }
  return m;
}
