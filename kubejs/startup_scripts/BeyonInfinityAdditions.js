// Custom items and blocks for ATM Beyond Infinity

if (!global.biRelicBaselines) {
  global.biRelicBaselines = {}
}

const STARS = [
  { id: 'industrial_star', name: 'Industrial Star', light: 0.7 },
  { id: 'arcane_star', name: 'Arcane Star', light: 0.8 },
  { id: 'galactic_star', name: 'Galactic Star', light: 0.6 },
  { id: 'eldritch_star', name: 'Eldritch Star', light: 0.5 },
  { id: 'singularity_star', name: 'Singularity Star', light: 0.4 },
  { id: 'infinity_star', name: 'Infinity Star', light: 1.0 },
  { id: 'omniversal_star', name: 'Omniversal Star', light: 1.0 },
]

const BOSS_REMNANT_ITEMS = [
  { id: 'withered_sovereign_core', name: 'Withered Sovereign Core', rarity: 'epic' },
  { id: 'twilight_crown_shard', name: 'Twilight Crown Shard', rarity: 'rare' },
  { id: 'cataclysmic_ember', name: 'Cataclysmic Ember', rarity: 'epic' },
  { id: 'celestial_aegis_shard', name: 'Celestial Aegis Shard', rarity: 'rare' },
  { id: 'chaos_heart_remnant', name: 'Chaotic Heart Remnant', rarity: 'epic' },
]

StartupEvents.registry('item', event => {
  STARS.forEach(star => {
    event.create(`beyond_infinity:${star.id}`)
      .displayName(star.name)
      .rarity('epic')
      .fireResistant(true)
      .texture(`beyond_infinity:item/${star.id}`)
  })

  BOSS_REMNANT_ITEMS.forEach(item => {
    event.create(`beyond_infinity:${item.id}`)
      .displayName(item.name)
      .rarity(item.rarity)
      .fireResistant(true)
      .texture(`beyond_infinity:item/${item.id}`)
  })

  event.create('beyond_infinity:sovereign_boss_totem')
    .displayName('Totem of the Awakened Pantheon')
    .rarity('epic')
    .fireResistant(true)
    .texture('beyond_infinity:item/sovereign_boss_totem')

  event.create('beyond_infinity:condensed_star_core')
    .displayName('Condensed Star Core')
    .rarity('epic')
    .fireResistant(true)
    .texture('beyond_infinity:item/condensed_star_core')

  event.create('beyond_infinity:astral_neutron_ingot')
    .displayName('Astral Neutronium Ingot')
    .rarity('epic')
    .fireResistant(true)
    .texture('beyond_infinity:item/astral_neutron_ingot')
    .tag('c:ingots')

  event.create('beyond_infinity:eldritch_void_ingot')
    .displayName('Eldritch Voidsteel Ingot')
    .rarity('epic')
    .fireResistant(true)
    .texture('beyond_infinity:item/eldritch_void_ingot')
    .tag('c:ingots')

  event.create('beyond_infinity:paulius_duhas')
    .displayName('Paulius Duhas')
    .rarity('epic')
    .fireResistant(true)
    .texture('beyond_infinity:item/paulius_duhas')
    .tag('c:ingots')
})

const SoulCapabilities = Java.loadClass('com.buuz135.industrialforegoingsouls.capabilities.SoulCapabilities')
const ISoulHandler = Java.loadClass('com.buuz135.industrialforegoingsouls.capabilities.ISoulHandler')
const BooleanProperty = Java.loadClass('net.minecraft.world.level.block.state.properties.BooleanProperty')

const SURGE_PROP_ENABLED = BooleanProperty.create('enabled')
const SURGE_PROP_TOP = BooleanProperty.create('top')
const SURGE_PROP_UP = BooleanProperty.create('up')
const SURGE_PROP_DOWN = BooleanProperty.create('down')
const SURGE_PROP_EAST = BooleanProperty.create('east')
const SURGE_PROP_WEST = BooleanProperty.create('west')

const SOUL_SURGES = [
  { id: 'verdant_soul_surge', name: 'Verdant Soul Surge', rarity: 'rare' },
  { id: 'crimson_soul_surge', name: 'Crimson Soul Surge', rarity: 'epic' },
  { id: 'umbral_soul_surge', name: 'Umbral Soul Surge', rarity: 'epic' },
  { id: 'glitched_soul_surge', name: 'Glitched Soul Surge', rarity: 'epic' }
]

function createSurgeSoulHandler() {
  let souls = 0
  const maxSouls = 8
  return Java.cast(ISoulHandler, {
    getSoulTanks: function () {
      return 1
    },
    getSoulInTank: function (tank) {
      return souls
    },
    getTankCapacity: function (tank) {
      return maxSouls
    },
    fill: function (amount, action) {
      let amt = amount | 0
      // Negative sentinel used internally by server tick to consume 1 buffered soul
      if (amt < 0) {
        if (action && action.execute() && souls > 0) {
          souls -= 1
          return 1
        }
        return 0
      }
      if (amt === 0) return 0
      let accepted = Math.min(maxSouls - souls, amt)
      if (accepted > 0 && action && action.execute()) {
        souls += accepted
      }
      return accepted
    },
    drain: function (amount, action) {
      return 0
    }
  })
}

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

  SOUL_SURGES.forEach(surge => {
    event.create(`beyond_infinity:${surge.id}`)
      .displayName(surge.name)
      .stoneSoundType()
      .hardness(5)
      .resistance(6)
      .requiresTool(true)
      .tagBlock([
        'minecraft:mineable/pickaxe',
        'industrialforegoingsouls:cant_accelerate',
        'c:tick_acceleration_disallowed'
      ])
      .fullBlock(false)
      .opaque(false)
      .notSolid()
      .defaultCutout()
      .box(3, 3, 3, 13, 13, 13, true)
      .property(BlockProperties.FACING)
      .property(SURGE_PROP_ENABLED)
      .property(SURGE_PROP_TOP)
      .property(SURGE_PROP_UP)
      .property(SURGE_PROP_DOWN)
      .property(SURGE_PROP_EAST)
      .property(SURGE_PROP_WEST)
      .defaultState(state => {
        state.setValue(BlockProperties.FACING, Direction.NORTH)
        state.set(SURGE_PROP_ENABLED, true)
        state.set(SURGE_PROP_TOP, false)
        state.set(SURGE_PROP_UP, false)
        state.set(SURGE_PROP_DOWN, false)
        state.set(SURGE_PROP_EAST, false)
        state.set(SURGE_PROP_WEST, false)
      })
      .placementState(ctx => {
        ctx.setValue(BlockProperties.FACING, ctx.clickedFace)
        ctx.set(SURGE_PROP_ENABLED, false)
        ctx.set(SURGE_PROP_TOP, false)
        ctx.set(SURGE_PROP_UP, false)
        ctx.set(SURGE_PROP_DOWN, false)
        ctx.set(SURGE_PROP_EAST, false)
        ctx.set(SURGE_PROP_WEST, false)
      })
      .item(item => {
        item.rarity(surge.rarity)
      })
      .blockEntity(be => {
        be.serverTicking()
        be.tickFrequency(1)
        be.attachCustomCapability('soul', [], SoulCapabilities.BLOCK, () => createSurgeSoulHandler())
      })
  })
})
