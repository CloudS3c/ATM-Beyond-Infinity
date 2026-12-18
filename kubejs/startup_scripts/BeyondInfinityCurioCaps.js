// Enforce hard 1x slot caps on accessory/equipment Curios slots across all mods and Relics.
// Preserves the generic 'curio' slot (used by AE2/Powah/Refined Wireless Upgrades).

const $ModifyRelicTemplateEvent = Java.loadClass('it.hurts.sskirillss.relics.api.events.relic.ModifyRelicTemplateEvent')
const $RelicsScalingModels = Java.loadClass('it.hurts.sskirillss.relics.init.RelicsScalingModels')
const $CurioAttributeModifierEvent = Java.loadClass('top.theillusivec4.curios.api.event.CurioAttributeModifierEvent')
const $SlotModifiersUpdatedEvent = Java.loadClass('top.theillusivec4.curios.api.event.SlotModifiersUpdatedEvent')
const $CurioChangeEvent = Java.loadClass('top.theillusivec4.curios.api.event.CurioChangeEvent')
const $PlayerLoggedInEvent = Java.loadClass('net.neoforged.neoforge.event.entity.player.PlayerEvent$PlayerLoggedInEvent')
const $CuriosApi = Java.loadClass('top.theillusivec4.curios.api.CuriosApi')
const $SlotAttribute = Java.loadClass('top.theillusivec4.curios.api.SlotAttribute')

const CAPPED_CURIO_SLOTS = [
  'charm',
  'head',
  'necklace',
  'belt',
  'ring',
  'rings',
  'bracelet',
  'hands',
  'feet',
  'back',
  'body',
  'shoulders',
]

const CAPPED_CURIO_SLOT_MAP = {}
CAPPED_CURIO_SLOTS.forEach(slotId => {
  CAPPED_CURIO_SLOT_MAP[slotId] = true
})

const clampingEntities = {}

function clampCurioSlots(entity, slotIds) {
  if (!entity || !entity.level || entity.level.clientSide) return

  let uuidKey = String(entity.getUUID())
  if (clampingEntities[uuidKey]) return
  clampingEntities[uuidKey] = true

  try {
    $CuriosApi.getCuriosInventory(entity).ifPresent(inv => {
      slotIds.forEach(slotId => {
        inv.getStacksHandler(slotId).ifPresent(handler => {
          let positiveIds = []
          handler.getModifiers().entrySet().forEach(entry => {
            if (entry.getValue().amount() > 0) {
              positiveIds.push(entry.getKey())
            }
          })
          positiveIds.forEach(id => handler.removeModifier(id))

          let slots = handler.getSlots()
          if (slots > 1) {
            handler.shrink(slots - 1)
          }
        })
      })
    })
  } finally {
    delete clampingEntities[uuidKey]
  }
}

// 1. Disable bonus slot-granting abilities on Relics (e.g. Kinetic Belt & Hunting Belt)
NativeEvents.onEvent($ModifyRelicTemplateEvent, event => {
  let template = event.template
  if (!template) return

  let abilities = template.abilities
  if (!abilities) return

  let abilityMap = abilities.abilities
  if (!abilityMap || !abilityMap.containsKey('slots')) return

  let slotsAbility = abilityMap.get('slots')
  if (!slotsAbility) return

  let statMap = slotsAbility.stats
  if (!statMap || !statMap.containsKey('amount')) return

  let amountStat = statMap.get('amount')
  if (!amountStat) return

  let newStat = amountStat.toBuilder()
    .initialValue(0.0, 0.0)
    .thresholdValue(0.0, 0.0)
    .targetValue($RelicsScalingModels.ADDITIVE.get(), 0.0)
    .build()

  let newAbility = slotsAbility.toBuilder()
    .requiredLevel(999)
    .requiredRank(999)
    .stat(newStat)
    .build()

  let newAbilities = abilities.toBuilder()
    .ability(newAbility)
    .build()

  event.setTemplate(template.toBuilder().abilities(newAbilities).build())
})

// 2. Strip any Curios SlotAttribute modifiers targeting capped slots (covers all Relics, Artifacts, Malum brooches, etc.)
NativeEvents.onEvent($CurioAttributeModifierEvent, event => {
  let attrsToRemove = []
  event.modifiers.keySet().forEach(attrHolder => {
    let attr = attrHolder.value()
    if (attr instanceof $SlotAttribute && CAPPED_CURIO_SLOT_MAP[String(attr.getIdentifier())]) {
      attrsToRemove.push(attrHolder)
    }
  })
  attrsToRemove.forEach(attrHolder => event.removeAttribute(attrHolder))
})

// 3. Enforce hard 1x slot cap if any mod directly modifies CurioStacksHandler (e.g. Relic SlotBeltItem stacking or commands)
NativeEvents.onEvent($SlotModifiersUpdatedEvent, event => {
  let cappedTypes = []
  event.types.forEach(slotId => {
    let key = String(slotId)
    if (CAPPED_CURIO_SLOT_MAP[key]) {
      cappedTypes.push(key)
    }
  })
  if (cappedTypes.length > 0) {
    clampCurioSlots(event.entity, cappedTypes)
  }
})

NativeEvents.onEvent($CurioChangeEvent, event => {
  clampCurioSlots(event.entity, CAPPED_CURIO_SLOTS)
})

NativeEvents.onEvent($PlayerLoggedInEvent, event => {
  clampCurioSlots(event.entity, CAPPED_CURIO_SLOTS)
})
