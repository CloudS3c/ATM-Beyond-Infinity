// Balance rules for ATM Beyond Infinity:
// 1. Totem of Undying 2-minute (2400 ticks) cooldown after use
// 2. Chorus Totem disabled from Curios equipping
// 3. Global boss HP scaling & % max-HP per-hit damage caps (prevents one-tapping across all boss mods)
// 4. Player-armor-scaled boss damage, DE chestplate projectile rebalance (~10% reflect, 90% pierce), & Oritech weapon throttling
// 5. Server-side Relics & Reliquified Artifacts combat stat balancing via ModifyRelicTemplateEvent

const $LivingUseTotemEvent = Java.loadClass('net.neoforged.neoforge.event.entity.living.LivingUseTotemEvent')
const $LivingIncomingDamageEvent = Java.loadClass('net.neoforged.neoforge.event.entity.living.LivingIncomingDamageEvent')
const $LivingDamagePre = Java.loadClass('net.neoforged.neoforge.event.entity.living.LivingDamageEvent$Pre')
const $LivingDamagePost = Java.loadClass('net.neoforged.neoforge.event.entity.living.LivingDamageEvent$Post')
const $EntityJoinLevelEvent = Java.loadClass('net.neoforged.neoforge.event.entity.EntityJoinLevelEvent')
const $CurioCanEquipEvent = Java.loadClass('top.theillusivec4.curios.api.event.CurioCanEquipEvent')
const $EventPriority = Java.loadClass('net.neoforged.bus.api.EventPriority')
const $TriState = Java.loadClass('net.neoforged.neoforge.common.util.TriState')
const $DamageTypeTags = Java.loadClass('net.minecraft.tags.DamageTypeTags')
const $DamageTypes = Java.loadClass('net.minecraft.world.damagesource.DamageTypes')
const $Attributes = Java.loadClass('net.minecraft.world.entity.ai.attributes.Attributes')
const $AttributeModifier = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier')
const $AttributeOperation = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier$Operation')
const $MobEffects = Java.loadClass('net.minecraft.world.effect.MobEffects')
const $ModifyRelicTemplateEvent = Java.loadClass('it.hurts.sskirillss.relics.api.events.relic.ModifyRelicTemplateEvent')
const $RelicsCacheHandler = Java.loadClass('it.hurts.sskirillss.relics.handlers.CacheHandler')
const $LivingDropsEvent = Java.loadClass('net.neoforged.neoforge.event.entity.living.LivingDropsEvent')
const $ItemEntity = Java.loadClass('net.minecraft.world.entity.item.ItemEntity')
const $FakePlayer = Java.loadClass('net.neoforged.neoforge.common.util.FakePlayer')
const $ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation')
const $TagKey = Java.loadClass('net.minecraft.tags.TagKey')
const $Registries = Java.loadClass('net.minecraft.core.registries.Registries')
const $BuiltInRegistries = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries')
const $IModularArmor = Java.loadClass('com.brandon3055.draconicevolution.items.equipment.IModularArmor')
const $DECapabilities = Java.loadClass('com.brandon3055.draconicevolution.api.capability.DECapabilities')
const $DEModuleTypes = Java.loadClass('com.brandon3055.draconicevolution.api.modules.ModuleTypes')
const $DEDamage = Java.loadClass('com.brandon3055.draconicevolution.init.DEDamage')
const $ServerTickEventPost = Java.loadClass('net.neoforged.neoforge.event.tick.ServerTickEvent$Post')

const TOTEM_COOLDOWN_TICKS = 2400 // 2 minutes (120s * 20 ticks)
const BOSS_HP_MODIFIER_ID = $ResourceLocation.parse('beyond_infinity:boss_hp_scale')
const BOSS_PARTY_HP_MODIFIER_ID = $ResourceLocation.parse('beyond_infinity:boss_party_hp_scale')
const BOSSES_TAG = $TagKey.create($Registries.ENTITY_TYPE, $ResourceLocation.parse('c:bosses'))

// Mob-farm targets tagged in #c:bosses that should NOT be upscaled
const IGNORED_BOSSES = {
  'allthemodium:piglich': true,
}

// Extra bosses missing from #c:bosses in their base mods
const EXTRA_BOSS_ENTITIES = [
  'minecraft:wither',
  'minecraft:ender_dragon',
  'minecraft:warden',
  'draconicevolution:draconic_guardian',
  'aquamirae:captain_cornelia',
  'born_in_chaos_v1:lord_pumpkinhead',
  'born_in_chaos_v1:lord_pumpkinhead_withouta_horse',
  'born_in_chaos_v1:sir_pumpkinhead',
  'born_in_chaos_v1:sir_pumpkinhead_without_horse',
  'born_in_chaos_v1:krampus',
  'deeperdarker:stalker',
  'nuclearcraft:feral_ghoul_boss',
  'twilightforest:naga',
  'twilightforest:lich',
  'twilightforest:minoshroom',
  'twilightforest:hydra',
  'twilightforest:knight_phantom',
  'twilightforest:ur_ghast',
  'twilightforest:alpha_yeti',
  'twilightforest:snow_queen',
  'aether:slider',
  'aether:valkyrie_queen',
  'aether:sun_spirit',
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

const BOSS_PARTY_RADIUS = 128
const BOSS_WINDOW_TICKS = 20
const BOSS_REGEN_RADIUS = 128
const BOSS_REGEN_IDLE_TICKS = 120 // 6 seconds with no combat players nearby before regenerating
const BOSS_REGEN_INTERVAL_TICKS = 40 // Run regen check every 2 seconds for negligible TPS cost
const BOSS_REGEN_PCT_PER_STEP = 0.25 // +25% max HP per 2s step (~8s to full)

const BOSS_TIER_OVERRIDES = {
  // Tier 3 — Endgame & Beyond Infinity Apex bosses (~75x–180x solo HP; Chaos Guardian already has 2,500 HP + 32,000 Shield)
  'draconicevolution:draconic_guardian': { hpMult: 30.0, dmgMult: 3.0, meleeCapPct: 0.020, rangedCapPct: 0.012, dpsCapPct: 0.032 },
  'eternal_starlight:the_gatekeeper': { hpMult: 100.0, dmgMult: 2.75, meleeCapPct: 0.022, rangedCapPct: 0.014, dpsCapPct: 0.035 },
  'eternal_starlight:starlight_golem': { hpMult: 100.0, dmgMult: 2.6, meleeCapPct: 0.022, rangedCapPct: 0.014, dpsCapPct: 0.035 },
  'eternal_starlight:lunar_monstrosity': { hpMult: 100.0, dmgMult: 2.6, meleeCapPct: 0.022, rangedCapPct: 0.014, dpsCapPct: 0.035 },
  'irons_spellbooks:dead_king': { hpMult: 75.0, dmgMult: 2.75, meleeCapPct: 0.022, rangedCapPct: 0.014, dpsCapPct: 0.035 },
  'irons_spellbooks:fire_boss': { hpMult: 85.0, dmgMult: 2.9, meleeCapPct: 0.022, rangedCapPct: 0.014, dpsCapPct: 0.035 },
  'aquamirae:captain_cornelia': { hpMult: 120.0, dmgMult: 2.75, meleeCapPct: 0.022, rangedCapPct: 0.014, dpsCapPct: 0.035 },
  'spectrum:monstrosity': { hpMult: 100.0, dmgMult: 2.6, meleeCapPct: 0.022, rangedCapPct: 0.014, dpsCapPct: 0.035 },
  'hextale:prosector': { hpMult: 75.0, dmgMult: 2.6, meleeCapPct: 0.022, rangedCapPct: 0.014, dpsCapPct: 0.035 },
  'nuclearcraft:feral_ghoul_boss': { hpMult: 100.0, dmgMult: 2.6, meleeCapPct: 0.022, rangedCapPct: 0.014, dpsCapPct: 0.035 },
  'born_in_chaos_v1:lord_pumpkinhead': { hpMult: 100.0, dmgMult: 2.6, meleeCapPct: 0.022, rangedCapPct: 0.014, dpsCapPct: 0.035 },
  'born_in_chaos_v1:lord_pumpkinhead_withouta_horse': { hpMult: 120.0, dmgMult: 2.6, meleeCapPct: 0.022, rangedCapPct: 0.014, dpsCapPct: 0.035 },
  'born_in_chaos_v1:sir_pumpkinhead': { hpMult: 150.0, dmgMult: 2.4, meleeCapPct: 0.025, rangedCapPct: 0.015, dpsCapPct: 0.040 },
  'born_in_chaos_v1:sir_pumpkinhead_without_horse': { hpMult: 180.0, dmgMult: 2.4, meleeCapPct: 0.025, rangedCapPct: 0.015, dpsCapPct: 0.040 },
  'born_in_chaos_v1:krampus': { hpMult: 120.0, dmgMult: 2.5, meleeCapPct: 0.022, rangedCapPct: 0.014, dpsCapPct: 0.035 },
  'cataclysm:ancient_remnant': { hpMult: 12.0, dmgMult: 2.75, meleeCapPct: 0.025, rangedCapPct: 0.015, dpsCapPct: 0.040 },

  // Tier 2 — Awakened Vanilla, Twilight Forest, Aether & Dimension Bosses (~100x+ normalized endgame pools)
  'minecraft:wither': { hpMult: 100.0, dmgMult: 2.5, meleeCapPct: 0.025, rangedCapPct: 0.015, dpsCapPct: 0.040 },
  'minecraft:ender_dragon': { hpMult: 125.0, dmgMult: 3.2, meleeCapPct: 0.025, rangedCapPct: 0.015, dpsCapPct: 0.040 },
  'minecraft:warden': { hpMult: 70.0, dmgMult: 2.4, meleeCapPct: 0.025, rangedCapPct: 0.015, dpsCapPct: 0.040 },
  'ars_nouveau:wilden_boss': { hpMult: 45.0, dmgMult: 2.5, meleeCapPct: 0.025, rangedCapPct: 0.015, dpsCapPct: 0.040 },
  'deeperdarker:stalker': { hpMult: 100.0, dmgMult: 2.4, meleeCapPct: 0.025, rangedCapPct: 0.015, dpsCapPct: 0.040 },
  'undergarden:forgotten_guardian': { hpMult: 150.0, dmgMult: 2.35, meleeCapPct: 0.025, rangedCapPct: 0.015, dpsCapPct: 0.040 },
  'twilightforest:naga': { hpMult: 100.0, dmgMult: 2.25, meleeCapPct: 0.025, rangedCapPct: 0.015, dpsCapPct: 0.040 },
  'twilightforest:lich': { hpMult: 120.0, dmgMult: 2.4, meleeCapPct: 0.025, rangedCapPct: 0.015, dpsCapPct: 0.040 },
  'twilightforest:minoshroom': { hpMult: 100.0, dmgMult: 2.3, meleeCapPct: 0.025, rangedCapPct: 0.015, dpsCapPct: 0.040 },
  'twilightforest:hydra': { hpMult: 100.0, dmgMult: 2.6, meleeCapPct: 0.025, rangedCapPct: 0.015, dpsCapPct: 0.040 },
  'twilightforest:knight_phantom': { hpMult: 150.0, dmgMult: 2.25, meleeCapPct: 0.030, rangedCapPct: 0.018, dpsCapPct: 0.045 },
  'twilightforest:ur_ghast': { hpMult: 100.0, dmgMult: 2.55, meleeCapPct: 0.025, rangedCapPct: 0.015, dpsCapPct: 0.040 },
  'twilightforest:alpha_yeti': { hpMult: 100.0, dmgMult: 2.4, meleeCapPct: 0.025, rangedCapPct: 0.015, dpsCapPct: 0.040 },
  'twilightforest:snow_queen': { hpMult: 120.0, dmgMult: 2.6, meleeCapPct: 0.025, rangedCapPct: 0.015, dpsCapPct: 0.040 },
  'aether:slider': { hpMult: 75.0, dmgMult: 2.35, meleeCapPct: 0.025, rangedCapPct: 0.015, dpsCapPct: 0.040 },
  'aether:valkyrie_queen': { hpMult: 80.0, dmgMult: 2.45, meleeCapPct: 0.025, rangedCapPct: 0.015, dpsCapPct: 0.040 },
  'aether:sun_spirit': { hpMult: 90.0, dmgMult: 2.6, meleeCapPct: 0.025, rangedCapPct: 0.015, dpsCapPct: 0.040 },
}

const DEFAULT_BOSS_PROFILE = { hpMult: 80.0, dmgMult: 2.35, meleeCapPct: 0.025, rangedCapPct: 0.015, dpsCapPct: 0.040 }
// Cataclysm Titans already receive 6x–22.2x HP in cataclysm-common.toml (~4.6k–9.6k HP base), so 6.0x pushes them to 28k–57k solo (84k–172k for 3p)
const CATACLYSM_MAIN_PROFILE = { hpMult: 6.0, dmgMult: 2.75, meleeCapPct: 0.025, rangedCapPct: 0.015, dpsCapPct: 0.040 }

// Deterministic per-boss Shard drops (player-slain only; players must slay all bosses in each group to craft its Core)
const BOSS_REMNANT_DROPS = {
  // Withered Sovereign Core (4 bosses)
  'minecraft:wither': { item: 'beyond_infinity:wither_shard', count: 1 },
  'deeperdarker:stalker': { item: 'beyond_infinity:stalker_shard', count: 1 },
  'irons_spellbooks:dead_king': { item: 'beyond_infinity:dead_king_shard', count: 1 },
  'irons_spellbooks:fire_boss': { item: 'beyond_infinity:flamebearer_shard', count: 1 },
  // Twilight Crown Core (8 bosses)
  'twilightforest:naga': { item: 'beyond_infinity:naga_shard', count: 1 },
  'twilightforest:lich': { item: 'beyond_infinity:lich_shard', count: 1 },
  'twilightforest:minoshroom': { item: 'beyond_infinity:minoshroom_shard', count: 1 },
  'twilightforest:hydra': { item: 'beyond_infinity:hydra_shard', count: 1 },
  'twilightforest:knight_phantom': { item: 'beyond_infinity:knight_phantom_shard', count: 1 },
  'twilightforest:ur_ghast': { item: 'beyond_infinity:ur_ghast_shard', count: 1 },
  'twilightforest:alpha_yeti': { item: 'beyond_infinity:alpha_yeti_shard', count: 1 },
  'twilightforest:snow_queen': { item: 'beyond_infinity:snow_queen_shard', count: 1 },
  // Cataclysmic Ember Core (8 bosses)
  'cataclysm:ender_guardian': { item: 'beyond_infinity:ender_guardian_shard', count: 1 },
  'cataclysm:netherite_monstrosity': { item: 'beyond_infinity:netherite_monstrosity_shard', count: 1 },
  'cataclysm:ignis': { item: 'beyond_infinity:ignis_shard', count: 1 },
  'cataclysm:the_harbinger': { item: 'beyond_infinity:harbinger_shard', count: 1 },
  'cataclysm:the_leviathan': { item: 'beyond_infinity:leviathan_shard', count: 1 },
  'cataclysm:ancient_remnant': { item: 'beyond_infinity:ancient_remnant_shard', count: 1 },
  'cataclysm:maledictus': { item: 'beyond_infinity:maledictus_shard', count: 1 },
  'cataclysm:scylla': { item: 'beyond_infinity:scylla_shard', count: 1 },
  // Celestial Aegis Core (9 bosses)
  'minecraft:ender_dragon': { item: 'beyond_infinity:ender_dragon_shard', count: 1 },
  'aether:slider': { item: 'beyond_infinity:slider_shard', count: 1 },
  'aether:valkyrie_queen': { item: 'beyond_infinity:valkyrie_queen_shard', count: 1 },
  'aether:sun_spirit': { item: 'beyond_infinity:sun_spirit_shard', count: 1 },
  'undergarden:forgotten_guardian': { item: 'beyond_infinity:forgotten_guardian_shard', count: 1 },
  'ars_nouveau:wilden_boss': { item: 'beyond_infinity:wilden_chimera_shard', count: 1 },
  'eternal_starlight:the_gatekeeper': { item: 'beyond_infinity:gatekeeper_shard', count: 1 },
  'eternal_starlight:starlight_golem': { item: 'beyond_infinity:starlight_golem_shard', count: 1 },
  'eternal_starlight:lunar_monstrosity': { item: 'beyond_infinity:lunar_monstrosity_shard', count: 1 },
  // Chaotic Heart Core (8 unique bosses / 10 entity variants)
  'draconicevolution:draconic_guardian': { item: 'beyond_infinity:chaos_guardian_shard', count: 1 },
  'aquamirae:captain_cornelia': { item: 'beyond_infinity:captain_cornelia_shard', count: 1 },
  'born_in_chaos_v1:lord_pumpkinhead': { item: 'beyond_infinity:lord_pumpkinhead_shard', count: 1 },
  'born_in_chaos_v1:lord_pumpkinhead_withouta_horse': { item: 'beyond_infinity:lord_pumpkinhead_shard', count: 1 },
  'born_in_chaos_v1:sir_pumpkinhead': { item: 'beyond_infinity:sir_pumpkinhead_shard', count: 1 },
  'born_in_chaos_v1:sir_pumpkinhead_without_horse': { item: 'beyond_infinity:sir_pumpkinhead_shard', count: 1 },
  'born_in_chaos_v1:krampus': { item: 'beyond_infinity:krampus_shard', count: 1 },
  'hextale:prosector': { item: 'beyond_infinity:prosector_shard', count: 1 },
  'spectrum:monstrosity': { item: 'beyond_infinity:spectrum_monstrosity_shard', count: 1 },
  'nuclearcraft:feral_ghoul_boss': { item: 'beyond_infinity:feral_ghoul_shard', count: 1 },
}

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
      let holder = et.builtInRegistryHolder()
      inTag = holder && typeof holder.isTag === 'function'
        ? holder.isTag(BOSSES_TAG.location())
        : et['is(net.minecraft.tags.TagKey)'](BOSSES_TAG)
    }
  } catch (e) {
    inTag = false
  }
  bossTagCache[typeId] = inTag
  return inTag
}

function getBossProfile(entity) {
  let typeId = String(entity.type)
  if (BOSS_TIER_OVERRIDES[typeId]) return BOSS_TIER_OVERRIDES[typeId]
  if (CATACLYSM_MAIN_BOSSES[typeId]) return CATACLYSM_MAIN_PROFILE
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

// Per-player / per-hit combat tracking maps (cleaned periodically)
let deProjCheckMap = {}
let oritechLightningCooldowns = {}
let oritechMaceSwings = {}
let bossPartyPeakPlayers = {}
let bossDamageWindowMap = {}
let trackedBosses = {}
let dragonBreathTickMap = {}
let opBleedCooldownMap = {}
let bossRegenTickCounter = 0

function getEntityKey(entity) {
  if (!entity) return 'null'
  if (typeof entity.getStringUuid === 'function') return String(entity.getStringUuid())
  if (entity.stringUuid != null) return String(entity.stringUuid)
  if (typeof entity.getStringUUID === 'function') return String(entity.getStringUUID())
  if (typeof entity.getUuid === 'function') return String(entity.getUuid())
  if (entity.uuid != null) return String(entity.uuid)
  if (typeof entity.getUUID === 'function') return String(entity.getUUID())
  return String(entity.getId())
}

function getLevelTime(entity) {
  if (!entity || !entity.level) return 0
  let lvl = entity.level
  if (typeof lvl.getTime === 'function') return Number(lvl.getTime())
  if (lvl.time != null) return Number(lvl.time)
  if (typeof lvl.getGameTime === 'function') return Number(lvl.getGameTime())
  return Number(lvl.gameTime || 0)
}

function isAdminVoidKill(source) {
  return source['is(net.minecraft.tags.TagKey)']($DamageTypeTags.BYPASSES_INVULNERABILITY) && source.actual == null && source.immediate == null && source.entity == null
}

function resolveBossAttacker(source) {
  if (!source) return null
  let attacker = source.actual || source.entity
  if (isBossEntity(attacker)) return attacker
  let imm = source.immediate
  if (imm && typeof imm.getOwner === 'function') {
    let owner = imm.getOwner()
    if (isBossEntity(owner)) return owner
  }
  return null
}

function isDragonBreathOrFireballSource(source, attacker) {
  if (!source || !attacker || String(attacker.type) != 'minecraft:ender_dragon') return false
  if (
    source['is(net.minecraft.resources.ResourceKey)']($DamageTypes.DRAGON_BREATH) ||
    source['is(net.minecraft.resources.ResourceKey)']($DamageTypes.INDIRECT_MAGIC) ||
    source['is(net.minecraft.resources.ResourceKey)']($DamageTypes.MAGIC)
  ) {
    return true
  }
  let imm = source.immediate
  if (!imm) return false
  let immType = String(imm.type)
  return immType == 'minecraft:area_effect_cloud' || immType == 'minecraft:dragon_fireball'
}

function markBossActive(boss, refreshCombatTime) {
  if (!boss || !boss.level || boss.level.clientSide || !isBossEntity(boss)) return
  let id = getEntityKey(boss)
  let now = getLevelTime(boss)
  let entry = trackedBosses[id]
  if (!entry) {
    pruneMapIfLarge(trackedBosses, 256)
    trackedBosses[id] = { entity: boss, lastCombatTick: now }
  } else {
    entry.entity = boss
    if (refreshCombatTime) {
      entry.lastCombatTick = now
    }
  }
}

function getBossWindowState(boss, profile) {
  let uuid = getEntityKey(boss)
  let now = getLevelTime(boss)
  let state = bossDamageWindowMap[uuid]
  if (!state || (now - state.startTick) >= BOSS_WINDOW_TICKS) {
    pruneMapIfLarge(bossDamageWindowMap, 512)
    state = { startTick: now, spent: 0.0 }
    bossDamageWindowMap[uuid] = state
  }
  let maxHp = Math.max(1.0, Number(boss.getMaxHealth()))
  let dpsPct = profile.dpsCapPct || 0.040
  let maxWindow = Math.max(40.0, maxHp * dpsPct)
  return { state: state, maxWindow: maxWindow, remaining: Math.max(0.0, maxWindow - state.spent) }
}

function countRawNearbyCombatPlayers(boss, radius) {
  let players = boss.level.players
  if (!players) return 0
  let r2 = radius * radius
  let count = 0
  for (let i = 0; i < players.size(); i++) {
    let p = players.get(i)
    if (!p || !p.isAlive() || p.isCreative() || p.isSpectator()) continue
    let dx = p.x - boss.x
    let dy = p.y - boss.y
    let dz = p.z - boss.z
    if (dx * dx + dy * dy + dz * dz <= r2) {
      count++
    }
  }
  return count
}

function countNearbyCombatPlayers(boss, radius) {
  return Math.max(1, countRawNearbyCombatPlayers(boss, radius))
}

function getBossPartyPlayers(boss) {
  let id = getEntityKey(boss)
  let nearby = countNearbyCombatPlayers(boss, BOSS_PARTY_RADIUS)
  let prev = bossPartyPeakPlayers[id] || 1
  if (nearby > prev) {
    pruneMapIfLarge(bossPartyPeakPlayers, 512)
    bossPartyPeakPlayers[id] = nearby
    return nearby
  }
  return prev
}

function syncBossHpScaling(boss) {
  markBossActive(boss, countRawNearbyCombatPlayers(boss, BOSS_REGEN_RADIUS) > 0)
  let profile = getBossProfile(boss)
  let hpAttr = boss.getAttribute($Attributes.MAX_HEALTH)
  if (!hpAttr) return

  let prevMax = Math.max(1.0, Number(boss.getMaxHealth()))
  let curHp = Number(boss.getHealth())
  let wasFull = curHp >= prevMax - 0.5
  let pctHealth = Math.min(1.0, curHp / prevMax)
  let changed = false

  // Keep final scaled Max HP comfortably under AttributeFix's 1,000,000.0 limit
  let baseHp = Math.max(1.0, Number(hpAttr.getBaseValue()))
  let maxAllowedMult = Math.max(1.0, 900000.0 / baseHp)
  let targetBaseMult = Math.min(profile.hpMult, maxAllowedMult)

  if (targetBaseMult > 1.0) {
    let targetBaseBonus = targetBaseMult - 1.0
    let existingBase = hpAttr.getModifier(BOSS_HP_MODIFIER_ID)
    if (existingBase == null || Math.abs(existingBase.amount() - targetBaseBonus) >= 0.001) {
      hpAttr.addOrReplacePermanentModifier(
        new $AttributeModifier(BOSS_HP_MODIFIER_ID, targetBaseBonus, $AttributeOperation.ADD_MULTIPLIED_TOTAL)
      )
      changed = true
    }
  }

  // Multiplayer scaling: +100% Max HP per extra nearby player (2p = 2.0x, 3p = 3.0x on top of base)
  let partyPlayers = getBossPartyPlayers(boss)
  let extraPlayers = Math.max(0, Math.min(8, partyPlayers - 1))
  let targetPartyMult = 1.0 + extraPlayers * 1.0
  let cappedPartyMult = Math.max(1.0, Math.min(targetPartyMult, maxAllowedMult / Math.max(1.0, targetBaseMult)))
  let targetPartyBonus = cappedPartyMult - 1.0
  let existingParty = hpAttr.getModifier(BOSS_PARTY_HP_MODIFIER_ID)
  let curPartyBonus = existingParty != null ? existingParty.amount() : 0.0
  if (targetPartyBonus > 0.0 && Math.abs(curPartyBonus - targetPartyBonus) >= 0.001) {
    hpAttr.addOrReplacePermanentModifier(
      new $AttributeModifier(BOSS_PARTY_HP_MODIFIER_ID, targetPartyBonus, $AttributeOperation.ADD_MULTIPLIED_TOTAL)
    )
    changed = true
  }

  if (changed) {
    let newMax = Math.max(1.0, Number(boss.getMaxHealth()))
    if (wasFull) {
      boss.setHealth(newMax)
    } else {
      boss.setHealth(Math.max(1.0, newMax * pctHealth))
    }
  }
}

function pruneMapIfLarge(map, maxSize) {
  let keys = Object.keys(map)
  if (keys.length > maxSize) {
    for (let i = 0; i < keys.length; i++) {
      delete map[keys[i]]
    }
  }
}

function getDeShieldPoints(entity) {
  if (!entity || !entity.isAlive()) return -1
  let armor = $IModularArmor.getArmor(entity)
  if (!armor || armor.isEmpty()) return -1
  let host = $DECapabilities.getHost(armor)
  if (!host) return -1
  try {
    let shield = host.getEntitiesByType($DEModuleTypes.SHIELD_CONTROLLER).findFirst().orElse(null)
    if (!shield || !shield.isShieldEnabled()) return -1
    return shield.getShieldPoints()
  } finally {
    host.close()
  }
}

function playerHoldsItem(player, targetId) {
  let main = player.mainHandItem
  if (main && !main.isEmpty() && String(main.id) == targetId) return true
  let off = player.offHandItem
  if (off && !off.isEmpty() && String(off.id) == targetId) return true
  return false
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

// 3. Upscale boss max health on spawn & empower Ender Dragon breath/fireball clouds immediately
NativeEvents.onEvent($EntityJoinLevelEvent, event => {
  if (event.level.clientSide) return

  let entity = event.entity
  if (!entity) return

  if (isBossEntity(entity)) {
    syncBossHpScaling(entity)
    markBossActive(entity, true)
    return
  }

  if (String(entity.type) == 'minecraft:area_effect_cloud') {
    let owner = typeof entity.getOwner === 'function' ? entity.getOwner() : null
    if (!owner || String(owner.type) != 'minecraft:ender_dragon') return

    entity.setWaitTime(0)
    entity.setRadius(Math.max(Number(entity.getRadius()), 5.0))

    // DragonFireball spawns a 600-tick cloud on impact: trigger an immediate fireball burst so flying away doesn't skip all damage
    if (Number(entity.getDuration()) >= 500) {
      let players = event.level.players
      if (players) {
        let r2 = 25.0
        for (let i = 0; i < players.size(); i++) {
          let p = players.get(i)
          if (!p || !p.isAlive() || p.isCreative() || p.isSpectator()) continue
          let dx = p.x - entity.x
          let dy = p.y - entity.y
          let dz = p.z - entity.z
          if (dx * dx + dy * dy + dz * dz <= r2) {
            p.hurt(event.level.damageSources().indirectMagic(entity, owner), 24.0)
          }
        }
      }
    }
  }
})

// 3b. Rate-limit Oritech Portable Laser & Electric Mace lightning spam (stops Feral Claws i-frame bypass + Power Glove abuse)
NativeEvents.onEvent($EventPriority.HIGH, $LivingIncomingDamageEvent, event => {
  let entity = event.entity
  if (!entity || entity.level.clientSide || event.isCanceled() || entity.isPlayer()) return

  let source = event.source
  let attacker = source.actual || source.entity
  if (!attacker || !attacker.isPlayer()) return

  let now = getLevelTime(entity)
  let attackerId = getEntityKey(attacker)
  let isLightningBolt = source['is(net.minecraft.resources.ResourceKey)']($DamageTypes.LIGHTNING_BOLT)
  let isExplosion = source['is(net.minecraft.tags.TagKey)']($DamageTypeTags.IS_EXPLOSION)

  if (!isLightningBolt && !isExplosion && source.isDirect() && playerHoldsItem(attacker, 'oritech:electric_mace')) {
    pruneMapIfLarge(oritechMaceSwings, 512)
    oritechMaceSwings[attackerId] = now
    return
  }

  if (!isLightningBolt && !isExplosion) return

  let holdingLaser = playerHoldsItem(attacker, 'oritech:portable_laser')
  let holdingMace = playerHoldsItem(attacker, 'oritech:electric_mace')
  let recentMaceSwing = oritechMaceSwings[attackerId] != null && (now - oritechMaceSwings[attackerId]) <= 65

  if (holdingLaser && (isLightningBolt || isExplosion)) {
    pruneMapIfLarge(oritechLightningCooldowns, 1024)
    let suffix = isExplosion ? 'laser_boom' : 'laser'
    let key = `${attackerId}|${getEntityKey(entity)}|${suffix}`
    let interval = isBossEntity(entity) ? 18 : 14
    let lastTick = oritechLightningCooldowns[key]
    if (lastTick != null && (now - lastTick) < interval) {
      event.setCanceled(true)
      return
    }
    oritechLightningCooldowns[key] = now
  } else if (isLightningBolt && (holdingMace || recentMaceSwing)) {
    pruneMapIfLarge(oritechLightningCooldowns, 1024)
    let key = `${attackerId}|${getEntityKey(entity)}|mace`
    let interval = isBossEntity(entity) ? 15 : 10
    let lastTick = oritechLightningCooldowns[key]
    if (lastTick != null && (now - lastTick) < interval) {
      event.setCanceled(true)
      return
    }
    oritechLightningCooldowns[key] = now
  }
})

// 4. Soft diminishing returns on extreme hit spikes (+ Oritech clamps) & DE shield tracking
NativeEvents.onEvent($EventPriority.NORMAL, $LivingDamagePre, event => {
  let entity = event.entity
  if (!entity || entity.level.clientSide) return

  let source = event.source
  let attacker = source.actual || source.entity

  // Soft diminishing-returns curve on player hit spikes (+ Oritech clamps & PvP burst cap)
  if (attacker && attacker.isPlayer()) {
    let rawDmg = event.newDamage
    if (entity.isPlayer()) {
      // Prevent 7k-dmg ATM10 builds from one-shotting 400 HP + 300 Armor friends in PvP
      if (rawDmg > 30.0) {
        let pvpDamped = Math.min(120.0, 30.0 + Math.pow(rawDmg - 30.0, 0.45) * 2.2)
        if (pvpDamped < rawDmg) {
          event.setNewDamage(pvpDamped)
        }
      }
    } else {
      let isElectricMace = playerHoldsItem(attacker, 'oritech:electric_mace')
      let isPortableLaser = playerHoldsItem(attacker, 'oritech:portable_laser')
      let attackerId = getEntityKey(attacker)
      let recentMaceSwing = oritechMaceSwings[attackerId] != null && (getLevelTime(entity) - oritechMaceSwings[attackerId]) <= 65
      let isLightning = source['is(net.minecraft.resources.ResourceKey)']($DamageTypes.LIGHTNING_BOLT)
      if (isLightning && (isPortableLaser || isElectricMace || recentMaceSwing)) {
        let maxLightningCap = isPortableLaser ? 55.0 : 35.0
        if (rawDmg > 20.0) {
          let lightningDamped = 20.0 + Math.pow(rawDmg - 20.0, 0.45) * 1.9
          rawDmg = Math.min(rawDmg, Math.min(maxLightningCap, lightningDamped))
          event.setNewDamage(rawDmg)
        }
      } else if (isPortableLaser) {
        if (rawDmg > 24.0) {
          let laserDamped = 24.0 + Math.pow(rawDmg - 24.0, 0.45) * 2.0
          rawDmg = Math.min(rawDmg, Math.min(55.0, laserDamped))
          event.setNewDamage(rawDmg)
        }
      } else if (isElectricMace) {
        if (rawDmg > 28.0) {
          let maceDamped = 28.0 + Math.pow(rawDmg - 28.0, 0.42) * 1.9
          rawDmg = Math.min(rawDmg, Math.min(68.0, maceDamped))
          event.setNewDamage(rawDmg)
        }
      } else if (rawDmg > 40.0) {
        let softDmg = 40.0 + Math.pow(rawDmg - 40.0, 0.62) * 3.5
        if (softDmg < rawDmg) {
          event.setNewDamage(softDmg)
        }
      }
    }
  }

  // Snapshot post-armor/post-enchant damage before DE's LOW ShieldControlEntity.tryBlockDamage(Pre) zeroes it
  if (entity.isPlayer()) {
    let targetId = getEntityKey(entity)
    let entry = deProjCheckMap[targetId]
    if (entry && entry.pierce && entry.tick == getLevelTime(entity)) {
      entry.postArmorDmg = event.newDamage
    }
  }
})

// 4a. Boss Per-Hit + Soft 1-Second Sliding DPS Budget (never cancels LivingIncomingDamage so projectiles don't bounce) + DE chestplate bleed-through
NativeEvents.onEvent($EventPriority.LOWEST, $LivingDamagePre, event => {
  let entity = event.entity
  if (!entity || entity.level.clientSide) return

  if (isBossEntity(entity)) {
    syncBossHpScaling(entity)
    let source = event.source
    if (!isAdminVoidKill(source)) {
      let profile = getBossProfile(entity)
      let isRanged = source['is(net.minecraft.tags.TagKey)']($DamageTypeTags.IS_PROJECTILE) || !source.isDirect()
      let maxHp = Math.max(1.0, Number(entity.getMaxHealth()))
      let pct = isRanged ? (profile.rangedCapPct || 0.015) : (profile.meleeCapPct || 0.025)
      let hitCap = Math.max(isRanged ? 12.0 : 20.0, maxHp * pct)
      let win = getBossWindowState(entity, profile)
      // Once the 1s budget is spent, clamp extra rapid hits/aux procs to soft chip damage instead of 0
      let overflowFloor = Math.min(hitCap * 0.12, Math.max(2.0, maxHp * 0.0015))
      let finalCap = win.remaining > 0.0 ? Math.min(hitCap, Math.max(overflowFloor, win.remaining)) : overflowFloor
      if (event.newDamage > finalCap) {
        event.setNewDamage(finalCap)
      }
    }
    return
  }

  if (!entity.isPlayer()) return

  let targetId = getEntityKey(entity)
  let entry = deProjCheckMap[targetId]
  if (entry) {
    delete deProjCheckMap[targetId]
    if (entry.pierce && entry.tick == getLevelTime(entity) && entry.postArmorDmg > 0) {
      let minPierceDmg = entry.postArmorDmg * 0.6
      if (event.newDamage < minPierceDmg) {
        event.setNewDamage(minPierceDmg)
      }
    }
  }

  // Ensure Ender Dragon breath & fireball clouds stay threatening through high Protection / Resistance / Shields
  if (!entity.isCreative() && !entity.isSpectator()) {
    let bossAttacker = resolveBossAttacker(event.source)
    if (isDragonBreathOrFireballSource(event.source, bossAttacker)) {
      let now = getLevelTime(entity)
      let lastBreath = dragonBreathTickMap[targetId]
      if (lastBreath == null || (now - lastBreath) >= 10) {
        pruneMapIfLarge(dragonBreathTickMap, 256)
        dragonBreathTickMap[targetId] = now
        let targetMaxHp = Math.max(1.0, Number(entity.getMaxHealth()))
        let partyDmgMult = 1.0 + Math.max(0, Math.min(8, getBossPartyPlayers(bossAttacker) - 1)) * 0.35
        let minBreathDmg = Math.max(24.0, targetMaxHp * 0.14 * partyDmgMult)
        if (event.newDamage < minBreathDmg) {
          event.setNewDamage(minBreathDmg)
        }
      }
    }
  }
})

// 4b. Sync HP on incoming hit (never cancel boss hits here — canceling bounces projectiles!)
NativeEvents.onEvent($EventPriority.HIGHEST, $LivingIncomingDamageEvent, event => {
  let entity = event.entity
  if (!entity || entity.level.clientSide || entity.isPlayer()) return
  if (isBossEntity(entity)) {
    syncBossHpScaling(entity)
  }
})

// 4c. Record actual damage against 20-tick DPS budget & enforce minimum boss i-frame window
NativeEvents.onEvent($EventPriority.HIGHEST, $LivingDamagePost, event => {
  let entity = event.entity
  if (!entity || entity.level.clientSide || !isBossEntity(entity)) return
  markBossActive(entity, true)
  let source = event.source
  if (source && !isAdminVoidKill(source)) {
    let win = getBossWindowState(entity, getBossProfile(entity))
    win.state.spent += Math.max(0.0, Number(event.newDamage))
  }
  let attacker = source ? (source.actual || source.entity) : null
  if (attacker && attacker.isPlayer() && entity.invulnerableTime < 10) {
    entity.invulnerableTime = 10
  }
})

// 4b. Deterministic Boss Remnant drops for player-slain awakened bosses (blocks mob farm / FakePlayer automation)
NativeEvents.onEvent($EventPriority.NORMAL, $LivingDropsEvent, event => {
  let entity = event.entity
  if (!entity || entity.level.clientSide) return

  let rule = BOSS_REMNANT_DROPS[String(entity.type)]
  if (!rule) return

  let source = event.source
  let directKiller = (source && (source.actual || source.entity)) || null
  let killer = (directKiller && directKiller.isPlayer()) ? directKiller : entity.killCredit
  if (!killer || !killer.isPlayer() || killer instanceof $FakePlayer) return

  let stack = Item.of(rule.item, rule.count)
  if (!stack.isEmpty()) {
    event.drops.add(new $ItemEntity(entity.level, entity.x, entity.y + 0.5, entity.z, stack))
  }
})

// 5. Scale boss damage against player Armor / Toughness / OP endgame suits & apply shield bleed-through
NativeEvents.onEvent($EventPriority.HIGHEST, $LivingIncomingDamageEvent, event => {
  let target = event.entity
  if (!target || !target.isPlayer() || target.level.clientSide) return
  if (target.isCreative() || target.isSpectator()) return

  let source = event.source
  let attacker = resolveBossAttacker(source)
  if (!attacker) return

  markBossActive(attacker, true)
  syncBossHpScaling(attacker)
  let profile = getBossProfile(attacker)
  let armor = Math.max(0.0, target.getAttributeValue($Attributes.ARMOR))
  let toughness = Math.max(0.0, target.getAttributeValue($Attributes.ARMOR_TOUGHNESS))
  let opPieces = countOpArmorPieces(target)
  let isDragonBreath = isDragonBreathOrFireballSource(source, attacker)

  let baseAmount = Number(event.amount)
  if (String(attacker.type) == 'minecraft:ender_dragon') {
    if (isDragonBreath) {
      baseAmount = Math.max(baseAmount, 24.0) * 1.6
    } else {
      baseAmount = Math.max(baseAmount, 20.0)
    }
  }

  // Diminishing-returns armor scaling (prevents 300+ Armor + OP suits hitting 2800+ one-shots while keeping 400 HP tense)
  let armorScale = 1.0 + Math.min(105.0, Math.max(0.0, armor - 15.0)) * 0.025 + Math.max(0.0, armor - 120.0) * 0.006 + Math.min(100.0, toughness) * 0.02
  let suitScale = 1.0 + opPieces * 0.45

  // Multiplayer boss scaling: +35% outgoing boss damage per extra nearby combat player (3 players = 1.7x)
  let partyPlayers = getBossPartyPlayers(attacker)
  let partyDmgMult = 1.0 + Math.max(0, Math.min(8, partyPlayers - 1)) * 0.35

  // Counter Pylon / Potion Resistance II+ stacking (each Resistance tier above I shreds less against Awakened Bosses)
  let resistEff = target.getEffect($MobEffects.DAMAGE_RESISTANCE)
  let resistStep = isDragonBreath ? 0.45 : 0.35
  let resistCounter = resistEff != null && resistEff.amplifier >= 1 ? 1.0 + Math.min(4, resistEff.amplifier) * resistStep : 1.0

  let scaledDamage = baseAmount * profile.dmgMult * partyDmgMult * armorScale * suitScale * resistCounter
  event.setAmount(scaledDamage)

  // Prevent 100%-absorption suits (MekaSuit / Draconic Shields / Infinity / Quantum) from AFK-tanking bosses at 0 HP loss
  if (opPieces > 0) {
    let targetId = getEntityKey(target)
    let now = getLevelTime(target)
    let lastBleed = opBleedCooldownMap[targetId]
    if (lastBleed == null || (now - lastBleed) >= 10) {
      pruneMapIfLarge(opBleedCooldownMap, 256)
      opBleedCooldownMap[targetId] = now
      let bleedPct = (isDragonBreath ? 0.04 : 0.03) * opPieces // 3% to 16% Max HP per 0.5s combat window
      let bleed = Math.max(2.0, Number(target.getMaxHealth()) * bleedPct)
      let curHp = Number(target.getHealth())
      if (curHp > 1.0) {
        target.setHealth(Math.max(1.0, curHp - bleed))
      }
      target.potionEffects.add($MobEffects.WITHER, 60, 1, false, true)
    }
  }
})

// 5b. Track DE shield points before ModularArmorEventHandler (LOW) handles projectiles
NativeEvents.onEvent($EventPriority.NORMAL, $LivingIncomingDamageEvent, event => {
  let target = event.entity
  if (!target || !target.isPlayer() || target.level.clientSide || event.isCanceled()) return
  if (target.isCreative() || target.isSpectator()) return

  let source = event.source
  if (!source['is(net.minecraft.tags.TagKey)']($DamageTypeTags.IS_PROJECTILE)) return
  if (source['is(net.minecraft.resources.ResourceKey)']($DEDamage.KILL)) return

  let beforeShield = getDeShieldPoints(target)
  if (beforeShield > 0) {
    pruneMapIfLarge(deProjCheckMap, 256)
    deProjCheckMap[getEntityKey(target)] = {
      tick: getLevelTime(target),
      shieldBefore: beforeShield,
      pierce: false,
      postArmorDmg: 0,
    }
  }
})

// 5c. Only allow Draconic Evolution shields to reflect/cancel 10% of incoming projectiles; 90% connect and pierce
NativeEvents.onEvent($EventPriority.LOWEST, $LivingIncomingDamageEvent, event => {
  let target = event.entity
  if (!target || !target.isPlayer() || target.level.clientSide) return

  let targetId = getEntityKey(target)
  let entry = deProjCheckMap[targetId]
  if (!entry || entry.tick != getLevelTime(target)) {
    if (entry) delete deProjCheckMap[targetId]
    return
  }

  if (!event.isCanceled()) {
    delete deProjCheckMap[targetId]
    return
  }

  let afterShield = getDeShieldPoints(target)
  if (afterShield >= 0 && afterShield < entry.shieldBefore) {
    if (Math.random() < 0.1) {
      // 10% chance: shield cleanly deflects/reflects the projectile at 0 HP damage
      delete deProjCheckMap[targetId]
      return
    }
    // 90% chance: prevent projectile bounce-off and allow partial HP penetration in LivingDamageEvent$Pre
    event.setCanceled(false)
    entry.pierce = true
  } else {
    delete deProjCheckMap[targetId]
  }
})

// 5d. Regenerate abandoned bosses back to full HP when no combat players remain nearby (~2s check cadence)
NativeEvents.onEvent($ServerTickEventPost, event => {
  bossRegenTickCounter = (bossRegenTickCounter + 1) % BOSS_REGEN_INTERVAL_TICKS
  if (bossRegenTickCounter !== 0) return

  let keys = Object.keys(trackedBosses)
  for (let i = 0; i < keys.length; i++) {
    let id = keys[i]
    let entry = trackedBosses[id]
    let boss = entry ? entry.entity : null
    if (!boss || boss.isRemoved() || !boss.isAlive()) {
      delete trackedBosses[id]
      delete bossDamageWindowMap[id]
      delete bossPartyPeakPlayers[id]
      continue
    }
    if (!boss.level || boss.level.clientSide) continue

    let now = getLevelTime(boss)
    let nearby = countRawNearbyCombatPlayers(boss, BOSS_REGEN_RADIUS)
    if (nearby > 0) {
      entry.lastCombatTick = now
      if (nearby > (bossPartyPeakPlayers[id] || 1)) {
        syncBossHpScaling(boss)
      }
      continue
    }

    if ((now - entry.lastCombatTick) < BOSS_REGEN_IDLE_TICKS) continue

    let maxHp = Math.max(1.0, Number(boss.getMaxHealth()))
    let curHp = Number(boss.getHealth())
    if (curHp < maxHp - 0.5) {
      let healStep = Math.max(20.0, maxHp * BOSS_REGEN_PCT_PER_STEP)
      let nextHp = Math.min(maxHp, curHp + healStep)
      boss.setHealth(nextHp)
      if (nextHp >= maxHp - 0.5) {
        delete bossDamageWindowMap[id]
        if ((bossPartyPeakPlayers[id] || 1) > 1) {
          bossPartyPeakPlayers[id] = 1
          let hpAttr = boss.getAttribute($Attributes.MAX_HEALTH)
          if (hpAttr) {
            hpAttr.removeModifier(BOSS_PARTY_HP_MODIFIER_ID)
            boss.setHealth(Math.max(1.0, Number(boss.getMaxHealth())))
          }
        }
      }
    }
  }
})

// 6. Secret server-side Relic & Reliquified Artifact stat nerfs (applies to existing maxed & stacked items on /reload)
// Since Relics only stores quality roll + points on ItemStacks and computes live stats from RelicTemplate,
// scaling InitialValue/ThresholdValue/TargetValue here weakens all existing maxed relics without client sync.
if (!global.biRelicBaselines) {
  global.biRelicBaselines = {}
}
const RELIC_BASELINES = global.biRelicBaselines

const RELIC_STAT_SCALES = {
  // === RELICS ===
  'relics:ring_of_the_seven_deadly_sins': {
    'envy.outgoing_damage_multiplier': 0.05,
    'envy.incoming_damage_multiplier': { initMin: 0.9, initMax: 0.85, target: 0.78 },
    'pride.multiplier': 0.25,
    'wrath.window': 0.6,
    'wrath.early_multiplier': 0.25,
    'gluttony.early_multiplier': 0.25,
    'greed.luck': 0.3,
    'greed.looting': 0.3,
  },
  'relics:midnight_mantle': {
    'phase.attack_damage': 0.2,
    'phase.attack_speed': 0.25,
    'phase.max_health': 0.25,
    'phase.health_regeneration': 0.3,
    'phase.modifier': 0.4,
    'invisibility.damage': 0.2,
    'constellation.star_chance': 0.5,
    'constellation.explosion_damage': 0.25,
    'starfall.chance': 0.5,
    'starfall.damage': 0.3,
  },
  'relics:hunting_belt': {
    'pack.damage_modifier': 0.25,
    'pack.resistance_per_pet': 0.5,
  },
  'relics:kinetic_belt': {
    'gliding.damage': 0.2,
    'gliding.resistance': 0.3,
    'gliding.efficiency': 0.5,
  },
  'relics:roller_skate': {
    'skating.speed': 0.4,
    'skating.resistance': 0.25,
    'skating.damage': 0.3,
  },
  'relics:springy_boot': {
    'bounce.power': 0.6,
    'bounce.damage_modifier': 0.25,
    'bounce.damage': 0.25,
  },
  'relics:jellyfish_necklace': {
    'regeneration.max_health': 0.25,
    'regeneration.regeneration': 0.35,
    'shock.rings': 0.4,
    'shock.bounces': 0.35,
    'shock.damage': 0.3,
    'shock.damage_modifier': 0.2,
  },
  'relics:ghostly_mantle': {
    'gaze.damage': 0.5,
    'spectral_escape.damage': 0.3,
  },
  'relics:glitchy_mantle': {
    'distortion.miss_chance': 0.4,
    'glitch.phase_time': 0.5,
  },
  'relics:leafy_mantle': {
    'camouflage.heal': 0.4,
    'camouflage.absorption': 0.25,
    'revival.heal': 0.4,
    'revival.damage': 0.4,
  },
  'relics:reflective_necklace': {
    'reflection.chance': 0.3,
    'reflection.damage': 0.25,
    'reflection.piercings': 0.35,
    'reflection.bounces': 0.3,
  },
  'relics:shield_of_retaliation': {
    'retaliation.window': 0.45,
    'retaliation.projectile_damage': 0.25,
    'retaliation.extension': 0.4,
  },
  'relics:sphere_of_self_sacrifice': {
    'sacrifice.stacks': 0.5,
  },

  // === RELIQUIFIED ARTIFACTS ===
  'artifacts:feral_claws': {
    'feral.max_charges': 0.6,
    'feral.attack_speed_per_charge': 0.25,
    'feral.invulnerability_reduction': 0.1,
  },
  'artifacts:power_glove': {
    'power.hits_required': { initMin: 12.0, initMax: 14.0, target: 8.0 },
    'power.power_damage_bonus': 0.18,
    'power.armor_ignore': 0.2,
  },
  'artifacts:withered_bracelet': {
    'withering.chance': 0.3,
    'withering.wither_duration': 0.3,
    'withering.wither_level': 0.4,
    'withering.spread_radius': 0.35,
  },
  'artifacts:shock_pendant': {
    'shock.chance': 0.4,
    'shock.bounces': 0.4,
    'shock.damage': 0.25,
    'shock.damage_modifier': 0.25,
  },
  'artifacts:fire_gauntlet': {
    'flame.fire_duration': 0.35,
    'flame.burning_damage_bonus': 0.25,
    'flame.spark_count': 0.4,
    'flame.spark_damage': 0.25,
  },
  'artifacts:flame_pendant': {
    'fire.chance': 0.5,
    'fire.burning_damage_bonus': 0.25,
    'fire.healing': 0.25,
  },
  'artifacts:thorn_pendant': {
    'poison.reflect_damage': 0.25,
    'poison.poison_duration': 0.35,
    'poison.poison_level': 0.4,
    'poison.poisoned_damage_bonus': 0.25,
  },
  'artifacts:night_vision_goggles': {
    'vision.miss_chance': 0.3,
    'vision.damage_bonus': 0.2,
  },
  'artifacts:scarf_of_invisibility': {
    'invisibility.damage': 0.2,
    'invisibility.stun': 0.4,
    'invisibility.regeneration': 0.35,
  },
  'artifacts:bunny_hoppers': {
    'jump.duration': 0.6,
    'jump.impact_damage_bonus': 0.2,
  },
  'artifacts:helium_flamingo': {
    'flying.time': 0.5,
    'flying.speed_bonus': 0.5,
    'flying.ranged_damage_bonus': 0.25,
    'flying.resistance': 0.35,
  },
  'artifacts:pocket_piston': {
    'piston.range_bonus': 0.5,
    'piston.distance_bonus_per_block': 0.3,
    'piston.stun_duration': 0.4,
  },
  'artifacts:crystal_heart': {
    'heart.bonus_health': 0.3,
    'heart.full_health_resistance': 0.25,
    'heart.low_health_heal_bonus': 0.3,
    'heart.immortality_duration': 0.0,
  },
  'artifacts:cross_necklace': {
    'protection.invulnerability': 0.25,
    'protection.undead_damage': 0.2,
    'protection.survival_chance': 0.0,
  },
  'artifacts:vampiric_glove': {
    'vampire.lifesteal': 0.2,
    'vampire.streak_heal_bonus': 0.25,
    'vampire.kill_heal': 0.3,
    'vampire.overheal_absorption_cap': 0.2,
  },
  'artifacts:antidote_vessel': {
    'antidote.duration_reduction': 0.35,
    'antidote.resistance_per_effect': 0.25,
    'antidote.immunity_duration': 0.25,
  },
  'artifacts:panic_necklace': {
    'panic.max_movement': 0.5,
    'panic.heal': 0.3,
    'panic.resistance': 0.25,
    'panic.attack_speed': 0.4,
  },
  'artifacts:kitty_slippers': {
    'feline_aura.fall_damage_reduction': 0.5,
    'nine_lives.survival_chance': 0.0,
    'nine_lives.evasion_chance': 0.3,
  },
  'artifacts:obsidian_skull': {
    'lava.damage_reduction': 0.3,
  },
  'artifacts:villager_hat': {
    'golem_guard.damage_reduction_per_golem': 0.35,
    'golem_guard.max_damage_reduction': 0.25,
  },
  'artifacts:charm_of_shrinking': {
    'size.fall_reduction_per_size': 0.5,
    'size.evasion_per_size': 0.25,
  },
  'artifacts:charm_of_sinking': {
    'sinking.resistance_per_block': 0.3,
    'sinking.immortality_delay': { initMin: 20.0, initMax: 25.0, target: 15.0 },
  },
  'artifacts:flippers': {
    'swim.evasion': 0.3,
  },
  'artifacts:steadfast_spikes': {
    'resistance.modifier': 0.25,
    'wall_slide.damage_resistance': 0.3,
  },
  'artifacts:cowboy_hat': {
    'riding.amount': 0.3,
    'riding.absorption': 0.25,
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
      let rule = itemRules[`${abId}.${stId}`]
      if (rule === undefined) continue

      let st = stEntry.getValue()
      let initVal = st.getInitialValue()
      let threshVal = st.getThresholdValue()
      let targetVal = st.getTargetValue()

      let baseKey = `${stack.id}|${abId}.${stId}`
      let base = RELIC_BASELINES[baseKey]
      if (!base) {
        base = {
          initMin: initVal.getMinValue(),
          initMax: initVal.getMaxValue(),
          threshMin: threshVal.getMinValue(),
          threshMax: threshVal.getMaxValue(),
          target: targetVal.getTargetValue(),
        }
        RELIC_BASELINES[baseKey] = base
      }

      if (typeof rule === 'number') {
        initVal.setMinValue(base.initMin * rule)
        initVal.setMaxValue(base.initMax * rule)
        if (Math.abs(base.threshMin) < 1e100) {
          threshVal.setMinValue(base.threshMin * rule)
        }
        if (Math.abs(base.threshMax) < 1e100) {
          threshVal.setMaxValue(base.threshMax * rule)
        }
        targetVal.setTargetValue(base.target * rule)
      } else {
        if (rule.initMin !== undefined) initVal.setMinValue(rule.initMin)
        if (rule.initMax !== undefined) initVal.setMaxValue(rule.initMax)
        if (rule.target !== undefined) targetVal.setTargetValue(rule.target)
      }
    }
  }
})
