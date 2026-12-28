# Nightwatch

[Changelog](CHANGELOG.md) · Also available from the main menu.

Top-down pixel-art zombie survival game in plain HTML, CSS and JavaScript. No build step.

Play: https://mekkis2002.github.io/deadshift/ (or open `index.html` locally; it works straight from disk).

## Controls
- WASD move, mouse aim, left click fire
- Shift: sneak / crouch (lean on walls, peek round corners)
- E interact, F loot, R reload, Space vault, Tab inventory, F2 admin panel

## How a session works
1. **Safehouse** (a separate map): spend coins at the quartermaster (starting weapons, armor,
   supplies, companions), spend exp in the skill tree (combat, healing, movement, looting),
   test every weapon and attachment at the range, then board the truck and pick a map.
2. **Raid**: survive, loot, sell finds at the Night Exchange (10-50 coins each).
3. **Extract**: hold an extraction point. Fishing boat in the west harbour (from wave 2,
   15 s, quiet, −50% rewards), west landing zone (from wave 7, 30 s, some hordes, −20%),
   evac pad in the north-east lot (from wave 13, 45 s, very loud, +15%).
4. **Results**: score per category, a grade from A+ to F-, score / 800 as exp, and coins
   (sales plus valuables at half value). Dying loses everything from the run.

Progress is saved in the browser (localStorage key `deadshiftProfile`).

## Project structure

```
index.html        page shell; loads the stylesheet and every script in order
css/style.css     menus, HUD panels, inventory, workbench, admin panel
css/meta.css      safehouse menus, skill tree, armory, extraction results
js/
  core/           canvas helpers (box, dot, glow, oval, seeded), collision masks
  world/          map building: roads, blocks, homes, precinct, bank, harbor,
                  walls, windows, doors, roofs, traffic, map queries
  vehicles/       cars, buses, car physics
  zombies/        infected bodies, spawning, chase, stalker, brutes (wrecker,
                  screamer), corpses and art
  ai/             navigation graph and pursuit field, hordes, search, patrols
  bank/           bank vault, keypad, power, holding cells
  weapons/        gun catalog, recoil, held art, workbench, floor guns
  items/          grenades and utilities, vendor, wearables
  loot/           supply drops, furniture, search, melee, night crate
  crew/           companions
  player/         the hero figure and posture
  render/         world draw, lighting, darkness, water and rain, ground,
                  feedback effects, final frame
  ui/             HUD, GPS, menus, inventory, shop
  audio/          sound engine
  game/           run flow, tick, interaction, loadout, perks
  meta/           maps (map switching), profile and skill trees, extraction
                  runtime, results screen, safehouse map, safehouse menus, armory
  dev/            admin / test panel and the startup call
```

## How the scripts fit together

The files are classic scripts that share one global scope, loaded in the order
listed in `index.html`. Functions can call anything from any file once the game
is running. Only code that runs **while the page loads** (building the map, the
navigation graph and so on) has to use functions from the same file or an
earlier one. Add new files to `index.html` in a fitting place.

New maps: give the map its own collision raster (`rasterMap`), register it in `maps`, and
place its coordinates far from the others (the safehouse lives around x/y 50 000).
`useMap(name)` swaps the raster and dimensions.

## Deploying

GitHub Pages serves `index.html`. Run `python3 tools/stamp.py` before committing: it adds a
version to every script and stylesheet link so players never get stale cached files.
