# Cybernetic Uprising — Prototype 001

A touch-first, landscape browser-game prototype for iPad.

## Run
Serve this folder from an HTTPS static host (or localhost). Open the URL in Safari.
For an installable PWA, use Safari's Share menu → Add to Home Screen.

## Controls
- Swipe on the maze to request a direction.
- Use the on-screen directional pad.
- EMP Burst consumes 30 energy.
- Keyboard arrows/WASD and Space are supported for desktop testing.

## Prototype scope
This is a playable vertical-slice prototype: one sector, grid movement, pellets, power nodes, enemy pursuit/interception/patrol behaviors, checkpoints, scoring, local save, and a touch HUD.
The five-level campaign, full boss encounters, complete story, final art/audio, and production-grade AI are planned features, not yet implemented.

## Technical note
Prototype 001 uses Canvas 2D with procedural 2.5D-style lighting and geometry to keep the first playable build dependency-free. The production engine/rendering architecture can be upgraded after validating the gameplay loop.
