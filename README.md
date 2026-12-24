# Windward

A small 3D sailing game that runs in the browser. One bay, the last hour of light, and a wind you can see.

![Windward gameplay](preview.gif)

**[Play it here](https://zynq6969.github.io/windward/)**

## How to play

Round the three buoys as fast as you can. Dark patches on the water are gusts, so steer into them to speed up. Your best time is saved.

| Input | Action |
| --- | --- |
| `←` `→` or `A` `D` | Steer |
| Drag with mouse or finger | Steer |
| `F` | Show FPS |

## What is inside

- `game.js` rules, camera, timer
- `boat.js` boat, sail, wake
- `env.js` sky, sun, water
- `land.js` islands, trees, houses
- `life.js` gulls, smoke, lighthouse
- `audio.js` generated sound, no audio files

Everything is drawn in code with [three.js](https://threejs.org). No downloaded models or textures.

## Run it locally

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Credits

Code written with Claude Opus 5.6, directed by [zynQ](https://x.com/zynQ6969).
