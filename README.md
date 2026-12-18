# ATM Beyond Infinity

A private expansion for All The Mods 10 on Minecraft 1.21.1 with NeoForge.
This repository contains only our additions. Keep the ATM10 installation,
worlds and local concept artwork outside version control.

## Layout

| Path | Contents |
| --- | --- |
| `mods/` | Additional mods approved for redistribution |
| `kubejs/startup_scripts/` | Item registration |
| `kubejs/server_scripts/` | Recipes, integration and progression |
| `kubejs/client_scripts/` | Tooltips and client behavior |
| `kubejs/assets/beyond_infinity/` | Item textures in `textures/item/`, models and language files |
| `kubejs/data/` | Custom data resources |
| `config/ftbquests/quests/chapters/` | Chapters named `beyond_infinity_*.snbt` |

Git tracks empty directories through .gitkeep files. Skip them when copying.
Use unique filenames and the `beyond_infinity` namespace to avoid collisions.
For new configuration paths, extend .gitignore narrowly. Before tracking a
third-party JAR, verify permission for repository storage and player distribution,
record the source and permission here, and add an exact `!/mods/filename.jar`
exception to .gitignore. No JARs have been approved yet.

## Manual workflow

1. Install the matching ATM10 release through CurseForge on Windows. Keep
   this checkout separate. Merge only the applicable files under mods, kubejs
   and config into the corresponding instance folders. Preserve upstream files.
2. Check for duplicate mod IDs, missing dependencies and filename conflicts.
   Restart locally and verify startup, recipes, quests and progression.
3. Review `git status --ignored` and the staged diff for unintended files.
   Commit and push from the development machine to the private GitHub repository.
4. On the Ubuntu VPS, back up the world and stop the Minecraft container.
   Run `git pull --ff-only` in the separate checkout. Never push from the VPS.
   Merge server-compatible additions into the mounted instance, remove obsolete
   custom files, restart the container and check the logs.

For an ATM10 update, update and retest locally first. Back up the production
world before updating the VPS base pack, then reapply the expansion. Players
update their base pack through CurseForge.

## Planned content

Industrial, Arcane, Galactic, Eldritch, Singularity and Infinity Stars will
lead to the Omniversal Star. Recipes and quest dependencies remain open.

AutoModpack is the preferred candidate pending a local test with an existing
ATM10 profile. Verify that only approved additions transfer, including KubeJS
scripts and assets, and that players can reconnect after a restart.
