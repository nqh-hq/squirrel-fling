// Squirrel Fling: lands, skylings, upgrades and goals. Pure data.
(function (g) {
  // from = metres where the land begins; pay = coins a metre is worth there
  const LANDS = [
    { id: 'meadow', name: 'Meadow', from: 0, pay: 1, sky: ['#5cc3f2', '#d9f3ff'], far: '#9ad7a8', near: '#6cbf6f', ground: '#4fa04f', dirt: '#8a5a35', prop: 'tree' },
    { id: 'orchard', name: 'Orchard', from: 150, pay: 1.5, sky: ['#ff9e7a', '#ffe7b8'], far: '#e8a06b', near: '#d37b4a', ground: '#a8803a', dirt: '#6e4524', prop: 'fruit' },
    { id: 'canyon', name: 'Red Canyon', from: 400, pay: 2.4, sky: ['#f27a54', '#ffd49a'], far: '#d9683f', near: '#b84a2c', ground: '#d2703c', dirt: '#8c3b20', prop: 'cactus' },
    { id: 'bay', name: 'Blue Bay', from: 750, pay: 4.7, sky: ['#2f8be0', '#bfeaff'], far: '#7fc7e8', near: '#4aa3d6', ground: '#2277c4', dirt: '#14539a', prop: 'sail' },
    { id: 'snow', name: 'Snow Peaks', from: 1150, pay: 4.5, sky: ['#7a9de0', '#eef4ff'], far: '#c3d3ee', near: '#9db6de', ground: '#f1f6ff', dirt: '#a9bfe3', prop: 'pine' },
    { id: 'night', name: 'Firefly Night', from: 2000, pay: 5, sky: ['#1a1b4b', '#5a4a9c'], far: '#3a357c', near: '#2b2862', ground: '#1f5a4a', dirt: '#123a35', prop: 'mush' },
    { id: 'lava', name: 'Volcano', from: 4000, pay: 10, sky: ['#3a1030', '#e0532c'], far: '#6e2036', near: '#4a1428', ground: '#2c1420', dirt: '#ff6a2a', prop: 'spike' },
    { id: 'candy', name: 'Candy Clouds', from: 12000, pay: 30, sky: ['#ff8fc8', '#fff0c9'], far: '#ffc2e2', near: '#ff9fce', ground: '#fff6fb', dirt: '#ffb3da', prop: 'lolly' },
    { id: 'stars', name: 'The Stars', from: 20000, pay: 65, sky: ['#070a26', '#2a2f7a'], far: '#1d2160', near: '#141748', ground: '#c9c4e8', dirt: '#8b86b8', prop: 'crater' },
  ];

  const RARITY = [
    { name: 'Common', color: '#8fa3b8', odds: 60, plus: .03 }, { name: 'Uncommon', color: '#48b35a', odds: 25, plus: .05 }, { name: 'Rare', color: '#2f8fe8', odds: 10, plus: .09 },
    { name: 'Epic', color: '#a04be0', odds: 3.6, plus: .17 }, { name: 'Legendary', color: '#f39a1d', odds: 1.1, plus: .35 }, { name: 'Mythic', color: '#f0405f', odds: .3, plus: .8 },
  ];

  const NAMES = [
    ['Puffbee', 'Cloverling', 'Dandy', 'Breezle', 'Sunwink', 'Rainbow Moth'],
    ['Peachling', 'Applet', 'Cidermoth', 'Hazeldrop', 'Jamwing', 'Honey Pear'],
    ['Dustbun', 'Pricklepop', 'Coyotuft', 'Emberlark', 'Mesa Wisp', 'Thunderhorn'],
    ['Bubblet', 'Saltgull', 'Pufferfly', 'Tidekite', 'Pearl Ray', 'Leviatot'],
    ['Flurry', 'Mittens', 'Icicub', 'Snowl', 'Aurorabbit', 'Yetling'],
    ['Blinkbug', 'Mothlet', 'Lanternfin', 'Duskbat', 'Moonhare', 'Dream Stag'],
    ['Cinder', 'Ashpup', 'Magmite', 'Sootwing', 'Phoenlet', 'Magma Wyrm'],
    ['Gumdrop', 'Marshpuff', 'Lollifly', 'Fizzfox', 'Sugarplume', 'Cake Whale'],
    ['Twinklet', 'Cometail', 'Orbitoad', 'Nebuling', 'Eclipsun', 'Star Dragon'],
  ];
  const PETS = LANDS.flatMap((l, z) => RARITY.map((r, k) => ({ id: z * 6 + k, land: z, rarity: k, name: NAMES[z][k], plus: r.plus * (1 + .12 * z) })));

  const UPGRADES = {
    sling: { name: 'Slingshot', text: 'Faster fling', cost: 14, grow: 1.27, max: 60 },
    wings: { name: 'Wings', text: 'Glides further', cost: 20, grow: 1.32, max: 40 },
    fur: { name: 'Smooth fur', text: 'Keeps its speed', cost: 40, grow: 1.34, max: 40 },
    bounce: { name: 'Springy feet', text: 'Bounces more', cost: 60, grow: 1.46, max: 25 },
    net: { name: 'Big net', text: 'Catches from further away', cost: 90, grow: 1.6, max: 20 },
    luck: { name: 'Lucky acorn', text: 'More rare skylings', cost: 200, grow: 1.6, max: 25 },
    home: { name: 'Cosy home', text: 'Skylings earn more', cost: 120, grow: 1.42, max: 35 },
  };

  // Three of different kinds are open at a time. The order is part of every save: change numbers, never places. k: far = best distance, pets = kinds caught, up = upgrades bought, bounce / rings = in one flight, rare = a catch of that rarity, sky = restarts
  const GOALS = [
    ['far', 40], ['up', 1], ['pets', 1], ['far', 100], ['up', 4], ['pets', 3], ['far', 150], ['rings', 1], ['bounce', 2], ['far', 250], ['pets', 5], ['up', 14], ['far', 350], ['rare', 2], ['bounce', 4],
    ['pets', 7], ['far', 500], ['up', 30], ['rings', 3], ['far', 900], ['pets', 12], ['far', 1500], ['rare', 3], ['up', 50], ['far', 2200], ['pets', 18], ['sky', 1], ['far', 3000], ['rings', 5], ['up', 75], ['far', 4200],
    ['pets', 27], ['rare', 4], ['far', 5800], ['far', 7500], ['pets', 34], ['sky', 2], ['up', 110], ['far', 9500], ['far', 12000], ['pets', 41], ['rare', 5], ['far', 15000], ['far', 18000], ['pets', 48], ['sky', 4], ['far', 24000], ['pets', 54],
  ];
  // Smaller steps between them, so that nobody flies for ten minutes without one: [kind, number, shown before this goal]. They stand after the others in every save, so new ones go to the end of this list.
  const STEPS = [
    ['far', 1000, 21], ['pets', 9, 20], ['far', 1150, 21], ['pets', 10, 20], ['rings', 4, 28], ['far', 1300, 21], ['pets', 14, 25], ['up', 95, 26], ['far', 1700, 24], ['pets', 16, 25], ['up', 103, 26], ['far', 1900, 24],
    ['pets', 20, 31], ['up', 120, 27], ['far', 2600, 27], ['pets', 22, 31], ['up', 135, 27], ['pets', 24, 31], ['far', 3500, 30], ['pets', 30, 35], ['far', 5000, 33], ['far', 6600, 34], ['up', 160, 27], ['up', 190, 27], ['up', 230, 27], ['up', 270, 28],
    ['up', 320, 28], ['up', 370, 28], ['up', 430, 30], ['up', 490, 30], ['up', 560, 31], ['up', 640, 31], ['up', 720, 32], ['up', 800, 32], ['up', 900, 33], ['up', 1000, 33],
    ['far', 1075, 21], ['far', 1225, 21], ['far', 1400, 21], ['pets', 11, 20], ['pets', 13, 25], ['pets', 15, 25], ['pets', 17, 25], ['far', 1600, 24], ['far', 1800, 24], ['far', 2050, 24], ['far', 700, 19], ['far', 800, 19], ['up', 82, 25], ['up', 89, 26],
  ], MAIN = GOALS.length, SHOWN = [...GOALS.map((x, i) => [i, { 29: 24.2, 37: 25.9 }[i] || i]), ...STEPS.map((x, i) => [MAIN + i, x[2] - .5 + x[1] / 1e5])].sort((a, b) => a[1] - b[1]).map(x => x[0]);   // the order in which they are shown; two of the upgrades come earlier than they stand
  for (const [k, n] of STEPS) GOALS.push([k, n]);

  g.Data = { LANDS, RARITY, PETS, UPGRADES, GOALS, MAIN, SHOWN };
  if (typeof module !== 'undefined') module.exports = g.Data;
})(globalThis);
