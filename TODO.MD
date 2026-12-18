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
