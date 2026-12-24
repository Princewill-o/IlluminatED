# Designing a room

Each room is a `RoomDesign` (kit.ts): floor, walls, and a `furnish` function that draws with the kit.
`roles.ts` → `barber` is the example to match.

- Look: `node scripts/preview-room.mjs <map id> --at x,y` writes `<id>.png` (whole room) and `<id>-near.png` (the game's view).
- Check: `node --test tests/interiors.test.mjs`. Something must stand on every solid tile, and nothing may block a walkable one.
- The layout itself (which tiles are solid) lives with each map in `src/game/core`. Change it when a room needs different furniture, keeping every portal, station and doorway reachable.

What makes a room read at a glance: one or two big signature objects, the right floor and wall colours, a few small props people recognise, and something that moves. The camera looks down from the south, so tall things belong on the back wall, and detail belongs on tops and fronts.

## Offices

`workplace-*`, `office-*` and the Venture Yard are written as floor plans, one line per piece of furniture, in `src/game/core/workplace-plans.ts`
(the notation is explained in `workplace-layouts.ts`). The map takes its solid tiles from the plan and the room draws the same pieces on the same tiles.
`wp-looks.ts` holds each room's colours, and `wp-*.ts` one drawing function per kind of piece. Preview any employer office with a made-up
slug ending in its sector, such as `office-acme-finance`. Check with `node --test tests/office-interiors.test.mjs`.
