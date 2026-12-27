# Tomorrow’s Air

[Play in a browser](https://winterlabs.srv1165436.hstgr.cloud/tomorrows-air/) · [Watch the smaller tank](https://winterlabs.srv1165436.hstgr.cloud/tomorrows-air/watch.html) · [Borrowed Tomorrow](https://itch.io/jam/borrowed-tomorrow)

The lighthouse needs 25 sunstones. Take a brass submersible into Kelp Hollow, Sunken Arch and Lantern Trench. At every fork choose one of the two glowing crystal beds. The number before “air” is the cost. The number after “+” is the reward.

## What you borrow

A normal tank holds six units. In the first two dives you can take three from tomorrow’s supply. The extra air makes a longer, richer route possible immediately. At the bell, keep your stones and start tomorrow with only three air, or trade three sunstones to restore the full tank. The choice changes which routes are affordable on the next dive.

For example, the costly route through Kelp Hollow yields fourteen stones and needs nine air. Borrowing opens it. Taking the smaller tank then makes the richer first fork of Sunken Arch inaccessible until you borrow again. Playing conservatively can still light the beacon. A perfect expedition returns with 34 stones.

## Controls and accessibility

Tap a glowing route or press **1** for upper or left, **2** for lower or right. Press **B** to borrow, **Z** to undo within the current dive and **?** on screen for instructions or restart. At the bell you can rethink the most recent fork. Leaving the dive commits those decisions. The game reserves one air for each remaining fork so every legal route can make it home. Orange circles indicate a route that needs more air.

The game works in current desktop and mobile browsers. It runs locally, without a network service or account. Decorative bobbing and travel animations stop under reduced motion. The speaker toggles short synthetic sounds. There is no saved progress after closing the page. The air and diving rules are fictional.

## Reproduce

The browser loads `index.html`, `air.css`, `current.js`, `ocean.js`, `dive.js` and local assets. Run `python -m http.server 8090 --bind 127.0.0.1` here and visit [the local lagoon](http://127.0.0.1:8090). Run `node --test current.test.mjs` with Node.js 22 or later. The exhaustive test traverses legal borrow, route and repayment choices, verifies a reachable continuation at each fork and computes the maximum return.

In the Winter Labs collection, use `npm run build` and `python test/flows.py tomorrows-air` with Playwright Chromium installed. The desktop and phone exercises test blocked routes, both repayments, undo, restart, the lighthouse ending and a shortfall.

## Credits and AI disclosure

A new game made December 27, 2026 for Borrowed Tomorrow. At Ayush Ojha’s request, OpenAI Codex designed and implemented the route model, balancing, browser controls, tests, copy, effects and trailer. OpenAI ImageGen supplied the concept, reef painting, submersible, chamber, bubble and gemstone artwork. Source Serif 4 is a pre-existing Fontsource typeface distributed with the SIL Open Font License.

The separate film uses [Motion Studio](https://github.com/sarupurisailalith/motion-studio), an existing Winter Labs camera and the shipped route renderer. The sound effects are synthesized. No music or voice recording is used. The trailer follows one borrowing decision through the next dive. The shared browser test harness and camera are outside the playable ZIP.
