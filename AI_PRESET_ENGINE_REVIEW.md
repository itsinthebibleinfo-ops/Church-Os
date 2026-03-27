# AI Preset Engine — Project Review

## What This Is
A Max for Live device that takes a text prompt (e.g. "warm ambient pad") and
automatically sets the knobs on an Ableton instrument (Wavetable, Analog, etc.)
using AI-generated parameter values from a FastAPI backend.

---

## Architecture

```
[Ableton Live]
  MIDI Track
    └── Instrument: Wavetable / Analog / etc.
    └── Max Audio Effect: AI_Preset_Engine.amxd
          │
          ├── [textedit] prompt input + [button] Send
          │       │
          │       ▼
          │   [t b b] → [sprintf {"prompt":"%s","top_k":3}]
          │               → [prepend body] → [maxurl] → HTTP POST
          │                                      │
          │                              [dict ai_response]
          │                                      │
          ├── [js retrieve_and_apply.js] ◄────────┘
          │       │
          │   outlet 0: [route path set done error]
          │       ├── path  → [prepend path] → [live.object]  ← MOVES KNOBS
          │       ├── set   → [prepend set]  → [live.object]
          │       ├── done  → [print STATUS:]
          │       └── error → [print ERROR:]
          │   outlet 1: [print DEBUG:]
          │
          └── [live.thisdevice] → [js] inlet  (fires on device ready)
```

---

## Backend

- **URL**: `https://ai-preset-engine.onrender.com/v2/generate`
- **Host**: Render (free tier — cold starts ~30-60s after inactivity)
- **Repo**: `https://github.com/itsinthebibleinfo-ops/ai-preset-engine`
- **Stack**: FastAPI + Python, static web UI at `/`
- **Endpoint**: `POST /v2/generate`
  - Request: `{"prompt": "warm ambient pad", "top_k": 3}`
  - Response: `{"results": [{"preset_name": "...", "device_chain": ["Wavetable"], "parameters": {"Wavetable": {"filter_cutoff": 2600, "attack_ms": 850, ...}}}]}`

---

## Key Files

### `max_bridge/retrieve_and_apply.js` (495 lines, Production v3)
The JS brain running inside the Max for Live device.

**Architecture rule**: NEVER calls `LiveAPI.set()` — this silently fails in
Ableton 11/12 + Max 8.5+ due to a threading bug. Instead, JS resolves LOM
paths and emits `path`/`set` messages to outlet 0. The native `[live.object]`
object in the patch does all actual parameter writes.

**Inlet commands**:
- `bang` — list all devices on the track (fires automatically on init)
- `dump Wavetable` — print ALL parameter names + ranges to Max Console
- `test` — move one knob on the first instrument found (proof of life)
- `test Filter 1 Freq 8000` — set a specific param by exact LOM name
- `generate` — same as test (alias for user convenience)
- `apply_json <json>` — apply a full preset from a JSON string
- `discover Wavetable` — output full parameter map as JSON
- `dictionary <dict_name>` — apply preset from a Max dict (used by HTTP pipeline)

**Parameter NAME_MAP** (schema field → Ableton LOM name):
```
filter_cutoff    → "Filter 1 Freq"
filter_resonance → "Filter 1 Res"
attack_ms        → "Amp Attack"
decay_ms         → "Amp Decay"
sustain          → "Amp Sustain"
release_ms       → "Amp Release"
detune           → "Osc 1 Detune"
osc1_position    → "Osc 1 Pos"
osc1_level       → "Osc 1 Level"
osc2_position    → "Osc 2 Pos"
osc2_level       → "Osc 2 Level"
sub_level        → "Sub Level"
noise_level      → "Noise Level"
unison_voices    → "Osc 1 Voices"
lfo1_rate        → "LFO 1 S. Rate"
lfo1_amount      → "LFO 1 Amount"
reverb_amount    → "Reverb Amount"
master_volume    → "Master Volume"
```

### `max_bridge/AI_Preset_Engine.amxd` / `.maxpat`
The Max for Live patch. Key objects:
- `[live.thisdevice]` — fires bang on device ready, wired to JS inlet
- `[js retrieve_and_apply.js]` — 2 outlets
- `[route path set done error]` — splits JS outlet 0
- `[live.object]` — native M4L object that performs parameter writes
- `[maxurl https://ai-preset-engine.onrender.com/v2/generate]` — HTTP
- `[loadbang]` → `[method post]` + `[type application/json]` → maxurl
- `[dict ai_response]` — stores HTTP response, feeds to JS as `dictionary ai_response`

---

## Current Status

**Working**:
- JS loads correctly (`[AI-Preset] v3.0 loaded` appears in Max Console)
- `live.thisdevice` fires and JS initializes with track/device info
- `generate` and `test` commands recognized and run
- HTTP pipeline to Render backend is wired correctly
- `apply_json` and `dictionary` handlers implemented with `results[0]` unwrapping

**Needs verification**:
- Knobs actually moving in Ableton when `test` or `generate` is clicked
  (requires: project saved with a name, only ONE instance of the device loaded)
- Full HTTP → AI → apply flow end-to-end

---

## Known Issues / Gotchas

1. **Project must be saved** — Max for Live throws "a project without a name
   is like a day without sunshine. fatal." if the Live Set is unsaved.
   Fix: Cmd+S, name the project, then reload the device.

2. **Only one instance** — if an old version of the device is also on the
   track, both JS engines run simultaneously and produce conflicting output.
   Delete all Max Audio Effect devices, then re-add only `AI_Preset_Engine.amxd`.

3. **Render cold start** — free tier sleeps after inactivity. First HTTP
   request after sleep takes 30-60 seconds. Subsequent requests are fast.

4. **`bad outlet index 1` during init** — cosmetic only. Happens because
   the `log()` function calls `outlet(1, msg)` before the JS object is fully
   instantiated. Fixed in current version with try/catch. Does not affect
   functionality.

5. **NAME_MAP for Wavetable** — parameter names in the NAME_MAP must exactly
   match what Ableton's LOM reports. Run `dump Wavetable` and check Max Console
   to verify names. The map currently targets Wavetable but also has entries
   for Analog (`ana_filter_cutoff`, `ana_attack`, `ana_release`).

---

## Deployed File Locations

| File | Path |
|------|------|
| JS engine | `~/Documents/Max 9/retrieve_and_apply.js` |
| JS engine (copy) | `~/Music/Ableton/User Library/Presets/Audio Effects/Max Audio Effect/retrieve_and_apply.js` |
| Max patch (.amxd) | `~/Music/Ableton/User Library/Presets/Audio Effects/Max Audio Effect/AI_Preset_Engine.amxd` |
| Max patch (.maxpat) | `~/Music/Ableton/User Library/Presets/Audio Effects/Max Audio Effect/AI_Preset_Engine.maxpat` |
| Source | `~/Desktop/ai-sound-design-engine/max_bridge/` |

---

## Test Checklist (run in order)

1. Save the Ableton project (Cmd+S)
2. Add `AI_Preset_Engine.amxd` to a MIDI track that has an instrument
3. Max Console should show `[AI-Preset] v3.0 loaded` and `[AI-Preset] --- Device initialized ---`
4. Click `test` message box → watch for a knob to move in Ableton
5. Click `dump Wavetable` (or `dump Analog`) → verify parameter names in Console
6. Type a prompt in the text field, click Send → wait up to 60s for Render cold start
7. Console should show `[AI-Preset] === DICT: ai_response ===` followed by param SET lines
8. Knobs should move
