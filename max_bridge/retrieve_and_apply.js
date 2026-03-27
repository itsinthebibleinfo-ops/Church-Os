// ============================================================================
// retrieve_and_apply.js  — AI Preset Engine  — Production v3
// ============================================================================
//
// ARCHITECTURE RULE: This JS never calls LiveAPI.set().
// It ONLY resolves LOM paths and emits path/set messages to outlet 0.
// A native [live.object] in the patch performs all actual parameter writes.
//
// WHY: JS LiveAPI.set() silently fails in Ableton 11/12 + Max 8.5+ due to
// an internal threading issue. Native [live.object] does not have this bug.
//
// OUTLET PROTOCOL:
//   outlet 0 — control messages routed by [route path set done error]:
//     path  <lom_path>           positions [live.object]
//     set   value <float>        writes value via [live.object]
//     done  <device> <ok> <fail> completion signal
//     error <code> <detail>      failure signal
//   outlet 1 — debug strings to [print DEBUG:]
//
// REQUIRED PATCH WIRING:
//   [live.thisdevice] outlet 0 -> [js] inlet 0
//   [js] outlet 0 -> [route path set done error]
//     route outlet 0 (path)  -> [prepend path]  -> [live.object]
//     route outlet 1 (set)   -> [prepend set]   -> [live.object]
//     route outlet 2 (done)  -> [print STATUS:]
//     route outlet 3 (error) -> [print ERROR:]
//   [live.object] outlet 0   -> [print LIVE.OBJ:]
//   [js] outlet 1            -> [print DEBUG:]
//
// INLET MESSAGES:
//   bang                     list devices on track (fires on live.thisdevice init)
//   dump [DeviceName]        enumerate all params for a device
//   test                     emit one path+set for first instrument param
//   apply_json <json>        apply preset from JSON string
//   dictionary <dict_name>   apply from Max dict (handles results[] wrapper)
// ============================================================================

autowatch = 1;
inlets    = 1;
outlets   = 2;

// Ensure Max sees the correct outlet count even if the JS object was created earlier
if (typeof this !== "undefined") {
    this.inlets = 1;
    this.outlets = 2;
}

var VERSION = "v4.1";
var DEBUG   = true;

// ============================================================================
//  GLOBAL STATE
// ============================================================================
var last_preset_data = null;  // Stores the last generated preset for Apply button
var applied_params = [];     // For parameter verification


// ============================================================================
//  LOGGING
// ============================================================================
function sendOutlet(idx /*number*/, ...args) {
    if (typeof outlet !== "function") {
        post("[AI-Preset] ERROR: outlet() not defined (JS object not initialized)\n");
        return;
    }
    if (typeof outlets !== "number" || outlets <= 0) {
        post("[AI-Preset] ERROR: invalid outlets=" + outlets + " (cannot send)\n");
        return;
    }
    if (idx < 0 || idx >= outlets) {
        post("[AI-Preset] ERROR: bad outlet index " + idx + " (outlets=" + outlets + ")\n");
        return;
    }
    try {
        outlet(idx, ...args);
    } catch (e) {
        post("[AI-Preset] ERROR: outlet(" + idx + ") threw: " + e.message + "\n");
    }
}

function log(msg) {
    post("[AI-Preset] " + msg + "\n");
    sendOutlet(1, msg);
}

function loadbang() {
    // Ensure the JS object has the correct number of outlets for routing
    outlets = 2;
    if (typeof this !== 'undefined') this.outlets = 2;

    post("[AI-Preset] loadbang - outlets=" + outlets + " inlets=" + inlets + "\n");
    post("[AI-Preset] this.outlets=" + (typeof this !== 'undefined' ? this.outlets : 'n/a') + "\n");

    // Diagnose where the patch is being loaded from
    try {
        if (this && this.patcher && this.patcher.filepath) {
            post("[AI-Preset] patcher file: " + this.patcher.filepath + "\n");
        }
    } catch (e) {
        post("[AI-Preset] patcher file unknown\n");
    }
}

function err(code, detail) {
    log("ERROR [" + code + "] " + detail);
    sendOutlet(0, "error", code, detail);
}


// ============================================================================
//  LIVEAPI SAFE WRAPPER
//  CRITICAL: first arg to LiveAPI constructor MUST be callback or null.
//  new LiveAPI("path") silently produces id=0 (dead object).
// ============================================================================
function make_api(path) {
    var api;
    try {
        api = new LiveAPI(null, path);
    } catch(e) {
        log("LiveAPI constructor threw for path '" + path + "': " + e.message);
        return null;
    }
    if (!api || api.id == 0) {
        return null;
    }
    return api;
}

function api_get(api, prop) {
    try {
        var v = api.get(prop);
        return (v !== null && v !== undefined) ? v.toString() : "";
    } catch(e) {
        return "";
    }
}


// ============================================================================
//  PARAMETER NAME MAP - EXPANDED FOR MULTIPLE DEVICES
//  Keys = preset schema field names. Values = exact Ableton LOM parameter names.
//  To discover exact names: send "dump <DeviceName>" and read Max Console.
// ============================================================================
var NAME_MAP = {
    // Wavetable
    "filter_cutoff":    "Filter 1 Freq",
    "filter_resonance": "Filter 1 Res",
    "filter_type":      "Filter 1 Type",
    "attack_ms":        "Amp Attack",
    "decay_ms":         "Amp Decay",
    "sustain":          "Amp Sustain",
    "release_ms":       "Amp Release",
    "detune":           "Osc 1 Detune",
    "osc1_position":    "Osc 1 Pos",
    "osc1_level":       "Osc 1 Level",
    "osc2_position":    "Osc 2 Pos",
    "osc2_level":       "Osc 2 Level",
    "sub_level":        "Sub Level",
    "noise_level":      "Noise Level",
    "unison_voices":    "Osc 1 Voices",
    "unison_amount":    "Unison Amount",
    "lfo1_rate":        "LFO 1 S. Rate",
    "lfo1_amount":      "LFO 1 Amount",
    "reverb_amount":    "Reverb Amount",
    "delay_amount":     "Delay Amount",
    "chorus_amount":    "Chorus Amount",
    "master_volume":    "Master Volume",
    "osc_level":        "Osc 1 Level",

    // Analog
    "ana_filter_cutoff":"F1 Freq",
    "ana_attack":       "Amp1 Attack",
    "ana_decay":        "Amp1 Decay",
    "ana_sustain":      "Amp1 Sustain",
    "ana_release":      "Amp1 Release",
    "ana_osc1_wave":    "Osc1 Wave",
    "ana_osc1_oct":     "Osc1 Oct",
    "ana_osc1_semi":    "Osc1 Semi",
    "ana_osc1_detune":  "Osc1 Detune",
    "ana_osc2_wave":    "Osc2 Wave",
    "ana_osc2_oct":     "Osc2 Oct",
    "ana_osc2_semi":    "Osc2 Semi",
    "ana_osc2_detune":  "Osc2 Detune",
    "ana_noise":        "Noise",
    "ana_lfo1_rate":    "LFO1 Rate",
    "ana_lfo1_amount":  "LFO1 Amount",

    // Operator
    "op_filter_freq":   "Filter Freq",
    "op_filter_res":    "Filter Res",
    "op_attack":        "Amp Attack",
    "op_decay":         "Amp Decay",
    "op_sustain":       "Amp Sustain",
    "op_release":       "Amp Release",
    "op_alg":           "Algorithm",
    "op_ratio1":        "Ratio 1",
    "op_ratio2":        "Ratio 2",
    "op_ratio3":        "Ratio 3",
    "op_ratio4":        "Ratio 4",
    "op_level1":        "Level 1",
    "op_level2":        "Level 2",
    "op_level3":        "Level 3",
    "op_level4":        "Level 4",

    // Simpler/Sampler
    "simp_filter_freq": "Filter Freq",
    "simp_filter_res":  "Filter Res",
    "simp_attack":      "Amp Attack",
    "simp_decay":       "Amp Decay",
    "simp_sustain":     "Amp Sustain",
    "simp_release":     "Amp Release",
    "simp_start":       "Start",
    "simp_length":      "Length",
    "simp_loop":        "Loop",

    // Drift
    "drift_filter":     "Filter",
    "drift_attack":     "Attack",
    "drift_decay":      "Decay",
    "drift_sustain":    "Sustain",
    "drift_release":    "Release",
    "drift_grain_size": "Grain Size",
    "drift_density":    "Density",
    "drift_pitch":      "Pitch"
};


// Per-device priority lists for visually/audibly obvious test parameters
var DEVICE_TARGETS = {
    "Analog":    ["F1 Freq", "Filter 1 Freq", "Filter Freq", "Amp1 Attack", "Amp1 Decay"],
    "Wavetable": ["Filter 1 Freq", "Filter Freq", "Osc 1 Pos", "Osc1 Shape", "Amp Attack"],
    "Operator":  ["Filter Freq", "Filter 1 Freq", "Amp Attack", "Amp Decay"],
    "Drift":     ["Filter", "Attack", "Decay"],
    "Simpler":   ["Filter Freq", "Filter", "Amp Attack"],
    "Sampler":   ["Filter Freq", "Filter", "Amp Attack"]
};


// ============================================================================
//  TRACK RESOLUTION
// ============================================================================
function get_track_path() {
    var dev = make_api("this_device");
    if (!dev) {
        err("NO_DEVICE", "Cannot resolve this_device. Is [live.thisdevice] wired to JS inlet?");
        return null;
    }
    var fp = dev.unquotedpath;
    log("this_device path: " + fp);

    var parts = fp.split(" ");
    var result = [];
    for (var i = 0; i < parts.length; i++) {
        if (parts[i] === "devices") break;
        result.push(parts[i]);
    }
    if (result.length === 0) {
        err("BAD_PATH", "Could not parse track path from: " + fp);
        return null;
    }
    var tp = result.join(" ");
    log("Track path: " + tp);
    return tp;
}


// ============================================================================
//  DEVICE DISCOVERY - IMPROVED
// ============================================================================
function find_device_path(track_path, name) {
    var track = make_api(track_path);
    if (!track) {
        err("BAD_TRACK", "Cannot resolve track: " + track_path);
        return null;
    }

    var count = 0;
    try {
        count = track.getcount("devices");
    } catch(e) {
        var raw = api_get(track, "devices").split(" ");
        for (var t = 0; t < raw.length; t++) {
            if (raw[t] === "id") count++;
        }
    }
    log("Devices on track: " + count);

    // First pass: exact match
    for (var d = 0; d < count; d++) {
        var dp = track_path + " devices " + d;
        var da = make_api(dp);
        if (!da) continue;
        var cls = api_get(da, "class_display_name");
        var nm  = api_get(da, "name");
        log("  [" + d + "] class=" + cls + " name=" + nm);
        if (nm === name || cls === name) {
            log("  -> EXACT MATCH at: " + dp);
            return dp;
        }
    }

    // Second pass: fuzzy match (case-insensitive, substring)
    var name_lower = name.toLowerCase();
    for (var d = 0; d < count; d++) {
        var dp = track_path + " devices " + d;
        var da = make_api(dp);
        if (!da) continue;
        var cls = api_get(da, "class_display_name");
        var nm  = api_get(da, "name");
        if (nm && nm.toLowerCase().indexOf(name_lower) !== -1) {
            log("  -> FUZZY NAME MATCH: '" + nm + "' contains '" + name + "' at: " + dp);
            return dp;
        }
        if (cls && cls.toLowerCase().indexOf(name_lower) !== -1) {
            log("  -> FUZZY CLASS MATCH: '" + cls + "' contains '" + name + "' at: " + dp);
            return dp;
        }
    }

    // Third pass: instrument devices (if name is generic like "instrument")
    if (name_lower === "instrument" || name_lower === "synth") {
        for (var d = 0; d < count; d++) {
            var dp = track_path + " devices " + d;
            var da = make_api(dp);
            if (!da) continue;
            var cls = api_get(da, "class_display_name");
            if (is_instrument_device(cls)) {
                log("  -> INSTRUMENT MATCH: '" + cls + "' at: " + dp);
                return dp;
            }
        }
    }

    err("DEVICE_NOT_FOUND", "Device '" + name + "' not found. Available devices: check Max console. Ensure Max device is on same track as instrument.");
    return null;
}

function is_instrument_device(class_name) {
    var instruments = ["Wavetable", "Analog", "Operator", "Drift", "Simpler", "Sampler", "Collision", "Impulse"];
    return instruments.indexOf(class_name) !== -1;
}


// ============================================================================
//  PARAMETER ENUMERATION
// ============================================================================
function build_params(dev_path) {
    var dev = make_api(dev_path);
    if (!dev) {
        err("BAD_DEV_PATH", dev_path);
        return {};
    }

    var count = 0;
    try {
        count = dev.getcount("parameters");
    } catch(e) {
        var raw = api_get(dev, "parameters").split(" ");
        for (var t = 0; t < raw.length; t++) {
            if (raw[t] === "id") count++;
        }
    }
    log("Parameter count: " + count);

    if (count === 0) {
        err("NO_PARAMS", "Device at " + dev_path + " has 0 parameters. Wrong device?");
        return {};
    }

    var map = {};
    for (var p = 0; p < count; p++) {
        var pp = dev_path + " parameters " + p;
        var pa = make_api(pp);
        if (!pa) continue;
        var pname = api_get(pa, "name");
        if (!pname) continue;
        map[pname] = {
            path: pp,
            min:  parseFloat(api_get(pa, "min"))   || 0,
            max:  parseFloat(api_get(pa, "max"))   || 1,
            val:  parseFloat(api_get(pa, "value")) || 0,
            idx:  p
        };
    }
    return map;
}


// ============================================================================
//  CORE: emit path + set to outlet 0
//  [live.object] in the patch does the actual write — never JS.
// ============================================================================
function apply_via_outlet(data) {
    if (!data || typeof data !== "object") {
        err("BAD_DATA", "Expected object, got: " + typeof data);
        return;
    }

    var chain  = data.device_chain;
    var params = data.parameters;

    if (!chain || !Array.isArray(chain) || chain.length === 0) {
        err("NO_CHAIN", "data.device_chain is missing or empty");
        return;
    }
    if (!params || typeof params !== "object") {
        err("NO_PARAMS_KEY", "data.parameters is missing");
        return;
    }

    var tp = get_track_path();
    if (!tp) return;

    for (var di = 0; di < chain.length; di++) {
        var dev_name = chain[di];
        log("=== Applying to: " + dev_name + " ===");

        var dev_path = find_device_path(tp, dev_name);
        if (!dev_path) continue;

        var pmap = build_params(dev_path);
        var map_size = 0;
        for (var k in pmap) { if (pmap.hasOwnProperty(k)) map_size++; }
        if (map_size === 0) {
            err("EMPTY_MAP", "Parameter map is empty for " + dev_name);
            continue;
        }

        var dev_params = params[dev_name];
        if (!dev_params || typeof dev_params !== "object") {
            err("NO_DEV_PARAMS", "No parameter block for '" + dev_name + "' in JSON");
            continue;
        }

        var ok = 0, fail = 0;

        for (var fname in dev_params) {
            if (!dev_params.hasOwnProperty(fname)) continue;

            var raw_val = dev_params[fname];
            var val     = parseFloat(raw_val);
            if (isNaN(val)) {
                log("  SKIP non-numeric: " + fname + " = " + raw_val);
                fail++;
                continue;
            }

            var lom_name = NAME_MAP[fname] || fname;
            var pinfo    = pmap[lom_name];

            if (!pinfo) {
                log("  MISS: '" + fname + "' -> '" + lom_name + "' not in device");
                fail++;
                continue;
            }

            var clamped = Math.max(pinfo.min, Math.min(pinfo.max, val));
            log("  SET: " + lom_name + " = " + clamped + " [range " + pinfo.min + "-" + pinfo.max + "]");

            // *** NEVER call LiveAPI.set() here — emit to [live.object] via outlet ***
            log("APPLY PATH: " + pinfo.path + " VALUE: " + clamped);
            outlet(0, "path", pinfo.path);
            outlet(0, "value", clamped);

            // Store for verification
            applied_params.push({
                path: pinfo.path,
                expected: clamped,
                name: lom_name
            });

            ok++;
        }

        log("=== " + dev_name + ": " + ok + " set, " + fail + " missed ===");

        // Verification after short delay
        if (applied_params.length > 0) {
            log("Scheduling verification in 100ms...");
            var verify_data = {
                device: dev_name,
                params: applied_params.slice()  // copy
            };
            // Use Max Task for delayed verification (setTimeout doesn't exist in Max JS)
            var t = new Task(verify_params, this, verify_data);
            t.schedule(250);
        }

        outlet(0, "done", dev_name, ok, fail);
    }
}


// ============================================================================
//  PARAMETER VERIFICATION
// ============================================================================
function verify_params(data) {
    log("=== VERIFYING PARAMETERS ===");
    var device = data.device;
    var params = data.params;
    var verified = 0, failed = 0;

    for (var i = 0; i < params.length; i++) {
        var p = params[i];
        var api = make_api(p.path);
        if (!api) {
            log("  VERIFY FAIL: Cannot access " + p.path);
            failed++;
            continue;
        }
        var actual = parseFloat(api_get(api, "value"));
        var expected = p.expected;
        var diff = Math.abs(actual - expected);

        if (diff < 0.001) {  // Allow small floating point differences
            log("  ✓ " + p.name + ": " + actual.toFixed(3) + " (expected " + expected.toFixed(3) + ")");
            verified++;
        } else {
            log("  ✗ " + p.name + ": " + actual.toFixed(3) + " (expected " + expected.toFixed(3) + ") DIFF: " + diff.toFixed(6));
            failed++;
        }
    }

    log("=== VERIFICATION COMPLETE: " + verified + " OK, " + failed + " FAILED ===");
    outlet(0, "done", "verify", verified, failed);
}


// ============================================================================
//  BANG — fires when [live.thisdevice] bangs in (device ready / initialized)
// ============================================================================
function bang() {
    log("--- Device initialized (bang from live.thisdevice) ---");
    var tp = get_track_path();
    if (!tp) return;

    var track = make_api(tp);
    if (!track) return;
    log("Track: " + api_get(track, "name"));

    var count = 0;
    try { count = track.getcount("devices"); } catch(e) {}
    log("Devices: " + count);
    for (var d = 0; d < count; d++) {
        var dp = tp + " devices " + d;
        var da = make_api(dp);
        if (!da) continue;
        var cls = api_get(da, "class_display_name");
        var nm  = api_get(da, "name");
        log("  [" + d + "] " + cls + (nm !== cls ? " (" + nm + ")" : ""));
    }
}


// ============================================================================
//  GENERATE — called when user clicks a "generate" button / sends "generate"
//  Moves one knob on the first instrument found to confirm the pipeline works.
//  For full AI generation, use the prompt textedit + Send button.
// ============================================================================
function generate() {
    log("=== GENERATE (pipeline test) ===");
    log("For AI presets: type a prompt in the text field and click the Send button.");

    var tp = get_track_path();
    if (!tp) return;

    var track = make_api(tp);
    if (!track) return;

    var count = 0;
    try { count = track.getcount("devices"); } catch(e) {}

    for (var d = 0; d < count; d++) {
        var dp = tp + " devices " + d;
        var da = make_api(dp);
        if (!da) continue;

        var cls = api_get(da, "class_display_name");
        if (cls === "Wavetable" || cls === "Operator" || cls === "Analog" ||
            cls === "Drift"     || cls === "Simpler"  || cls === "Sampler") {

            var pm = build_params(dp);

            // Device-specific priority list first, then generic fallbacks
            var baseTargets = DEVICE_TARGETS[cls] || [];
            var genericTargets = ["F1 Freq", "Filter 1 Freq", "Filter Freq", "Osc1 Shape", "Osc 1 Pos", "Amp Attack"];
            var targets = baseTargets.concat(genericTargets);
            var target_info = null;
            var target_name = null;

            for (var ti = 0; ti < targets.length; ti++) {
                if (pm[targets[ti]]) {
                    target_info = pm[targets[ti]];
                    target_name = targets[ti];
                    break;
                }
            }

            if (!target_info) {
                for (var k in pm) {
                    if (pm.hasOwnProperty(k) && pm[k].max - pm[k].min > 100 && pm[k].idx > 0) {
                        target_info = pm[k];
                        target_name = k;
                        break;
                    }
                }
            }

            if (!target_info) {
                log("GENERATE FAILED: no suitable parameter found on " + cls);
                return;
            }

            var new_val = target_info.min + (target_info.max - target_info.min) * 0.75;
            if (Math.abs(new_val - target_info.val) < 1) {
                new_val = target_info.min + (target_info.max - target_info.min) * 0.25;
            }

            log("GENERATE: " + cls + " | '" + target_name + "' -> " + new_val + " (range " + target_info.min + "-" + target_info.max + ")");
            log("GENERATE: watch the knob in Ableton — it should visibly move.");
            outlet(0, "path", target_info.path);
            outlet(0, "set", "value", new_val);
            return;
        }
    }

    err("NO_INSTRUMENT", "No instrument found. Add Wavetable/Analog/Operator/etc to this track.");
}


// ============================================================================
//  MESSAGE ROUTING
// ============================================================================
function anything() {
    var args = arrayfromargs(messagename, arguments);
    var cmd  = args[0];

    if (cmd === "dump") {
        var dn = args.slice(1).join(" ") || "Wavetable";
        log("=== DUMP: " + dn + " ===");
        var tp = get_track_path();
        if (!tp) return;
        var dp = find_device_path(tp, dn);
        if (!dp) return;
        var pm    = build_params(dp);
        var names = [];
        for (var k in pm) { if (pm.hasOwnProperty(k)) names.push(k); }
        log("Total parameters: " + names.length);
        for (var i = 0; i < names.length; i++) {
            var n = names[i];
            var p = pm[n];
            log('  [' + i + '] "' + n + '" val=' + p.val + ' min=' + p.min + ' max=' + p.max);
        }
    }

    else if (cmd === "test") {
        log("=== TEST ===");
        var tp = get_track_path();
        if (!tp) return;
        var track = make_api(tp);
        if (!track) return;
        var count = 0;
        try { count = track.getcount("devices"); } catch(e) {}
        for (var d = 0; d < count; d++) {
            var dp = tp + " devices " + d;
            var da = make_api(dp);
            if (!da) continue;
            var cls = api_get(da, "class_display_name");
            if (cls === "Wavetable" || cls === "Operator" || cls === "Analog" ||
                cls === "Drift"     || cls === "Simpler"  || cls === "Sampler") {

                var pm = build_params(dp);

                // Device-specific priority list first, then generic fallbacks
                var baseTargets = DEVICE_TARGETS[cls] || [];
                var genericTargets = ["F1 Freq", "Filter 1 Freq", "Filter Freq", "Osc1 Shape", "Osc 1 Pos", "Amp Attack"];
                var targets = baseTargets.concat(genericTargets);
                var target_info = null;
                var target_name = null;

                for (var ti = 0; ti < targets.length; ti++) {
                    if (pm[targets[ti]]) {
                        target_info = pm[targets[ti]];
                        target_name = targets[ti];
                        break;
                    }
                }

                if (!target_info) {
                    for (var k in pm) {
                        if (pm.hasOwnProperty(k) && pm[k].max - pm[k].min > 100 && pm[k].idx > 0) {
                            target_info = pm[k];
                            target_name = k;
                            break;
                        }
                    }
                }

                if (!target_info) {
                    log("TEST FAILED: no suitable parameter found");
                    return;
                }

                var new_val = target_info.min + (target_info.max - target_info.min) * 0.75;
                if (Math.abs(new_val - target_info.val) < 1) {
                    new_val = target_info.min + (target_info.max - target_info.min) * 0.25;
                }

                log("TEST: " + cls + " | '" + target_name + "' -> " + new_val + " (range " + target_info.min + "-" + target_info.max + ")");
                log("TEST: watch the knob in Ableton — it should visibly move.");
                outlet(0, "path", target_info.path);
                outlet(0, "set", "value", new_val);
                return;
            }
        }
        err("NO_INSTRUMENT", "No instrument found on track (need Wavetable/Operator/Analog/Drift/Simpler)");
    }

    else if (cmd === "apply_json") {
        var json_str = args.slice(1).join(" ");
        log("=== APPLY JSON (" + json_str.length + " chars) ===");
        if (!json_str) { err("EMPTY_JSON", "apply_json received empty string"); return; }
        try {
            apply_via_outlet(JSON.parse(json_str));
        } catch(e) {
            err("JSON_PARSE", e.message + " | input[0:120]: " + json_str.substr(0, 120));
        }
    }

    else if (cmd === "apply") {
        log("=== APPLY STORED PRESET ===");
        if (!last_preset_data) {
            err("NO_PRESET", "No preset data available. Generate a preset first.");
            return;
        }
        apply_via_outlet(last_preset_data);
    }

    else if (cmd === "dictionary" || cmd === "dict") {
        var dict_name = args[1];
        log("=== DICT: " + dict_name + " ===");
        if (!dict_name) { err("NO_DICT_NAME", "Missing dict name argument"); return; }
        try {
            var d      = new Dict(dict_name);
            var raw    = d.stringify();
            log("Dict raw (first 200 chars): " + raw.substr(0, 200));
            var parsed = JSON.parse(raw);

            // Check if this is a pending preset from web UI
            if (parsed.preset !== undefined) {
                if (parsed.preset === null) {
                    log("No pending preset from web UI");
                    outlet(0, "done", "check", 0, 0);
                    return;
                }
                last_preset_data = parsed.preset;
                log("Pending preset loaded from web UI: " + JSON.stringify(last_preset_data.device_chain));
                outlet(0, "done", "check", 1, 0);
                return;
            }

            // Regular API response
            var data = (parsed.results && Array.isArray(parsed.results) && parsed.results.length > 0)
                       ? parsed.results[0]
                       : parsed;
            last_preset_data = data;  // Store for Apply button
            log("Preset stored for Apply. Device chain: " + JSON.stringify(data.device_chain));
            outlet(0, "done", "generate", 1, 0);  // Signal generation complete
        } catch(e) {
            err("DICT_ERROR", e.message);
        }
    }

    else {
        var full = args.join(" ");
        if (full && full.charAt(0) === "{") {
            log("=== RAW JSON ===");
            try {
                apply_via_outlet(JSON.parse(full));
            } catch(e) {
                err("JSON_PARSE", e.message);
            }
        } else {
            log("Unknown command: '" + cmd + "'");
            log("Valid: bang | dump [Device] | test | apply_json <json> | dict <name>");
        }
    }
}


// ============================================================================
//  STARTUP
// ============================================================================
// Use post() directly at load time — outlets don't exist yet.
post("[AI-Preset] ============================================\n");
post("[AI-Preset] retrieve_and_apply.js " + VERSION + " loaded\n");
post("[AI-Preset] Instrument fallback: Wavetable presets work on Analog too\n");
post("[AI-Preset] Commands: bang | test | dump Analog | dict <name>\n");
post("[AI-Preset] Web integration: Use CHECK button in Max to load presets from web UI\n");
post("[AI-Preset] ============================================\n");

// Ensure diagnostics run even if Max doesn't send loadbang automatically
if (typeof loadbang === "function") {
    loadbang();
}

