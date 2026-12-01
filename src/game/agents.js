// The four agents and their one signature ability each.

export const ABILITIES = {
  dash: { name: 'Blitz Dash', cooldown: 4, desc: 'Burst forward in your move direction.' },
  flash: { name: 'Sun Flash', cooldown: 8, desc: 'Blind a foe you are facing.' },
  slow: { name: 'Time Well', cooldown: 10, desc: 'Drop a zone that slows enemies inside.' },
  wall: { name: 'Aegis Wall', cooldown: 9, desc: 'Raise a wall that stops bullets.' },
};

export const AGENTS = [
  { id: 'veera', name: 'VEERA', role: 'Duelist', ability: 'dash', color: [34, 227, 255] },
  { id: 'maya', name: 'MAYA', role: 'Initiator', ability: 'flash', color: [255, 209, 102] },
  { id: 'kaal', name: 'KAAL', role: 'Controller', ability: 'slow', color: [184, 115, 255] },
  { id: 'dhaal', name: 'DHAAL', role: 'Sentinel', ability: 'wall', color: [77, 255, 153] },
];

export const abilityOf = (agentIdx) => ABILITIES[AGENTS[agentIdx].ability];
