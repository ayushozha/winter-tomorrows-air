# Tomorrow’s Air

Take a brass submersible through three glowing reefs. Borrow tomorrow’s air to reach richer sunstones, then decide how to repay the loan.

[Open Tomorrow’s Air](https://winterlabs.srv1165436.hstgr.cloud/tomorrows-air/) · [Watch the 28-second film](https://winterlabs.srv1165436.hstgr.cloud/tomorrows-air/watch.html) · [Read the project notes](projects/tomorrows-air/README.md)

[![Tomorrow’s Air film poster](projects/tomorrows-air/poster.jpg)](https://winterlabs.srv1165436.hstgr.cloud/tomorrows-air/watch.html)

Built for [Borrowed Tomorrow](https://itch.io/jam/borrowed-tomorrow). OpenAI Codex developed the project and tests at Ayush Ojha’s request. See the [full credits and limitations](projects/tomorrows-air/README.md) for the methods, data and tools used.

## Run locally

Use Node.js 22 or newer and Python 3.12 from the repository root. The browser build uses Node's built-in modules.

```sh
npm test
npm run build
npm start
```

Open [the local app](http://127.0.0.1:8090/tomorrows-air/). The server binds to loopback. The film streams from Winter Labs.

## Browser checks

In a Python virtual environment, run these commands after the build. The test starts its own server for desktop and mobile checks.

```sh
python -m pip install -r test/requirements.txt
python -m playwright install chromium
python test/flows.py tomorrows-air
```

To test the hosted app and film playback, run `python test/flows.py tomorrows-air --url https://winterlabs.srv1165436.hstgr.cloud --video`.

## Source and film

The [application source](projects/tomorrows-air/) matches the [deployed project snapshot](https://github.com/ayushozha/winter-labs-2026/tree/e4ce2bdbb61de1b450b9da66c7745ae46ec7f23d/projects/tomorrows-air/) byte for byte. The per-project build and test runner are adapted for this repository.

The [Motion Studio composition](https://github.com/ayushozha/winter-labs-2026/tree/e4ce2bdbb61de1b450b9da66c7745ae46ec7f23d/motion/tomorrows-air) includes the creative brief and render checks. [Download the MP4](https://winterlabs.srv1165436.hstgr.cloud/films/tomorrows-air.mp4). The film’s SHA-256 digest is `63adf5d2383950dfc54a201b9ae2c38815ee6fd867f482bf1958858319037099`.
