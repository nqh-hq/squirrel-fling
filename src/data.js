// Squirrel Fling: lands, skylings, upgrades and goals. Pure data.
(function (g) {
  // from = metres where the land begins; pay = coins a metre is worth there
  const LANDS = [
    { id: 'meadow', name: 'Meadow', from: 0, pay: 1, sky: ['#5cc3f2', '#d9f3ff'], far: '#9ad7a8', near: '#6cbf6f', ground: '#4fa04f', dirt: '#8a5a35', prop: 'tree' },
    { id: 'orchard', name: 'Orchard', from: 150, pay: 1.5, sky: ['#ff9e7a', '#ffe7b8'], far: '#e8a06b', near: '#d37b4a', ground: '#a8803a', dirt: '#6e4524', prop: 'fruit' },
    { id: 'canyon', name: 'Red Canyon', from: 400, pay: 2.4, sky: ['#f27a54', '#ffd49a'], far: '#d9683f', near: '#b84a2c', ground: '#d2703c', dirt: '#8c3b20', prop: 'cactus' },
    { id: 'bay', name: 'Blue Bay', from: 750, pay: 4.5, sky: ['#2f8be0', '#bfeaff'], far: '#7fc7e8', near: '#4aa3d6', ground: '#2277c4', dirt: '#14539a', prop: 'sail' },
    { id: 'snow', name: 'Snow Peaks', from: 1300, pay: 4.5, sky: ['#7a9de0', '#eef4ff'], far: '#c3d3ee', near: '#9db6de', ground: '#f1f6ff', dirt: '#a9bfe3', prop: 'pine' },
    { id: 'night', name: 'Firefly Night', from: 2200, pay: 5, sky: ['#1a1b4b', '#5a4a9c'], far: '#3a357c', near: '#2b2862', ground: '#1f5a4a', dirt: '#123a35', prop: 'mush' },
    { id: 'lava', name: 'Volcano', from: 4000, pay: 12, sky: ['#3a1030', '#e0532c'], far: '#6e2036', near: '#4a1428', ground: '#2c1420', dirt: '#ff6a2a', prop: 'spike' },
    { id: 'candy', name: 'Candy Clouds', from: 12000, pay: 37, sky: ['#ff8fc8', '#fff0c9'], far: '#ffc2e2', near: '#ff9fce', ground: '#fff6fb', dirt: '#ffb3da', prop: 'lolly' },
    { id: 'stars', name: 'The Stars', from: 18000, pay: 65, sky: ['#070a26', '#2a2f7a'], far: '#1d2160', near: '#141748', ground: '#c9c4e8', dirt: '#8b86b8', prop: 'crater' },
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

  g.Data = { LANDS, RARITY, PETS, UPGRADES, GOALS };
  if (typeof module !== 'undefined') module.exports = g.Data;
})(globalThis);
