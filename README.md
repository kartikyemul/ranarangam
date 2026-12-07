# RANARANGAM

A tiny neon 3D arena duel that runs in the browser. Pick an agent, beat the bot,
win 2 of 3 rounds. React + plain JavaScript, no backend, no 3D library
(the 3D is a small perspective camera on a 2D canvas, so the bundle stays tiny).

## Run it
```bash
npm install
npm run dev        # http://localhost:5173
```

## Test the game rules
```bash
npm test           # node's built-in test runner, no extra packages
```

## Build + deploy (Vercel)
```bash
npm run build      # outputs dist/
```
Push to GitHub -> Vercel -> "Add New Project" -> import the repo.
Vercel auto-detects Vite (build `npm run build`, output `dist`). No env vars needed.

## Controls
| Input | Action |
|---|---|
| W A S D / arrows | move |
| Mouse | aim |
| Left click | fire |
| Space / Right click | ability |
| Enter / Esc | confirm / back |

## Agents
| Agent | Ability |
|---|---|
| Veera | Blitz Dash - burst in your move direction |
| Maya | Sun Flash - blind a foe you are facing |
| Kaal | Time Well - slow zone at the cursor |
| Dhaal | Aegis Wall - bullet-stopping barrier |

## Folders
```
src/game/        pure rules (sim, abilities, bot, match flow) + tests, no React
src/render/      camera, 3D drawing helpers, world, fx, HUD
src/hooks/       useInput (keyboard + mouse)
src/components/  GameCanvas, TitleScreen, AgentSelect, ResultOverlay
```
Tuning numbers (speed, damage, cooldowns) are all in `src/game/constants.js`.
