# FlowCircuit

![FlowCircuit hero](assets/hero.png)

<p align="center"><img src="assets/logo.png" width="96" alt="FlowCircuit logo"></p>

**Free · MIT · one HTML file · zero network calls · works offline**

**FlowCircuit** is a local-first workflow automation studio. Design node-based automations on a drag-and-drop canvas, wire steps together, rehearse error handling, and run deterministic local simulations — all in one HTML file, with no account, no server and no network calls.

> **Local-first & private by design.** One standalone `index.html`, no build step, no account, no analytics, no network requests. Your data never leaves your browser unless you export it yourself.

## What's new in v2 — Pro tools

The most common complaints about visual automation builders are now fixed locally:

- **Workflow validation with a health score (0–100)** — cycle detection (a loop would hang a real engine), orphan nodes, missing trigger, duplicate labels, unknown `{{variables}}`, and a hard warning when a node config looks like it contains a secret.
- **Undo / redo for every edit** (`Ctrl/⌘+Z` / `Ctrl/⌘+Y`) via a debounced snapshot watcher — delete a node by accident and get it back.
- **True/false branch labels** on Condition edges, per-connection removal (no more "clear all or nothing"), and node duplication.
- **Pinned test payloads** — store sample JSON per workflow and preview how `{{payload.*}}` expressions resolve in every node before running.
- **Canvas zoom + fit**, so large flows stay navigable.
- **Cron preview** — paste `0 8 * * 1-5` and see the next five run times (lists, ranges and `/steps` supported). Preview only: a browser tab cannot fire schedules while closed.
- **Portable export** — single-workflow JSON plus a **Mermaid diagram** you can paste into docs or issues. No lock-in.

## What's new in v3 — Execution engine

The simulation now actually moves data through the graph:

- **Real local dataflow** — the pinned payload enters at the trigger and flows node to node. A node runs only when an incoming edge is active; joins run when any branch reaches them.
- **Conditions that route** — a Condition evaluates a safe expression (`amount > 100 and plan == "pro"`, `lower(email) contains "@"`) and activates only its **true** or **false** labelled edges; downstream of the other branch is visibly skipped. No `eval`, ever: a small hand-written parser allows comparisons, arithmetic, `contains/startsWith/endsWith`, and `lower/upper/trim/len/round/abs/number/string/default`.
- **Transforms that assign** — one `key = expression` per line (e.g. `total = price * qty`), with nested paths (`customer.tier = "gold"`).
- **Action records** — Send Email / Notify / Database / HTTP / Code steps render their config with live data and are recorded locally (method, URL, modelled status). Nothing is sent; the final data object and every action are shown after the run.
- **Flaky-step rehearsal** — `failTimes=1` fails the first attempt then recovers within the node's retry budget; `fail` still always fails. Delay nodes parse `500ms` / `2s` / `1m` (playback capped so the UI stays snappy).
- **Batch runs + run reports** — run an array payload (or 5 derived items) and download the run report as JSON or per-step CSV.
- **Expression tester**, online/offline indicator (the app makes zero network calls either way), and local-storage usage.
- **Hardened import** — imported JSON is sanitised (ids de-duplicated and made attribute-safe, coordinates/retries clamped, dangling links dropped) instead of trusted blindly. Cron preview now follows standard DOM/DOW either-match semantics, zoom-aware dragging is fixed, and the editor fits small phones (16px inputs, 42px targets, stacked fields).

## Quick start

1. Download or clone this repository.
2. Open `index.html` in any modern browser — double-clicking the file works (`file://`), or serve the folder with any static host.
3. That's it. Sample data is seeded on first launch so you can explore immediately; delete it and make it yours.

Optional local server (nicer URLs, same app):

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Features

- Workflow library with search, status filter, sorting, tags, duplicate, pause/activate and undoable delete
- Visual canvas: 10 node types (Trigger, HTTP Request, Transform, Condition, Send Email, Database, Delay, Webhook, Code, Notify), drag to arrange, arrow-key nudging, click-to-connect and auto-connect
- Node inspector: label, configuration, retries (0–3) and continue-on-error
- Deterministic run simulation with topological ordering, live log, per-node state colours and a run history
- Error rehearsal: put the word `fail` in a node config to simulate a failure and watch retries kick in
- Global variables referenced as `{{name}}` in any node configuration
- Three starter templates (lead capture, invoice reminder, data sync)
- Statistics: workflows, active count, total runs, success rate, node count
- Import/export of the full workspace as validated JSON; everything persists in `localStorage`
- Light/dark theme, keyboard shortcuts, responsive layout and accessible labels/focus states

- **v3:** see “What's new in v3” above
- **v2 Pro tools:** validation + health score, undo/redo, branch labels, pinned payloads, zoom/fit, cron preview, Mermaid + single-workflow export

## Usage guide

### 1. Create or pick a workflow

Use **New workflow** (`N`), a template, or click an existing card. Search with `/`, filter by status, sort by name/runs/recency.

### 2. Build the flow

Click palette items to add nodes, drag them into place, then **Auto-connect in order** or use **Connect from selected…** and click a target node.

### 3. Configure each step

Select a node and edit it in the inspector. Reference global variables with `{{email}}`. Set retries and continue-on-error where a step is allowed to fail.

### 4. Run the simulation

Press **Run simulation** (`R`). Steps execute in dependency order, the log streams each result, and the run is recorded in history and statistics.

### 5. Rehearse failures

Add `fail` to a node's configuration, run again, and verify retries / stop-vs-continue behaviour before you ever wire the real thing.

### 6. Back up or share

**Export** downloads the workspace JSON; **Import** validates and restores it (with confirmation).

## Keyboard shortcuts

| Key | Action |
|---|---|
| `/` | Focus workflow search |
| `N` | New workflow |
| `R` | Run simulation |
| `Ctrl/⌘+S` | Save now |
| `Ctrl/⌘+E` | Export JSON |
| `?` | Shortcut help |
| `Arrow keys` | Nudge selected node (Shift = bigger step) |

Shortcuts are ignored while typing in a field.

## How it works

- **Single file:** markup, styles and logic live in `index.html` (vanilla HTML/CSS/JS, zero dependencies), so it works offline and is trivial to audit or fork.
- **Persistence:** state is saved to `localStorage` on every change and restored on reload. `{ workflows[], runs[], vars{}, selectedId, theme }` under the `flowcircuit.v1` localStorage key. Each workflow holds `nodes[]` (type, label, config, retries, position) and `links[]` (source→target id pairs).
- **Import/export:** Export downloads a versioned JSON envelope (`{ app, version, exportedAt, data }`); Import validates the shape, asks for confirmation, and only then replaces local data. Imported text is always HTML-escaped before rendering.
- **Accessibility:** skip link, labelled controls, visible focus rings, `aria-live` announcements for logs/toasts, keyboard-operable cards, `prefers-reduced-motion` support, and a layout that collapses gracefully on phones.
- **Theming:** light/dark toggle, persisted with the rest of your state.

## Privacy & safety

- No network calls, trackers, fonts or CDNs — view source and verify.
- Nothing you type is transmitted anywhere; exports are files you control.
- Read [docs/PARITY_AND_LIMITS.md](docs/PARITY_AND_LIMITS.md) before relying on this for anything real: it states plainly what a browser-only tool cannot do and what a real backend adds.

## Testing

```bash
node tests/test.mjs
```

The test suite checks that the app file, documentation, licence and logo exist, that key features and safety copy are present, that no external resources are referenced, and that the inline script parses as valid JavaScript.

## Project structure

```
index.html                  the whole application
assets/logo.svg             original logo artwork (SVG)
assets/logo.png             logo, 512×512
assets/hero.png             hero artwork, 1600×900
assets/social-preview.png   social preview, 1280×640
docs/PARITY_AND_LIMITS.md   honest capability comparison and limits
tests/test.mjs              dependency-free Node test suite
LICENSE                     MIT
```

## Architecture & security model (masterclass)

- **One file, zero dependencies.** Markup, styles and logic live in `index.html` (vanilla HTML/CSS/JS). No build step, no CDN, no fonts, no analytics — open it from `file://` or any static host and it works offline. View-source is the full audit.
- **State & persistence.** All state lives in `localStorage` under a versioned key and is saved on every change. Export produces a versioned JSON envelope (`{ app, version, exportedAt, data }`); Import validates the shape, asks for confirmation, and only then replaces local data.
- **Injection safety.** Every user-typed string is HTML-escaped before rendering (`esc()`), there is no `eval()`, no `innerHTML` with unescaped data, and no network API is called anywhere in the file — the test suite enforces all three.
- **Secrets hygiene.** `localStorage` is plain text. This tool warns where secret-looking input is detected, masks sensitive values by default where applicable, and never asks for real credentials. Treat exports as sensitive files.
- **Accessibility.** Skip link, labelled controls, visible focus rings, `aria-live` announcements, keyboard shortcuts that yield while typing, `prefers-reduced-motion` support, and a layout that collapses gracefully on phones. Light/dark theme is persisted.
- **Deterministic simulation.** Outcomes are rules in the page (documented triggers such as a failing step), not randomness — so a rehearsal is reproducible and teachable.

## Testing strategy

```bash
node tests/test.mjs
```

The dependency-free suite checks: required files exist; the page is responsive, accessible and shortcut-wired; **no external resources and no `eval()`**; the inline script parses; the README and parity doc are substantive and honest; the MIT licence is present; the logo/hero/social artwork exists as valid PNGs with the right dimensions; and — since v2 — it **extracts the pure-logic core** (`/*PRO-CORE-START*/ … /*PRO-CORE-END*/`) and unit-tests it directly (validation, money math, gates, diffs), so core rules are verified without a browser.

## Troubleshooting

| Symptom | Fix |
|---|---|
| My data disappeared | Site data was cleared or you opened a different browser/profile. Restore from your last Export JSON. |
| Import says "invalid shape" | The file is not an export from this app (or was edited). Re-export from the source browser. |
| Keyboard shortcuts do nothing | You are typing in a field — shortcuts intentionally yield. Click outside the field first. |
| Something looks stale after an update | Hard-refresh once; state is versioned and migrated or re-seeded safely. |
| I need this to do the real thing | Read [docs/PARITY_AND_LIMITS.md](docs/PARITY_AND_LIMITS.md) — it states exactly what a real backend adds and when to use one. |

## FAQ

**Is it really free?** Yes — MIT licence, no account, no paid tier, no telemetry. Fork it, ship it, sell services around it.

**Does it phone home?** No. There are no network calls in the file; the test suite fails if an external resource sneaks in.

**Can I host it for my team?** Any static host works (GitHub Pages, Netlify, a plain web server). Remember each visitor gets their own local data — there is no shared backend or sync.

**Why simulate instead of integrating?** Rehearsal is the product: learn the workflow, states and failure modes with zero setup, zero cost and zero risk, then graduate to a real backend knowing exactly what you need.

## Roadmap

- Execution timeline chart (per-node durations)
- Sub-workflow / call-another-workflow node
- Import from Mermaid diagram text

- Execution timeline chart

## Contributing

Issues and pull requests are welcome. Please keep the zero-dependency, single-file, local-first constraints: no build step, no external requests, no tracking, and honest simulation labelling wherever behaviour is modelled rather than real.

## Licence

[MIT](LICENSE) — free to use, modify and distribute, including commercially, with the copyright notice preserved.
