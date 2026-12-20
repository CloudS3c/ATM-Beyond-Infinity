# ATM Beyond Infinity TODO

## Re-Avaritia — Sculk Crafting Table

- [ ] Confirm that the Sculk Crafting Table is the entry point for Re-Avaritia progression.
- [ ] Replace the four Echo Shards with **20 ATM Star Blocks per corner** (80 blocks total per table).
- [ ] Decide how to consume 20 blocks per corner. One option is to craft four intermediate items worth 20 blocks each.
- [ ] Test locally that one craft consumes all 80 blocks and the original Echo Shard recipe no longer works.

### Current recipe

Verified in Re-Avaritia 1.4.5 under `avaritia:sculk_crafting_table`.

| Left | Center | Right |
| --- | --- | --- |
| Echo Shard | Sculk Shrieker | Echo Shard |
| Sculk | Double Compressed Crafting Table | Sculk |
| Echo Shard | Sculk Catalyst | Echo Shard |

### Proposed recipe

The layout is provisional and may change during progression planning.

| Left | Center | Right |
| --- | --- | --- |
| 20 × ATM Star Block | Sculk Shrieker | 20 × ATM Star Block |
| Sculk | Double Compressed Crafting Table | Sculk |
| 20 × ATM Star Block | Sculk Catalyst | 20 × ATM Star Block |

### Exclude Re-Avaritia Components from Other Mods (Mystical & Productive Bees)

Goal: ensure Re-Avaritia materials (`avaritia:*` — e.g. Neutronium, Crystal Matrix, Infinity) must be crafted through Re-Avaritia progression and cannot be farmed via Mystical Agriculture/Agradditions, Productive Bees, or cross-mod compat.

- [ ] Disable/remove **Neutronium Essence** & crop progression (`mysticalagradditions:neutronium` crop / `mysticalagriculture:neutronium_essence`):
  - Disable `mysticalagradditions:neutronium` crop (and remove `mysticalagradditions:essence/neutron_nugget`, `mysticalagradditions:essence/neutronium_nugget`, `mysticalagradditions:neutronium_crux`, `mysticalagriculture:seed/*/neutronium`, and `botanypots:mysticalagriculture/crop/neutronium_seeds`).
  - Check `kubejs/server_scripts/mods/MysticalAgriculture/cropInfo.json` (`"neutronium"` entry) and `config/mysticalagriculture*` / `mysticalcustomization` configs.
- [ ] Audit Productive Bees (`productivebees`), Mystical Agriculture/Agradditions, and any other resource-generation compat in JEI/EMI for all `avaritia:*` items (`neutron_*`, `crystal_matrix*`, `diamond_lattice`, `infinity_*`) and block/remove any recipes or bee outputs producing them.
- [ ] Check ProjectE EMC mappings / transmutation (`avaritia` ProjectE compat was seen in the mod JAR) so Re-Avaritia components cannot be duplicated via EMC if ProjectE is active.

## Relics & Curios — Balance Plan

Goal: prevent overpowered Relic + Reliquified Artifacts combinations without breaking non-relic Curios integrations.

- [ ] Enable `enabledExtendedConfigs: true` in `config/relics.yaml` and launch once to generate per-item YAMLs (`config/relics/` and `config/reliquified_artifacts/`) plus `config/relics/loot.yaml`.
- [ ] Audit `relics` and `reliquified_artifacts` items to list the biggest balance offenders and overpowered synergies.
- [ ] Tune offender YAMLs: lower `minInitialValue` / `maxInitialValue` / `minThresholdValue` / `maxThresholdValue`, adjust `scalingModel` / `targetValue`, raise leveling `initialCost` and `step`, and remove OP relics from `lootData` where they should be recipe/boss-gated instead.
- [ ] Set base Curios slot caps in `config/curios-common.toml` using `id=<slot>;size=<n>;operation=SET` (current ATM10 mods inflate `charm` via Ender IO/Tempad/Ars Additions, `ring` across magic/jewelry mods, and `curio` to `64` via `refinedwirelessupgrades`).
- [ ] Audit what non-relic items (especially `refinedwirelessupgrades`) use the `curio` slot before reducing `curio` from `64`.
- [ ] Consider creating a shared restricted Curios slot (e.g. `relic` with `size=2`) and moving top-tier relics/artifacts into it via KubeJS `ServerEvents.tags('item', ...)` so players must choose between top-tier relics instead of stacking across every slot type.
- [ ] Review slot-expanding relics (`SlotBeltItem` / Leather Belt, `RingOfTheSevenDeadlySinsItem`) and decide whether to nerf their slot stat, cap them, or gate/disable them.
- [ ] Gate or recipe-lock selected endgame relics in KubeJS and test all slot/stat changes locally.

### Current Curios slot sources observed in ATM10

| Slot | Mod overrides found | Notes |
| --- | --- | --- |
| `charm` | Relics (`1`), Ender IO (`2`), Tempad (`3`), Ars Additions (`3`) | Strong candidate to cap at `1` |
| `necklace` | Relics, Ars Nouveau, Iron's Spellbooks, Iron's Jewelry, Malum, Astral Sorcery, etc. (`1`) | Keep at `1` |
| `ring` | Relics (`1`), Ars Nouveau / Iron's / Malum / Spectrum (`2`) | Decide `1` vs `2` |
| `curio` | Refined Wireless Upgrades (`64`, `SET`), Draconic Evolution (`2`), Relics (`1`) | Verify wireless upgrades before capping |
| `feet` / `hands` | Relics (`2`), Artifacts (`1` / `2`), Cataclysm (`1` / `2`) | Review per-item pair behavior |

## Client Sync & Keybinds

- [ ] Install and test **AutoModpack** mod locally against an existing ATM10 installation (verify only our additions sync, including KubeJS startup/client/assets and configs).
- [ ] Check if we want to deal with KeyBinds (clean up the 74 colliding keys in `options.txt`, group secondary toggles into `keybind_bundles.json`, and decide on *Default Options* vs KubeJS first-run defaults).

## TPS Optimization — Output Multipliers Instead of Tick Acceleration

Goal: replace lag-heavy `Soul Surge` tick acceleration (`SoulSurgeBlockEntity` calling `BlockEntityTicker.tick(...)` `ACCELERATION_TICK` times per game tick; observed in Spark/Observable at `soul_network_pipe x964`, `soul_surge x747`, `simulated_hydroponic_bed x112`) with output multipliers that execute cleanly without extra per-tick overhead.

- [ ] Decide which approach to implement first (start with **Approach A** for Simulated Hydroponic Beds, or **Approach B** for all IF `IndustrialWorkingTile` machines).
- [ ] Decide whether vanilla `industrialforegoingsouls:soul_surge` should be nerfed, recipe-gated, or kept as-is alongside the new output multiplier.

### Option A — KubeJS Recolored "Soul Output Surge" (for `industrialforegoing:simulated_hydroponic_bed` first)

- [ ] Copy and recolor `soul_surge` assets (`models/block/soul_surge*.json`, `blockstates/soul_surge.json`, `textures/block/soul_surge*.png`, `models/item/soul_surge.json` from `industrial-foregoing-souls-1.21.1-1.10.7.jar`) into `kubejs/assets/`.
- [ ] Register a directional KubeJS `BlockEntity` (`tickFrequency(10)` or `tickFrequency(20)` — no per-tick acceleration) exposing `SoulCapabilities.BLOCK` (`ISoulHandler`) so `soul_network_pipe` connects visually and draining souls via `SoulNetwork.useSoul(level)`.
- [ ] Detect active adjacent `SimulatedHydroponicBedTile` harvest cycles and call `bedTile.work()` `N` extra times per harvest instead of tick-accelerating.
- [ ] Open decisions before coding:
  - [ ] Choose color palette + single stackable block (e.g. `+4x`/`8x` per side) vs tiered blocks (`2x, 4x, 6x, 8x, 16x, 32x, 64x`).
  - [ ] Choose FE behavior: drain `3,000` FE per extra `work()` (requires raising `SimulatedHydroponicBedConfig.maxStoredPower` in `config/industrialforegoing/machine-resource-production.toml` from `20000` to e.g. `250000`–`500000` so `8x–64x` doesn't cap at `6` runs) or charge **Souls + 1× bed FE** per cycle.

### Option B — Pure KubeJS Scaled Processing Addons (`2x, 4x, 6x, 8x, 16x, 32x, 64x`)

- [ ] Register custom Processing Addon items/recipes setting Titanium's `titanium:augments = { "Processing": <N> }` component (`IndustrialWorkingTile` natively loops `work()` `N` times per cycle with zero tick acceleration, and `canAcceptAugment` accepts any item with `ProcessingAddonItem.PROCESSING`).
- [ ] Raise `SimulatedHydroponicBedConfig.maxStoredPower` in `config/industrialforegoing/machine-resource-production.toml` above `20,000` FE (note: `64x` needs `192,000` FE per cycle) and gate higher tiers with Soul/Endgame recipes.
- [ ] Account for the fact that Titanium/IF allows `Processing` augments in other `IndustrialWorkingTile` machines too (Dissolution Chamber, Laser Drills, etc.).

### Option C — Dedicated NeoForge Java Addon Mod (`.jar`)

- [ ] Only if exact Titanium UI + `Soul Surge` compatibility on tiered beds (`2x..64x` `SimulatedHydroponicBedTile` blocks) or a global Mixin rewrite of `SoulSurgeBlockEntity` is wanted later; distribute via AutoModpack `mods/`.

## Combat & Armor — Rebalancing Plan

### Draconic Evolution — All 3 Chestplates & Shield Balance (Wyvern / Draconic / Chaotic)

Goal: prevent `wyvern_chestpiece`, `draconic_chestpiece`, and `chaotic_chestpiece` from making players completely invulnerable via stacked `ShieldControlEntity` absorption, while keeping clear tier progression across all 3.

- [ ] Tune Wyvern, Draconic, and Chaotic shield/undying modules in `config/brandon3055/ModuleStats.cfg` (must set `B:"override"=true` on each section):

| Tier | Current Grid (`DraconicEvolution.cfg`) | Shield Cap / Large Cap (`ModuleStats.cfg`) | Recovery (`cap` / `recharge`) | Break Cooldown (`cool_down_ticks`) | Undying (`charge_ticks` / `shield_boost` / `invuln`) |
| --- | --- | --- | --- | --- | --- |
| **Wyvern** | `6 × 5` (`30` slots) | `25` (`0.005`) / `125` | `5` / `0.05` | `400` (`20s`) | `2400` (`2m`) / `25.0` / `2.0s` |
| **Draconic** | `8 × 6` (`48` slots) | `50` (`0.0125`) / `250` | `10` / `0.125` | `200` (`10s`) | `1200` (`1m`) / `50.0` / `3.0s` |
| **Chaotic** | `10 × 8` (`80` slots) | `100` (`0.025`) / `500` | `20` / `0.25` | `100` (`5s`) | `900` (`45s`) / `100.0` / `3.0s` |

- [ ] Decide target nerfed values for all 3 tiers (suggested direction: shrink capacities/recovery sharply across Wyvern → Draconic → Chaotic, increase `cool_down_ticks` on shield break, and raise `undying` `charge_ticks` / lower `shield_boost` so Undying doesn't act as a zero-risk second health bar).
- [ ] Shrink chestpiece module grids and raise shield energy upkeep in `config/brandon3055/DraconicEvolution.cfg`:
  - Reduce `I:"wyvernChestpiece"` (`6 × 5`), `I:"draconicChestpiece"` (`8 × 6`), and `I:"chaoticChestpiece"` (`10 × 8`) grid sizes so players can't stack huge numbers of shield modules alongside flight/speed/undying.
  - Raise `I:"energyShieldChg"` (`8192` → e.g. `32768`) and `D:"shieldPassiveModifier"` (`5.0E-4` → e.g. `0.002`).
  - Consider raising `D:"chestpieceEnergyMult"` (`2.0`) or adjusting `wyvern_energy` / `draconic_energy` / `chaotic_energy` capacities if shields stay indefinitely powered.
- [ ] Copy finalized `config/brandon3055/ModuleStats.cfg` and `DraconicEvolution.cfg` into the repo `config/brandon3055/` so AutoModpack syncs them to clients/server.
- [ ] Decide if `wyvern_chestpiece`, `draconic_chestpiece`, `chaotic_chestpiece`, or their shield/undying modules should also be recipe-gated in KubeJS.

### Draconic Evolution — Weapons (Swords, Bows & Staves)

- [ ] Tune weapon damage & projectile modules in `config/brandon3055/ModuleStats.cfg` (`B:"override"=true`):
  - Melee damage modules: `draconium_damage` (`damage_boost=2.0`), `wyvern_damage` (`4.0`), `draconic_damage` (`8.0`), `chaotic_damage` (`16.0`).
  - Bow/projectile damage modules: `wyvern_proj_damage` (`damage_modifier=0.25`), `draconic_proj_damage` (`0.5`), `chaotic_proj_damage` (`0.75`), plus projectile velocity/penetration modules.
- [ ] Review weapon module grids & energy usage in `config/brandon3055/DraconicEvolution.cfg`:
  - Grids: `wyvernTools` (`4 × 4`), `draconicTools` (`6 × 5`), `chaoticTools` (`8 × 6`), `draconicStaff` (`8 × 6`), `chaoticStaff` (`10 × 8`).
  - Energy costs: `I:"energyAttack"` (`1024`), `I:"bowBaseEnergy"` (`1024`), `D:"staffEnergyMult"` (`3.0`), `D:"toolEnergyMult"` (`1.0`).
- [ ] Check whether Draconic/Chaotic weapons need KubeJS recipe gating or per-hit scaling in `BeyondInfinityBalance.js`.

### Mekanism — Armor (MekaSuit) & Weapons (Meka-Tool / MekaWeapons)

- [ ] Rebalance MekaSuit absorption & energy drain in `config/Mekanism/gear.toml`:
  - `[mekasuit.damage_absorption]`: `unspecifiedDamageReductionRatio` (currently `1.0` = 100% absorption when powered), `magicDamageReductionRatio` (`1.0`), `fallDamageReductionRatio` (`1.0`).
  - `[mekasuit.energy_usage]`: `damage` (`250000` J/dmg), `magicReduce` (`2500`), `energyUsagePotionTick` (`80000`), and `[mekasuit] baseEnergyCapacity` (`40000000`).
- [ ] Rebalance `[mekatool]` (`baseDamage = 24`) and `[atomic_disassembler]` (`maxDamage = 20`) in `config/Mekanism/gear.toml`.
- [ ] Rebalance MekaWeapons in `config/Mekanism/mekaweapons.toml`:
  - Global attack module scaling: `module_damage_mode` (`"HALF_BASE_DAMAGE"`, options `BASE_DAMAGE` / `HALF_BASE_DAMAGE` / `CUSTOM`) and `module_damage_custom` (`32`).
  - `[meka_tana]` (`base_damage = 32`, `attack_speed = -2.4`, `energy_usage = 625000`), `[meka_bow]` (`base_damage = 32`, `energy_usage = 625000`), `[meka_gun]` (`base_damage = 32`, `energy_usage = 625000`).
- [ ] Decide if MekaSuit / Meka-Tana / Meka-Bow / Meka-Gun recipes should also be adjusted in KubeJS and synced via repo `config/Mekanism/`.

### AdvancedAE — Quantum Armor Set

- [ ] Rebalance Quantum Armor cards in `config/advanced_ae-common.toml` under `["quantum armor"]`:
  - Defense/sustain: `quantumArmorPercentageDamageAbsorption` (`30`, range `5 ~ 100`), `quantumArmorEvasionChance` (`30`%), `quantumArmorHpBuffer` (`20`, range `5 ~ 50`), `quantumArmorRenegerationPerTick` (`10`, divided by 10 = 1 heart/tick).
  - Offense/utility: `quantumArmorStrengthBoost` (`10`, range `5 ~ 50`), `quantumArmorAttackSpeedBoost` (`5`, range `1 ~ 10`), `quantumArmorMaxFlightSpeed` (`10`), `quantumArmorMaxWalkSpeed` (`60`), `quantumArmorMaxSprintSpeed` (`80`), `quantumArmorMaxReachBoost` (`5`).
- [ ] Copy finalized `config/advanced_ae-common.toml` to repo `config/` and review Quantum Armor recipes if progression gating is needed.

### Oritech — Electric Mace

- [ ] Check Oritech Electric Mace energy/lightning settings in `config/oritech-startup.toml` under `[electricMace]`:
  - `energyCapacity` (`500000`), `energyUsage` (`2048` RF/hit), `chargeSpeed` (`50000`), `lightningCostMultiplier` (`8`).
- [ ] Since `oritech-startup.toml` doesn't expose raw attack damage or smash multiplier for `oritech:electric_mace`, balance its damage via KubeJS (`EntityEvents.beforeHurt` / item attribute modification / recipe gating) and copy finalized `config/oritech-startup.toml` to repo `config/` if changed.

### Player Damage Scaling (`~1400` dmg/swing Mythic Unobtainium Sword) & Global Boss Scaling

- [x] Implemented tiered global boss HP scaling, `% maxHealth` anti-one-tap damage caps across all boss mods, and player-armor-scaled boss damage + MekaSuit/Draconic/Quantum/Infinity bleed-through in `kubejs/server_scripts/BeyondInfinityBalance.js` (review & tune multipliers in-game via `/reload`).
- [ ] Enforce `I:"Forced Level Cap"` in `config/apotheosis/enchantments.cfg` for overleveled enchants (only if needed alongside boss scaling; observed at `tombstone:ruthless_strike XIII`, `tombstone:sanctified XIII`, `tombstone:incurable_wounds XIII`, `tombstone:magic_siphon XIII`, `minecraft:sharpness VIII`, `minecraft:smite X`, `reliquary:severing IX`), and review `tombstone-server.toml` enchanting table toggles.
- [ ] Set `S:"Negative Armor Factor"=0.0` in `config/apotheosis/apothic_attributes.cfg` so excess Armor Pierce stops amplifying damage past `0` armor without limiting enchant levels.
- [ ] Consider expanding `BeyondInfinityBalance.js` (`EntityEvents.beforeHurt`) with a soft diminishing-returns curve above a base damage threshold (beyond the existing Cataclysm boss cap).
