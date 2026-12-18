# KubeJS Snippets — ATM Beyond Infinity

Reference snippets for `kubejs/server_scripts/` (Minecraft 1.21.1 / NeoForge / KubeJS 2101).

## Restrict Boss / Mob Damage to Specific Weapons

Uses NeoForge's `LivingIncomingDamageEvent` via `NativeEvents.onEvent` so blocked hits are canceled *before* armor, shields, invulnerability frames, hurt flash, knockback, and hit sounds trigger.

Put this in `kubejs/server_scripts/` (e.g. `boss_weapon_gates.js`):

```js
const $LivingIncomingDamageEvent = Java.loadClass('net.neoforged.neoforge.event.entity.living.LivingIncomingDamageEvent')

// Map entity IDs to the item tag (or item ID) allowed to damage them
const BOSS_WEAPON_RULES = {
  'cataclysm:ignis': 'beyond_infinity:ignis_breakers',
  // 'modid:boss_id': 'beyond_infinity:boss_tag',
}

NativeEvents.onEvent($LivingIncomingDamageEvent, event => {
  const target = event.entity
  const requiredTag = BOSS_WEAPON_RULES[target.type]
  if (!requiredTag) return

  const source = event.source
  const attacker = source.actual

  // Require a player direct melee hit holding a tagged weapon.
  // Prevents spells, arrows, thorns, suffocation, or cramming while holding the weapon.
  const validHit =
    attacker &&
    attacker.isPlayer() &&
    source.isDirect() &&
    attacker.mainHandItem.hasTag(requiredTag)

  if (!validHit) {
    event.setCanceled(true)
    if (attacker && attacker.isPlayer()) {
      attacker.setStatusMessage(Text.red('This boss is immune to normal weapons!'))
    }
  }
})
```

### Registering the Weapon Tag

Pair the script above with a tag in `kubejs/server_scripts/` so you can whitelist one or multiple endgame weapons cleanly:

```js
ServerEvents.tags('item', event => {
  event.add('beyond_infinity:ignis_breakers', [
    'minecraft:netherite_sword',
    // add approved endgame weapons here
  ])
})
```

### Notes & Edge Cases

- **Alternative (`EntityEvents.beforeHurt`):** `EntityEvents.beforeHurt('cataclysm:ignis', event => { ... })` wraps `LivingDamageEvent.Pre` and supports `event.cancel()` / `event.setDamage(0)`, though it runs later than `LivingIncomingDamageEvent`.
- **Ranged / Magic Weapons:** `source.isDirect()` blocks arrows, thrown weapons, and spells. If a boss should allow specific projectiles or spells, check `source.directEntity?.type` or `source.type().msgId()` per boss instead of requiring `source.isDirect()`.
- **Self-Damage / Phase Transitions:** Blocking when `!attacker` stops environmental cheese (suffocation, anvils, cramming). Test each boss to confirm it does not depend on self-inflicted damage for scripted phase transitions.
