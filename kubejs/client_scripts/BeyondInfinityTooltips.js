// Client tooltips for ATM Beyond Infinity balance & progression items

ItemEvents.modifyTooltips(event => {
  event.add('minecraft:totem_of_undying', [
    Text.gold('Cooldown: 2 minutes after use'),
  ])

  event.add('artifacts:chorus_totem', [
    Text.red('Equipping disabled in ATM Beyond Infinity'),
  ])

  event.add('justdirethings:totem_of_death_recall', [
    Text.red('Crafting disabled in ATM Beyond Infinity'),
  ])

  event.add('beyond_infinity:withered_sovereign_core', [
    Text.darkAqua('Assembled Boss Core — forged from all 4 Withered Sovereign Shards'),
    Text.gray('Requires Wither, Stalker, Dead King & Echo of Tyros'),
  ])

  event.add('beyond_infinity:twilight_crown_shard', [
    Text.aqua('Assembled Boss Core — forged from all 8 Twilight Boss Shards'),
    Text.gray('Requires Naga, Lich, Minoshroom, Hydra, Knight Phantom, Ur-Ghast, Alpha Yeti & Snow Queen'),
  ])

  event.add('beyond_infinity:cataclysmic_ember', [
    Text.red('Assembled Boss Core — forged from all 8 Cataclysm Boss Shards'),
    Text.gray('Requires all 8 Cataclysm Titans; feeds Hyper-Industrial & Astral Neutronium progression'),
  ])

  event.add('beyond_infinity:celestial_aegis_shard', [
    Text.blue('Assembled Boss Core — forged from all 9 Celestial & Dimension Boss Shards'),
    Text.gray('Requires Ender Dragon, all 3 Aether bosses, Forgotten Guardian, Wilden & all 3 Eternal Starlight bosses'),
  ])

  event.add('beyond_infinity:chaos_heart_remnant', [
    Text.lightPurple('Assembled Boss Core — forged from all 8 Chaos & Eldritch Boss Shards'),
    Text.gray('Requires Chaos Guardian, Captain Cornelia, Lord/Sir Pumpkinhead, Krampus, Prosector, Spectrum Monstrosity & Wasteland Ghoul'),
  ])

  const SHARD_TOOLTIPS = {
    wither_shard: ['The Wither', 'Withered Sovereign Core'],
    stalker_shard: ['Deeper & Darker: Stalker', 'Withered Sovereign Core'],
    dead_king_shard: ["Iron's Spellbooks: The Dead King", 'Withered Sovereign Core'],
    flamebearer_shard: ["Iron's Spellbooks: Echo of Tyros", 'Withered Sovereign Core'],
    naga_shard: ['Twilight Forest: Naga', 'Twilight Crown Core'],
    lich_shard: ['Twilight Forest: Twilight Lich', 'Twilight Crown Core'],
    minoshroom_shard: ['Twilight Forest: Minoshroom', 'Twilight Crown Core'],
    hydra_shard: ['Twilight Forest: Hydra', 'Twilight Crown Core'],
    knight_phantom_shard: ['Twilight Forest: Knight Phantom', 'Twilight Crown Core'],
    ur_ghast_shard: ['Twilight Forest: Ur-Ghast', 'Twilight Crown Core'],
    alpha_yeti_shard: ['Twilight Forest: Alpha Yeti', 'Twilight Crown Core'],
    snow_queen_shard: ['Twilight Forest: Snow Queen', 'Twilight Crown Core'],
    ender_guardian_shard: ['Cataclysm: Ender Guardian', 'Cataclysmic Ember Core'],
    netherite_monstrosity_shard: ['Cataclysm: Netherite Monstrosity', 'Cataclysmic Ember Core'],
    ignis_shard: ['Cataclysm: Ignis', 'Cataclysmic Ember Core'],
    harbinger_shard: ['Cataclysm: The Harbinger', 'Cataclysmic Ember Core'],
    leviathan_shard: ['Cataclysm: The Leviathan', 'Cataclysmic Ember Core'],
    ancient_remnant_shard: ['Cataclysm: Ancient Remnant', 'Cataclysmic Ember Core'],
    maledictus_shard: ['Cataclysm: Maledictus', 'Cataclysmic Ember Core'],
    scylla_shard: ['Cataclysm: Scylla', 'Cataclysmic Ember Core'],
    ender_dragon_shard: ['Minecraft: Ender Dragon', 'Celestial Aegis Core'],
    slider_shard: ['The Aether: Slider', 'Celestial Aegis Core'],
    valkyrie_queen_shard: ['The Aether: Valkyrie Queen', 'Celestial Aegis Core'],
    sun_spirit_shard: ['The Aether: Sun Spirit', 'Celestial Aegis Core'],
    forgotten_guardian_shard: ['The Undergarden: Forgotten Guardian', 'Celestial Aegis Core'],
    wilden_chimera_shard: ['Ars Nouveau: Wilden Chimera', 'Celestial Aegis Core'],
    gatekeeper_shard: ['Eternal Starlight: The Gatekeeper', 'Celestial Aegis Core'],
    starlight_golem_shard: ['Eternal Starlight: Starlight Golem', 'Celestial Aegis Core'],
    lunar_monstrosity_shard: ['Eternal Starlight: Lunar Monstrosity', 'Celestial Aegis Core'],
    chaos_guardian_shard: ['Draconic Evolution: Chaos Guardian', 'Chaotic Heart Core'],
    captain_cornelia_shard: ['Aquamirae: Captain Cornelia', 'Chaotic Heart Core'],
    lord_pumpkinhead_shard: ['Born in Chaos: Lord Pumpkinhead', 'Chaotic Heart Core'],
    sir_pumpkinhead_shard: ['Born in Chaos: Sir Pumpkinhead', 'Chaotic Heart Core'],
    krampus_shard: ['Born in Chaos: Krampus', 'Chaotic Heart Core'],
    prosector_shard: ['HexTale: Prosector', 'Chaotic Heart Core'],
    spectrum_monstrosity_shard: ['Spectrum: Chromatic Monstrosity', 'Chaotic Heart Core'],
    feral_ghoul_shard: ['NuclearCraft: Boss of the Wasteland', 'Chaotic Heart Core'],
  }

  Object.keys(SHARD_TOOLTIPS).forEach(shardId => {
    let info = SHARD_TOOLTIPS[shardId]
    event.add(`beyond_infinity:${shardId}`, [
      Text.gold(`Drops from player-slain ${info[0]}`),
      Text.gray(`Crafted with its pantheon shards into ${info[1]}`),
    ])
  })

  event.add('beyond_infinity:sovereign_boss_totem', [
    Text.gold('Relic of the Awakened Pantheon'),
    Text.gray('Forged at the Runic Star Altar from all five Boss Remnants'),
  ])

  event.add('beyond_infinity:condensed_star_core', [
    Text.yellow('Compressed matrix of 20 ATM Star Blocks'),
    Text.gray('Required in the 4 corners of the Sculk Crafting Table (80 Blocks total)'),
  ])

  event.add('beyond_infinity:astral_neutron_ingot', [
    Text.aqua('Cosmic fusion of Neutronium, Naquadah, Plaslitherite & outer-planet metals'),
  ])

  event.add('beyond_infinity:eldritch_void_ingot', [
    Text.darkPurple('Forbidden alloy of Malignant Pewter, Radiant Alloy, Dark Metal & Abyssal Amethyst'),
  ])

  event.add('beyond_infinity:omniversal_star', [
    Text.lightPurple('The Pinnacle of ATM Beyond Infinity'),
    Text.gold('Unites all Six Stars, the Awakened Pantheon, and Re-Avaritia'),
  ])

  event.add('beyond_infinity:verdant_soul_surge', [
    Text.green('Soul Output Surge — boosts adjacent Simulated Hydroponic Bed output without consuming souls'),
  ])
  event.add('beyond_infinity:crimson_soul_surge', [
    Text.red('Soul Output Surge — higher output boost for Simulated Hydroponic Beds without consuming souls'),
  ])
  event.add('beyond_infinity:umbral_soul_surge', [
    Text.darkGray('Soul Output Surge — extreme output boost for Simulated Hydroponic Beds without consuming souls'),
  ])
  event.add('beyond_infinity:glitched_soul_surge', [
    Text.aqua('Soul Output Surge — apex output boost for Simulated Hydroponic Beds without consuming souls'),
  ])
})
