// Client tooltips for ATM Beyond Infinity balance changes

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
})
