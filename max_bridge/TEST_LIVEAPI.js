// ============================================================================
// TEST_LIVEAPI.js — Minimal LiveAPI test. Run this FIRST.
// ============================================================================
autowatch = 1;
inlets = 1;
outlets = 1;

post("\n========================================\n");
post("TEST_LIVEAPI.js loaded.\n");
post("Send bang or 'go' to test.\n");
post("========================================\n");

function bang() { test_liveapi(); }
function go()   { test_liveapi(); }

function test_liveapi() {

    // PHASE 1: this_device
    post("\nPHASE 1: this_device...\n");
    var this_dev = new LiveAPI(null, "this_device");
    if (!this_dev || this_dev.id == 0) {
        post("PHASE 1 FAILED: id=0. Make sure live.thisdevice is connected.\n");
        return;
    }
    post("  id=" + this_dev.id + " path=" + this_dev.unquotedpath + "\n");
    post("PHASE 1 PASSED.\n");

    // PHASE 2: parent track
    post("\nPHASE 2: parent track...\n");
    var parts = this_dev.unquotedpath.split(" ");
    var track_path = parts.slice(0, parts.indexOf("devices")).join(" ");
    post("  track_path=" + track_path + "\n");
    var track_api = new LiveAPI(null, track_path);
    post("  track id=" + track_api.id + " name=" + track_api.get("name") + "\n");
    post("PHASE 2 PASSED.\n");

    // PHASE 3: list devices
    post("\nPHASE 3: devices on track...\n");
    var num_devices = track_api.getcount("devices");
    post("  count=" + num_devices + "\n");
    var target_path = null;
    var target_name = null;
    for (var d = 0; d < num_devices; d++) {
        var dp = track_path + " devices " + d;
        var da = new LiveAPI(null, dp);
        var cn = "?"; var nm = "?";
        try { cn = da.get("class_display_name").toString(); } catch(e) {}
        try { nm = da.get("name").toString(); } catch(e) {}
        post("  [" + d + "] class=\"" + cn + "\" name=\"" + nm + "\"\n");
        if (!target_path && cn !== "AI Preset Engine" &&
            nm !== "AI Preset Engine" &&
            cn !== "Max Audio Effect" && cn !== "Max MIDI Effect") {
            target_path = dp;
            target_name = cn;
        }
    }
    if (!target_path) {
        post("PHASE 3 FAILED: no instrument found.\n");
        return;
    }
    post("  TARGET: " + target_name + " at " + target_path + "\n");
    post("PHASE 3 PASSED.\n");

    // PHASE 4: list first 30 params
    post("\nPHASE 4: parameters of " + target_name + "...\n");
    var target_api = new LiveAPI(null, target_path);
    var np = target_api.getcount("parameters");
    post("  param count=" + np + "\n");

    var best_path = null;
    var best_name = null;
    var best_min  = 0;
    var best_max  = 1;
    var best_val  = 0;

    var limit = Math.min(np, 30);
    for (var p = 0; p < limit; p++) {
        var pp = target_path + " parameters " + p;
        var pa = new LiveAPI(null, pp);
        if (!pa || pa.id == 0) continue;
        var pn = "?"; var pv = 0; var pmn = 0; var pmx = 1;
        try { pn  = pa.get("name").toString(); } catch(e) {}
        try { pv  = parseFloat(pa.get("value")); } catch(e) {}
        try { pmn = parseFloat(pa.get("min")); } catch(e) {}
        try { pmx = parseFloat(pa.get("max")); } catch(e) {}
        post("  [" + p + "] \"" + pn + "\" val=" + pv + " min=" + pmn + " max=" + pmx + "\n");
        if (!best_path && pmx - pmn > 1 && p > 0) {
            best_path = pp; best_name = pn;
            best_min = pmn; best_max = pmx; best_val = pv;
        }
    }
    post("PHASE 4 PASSED.\n");

    // PHASE 5: set a parameter
    if (!best_path) { post("PHASE 5 SKIPPED: no settable param.\n"); return; }
    post("\nPHASE 5: SETTING \"" + best_name + "\"...\n");
    var new_val = best_min + (best_max - best_min) * 0.75;
    if (Math.abs(new_val - best_val) < 1) {
        new_val = best_min + (best_max - best_min) * 0.25;
    }
    post("  current=" + best_val + " setting=" + new_val + "\n");

    var param_api = new LiveAPI(null, best_path);
    post("  param id=" + param_api.id + "\n");
    param_api.set("value", new_val);

    var verify = parseFloat(param_api.get("value"));
    post("  verify=" + verify + "\n");

    if (Math.abs(verify - new_val) < 1) {
        post("*** PHASE 5 PASSED — KNOB MOVED: " + best_name + " = " + verify + " ***\n");
        outlet(0, "SUCCESS", best_name, verify);
    } else {
        post("PHASE 5 FAILED: value did not change.\n");
        post("LiveAPI .set() is not working on this device.\n");
    }
}

function anything() {
    var a = arrayfromargs(messagename, arguments);
    if (a[0] === "go" || a[0] === "test") test_liveapi();
}
