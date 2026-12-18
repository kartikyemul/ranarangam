# RANARANGAM

A tiny neon 3D arena duel that runs in the browser. Pick an agent, beat the bot,
win 2 of 3 rounds, and spend credits on perks in the buy phase between rounds. React + plain JavaScript, no backend, no 3D library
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
| 1-5 | buy a perk (buy phase) |
| M | sound on/off |
| P / Esc | pause |
| Touch | left thumb moves, right thumb aims + fires, SKILL button = ability |

## Buy phase
After rounds 1 and 2 you earn credits (300, +100 if you won). Spend them on perks that last the rest of the match:
Heavy Rounds (+25% damage), Plated Vest (+30 HP), Quick Boots (+15% speed), Rapid Trigger (fire 25% faster), Ability Core (shorter cooldown, starts ready). The bot shops too.

## Difficulty, stats and pause
Pick Easy / Normal / Hard on the agent screen (hard bots aim better and lead their shots). Your wins, losses and best streak are saved in the browser. The game pauses on P / Esc, and when you switch away from the tab.

## Touch
On phones and tablets you get twin-stick controls, and the camera zooms out on narrow screens so the whole arena fits. Landscape works best.

## Sound
All sounds are synthesized in the browser (Web Audio), so there are no audio files. Press M or use the speaker button to mute.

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
src/audio/       sfx.js (synth sounds)
src/hooks/       useInput (keyboard + mouse)
src/components/  GameCanvas, TitleScreen, AgentSelect, BuyPhase, PauseOverlay, ResultOverlay, TouchControls
```
Tuning numbers (speed, damage, cooldowns) are all in `src/game/constants.js`.
