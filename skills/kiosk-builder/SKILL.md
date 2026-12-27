---
name: kiosk-builder
description: Create offline full-screen kiosks, shop-floor displays, shift handover boards and rotating training slides from a brief. Use for a single screen or a 2×2 video wall with bezel-safe layout.
---

# Kiosk Builder

Build a self-contained display that someone can read from across a room. Deliver a working HTML file and instructions for running and updating it.

## Start with the brief

Identify the audience, viewing distance, display arrangement, approved copy and the one action viewers should remember. Ask only for missing facts that affect correctness. If the brief is exploratory, use clearly labeled sample content. Never invent live metrics, emergency procedures or approved safety policy.

## Build the display

1. Sketch four panels. Give the first a short headline, the second a focal visual or fact, the third the supporting context and the fourth a clear next step. Keep each quadrant intelligible by itself.
2. Copy the bundled assets/index.html into a new output directory. Replace the sample slides, branding and artwork with the requested material. Preserve the controls and use textContent for supplied copy. Keep data, fonts and graphics local. Do not include credentials, private infrastructure, customer names or internal URLs in a public example.
3. Target 1920×1080 for one monitor or 3840×2160 across four 1080p displays. Use an extended desktop arranged two across and two down. For the wall leave at least 60 physical pixels clear on either side of each center seam at native resolution. Increase the gutter if measured bezels need more room. Treat a screen with browser zoom or OS scaling as a separate test target.
4. Keep body text readable at actual viewing distance. Shorten overflowing copy before reducing type. Use high contrast, visible labels alongside color, a pause control and enough time for two readings. Keep transitions quiet. Never flash content.
5. For a connected board define the authorized data source, refresh interval, timestamp and stale-data behavior. Show an offline or stale indicator on failure. Keep privileged keys on a backend. The bundled example is static.

## Verify and deliver

Open the result offline in a browser. Check every slide at the target size for clipping and seam crossings. Test arrows, pause, resume, wraparound and the automatic interval. Include the file, screenshots and a short note on editing content and timing. State any untested hardware assumptions. If browser testing is unavailable, report that limitation.

Deploy only to a destination the user has authorized. Keep server addresses and machine-specific configuration outside the reusable skill.

Adapted for public use from n0v8v LLC’s Kiosk Builder by Robert Clausing.
