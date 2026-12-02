# Reelbeat

A mobile app that runs in the browser. Small food and lifestyle creators describe their video, pick a vibe, set the audio length, and get a beat-synced shot plan: hook options to A/B test, a shot list with camera moves and on-screen text timed to fit the audio exactly, captions, and hashtags.

**Live app:** https://rafaqatmuhammadaown537.github.io/reelbeat/

## Why it exists
Short-form creators waste most of their time deciding what to shoot, not shooting it. Reelbeat turns an idea plus an audio length into a concrete, time-boxed shot plan you can film from in one take. It is built mobile-first: on a phone it is an installable PWA that opens fullscreen and works offline; on a desktop it runs inside a phone emulator frame so anyone can try it without a phone.

## Features
- Beat-synced shot lists: shots are timed to fit the audio length exactly, shown as a beat map
- Two hook options per plan for A/B testing
- Camera move and on-screen text for every shot
- Three captions and a niche/broad hashtag mix per plan
- Save plans locally, open them later, export a plan as Markdown or all plans as JSON
- Share a plan as a link (the whole plan lives in the URL, nothing is uploaded)
- Works fully without any account or API key; optional connection to any OpenAI-compatible AI endpoint for AI-written plans (the key stays in the browser)
- Installable PWA with an offline app shell (service worker)

## Tech
Vanilla HTML, CSS and JavaScript. No frameworks, no build step, no tracking, no backend. Plans and settings live in localStorage on the user's device.

## Built with
An AI-assisted workflow: planned and reviewed with a small multi-model AI team (cloud and local models critiquing each other's output), then assembled and tested end to end in the browser. Free-tier tools only.
