// Custom items and blocks for ATM Beyond Infinity

const STARS = [
  { id: 'industrial_star', name: 'Industrial Star', light: 0.7 },
  { id: 'arcane_star', name: 'Arcane Star', light: 0.8 },
  { id: 'galactic_star', name: 'Galactic Star', light: 0.6 },
  { id: 'eldritch_star', name: 'Eldritch Star', light: 0.5 },
  { id: 'singularity_star', name: 'Singularity Star', light: 0.4 },
  { id: 'infinity_star', name: 'Infinity Star', light: 1.0 },
]

StartupEvents.registry('item', event => {
  STARS.forEach(star => {
    event.create(`beyond_infinity:${star.id}`)
      .displayName(star.name)
      .rarity('epic')
      .fireResistant(true)
      .texture(`beyond_infinity:item/${star.id}`)
  })

  event.create('beyond_infinity:paulius_duhas')
    .displayName('Paulius Duhas')
    .rarity('epic')
    .fireResistant(true)
    .texture('beyond_infinity:item/paulius_duhas')
    .tag('c:ingots')
})

StartupEvents.registry('block', event => {
  STARS.forEach(star => {
    let blockId = `${star.id}_block`
    event.create(`beyond_infinity:${blockId}`)
      .displayName(`${star.name} Block`)
      .stoneSoundType()
      .hardness(50)
      .resistance(1200)
      .requiresTool(true)
      .tagBlock(['minecraft:mineable/pickaxe', 'minecraft:needs_netherite_tool'])
      .lightLevel(star.light)
      .texture(`beyond_infinity:block/${blockId}`)
      .item(item => {
        item.rarity('epic')
        item.fireResistant(true)
      })
  })
})
