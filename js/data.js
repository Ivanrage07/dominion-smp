/* ============================================================
   Dominion SMP — everything you'd normally edit lives in this file.
   ============================================================ */
window.DOMINION = {

  /* ---------- the current season ---------- */
  SEASON: {
    theme: 'Legendary weapons',
    intro: 'Each weapon has two abilities.'
  },

  /* ---------- previous seasons, newest first ---------- */
  /* When a season ends, copy its theme here and put the new one in SEASON above. */
  PAST_SEASONS: [
    { theme: 'Bloodlines' }
  ],

  /* ---------- how to join ---------- */
  /* One address for everything: players land in the hub and pick a server there. Leave one empty ('') to hide it. */
  JOIN: { java: 'play.dominionmc.top', bedrock: 'bedrock.dominionmc.top', port: '25644' },

  /* ---------- Discord invite (shown under the hero and in every footer) ---------- */
  DISCORD: 'https://discord.gg/fvpRKpsJac',

  /* ---------- servers (the three NPCs in the hub) ---------- */
  SERVERS: [
    { id: 'smp', name: 'Dominion SMP', icon: 'grass', lowPing: false },
    { id: 'pvp', name: 'Dominion PvP', icon: 'swords', lowPing: true },
    { id: 'events', name: 'Events', icon: 'trophy', lowPing: false }
  ],

  /* ---------- the PvP page ---------- */
  /* Copied from the DominionDuels plugin (kits.yml and biome-arenas.yml). Change these when the server's kits or biomes change. */
  PVP: {
    kits: ['Sword', 'UHC', 'Spear', 'Mace', 'Diamond SMP', 'Axe', 'Elytra Mace', 'Cart'],
    biomes: ['Plains', 'Badlands', 'Desert', 'Snowy Plains', 'Savanna', 'Cherry Grove', 'Meadow', 'Forest']
  },

  /* ---------- gallery ---------- */
  /* Each shot is [file name in assets/photos (without .webp), caption]. Layout 'feature' makes the first picture big. */
  GALLERY: [
    { title: 'The hub', layout: 'feature',
      shots: [['hub_npcs', 'The three NPCs: Events, Dominion SMP and Dominion PvP'], ['hub_fog', 'The Dominion gate on a foggy day'], ['hub_aerial', 'The hub from above'], ['hub_floor', 'Under the gate'], ['hub_npcs_wide', 'Choosing a server']] },
    { title: 'Weapon altars', layout: 'two',
      shots: [['altars_wide', 'The weapon altars'], ['altars', 'The Wand of Illusion recipe at its altar']] },
    { title: 'Duels', layout: 'two',
      shots: [['duels_stadium', 'The duel stadium'], ['duel_forest', 'geekinrayy against osnsGami in a forest arena']] },
    { title: 'Spawn', layout: 'two',
      shots: [['spawn_sunset', 'Spawn at sunset'], ['spawn_night', 'Spawn at night'], ['spawn_day', 'Spawn in the daytime'], ['spawn_lanterns', 'The lantern-lit square at dusk']] },
    { title: 'On the server', layout: 'two',
      shots: [['dragon', 'The squad heading through a stronghold to fight the Ender Dragon'], ['duels', 'osnsGami against osnsRauf in a Mace duel'], ['smp_cave', 'A base built into an amethyst cave'], ['hills', 'osnsRauf out in the hills']] }
  ],

  /* ---------- rankings: gamemodes ---------- */
  /* Each gamemode has its own tier list. "id" is what rankings.json stores, so to rename a gamemode change "name" only. */
  /* icon: sword, axe, apple, chestplate, mace or spearmace (pixel art drawn in js/sprites.js) */
  MODES: [
    { id: 'sword', name: 'Sword', icon: 'sword' },
    { id: 'axe', name: 'Axe', icon: 'axe' },
    { id: 'uhc', name: 'UHC', icon: 'apple' },
    { id: 'diamond_smp', name: 'Diamond SMP', icon: 'chestplate' },
    { id: 'mace', name: 'Mace', icon: 'mace' },
    { id: 'spearmace', name: 'Spearmace', icon: 'spearmace' }
  ],

  /* ---------- rankings: tiers ---------- */
  /* Best first, in pairs: HT = high tier, LT = low tier. These must match the "tier" values in rankings.json. */
  TIERS: [['HT1', 'LT1'], ['HT2', 'LT2'], ['HT3', 'LT3'], ['HT4', 'LT4'], ['HT5', 'LT5']],

  /* ---------- rankings: the Overall leaderboard ---------- */
  /* Points for each tier. A player's points from every gamemode are added up. */
  TIER_POINTS: { HT1: 60, LT1: 45, HT2: 30, LT2: 20, HT3: 10, LT3: 6, HT4: 4, LT4: 3, HT5: 2, LT5: 1 },

  /* ---------- where the rankings are stored ---------- */
  /* The rankings live in rankings.json in your GitHub repository, so the website and the Discord bot share them.
     On GitHub Pages (yourname.github.io/repo) owner and repo are worked out from the address, so you can leave them empty. */
  GH: { owner: '', repo: '', branch: 'main', file: 'rankings.json' },

  /* Only shown if rankings.json can't be loaded (for example when you open the pages straight from your computer).
     Same shape as rankings.json: modes: { sword: [{ name: 'Player', tier: 'HT1' }], ... } */
  FALLBACK_ROSTER: { updated: '', modes: {} },

  /* ---------- this season's weapons ---------- */
  /* holder: null, or a player's name to show who has it. */
  WEAPONS: [
    { id: 'boneblade', name: 'Boneblade', type: 'Sword', holder: null,
      lore: 'Carved from the bones of things that should have stayed buried.',
      abilities: [['Bone Wall', 'Raise a wall of bone between you and an attacker.'], ['Marrow Strike', 'Your next hit cuts through part of the target’s armor.']],
      sprite: ['sword', { serrated: true }],
      pal: { a: '#e6dcc3', b: '#fffbef', c: '#b9ab88', g: '#8a7c62', h: '#4e3d2c', p: '#d7c8a4', k: '#1d1712' } },
    { id: 'bloodlust', name: 'Bloodlust', type: 'Sword', holder: null,
      lore: 'It gets hungrier with every kill, and stronger with it.',
      abilities: [['Bleed', 'Hits have a chance to make the target bleed over time.'], ['Frenzy', 'Gains a level with every kill, up to level 5. Each level hits harder.']],
      sprite: ['sword', {}],
      pal: { a: '#c3283c', b: '#ff6d6d', c: '#78101f', g: '#3a2326', h: '#2a1c1d', p: '#ff3b52', k: '#1a0b0e' } },
    { id: 'wand_of_illusion', name: 'Wand of Illusion', type: 'Wand', holder: null,
      lore: 'Take a life, then take their face.',
      abilities: [['Disguise', 'Kill a player or mob and take on their appearance.'], ['Mimic', 'Disguised as a player, you show up as them to everyone else.']],
      sprite: ['wand', {}],
      pal: { a: '#9c63f0', b: '#e3cbff', c: '#5a2aa6', d: '#ffffff', e: '#d6b8ff', g: '#e2bb4a', h: '#3b2a4c', k: '#140c1f' } },
    { id: 'frost_scythe', name: 'Frost Scythe', type: 'Scythe', holder: null,
      lore: 'Every swing leaves the air a little colder.',
      abilities: [['Frost Wave', 'Fire a spread of frost projectiles.'], ['Frostbite', 'Hits slow the target down.']],
      sprite: ['scythe', {}],
      pal: { a: '#8bd3ff', b: '#eaf9ff', c: '#3f8cc2', g: '#c9d7e2', h: '#46525e', p: '#8bd3ff', k: '#0c1720' } },
    { id: 'vulcans_crossbow', name: 'Vulcan’s Crossbow', type: 'Crossbow', holder: null,
      lore: 'Its bolts land as fireballs.',
      abilities: [['Vulcan Shot', 'Fire an explosive fireball instead of a bolt.'], ['Molten Bolts', 'Normal bolts set targets on fire.']],
      sprite: ['crossbow', {}],
      pal: { a: '#e8641c', b: '#ffc24a', c: '#9a330f', d: '#e9dcc0', e: '#ffd23f', g: '#3a3030', h: '#5a3a24', k: '#1a0e08' } },
    { id: 'hyperion', name: 'Hyperion', type: 'Sword', holder: null,
      lore: 'Holy fire, forged into a blade.',
      abilities: [['Scorching Blade', 'Flaming slashes that set targets alight.'], ['Holy Lance', 'Fire a beam of holy light.']],
      sprite: ['sword', { fuller: true }],
      pal: { a: '#ffe7a3', b: '#ffffff', c: '#e2a42e', e: '#ff9a2a', g: '#f2b632', h: '#6a4626', p: '#ff8a2a', k: '#21160a' } },
    { id: 'nightpiercer', name: 'Nightpiercer', type: 'Sword', holder: null,
      lore: 'The vampire’s blade. It drinks from whoever it bites.',
      abilities: [['Transformation', 'Burst into a cloud of bats and fly.'], ['Crimson Bite', 'Bite a player to steal some of their health.']],
      sprite: ['sword', { thin: true }],
      pal: { a: '#4a2160', b: '#b45cff', c: '#200d2c', g: '#c0142e', h: '#1e1422', p: '#ff2a4a', k: '#0d0610' } },
    { id: 'pale_cannon', name: 'Pale Cannon', type: 'Handcannon', holder: null,
      lore: 'Every shot spreads the pale.',
      abilities: [['Pale Shot', 'A cannon blast that infects whoever it hits.'], ['Spread', 'Infected players pass the pale on to anyone they hit.']],
      sprite: ['cannon', {}],
      pal: { a: '#d6d3c7', b: '#f6f4ec', c: '#99968a', e: '#b9dc8e', g: '#5f645b', h: '#4b3a2a', k: '#15140f' } },
    { id: 'dragonrend', name: 'Dragonrend', type: 'Greatsword', holder: null,
      lore: 'Forged around a dragon’s heart that never stopped beating.',
      abilities: [['Dragon’s Breath', 'Breathe a cone of dragon fire.'], ['Rending Dive', 'Leap up and crash down on a target.']],
      sprite: ['sword', { broad: true, fuller: true }],
      pal: { a: '#5a2a82', b: '#d070ff', c: '#2a1340', e: '#ee8cff', g: '#1e1428', h: '#2a1f30', p: '#ff52f0', k: '#0e0614' } },
    { id: 'ancient_blade', name: 'Ancient Blade', type: 'Greatsword', holder: null,
      lore: 'It wakes up a little more with every kill.',
      abilities: [['Awakening', 'Levels up with every kill and grows stronger each time.'], ['Echo Slash', 'Send out a sonic slash that hits everything in a line.']],
      sprite: ['sword', { broad: true, fuller: true }],
      pal: { a: '#2e3c46', b: '#7fe9e0', c: '#172028', e: '#2fe3ee', g: '#0f7373', h: '#1b2228', p: '#2fe3ee', k: '#070c10' } },
    { id: 'omen', name: 'Omen', type: 'Spear', holder: null,
      lore: 'It marks its prey long before it strikes.',
      abilities: [['Sculk Mark', 'Mark a target so you can track them anywhere.'], ['Ominous Conjuring', 'Summon ominous spirits to fight for you.']],
      sprite: ['spear', {}],
      pal: { a: '#26336e', b: '#8aa2ff', c: '#121a3f', d: '#5e74d6', e: '#cfe0ff', g: '#7a6a44', h: '#2b2b33', k: '#080b18' } },
    { id: 'tidebreaker', name: 'Tidebreaker', type: 'Trident', holder: null,
      lore: 'It calls the storm in from the sea.',
      abilities: [['Stormcall', 'Call lightning down on your target.'], ['Riptide Surge', 'Launch forward on a wave, rain or not.']],
      sprite: ['trident', {}],
      pal: { a: '#2fb3a3', b: '#a6f7e8', c: '#167268', g: '#e1c152', h: '#38575f', k: '#06201c' } },
    { id: 'wither_symbiote', name: 'Wither Symbiote', type: 'Sword', holder: null,
      lore: 'It lives off its wielder, and off everyone near them.',
      abilities: [['Unyielding Darkness', 'Blind everyone nearby in darkness.'], ['Symbiosis', 'Heal while enemies around you wither.']],
      sprite: ['sword', { tendrils: true }],
      pal: { a: '#2b2b31', b: '#77788a', c: '#121216', e: '#8f9cff', g: '#45454e', h: '#1a1a1e', p: '#d6d8e6', k: '#050507' } }
  ]
};
