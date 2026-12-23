# 4. The 3D world

Every hill, tree and bear is built in code with Three.js. There is no model, texture, sound or font file to download or license. The code is in [src/game](../src/game).

## Files

| File | Holds |
|---|---|
| `Game.ts` | Loop, player, camera, interactions |
| `terrain.ts` | Hills, trails, lake, ground colors |
| `world.ts` | Buildings, forest, signs, quest pages |
| `bear.ts` | The bear model and its animation |
| `crowd.ts` | The 18 other bears and their conversations |
| `escort.ts` | Guided walks |
| `toon.ts` | Cartoon materials, outlines, fading |
| `bubble.ts` | Speech bubbles |

## Ground

A function gives a height for any point: noise for the hills, one large mountain, flat areas for the places, a hollow for the lake. The result is stored in a grid of 220 × 220 cells.

`heightAt(x, z)` then reads the exact triangle under a point. **The picture and the physics use the same grid**, so feet never sink or float. There is no physics engine: obstacles are circles, and `pushOut` moves a bear out of them.

## Cartoon look

- **Three shades** of light, with a toon material.
- **Black outlines:** each object is drawn a second time, slightly inflated, showing only its inside faces.
- **Few draw calls:** the parts of an object are merged into one geometry, colors included. The trees, up to 620, are drawn as instances.

## Bears

One `Bear` class draws all of them. Fur, hoodie, glasses and beard length are parameters. The beard is the progress bar of the game: `setBeard(0)` to `setBeard(1)`.

## Keeping the player visible

The camera follows from behind, so trees get in the way. Two answers:

- **Cabins and tents** bring the camera closer.
- **Anything large between the camera and the player dissolves.** The shader measures the distance from each object to the line of sight, and drops pixels in a fine pattern. No sorting and no real transparency are needed.

In an automated check of 250 random positions, the player was mostly hidden 28 times without this effect, and once with it.

## Guided walks

1. All trails start at the camp. A route goes back along the current trail, then out along the right one.
2. The guide and the player get two routes that end on different sides of the sign.
3. The guide waits when the player is more than 9 units behind, and gives up beyond 45.
4. A walker that makes no progress for 1.2 seconds skips to the next point.
5. **Any movement key gives control back.**

This was checked by simulating 399 walks: 19 bears, 7 places and 3 starting positions. All arrived, in 37 seconds at most. An earlier run found a case where the player overtook the guide and both waited for each other. `isBehind` fixes it.

## Staying smooth

- When frames are slow for a while, the resolution goes down, to 0.7 at the lowest. It never goes up again, to avoid flickering.
- Bears further than 70 units are hidden.
- The engine pauses movement while a window is open, but keeps drawing.

## Keyboards

Keys are read by **position** (`KeyW`), not by letter. The same code therefore works on QWERTY and AZERTY. The browser is only asked which letters to display.

---

[← Giving the agent context](03-agent-context.md) · [Technical guide](README.md) · [SharePoint and SPFx →](05-sharepoint-and-spfx.md)
