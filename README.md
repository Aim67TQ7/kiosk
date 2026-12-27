# Kiosk Builder

Turn a shift note, training brief or announcement into an offline display for a single monitor or a 2×2 video wall. The [agent skill](skills/kiosk-builder/SKILL.md) includes a working two-slide example built with HTML, CSS and JavaScript.

![Shift change demo with a handoff note and next step](kiosk-preview.png)

## Try the example

[Download the repository](https://github.com/Aim67TQ7/kiosk/archive/refs/heads/main.zip), extract it and open [skills/kiosk-builder/assets/index.html](skills/kiosk-builder/assets/index.html) in a browser. Use full screen on a 16:9 display. The arrows change slides and Space pauses or resumes playback. With reduced motion enabled the demo starts paused.

Edit the sample text in `slides` and the 20-second interval in `intervalMs`. The demo needs no server or external assets.

## Install the skill

[Download the skill ZIP](https://raw.githubusercontent.com/Aim67TQ7/kiosk/main/downloads/kiosk-builder.zip) and extract it. Copy the entire [kiosk-builder](skills/kiosk-builder) folder to `~/.agents/skills/` for Codex or `~/.claude/skills/` for Claude Code. Keep the assets folder beside SKILL.md. Start a new session and try this prompt.

> Use kiosk-builder to make a two-slide board for a 2×2 video wall. Explain what changed on the packing line and who owns the next step. Use fictional data, check the center seams at 3840×2160 and deliver a standalone HTML file.

On a physical wall, measure the bezels and check readability from the actual viewing distance. Have the responsible site lead review operational or safety material before display.

## More examples

Explore [5S](5s/), [the eight wastes](8wastes/) and [magnet safety](magnet-safety/). These are separate presentations and aren't required to use the skill.
