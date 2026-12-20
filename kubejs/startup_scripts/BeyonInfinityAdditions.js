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

const SoulCapabilities = Java.loadClass('com.buuz135.industrialforegoingsouls.capabilities.SoulCapabilities')
const BooleanProperty = Java.loadClass('net.minecraft.world.level.block.state.properties.BooleanProperty')
const Proxy = Java.loadClass('java.lang.reflect.Proxy')
const JArray = Java.loadClass('java.lang.reflect.Array')
const JClass = Java.loadClass('java.lang.Class')
const JInteger = Java.loadClass('java.lang.Integer')
const JBoolean = Java.loadClass('java.lang.Boolean')

const iSoulHandlerClass = JClass.forName('com.buuz135.industrialforegoingsouls.capabilities.ISoulHandler')
const iIntUnaryOpClass = JClass.forName('java.util.function.IntUnaryOperator')
const SOUL_HANDLER_INTERFACES = JArray.newInstance(JClass, 2)
JArray.set(SOUL_HANDLER_INTERFACES, 0, iSoulHandlerClass)
JArray.set(SOUL_HANDLER_INTERFACES, 1, iIntUnaryOpClass)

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
  return Proxy.newProxyInstance(
    iSoulHandlerClass.getClassLoader(),
    SOUL_HANDLER_INTERFACES,
    (proxy, method, args) => {
      let name = method.getName()
      if (name === 'getSoulTanks') return JInteger.valueOf(1)
      if (name === 'getSoulInTank') return JInteger.valueOf(souls)
      if (name === 'getTankCapacity') return JInteger.valueOf(maxSouls)
      if (name === 'fill') {
        let amt = args[0] | 0
        let act = args[1]
        if (amt <= 0) return JInteger.valueOf(0)
        let accepted = Math.min(maxSouls - souls, amt)
        if (accepted > 0 && act && act.execute()) {
          souls += accepted
        }
        return JInteger.valueOf(accepted)
      }
      if (name === 'drain') return JInteger.valueOf(0)
      if (name === 'applyAsInt') {
        let op = args[0] | 0
        if (op < 0) {
          if (souls > 0) {
            souls -= 1
            return JInteger.valueOf(1)
          }
          return JInteger.valueOf(0)
        }
        return JInteger.valueOf(souls)
      }
      if (name === 'toString') return 'BeyondInfinitySoulHandler(' + souls + '/' + maxSouls + ')'
      if (name === 'hashCode') return JInteger.valueOf(0)
      if (name === 'equals') return JBoolean.valueOf(proxy === args[0])
      return null
    }
  )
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
