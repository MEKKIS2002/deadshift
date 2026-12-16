# DeadShift

Top-down pixel-art zombie survival game in plain HTML, CSS and JavaScript. No build step.

Play: https://mekkis2002.github.io/deadshift/ (or open `index.html` locally; it works straight from disk).

## Controls
- WASD move, mouse aim, left click fire
- Shift: sneak / crouch (lean on walls, peek round corners)
- E interact, F loot, R reload, Space vault, Tab inventory, F2 admin panel

## Project structure

```
index.html        page shell; loads the stylesheet and every script in order
css/style.css     menus, HUD panels, inventory, workbench, admin panel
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
  dev/            admin / test panel and the startup call
```

## How the scripts fit together

The files are classic scripts that share one global scope, loaded in the order
listed in `index.html`. Functions can call anything from any file once the game
is running. Only code that runs **while the page loads** (building the map, the
navigation graph and so on) has to use functions from the same file or an
earlier one. Add new files to `index.html` in a fitting place.
