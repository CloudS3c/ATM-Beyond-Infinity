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
    Text.darkAqua('Drops from awakened Wither, Stalker, Dead King, or Ignis-tier spell lords'),
    Text.gray('Must be slain directly by a player (no mob farms)'),
  ])

  event.add('beyond_infinity:twilight_crown_shard', [
    Text.aqua('Drops from awakened Twilight Forest bosses'),
    Text.gray('Higher yield from Lich, Hydra, Ur-Ghast, and Snow Queen'),
  ])

  event.add('beyond_infinity:cataclysmic_ember', [
    Text.red('Drops from awakened Cataclysm bosses'),
    Text.gray('Forge material for Hyper-Industrial & Astral Neutronium progression'),
  ])

  event.add('beyond_infinity:celestial_aegis_shard', [
    Text.blue('Drops from awakened Ender Dragon, Aether, Undergarden, Wilden & Starlight bosses'),
    Text.gray('Must be slain directly by a player'),
  ])

  event.add('beyond_infinity:chaos_heart_remnant', [
    Text.lightPurple('Drops from Chaos Guardian, Captain Cornelia, Lord Pumpkinhead, Prosector, Monstrosity & Feral Ghoul Boss'),
    Text.gray('Proof of surviving Beyond Infinity apex encounters'),
  ])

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
