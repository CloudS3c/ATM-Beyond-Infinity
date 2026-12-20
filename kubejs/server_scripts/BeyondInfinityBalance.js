// Balance rules for ATM Beyond Infinity:
// 1. Totem of Undying 2-minute (2400 ticks) cooldown after use
// 2. Chorus Totem disabled from Curios equipping
// 3. Global boss HP scaling & % max-HP per-hit damage caps (prevents one-tapping across all boss mods)
// 4. Player-armor-scaled boss damage & shield/suit bleed-through (scales boss damage to armor/relics without limiting enchants)

const $LivingUseTotemEvent = Java.loadClass('net.neoforged.neoforge.event.entity.living.LivingUseTotemEvent')
const $LivingIncomingDamageEvent = Java.loadClass('net.neoforged.neoforge.event.entity.living.LivingIncomingDamageEvent')
const $LivingDamagePre = Java.loadClass('net.neoforged.neoforge.event.entity.living.LivingDamageEvent$Pre')
const $EntityJoinLevelEvent = Java.loadClass('net.neoforged.neoforge.event.entity.EntityJoinLevelEvent')
const $CurioCanEquipEvent = Java.loadClass('top.theillusivec4.curios.api.event.CurioCanEquipEvent')
const $EventPriority = Java.loadClass('net.neoforged.bus.api.EventPriority')
const $TriState = Java.loadClass('net.neoforged.neoforge.common.util.TriState')
const $DamageTypeTags = Java.loadClass('net.minecraft.tags.DamageTypeTags')
const $Attributes = Java.loadClass('net.minecraft.world.entity.ai.attributes.Attributes')
const $AttributeModifier = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier')
const $AttributeOperation = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier$Operation')
const $MobEffects = Java.loadClass('net.minecraft.world.effect.MobEffects')
const $ModifyRelicTemplateEvent = Java.loadClass('it.hurts.sskirillss.relics.api.events.relic.ModifyRelicTemplateEvent')
const $RelicsCacheHandler = Java.loadClass('it.hurts.sskirillss.relics.handlers.CacheHandler')
const $ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation')
const $TagKey = Java.loadClass('net.minecraft.tags.TagKey')
const $Registries = Java.loadClass('net.minecraft.core.registries.Registries')
const $BuiltInRegistries = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries')

const TOTEM_COOLDOWN_TICKS = 2400 // 2 minutes (120s * 20 ticks)
const BOSS_HP_MODIFIER_ID = $ResourceLocation.parse('beyond_infinity:boss_hp_scale')
const BOSSES_TAG = $TagKey.create($Registries.ENTITY_TYPE, $ResourceLocation.parse('c:bosses'))

// Mob-farm targets tagged in #c:bosses that should NOT be upscaled
const IGNORED_BOSSES = {
  'allthemodium:piglich': true,
}

// Extra bosses missing from #c:bosses in their base mods
const EXTRA_BOSS_ENTITIES = [
  'minecraft:wither',
  'minecraft:ender_dragon',
  'draconicevolution:draconic_guardian',
  'aquamirae:captain_cornelia',
  'born_in_chaos_v1:lord_pumpkinhead',
  'born_in_chaos_v1:lord_pumpkinhead_withouta_horse',
  'born_in_chaos_v1:sir_pumpkinhead',
  'born_in_chaos_v1:sir_pumpkinhead_without_horse',
  'born_in_chaos_v1:krampus',
  'deeperdarker:stalker',
  'nuclearcraft:feral_ghoul_boss',
]

const EXTRA_BOSS_MAP = {}
EXTRA_BOSS_ENTITIES.forEach(id => {
  EXTRA_BOSS_MAP[id] = true
})

const CATACLYSM_MAIN_BOSSES = {
  'cataclysm:ender_guardian': true,
  'cataclysm:netherite_monstrosity': true,
  'cataclysm:ignis': true,
  'cataclysm:the_harbinger': true,
  'cataclysm:the_leviathan': true,
  'cataclysm:ancient_remnant': true,
  'cataclysm:maledictus': true,
  'cataclysm:scylla': true,
}

const BOSS_TIER_OVERRIDES = {
  // Tier 3 — Endgame bosses
  'draconicevolution:draconic_guardian': { hpMult: 1.5, dmgMult: 2.0, meleeCapPct: 0.03, rangedCapPct: 0.015 },
  'eternal_starlight:the_gatekeeper': { hpMult: 5.0, dmgMult: 1.75, meleeCapPct: 0.04, rangedCapPct: 0.02 },
  'eternal_starlight:starlight_golem': { hpMult: 5.0, dmgMult: 1.75, meleeCapPct: 0.04, rangedCapPct: 0.02 },
  'eternal_starlight:lunar_monstrosity': { hpMult: 5.0, dmgMult: 1.75, meleeCapPct: 0.04, rangedCapPct: 0.02 },
  'eternal_starlight:solar_creeper': { hpMult: 5.0, dmgMult: 1.75, meleeCapPct: 0.04, rangedCapPct: 0.02 },
  'irons_spellbooks:dead_king': { hpMult: 5.0, dmgMult: 1.75, meleeCapPct: 0.04, rangedCapPct: 0.02 },
  'irons_spellbooks:fire_boss': { hpMult: 5.0, dmgMult: 1.85, meleeCapPct: 0.04, rangedCapPct: 0.02 },
  'aquamirae:captain_cornelia': { hpMult: 5.0, dmgMult: 1.75, meleeCapPct: 0.04, rangedCapPct: 0.02 },
  'spectrum:monstrosity': { hpMult: 4.0, dmgMult: 1.65, meleeCapPct: 0.04, rangedCapPct: 0.02 },
  'hextale:prosector': { hpMult: 4.0, dmgMult: 1.65, meleeCapPct: 0.04, rangedCapPct: 0.02 },
  'nuclearcraft:feral_ghoul_boss': { hpMult: 4.0, dmgMult: 1.65, meleeCapPct: 0.04, rangedCapPct: 0.02 },

  // Tier 1/2 — Vanilla & mid-progression bosses
  'minecraft:wither': { hpMult: 3.0, dmgMult: 1.5, meleeCapPct: 0.045, rangedCapPct: 0.025 },
  'minecraft:ender_dragon': { hpMult: 4.0, dmgMult: 1.6, meleeCapPct: 0.045, rangedCapPct: 0.025 },
  'ars_nouveau:wilden_boss': { hpMult: 4.0, dmgMult: 1.5, meleeCapPct: 0.045, rangedCapPct: 0.025 },
  'deeperdarker:stalker': { hpMult: 3.0, dmgMult: 1.5, meleeCapPct: 0.045, rangedCapPct: 0.025 },
  'undergarden:forgotten_guardian': { hpMult: 3.0, dmgMult: 1.4, meleeCapPct: 0.05, rangedCapPct: 0.025 },
}

const DEFAULT_BOSS_PROFILE = { hpMult: 3.0, dmgMult: 1.45, meleeCapPct: 0.045, rangedCapPct: 0.025 }
const CATACLYSM_MAIN_PROFILE = { hpMult: 1.5, dmgMult: 1.85, flatMeleeCap: 25.0, flatRangedCap: 8.0 }

// Cache entityTypeId -> boolean for #c:bosses checks
let bossTagCache = {}

function isBossEntity(entity) {
  if (!entity || !entity.isLiving() || entity.isPlayer()) return false
  let typeId = String(entity.type)
  if (IGNORED_BOSSES[typeId]) return false
  if (EXTRA_BOSS_MAP[typeId] || CATACLYSM_MAIN_BOSSES[typeId]) return true

  let cached = bossTagCache[typeId]
  if (cached !== undefined) return cached

  let inTag = false
  try {
    let et = $BuiltInRegistries.ENTITY_TYPE.get($ResourceLocation.parse(typeId))
    if (et != null) {
      inTag = et.builtInRegistryHolder()['is(net.minecraft.tags.TagKey)'](BOSSES_TAG)
    }
  } catch (e) {
    inTag = false
  }
  bossTagCache[typeId] = inTag
  return inTag
}

function getBossProfile(entity) {
  let typeId = String(entity.type)
  if (CATACLYSM_MAIN_BOSSES[typeId]) return CATACLYSM_MAIN_PROFILE
  if (BOSS_TIER_OVERRIDES[typeId]) return BOSS_TIER_OVERRIDES[typeId]
  return DEFAULT_BOSS_PROFILE
}

// Armor prefixes known to provide 100% absorption / massive shield grids / extreme mitigation
const OP_ARMOR_PREFIXES = [
  'mekanism:mekasuit_',
  'draconicevolution:',
  'avaritia:infinity_',
  'advanced_ae:quantum_',
]

function countOpArmorPieces(player) {
  let count = 0
  let slots = [player.headArmorItem, player.chestArmorItem, player.legsArmorItem, player.feetArmorItem]
  for (let i = 0; i < slots.length; i++) {
    let stack = slots[i]
    if (!stack || stack.isEmpty()) continue
    let id = String(stack.id)
    for (let j = 0; j < OP_ARMOR_PREFIXES.length; j++) {
      if (id.indexOf(OP_ARMOR_PREFIXES[j]) === 0) {
        count++
        break
      }
    }
  }
  return count
}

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

// 2. Disable Chorus Totem from Curios tags & Add extra bosses to #c:bosses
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

ServerEvents.tags('entity_type', event => {
  bossTagCache = {}
  EXTRA_BOSS_ENTITIES.forEach(id => {
    event.add('c:bosses', id)
  })
})

NativeEvents.onEvent($CurioCanEquipEvent, event => {
  if (event.stack.id == 'artifacts:chorus_totem') {
    event.setEquipResult($TriState.FALSE)
  }
})

// 3. Upscale boss max health on spawn (server-side, idempotent via permanent modifier ID)
NativeEvents.onEvent($EntityJoinLevelEvent, event => {
  if (event.level.clientSide) return

  let entity = event.entity
  if (!isBossEntity(entity)) return

  let profile = getBossProfile(entity)
  if (profile.hpMult <= 1.0) return

  let hpAttr = entity.getAttribute($Attributes.MAX_HEALTH)
  if (!hpAttr || hpAttr.getModifier(BOSS_HP_MODIFIER_ID) != null) return

  let wasFull = entity.health >= entity.maxHealth - 0.5
  hpAttr.addOrReplacePermanentModifier(
    new $AttributeModifier(BOSS_HP_MODIFIER_ID, profile.hpMult - 1.0, $AttributeOperation.ADD_MULTIPLIED_TOTAL)
  )
  if (wasFull) {
    entity.setHealth(entity.maxHealth)
  }
})

// 4. Global boss anti-one-tap per-hit damage cap (post-armor/enchants)
NativeEvents.onEvent($EventPriority.NORMAL, $LivingDamagePre, event => {
  let entity = event.entity
  if (!entity || entity.level.clientSide) return
  if (!isBossEntity(entity)) return

  let source = event.source
  // Allow /kill and non-player void/admin damage, while still capping player endless/bypass weapons
  if (source['is(net.minecraft.tags.TagKey)']($DamageTypeTags.BYPASSES_INVULNERABILITY) && source.entity == null) return

  let profile = getBossProfile(entity)
  let isRanged = source['is(net.minecraft.tags.TagKey)']($DamageTypeTags.IS_PROJECTILE) || !source.isDirect()

  let cap
  if (profile.flatMeleeCap != null) {
    cap = isRanged ? profile.flatRangedCap : profile.flatMeleeCap
  } else {
    let pct = isRanged ? profile.rangedCapPct : profile.meleeCapPct
    cap = Math.max(isRanged ? 8.0 : 18.0, entity.maxHealth * pct)
  }

  if (event.newDamage > cap) {
    event.setNewDamage(cap)
  }
})

// 5. Scale boss damage against player Armor / Toughness / OP endgame suits & apply shield bleed-through
NativeEvents.onEvent($EventPriority.HIGHEST, $LivingIncomingDamageEvent, event => {
  let target = event.entity
  if (!target || !target.isPlayer() || target.level.clientSide) return
  if (target.isCreative() || target.isSpectator()) return

  let source = event.source
  let attacker = source.entity || source.actual
  if (!isBossEntity(attacker)) return

  let profile = getBossProfile(attacker)
  let armor = Math.max(0.0, target.getAttributeValue($Attributes.ARMOR))
  let toughness = Math.max(0.0, target.getAttributeValue($Attributes.ARMOR_TOUGHNESS))
  let opPieces = countOpArmorPieces(target)

  // Scale smoothly past vanilla iron/diamond baseline (15 armor) without punishing unarmored players
  let armorScale = 1.0 + Math.max(0.0, armor - 15.0) * 0.03 + toughness * 0.04
  let suitScale = 1.0 + opPieces * 0.45
  let scaledDamage = event.amount * profile.dmgMult * armorScale * suitScale
  event.setAmount(scaledDamage)

  // Prevent 100%-absorption suits (MekaSuit / Draconic Shields / Infinity / Quantum) from AFK-tanking bosses at 0 HP loss
  if (opPieces > 0 && target.invulnerableTime <= 10) {
    let bleedPct = 0.03 * opPieces // 3% to 12% Max HP per boss hit window
    let bleed = Math.max(2.0, target.maxHealth * bleedPct)
    if (target.health > 1.0) {
      target.setHealth(Math.max(1.0, target.health - bleed))
    }
    target.potionEffects.add($MobEffects.WITHER, 60, 1, false, true)
  }
})

// 6. Secret server-side Relic & Reliquified Artifact stat nerfs (applies to existing maxed & stacked items on /reload)
// Since Relics only stores quality roll + points on ItemStacks and computes live stats from RelicTemplate,
// scaling InitialValue/ThresholdValue/TargetValue here weakens all existing maxed relics without client sync.
if (!global.biRelicBaselines) {
  global.biRelicBaselines = {}
}

const RELIC_STAT_SCALES = {
  'relics:ring_of_the_seven_deadly_sins': {
    'envy.outgoing_damage_multiplier': 0.05,
    'gluttony.multiplier': 0.25,
    'pride.multiplier': 0.35,
    'wrath.early_multiplier': 0.35,
    'sloth.immortality_duration': 0.0,
  },
  'relics:reflective_necklace': {
    'reflection.chance': 0.35,
    'reflection.damage': 0.25,
  },
  'relics:shield_of_retaliation': {
    'retaliation.window': 0.45,
    'retaliation.projectile_damage': 0.3,
  },
  'artifacts:crystal_heart': {
    'heart.bonus_health': 0.35,
    'heart.full_health_resistance': 0.3,
    'heart.low_health_heal_bonus': 0.3,
    'heart.immortality_duration': 0.0,
  },
  'artifacts:cross_necklace': {
    'protection.invulnerability': 0.25,
    'protection.survival_chance': 0.0,
  },
  'artifacts:vampiric_glove': {
    'vampire.lifesteal': 0.25,
    'vampire.streak_heal_bonus': 0.25,
    'vampire.kill_heal': 0.35,
    'vampire.overheal_absorption_cap': 0.25,
  },
  'artifacts:antidote_vessel': {
    'antidote.duration_reduction': 0.35,
    'antidote.resistance_per_effect': 0.25,
    'antidote.immunity_duration': 0.25,
  },
  'artifacts:power_glove': {
    'power.power_damage_bonus': 0.3,
    'power.armor_ignore': 0.3,
  },
  'artifacts:feral_claws': {
    'feral.attack_speed_per_charge': 0.35,
    'feral.invulnerability_reduction': 0.2,
  },
}

try {
  $RelicsCacheHandler.clearTemplateCache()
} catch (e) {}

NativeEvents.onEvent($ModifyRelicTemplateEvent, event => {
  let stack = event.stack
  if (!stack || stack.isEmpty()) return

  let itemRules = RELIC_STAT_SCALES[String(stack.id)]
  if (!itemRules) return

  let entity = event.entity
  if (entity && entity.level.clientSide) return

  let template = event.template
  if (!template) return

  let abilities = template.getAbilities().getAbilities()
  let abIt = abilities.entrySet().iterator()
  while (abIt.hasNext()) {
    let abEntry = abIt.next()
    let abId = String(abEntry.getKey())
    let stats = abEntry.getValue().getStats()
    let stIt = stats.entrySet().iterator()

    while (stIt.hasNext()) {
      let stEntry = stIt.next()
      let stId = String(stEntry.getKey())
      let scale = itemRules[`${abId}.${stId}`]
      if (scale === undefined) continue

      let st = stEntry.getValue()
      let initVal = st.getInitialValue()
      let threshVal = st.getThresholdValue()
      let targetVal = st.getTargetValue()

      let baseKey = `${stack.id}|${abId}.${stId}`
      let base = global.biRelicBaselines[baseKey]
      if (!base) {
        base = {
          initMin: initVal.getMinValue(),
          initMax: initVal.getMaxValue(),
          threshMin: threshVal.getMinValue(),
          threshMax: threshVal.getMaxValue(),
          target: targetVal.getTargetValue(),
        }
        global.biRelicBaselines[baseKey] = base
      }

      initVal.setMinValue(base.initMin * scale)
      initVal.setMaxValue(base.initMax * scale)
      threshVal.setMinValue(base.threshMin * scale)
      threshVal.setMaxValue(base.threshMax * scale)
      targetVal.setTargetValue(base.target * scale)
    }
  }
})
