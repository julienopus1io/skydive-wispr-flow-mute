// Hammerspoon 2 configuration
//
// This file is loaded on startup, and reloaded whenever you choose "Reload Config"
// from the menu bar icon.
//
// Full API documentation: https://www.hammerspoon.org/2
// You can also browse it locally at any time with: hs.docs.show()
//
// See also:
// - https://www.hammerspoon.org/2/main/js/getting-started.html
// - https://www.hammerspoon.org/2/main/js/migration-guide.html

hs.notify.show("Hammerspoon 2", "Config loaded successfully.")

// Example: bind cmd+alt+h to show a notification.
// Uncomment the lines below and reload your config to try it out.
//
// const helloHotkey = hs.hotkey.bind(["cmd", "alt"], "h", () => {
//   hs.notify.show("Hammerspoon 2", "Hello from your config!")
// })

// Mute Skydive during Wispr Flow push-to-talk (Ctrl or fn).
var skydiveFlow = {held:false, phase:"idle", pending:false, tries:0};
function sfSchedule(delay) {
  if (skydiveFlow.pending) return;
  skydiveFlow.pending = true;
  skydiveFlow.timer = hs.timer.doAfter(delay, function() {
    skydiveFlow.pending = false;
    sfStep();
  });
}
function sfRetry() {
  if (++skydiveFlow.tries > 30) {
    console.log("Skydive/Wispr: cannot verify microphone state");
    hs.notify.show("Skydive + Wispr", "Automation needs attention", "Check the Skydive microphone");
    sfSchedule(2);
    skydiveFlow.tries = 0;
    return;
  }
  sfSchedule(0.5);
}
function sfStep() {
  var s = skydiveFlow;
  if (!s.held && (s.phase === "idle" || s.phase === "preMuted")) {
    s.phase = "idle"; s.tries = 0; return;
  }
  try {
    var app = hs.application.matchingName("Skydive");
    if (!app) { sfRetry(); return; }
    var buttons = hs.ax.findByRole("AXButton", app.axElement());
    function find(label) {
      return buttons.filter(function(e) { return e.elementDescription === label; })[0];
    }
    var on = find("Mute microphone"), off = find("Unmute microphone"); if (!on && !off) { var exp = find("Expand voice input"); if (exp) exp.performAction("AXPress"); sfRetry(); return; }
    if (s.phase === "muting") {
      if (!off) { sfRetry(); return; }
      s.phase = "owned"; s.tries = 0;
    }
    if (s.phase === "unmuting") {
      if (!on) { sfRetry(); return; }
      s.phase = "idle"; s.tries = 0;
    }
    if (s.phase === "owned") {
      if (!s.held && off) {
        off.performAction("AXPress"); s.phase = "unmuting"; sfRetry(); return;
      }
      if (!s.held && on) { s.phase = "idle"; s.tries = 0; return; }
      if (s.held && off) { s.tries = 0;  return; }
      if (s.held && on) {
        on.performAction("AXPress"); s.phase = "muting"; sfRetry(); return;
      }
    }
    if ((s.phase === "idle" || s.phase === "preMuted") && s.held) {
      if (on) {
        on.performAction("AXPress"); s.phase = "muting"; s.tries = 0; sfRetry(); return;
      }
      if (off) { s.phase = "preMuted"; s.tries = 0;  return; }
    }
    var expand = find("Expand voice input");
    if (expand) expand.performAction("AXPress");
    sfRetry();
  } catch (err) {
    console.log("Skydive/Wispr error: " + err);
    sfRetry();
  }
}
var skydiveFlowTap = hs.eventtap.addWatcher([hs.eventtap.eventTypes.flagsChanged], function(e) {
  var held = e.flags.indexOf("ctrl") >= 0 || e.flags.indexOf("fn") >= 0;
  if (held !== skydiveFlow.held) {
    skydiveFlow.held = held;
    sfSchedule(0);
  }
  return hs.eventtap.emit;
});
skydiveFlowTap.start();
