// Balance rules for ATM Beyond Infinity:
// 1. Totem of Undying 2-minute (2400 ticks) cooldown after use
// 2. Chorus Totem disabled from Curios equipping
// 3. Cataclysm bosses per-hit damage cap (20 HP melee, 5 HP ranged/projectile)

const $LivingUseTotemEvent = Java.loadClass('net.neoforged.neoforge.event.entity.living.LivingUseTotemEvent')
const $CurioCanEquipEvent = Java.loadClass('top.theillusivec4.curios.api.event.CurioCanEquipEvent')
const $TriState = Java.loadClass('net.neoforged.neoforge.common.util.TriState')
const $DamageTypeTags = Java.loadClass('net.minecraft.tags.DamageTypeTags')

const TOTEM_COOLDOWN_TICKS = 2400 // 2 minutes (120s * 20 ticks)

const CATACLYSM_BOSSES = [
  'cataclysm:ender_guardian',
  'cataclysm:netherite_monstrosity',
  'cataclysm:ignis',
  'cataclysm:the_harbinger',
  'cataclysm:the_leviathan',
  'cataclysm:ancient_remnant',
  'cataclysm:maledictus',
  'cataclysm:scylla',
]

// 1. Totem of Undying 2-minute cooldown
NativeEvents.onEvent($LivingUseTotemEvent, event => {
  let entity = event.entity
  if (!entity || !entity.isPlayer()) return

  let totem = event.totem
  if (totem.id != 'minecraft:totem_of_undying') return

  if (entity.cooldowns.isOnCooldown(totem.item)) {
    event.setCanceled(true)
    entity.setStatusMessage(Text.red('Totem of Undying is still on cooldown!'))
    return
  }

  entity.addItemCooldown(totem.item, TOTEM_COOLDOWN_TICKS)
  entity.setStatusMessage(Text.gold('Totem of Undying activated (2m cooldown).'))
})

// 2. Disable Chorus Totem from Curios tags & equipping
ServerEvents.tags('item', event => {
  let slotTags = [
    'curios:charm',
    'curios:belt',
    'curios:curio',
    'curios:all',
    'artifacts:slot/charm',
    'artifacts:slot/belt',
    'artifacts:slot/all',
  ]
  slotTags.forEach(tag => {
    event.remove(tag, 'artifacts:chorus_totem')
  })
})

NativeEvents.onEvent($CurioCanEquipEvent, event => {
  if (event.stack.id == 'artifacts:chorus_totem') {
    event.setEquipResult($TriState.FALSE)
  }
})

// 3. Cataclysm bosses damage cap (20 HP melee, 5 HP ranged/projectile)
CATACLYSM_BOSSES.forEach(bossId => {
  EntityEvents.beforeHurt(bossId, event => {
    let source = event.source
    // Allow /kill and admin bypass damage
    if (source['is(net.minecraft.tags.TagKey)']($DamageTypeTags.BYPASSES_INVULNERABILITY)) return

    let isRanged = source['is(net.minecraft.tags.TagKey)']($DamageTypeTags.IS_PROJECTILE) || !source.isDirect()
    let cap = isRanged ? 5.0 : 20.0

    if (event.damage > cap) {
      event.setDamage(cap)
    }
  })
})
